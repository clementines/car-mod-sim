import { useEffect, useMemo } from 'react';
import { useStore } from '../store';
import { VEHICLES } from '../data/vehicles';
import { soundProfile } from '../data/derive';
import { engineSynth } from './engineSynth';

/** Keeps the Web Audio synth in sync with the store (no UI). */
export function EngineAudio() {
  const engineOn = useStore((s) => s.engineOn);
  const vehicleId = useStore((s) => s.vehicleId);
  const build = useStore((s) => s.builds[s.vehicleId]);
  const profile = useMemo(() => {
    const v = VEHICLES[vehicleId];
    return v.engines.find((e) => e.id === build.engineId) ?? v.engines[0];
  }, [vehicleId, build.engineId]);
  const sound = useMemo(() => soundProfile(build), [build]);
  const soundKey = JSON.stringify(sound);

  // Restart only when on/off or the engine itself changes; part changes are applied live below.
  useEffect(() => {
    if (engineOn) void engineSynth.start(profile, sound);
    else engineSynth.stop();
  }, [engineOn, profile]);

  useEffect(() => {
    if (engineOn) engineSynth.update(sound);
  }, [soundKey]);

  useEffect(() => () => engineSynth.stop(true), []);
  return null;
}
