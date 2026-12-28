import type { Build, Part, PartVisual, RimStyle, TireType, Vehicle } from '../types';
import { getPart } from './parts';

export const IN = 0.0254;

export function installedParts(build: Build): Part[] {
  return Object.values(build.parts)
    .map((id) => getPart(id))
    .filter((p): p is Part => !!p);
}

function visuals(build: Build): PartVisual[] {
  return installedParts(build).flatMap((p) => p.visual ?? []);
}

export function stockTireDiameter(v: Vehicle): number {
  const t = v.stockTire;
  return t.rimIn * IN + (2 * t.widthMm * t.aspect) / 100 / 1000;
}

export interface WheelSetup {
  style: RimStyle;
  rimDiameter: number;
  rimIn: number;
  rimWidth: number;
  color: string;
  metalness: number;
  lipColor?: string;
  tireType: TireType;
  tireWidth: number;
  tireDiameter: number;
  whiteLetters: boolean;
  sizeLabel: string;
}

export function wheelSetup(v: Vehicle, build: Build): WheelSetup {
  const vis = visuals(build);
  const wheel = vis.find((x) => x.kind === 'wheel');
  const tire = vis.find((x) => x.kind === 'tire');
  const rimIn = wheel?.diameterIn ?? v.stockTire.rimIn;
  const tireWidth = (tire?.widthMm ?? v.stockTire.widthMm) / 1000;
  const tireDiameter = tire?.overallDiameter ?? stockTireDiameter(v);
  const sidewall = (tireDiameter - rimIn * IN) / 2;
  const aspect = Math.max(20, Math.round(((sidewall / tireWidth) * 100) / 5) * 5);
  return {
    style: wheel?.style ?? 'fiveSpoke',
    rimIn,
    rimDiameter: rimIn * IN,
    rimWidth: (wheel?.widthIn ?? 8) * IN,
    color: wheel?.color ?? '#999',
    metalness: wheel?.metalness ?? 0.7,
    lipColor: wheel?.lipColor,
    tireType: tire?.type ?? 'street',
    tireWidth,
    tireDiameter,
    whiteLetters: tire?.whiteLetters ?? false,
    sizeLabel: `${Math.round(tireWidth * 1000)}/${aspect}R${rimIn} (${(tireDiameter / IN).toFixed(1)}")`,
  };
}

export function rideHeight(build: Build): { front: number; rear: number } {
  const r = visuals(build).find((x) => x.kind === 'rideHeight');
  return r && r.kind === 'rideHeight' ? { front: r.front, rear: r.rear } : { front: 0, rear: 0 };
}

export function tintOpacity(build: Build): number {
  const t = visuals(build).find((x) => x.kind === 'tint');
  return t && t.kind === 'tint' ? t.opacity : 0.58;
}

export function neonColor(build: Build): string | null {
  const n = visuals(build).find((x) => x.kind === 'neon');
  return n && n.kind === 'neon' ? n.color : null;
}

export function lightTint(build: Build): string | null {
  const n = visuals(build).find((x) => x.kind === 'lightTint');
  return n && n.kind === 'lightTint' ? n.color : null;
}

export function meshVisuals(build: Build): { partId: string; mesh: string; params: Record<string, string | number | boolean> }[] {
  const out: { partId: string; mesh: string; params: Record<string, string | number | boolean> }[] = [];
  for (const p of installedParts(build)) {
    for (const vis of p.visual ?? []) {
      if (vis.kind === 'mesh') out.push({ partId: p.id, mesh: vis.mesh, params: vis.params ?? {} });
    }
  }
  return out;
}

export function soundProfile(build: Build) {
  const s = { exhaustLoudness: 0, exhaustBrightness: 0, intakeHiss: 0, turboWhistle: 0, solenoidTick: false };
  for (const p of installedParts(build)) {
    if (!p.sound) continue;
    s.exhaustLoudness += p.sound.exhaustLoudness ?? 0;
    s.exhaustBrightness += p.sound.exhaustBrightness ?? 0;
    s.intakeHiss += p.sound.intakeHiss ?? 0;
    s.turboWhistle += p.sound.turboWhistle ?? 0;
    s.solenoidTick ||= !!p.sound.solenoidTick;
  }
  return s;
}

export type SoundProfile = ReturnType<typeof soundProfile>;
