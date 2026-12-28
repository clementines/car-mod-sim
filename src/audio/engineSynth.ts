import type { EngineProfile } from '../types';
import type { SoundProfile } from '../data/derive';

/**
 * Procedural idle synth. One engine cycle (two crank revolutions) contains one exhaust pulse per
 * cylinder; pulses are offset by bank path length and randomised a little per cycle so the loop
 * does not sound mechanical. Playback rate scales the whole loop for starts and throttle blips.
 */
function buildCycleBuffer(ctx: AudioContext, e: EngineProfile): AudioBuffer {
  const sr = ctx.sampleRate;
  const cycleT = 120 / e.idleRpm;
  const cycles = 24;
  const len = Math.round(cycleT * cycles * sr);
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  const perCyl = e.displacementL / e.cylinders;
  const f1 = 150 - perCyl * 70;
  const f2 = f1 * 2.35;
  const bankDelay = e.layout === 'V8' ? 0.0016 : e.layout === 'Boxer4' ? 0.0011 : 0.0004;
  const pulseLen = Math.round(0.09 * sr);
  let seed = 1234567;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let c = 0; c < cycles; c++) {
    const cycleGain = 1 + (rand() - 0.5) * 0.12;
    for (let k = 0; k < e.cylinders; k++) {
      const bank = e.bankPattern[k % e.bankPattern.length];
      const jitter = (rand() - 0.5) * 0.03 * (cycleT / e.cylinders);
      const t0 = c * cycleT + (k * cycleT) / e.cylinders + jitter + bank * bankDelay;
      const amp = cycleGain * (bank ? 0.86 : 1) * (1 + (rand() - 0.5) * 0.18);
      const start = Math.round(t0 * sr);
      const ph = rand() * Math.PI;
      for (let i = 0; i < pulseLen; i++) {
        const t = i / sr;
        const env = Math.exp(-t / 0.016);
        const noise = (rand() * 2 - 1) * Math.exp(-t / 0.004);
        const s = amp * (env * (Math.sin(2 * Math.PI * f1 * t + ph) + 0.45 * Math.sin(2 * Math.PI * f2 * t)) + 0.35 * noise);
        data[(start + i) % len] += s;
      }
    }
  }
  let peak = 0;
  for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(data[i]));
  for (let i = 0; i < len; i++) data[i] /= peak || 1;
  return buf;
}

function noiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const buf = ctx.createBuffer(1, Math.round(ctx.sampleRate * seconds), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function saturator(ctx: AudioContext, amount: number) {
  const ws = ctx.createWaveShaper();
  const n = 1024;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  ws.curve = curve;
  return ws;
}

interface Nodes {
  src: AudioBufferSourceNode;
  lp: BiquadFilterNode;
  shelf: BiquadFilterNode;
  exhaustGain: GainNode;
  hissGain: GainNode;
  whistle: OscillatorNode;
  whistleGain: GainNode;
  tickGain: GainNode;
  stoppables: AudioScheduledSourceNode[];
}

export class EngineSynth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private nodes: Nodes | null = null;
  private profile: EngineProfile | null = null;
  private sound: SoundProfile | null = null;
  running = false;

  private ensureCtx() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      this.master.connect(comp).connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private lpFreq(s: SoundProfile) {
    return 420 + s.exhaustBrightness * 1600 + s.exhaustLoudness * 500;
  }

  async start(profile: EngineProfile, sound: SoundProfile) {
    if (this.running) this.stop(true);
    const ctx = this.ensureCtx();
    await ctx.resume();
    this.profile = profile;
    this.sound = sound;
    const now = ctx.currentTime;
    const master = this.master!;
    const firing = (profile.idleRpm / 60) * (profile.cylinders / 2);

    // starter motor
    const starter = ctx.createOscillator();
    starter.type = 'sawtooth';
    starter.frequency.value = 150;
    const crank = ctx.createOscillator();
    crank.frequency.value = 9;
    const crankDepth = ctx.createGain();
    crankDepth.gain.value = 0.5;
    const starterGain = ctx.createGain();
    starterGain.gain.setValueAtTime(0, now);
    starterGain.gain.linearRampToValueAtTime(0.18, now + 0.05);
    starterGain.gain.setValueAtTime(0.18, now + 0.75);
    starterGain.gain.linearRampToValueAtTime(0, now + 0.95);
    const starterLp = ctx.createBiquadFilter();
    starterLp.type = 'lowpass';
    starterLp.frequency.value = 900;
    crank.connect(crankDepth).connect(starterGain.gain);
    starter.connect(starterLp).connect(starterGain).connect(master);
    starter.start(now);
    crank.start(now);
    starter.stop(now + 1);
    crank.stop(now + 1);

    // exhaust
    const src = ctx.createBufferSource();
    src.buffer = buildCycleBuffer(ctx, profile);
    src.loop = true;
    const t0 = now + 0.75;
    src.playbackRate.setValueAtTime(0.45, t0);
    src.playbackRate.linearRampToValueAtTime(1.9, t0 + 0.4);
    src.playbackRate.setTargetAtTime(1, t0 + 0.55, 0.45);
    const sat = saturator(ctx, 1.6);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.9;
    const f = this.lpFreq(sound);
    lp.frequency.setValueAtTime(f * 0.6, t0);
    lp.frequency.linearRampToValueAtTime(f * 2.2, t0 + 0.4);
    lp.frequency.setTargetAtTime(f, t0 + 0.55, 0.45);
    const shelf = ctx.createBiquadFilter();
    shelf.type = 'lowshelf';
    shelf.frequency.value = 140;
    shelf.gain.value = 4 + sound.exhaustLoudness * 8;
    const exhaustGain = ctx.createGain();
    exhaustGain.gain.value = 0.55 + sound.exhaustLoudness * 0.5;
    src.connect(sat).connect(lp).connect(shelf).connect(exhaustGain).connect(master);
    src.start(t0);

    // sub rumble for V8 / boxer character
    const sub = ctx.createOscillator();
    sub.frequency.value = firing / 2;
    const subGain = ctx.createGain();
    subGain.gain.value = profile.layout === 'V8' || profile.layout === 'Boxer4' ? 0.08 : 0.03;
    sub.connect(subGain).connect(master);
    sub.start(t0);

    // intake hiss, pulsed at firing frequency
    const hiss = ctx.createBufferSource();
    hiss.buffer = noiseBuffer(ctx);
    hiss.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1700;
    bp.Q.value = 1.1;
    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.015 + sound.intakeHiss * 0.07;
    const pulse = ctx.createOscillator();
    pulse.frequency.value = firing;
    const pulseDepth = ctx.createGain();
    pulseDepth.gain.value = 0.01 + sound.intakeHiss * 0.04;
    pulse.connect(pulseDepth).connect(hissGain.gain);
    hiss.connect(bp).connect(hissGain).connect(master);
    hiss.start(t0);
    pulse.start(t0);

    // turbo whistle
    const whistle = ctx.createOscillator();
    whistle.frequency.value = profile.turbo ? 3800 : 0;
    const vib = ctx.createOscillator();
    vib.frequency.value = 5;
    const vibDepth = ctx.createGain();
    vibDepth.gain.value = 25;
    vib.connect(vibDepth).connect(whistle.frequency);
    const whistleGain = ctx.createGain();
    whistleGain.gain.value = profile.turbo ? 0.002 + sound.turboWhistle * 0.01 : 0;
    whistle.connect(whistleGain).connect(master);
    whistle.start(t0);
    vib.start(t0);

    // 3-port EBCS buzz
    const tick = ctx.createOscillator();
    tick.type = 'square';
    tick.frequency.value = 30;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2500;
    const tickGain = ctx.createGain();
    tickGain.gain.value = sound.solenoidTick ? 0.012 : 0;
    tick.connect(hp).connect(tickGain).connect(master);
    tick.start(t0);

    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(0.55, now);

    this.nodes = { src, lp, shelf, exhaustGain, hissGain, whistle, whistleGain, tickGain, stoppables: [src, sub, hiss, pulse, whistle, vib, tick] };
    this.running = true;
  }

  update(sound: SoundProfile) {
    this.sound = sound;
    const n = this.nodes;
    const ctx = this.ctx;
    if (!n || !ctx || !this.profile) return;
    const t = ctx.currentTime;
    n.lp.frequency.setTargetAtTime(this.lpFreq(sound), t, 0.2);
    n.shelf.gain.setTargetAtTime(4 + sound.exhaustLoudness * 8, t, 0.2);
    n.exhaustGain.gain.setTargetAtTime(0.55 + sound.exhaustLoudness * 0.5, t, 0.2);
    n.hissGain.gain.setTargetAtTime(0.015 + sound.intakeHiss * 0.07, t, 0.2);
    n.whistleGain.gain.setTargetAtTime(this.profile.turbo ? 0.002 + sound.turboWhistle * 0.01 : 0, t, 0.2);
    n.tickGain.gain.setTargetAtTime(sound.solenoidTick ? 0.012 : 0, t, 0.2);
  }

  rev() {
    const n = this.nodes;
    const ctx = this.ctx;
    if (!n || !ctx || !this.profile || !this.sound) return;
    const t = ctx.currentTime;
    const f = this.lpFreq(this.sound);
    const peak = 3200 / this.profile.idleRpm;
    n.src.playbackRate.cancelScheduledValues(t);
    n.src.playbackRate.setTargetAtTime(peak, t, 0.12);
    n.src.playbackRate.setTargetAtTime(1, t + 0.45, 0.35);
    n.lp.frequency.cancelScheduledValues(t);
    n.lp.frequency.setTargetAtTime(f * 3, t, 0.1);
    n.lp.frequency.setTargetAtTime(f, t + 0.45, 0.35);
    if (this.profile.turbo) {
      n.whistle.frequency.cancelScheduledValues(t);
      n.whistle.frequency.setTargetAtTime(9000, t + 0.1, 0.25);
      n.whistle.frequency.setTargetAtTime(3800, t + 0.6, 0.5);
      const base = 0.002 + this.sound.turboWhistle * 0.01;
      n.whistleGain.gain.setTargetAtTime(base * 4, t + 0.1, 0.2);
      n.whistleGain.gain.setTargetAtTime(base, t + 0.7, 0.4);
    }
  }

  stop(immediate = false) {
    const n = this.nodes;
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const end = immediate ? 0.05 : 0.9;
    if (n) {
      n.src.playbackRate.cancelScheduledValues(t);
      n.src.playbackRate.setTargetAtTime(0.3, t, 0.25);
      for (const s of n.stoppables) {
        try {
          s.stop(t + end);
        } catch {
          /* already stopped */
        }
      }
    }
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0, t + end);
    this.nodes = null;
    this.running = false;
  }
}

export const engineSynth = new EngineSynth();
