import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { Vec3 } from '../types';
import { useStore } from '../store';
import { VEHICLES } from '../data/vehicles';
import { getPart } from '../data/parts';
import { useErgoResult } from '../ergo/useErgo';
import { getPreset } from './CameraPresets';
import { bodyOffset } from './CarModel';

export function CameraRig() {
  const view = useStore((s) => s.view);
  const vehicleId = useStore((s) => s.vehicleId);
  const build = useStore((s) => s.builds[s.vehicleId]);
  const selectedPartId = useStore((s) => s.selectedPartId);
  const ergo = useErgoResult();
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const anim = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; fov: number } | null>(null);

  const v = VEHICLES[vehicleId];
  const { y: yOff } = bodyOffset(v, build);
  const e = ergo.posture.eye;
  const eye: Vec3 = [e.x + 0.03, e.y + yOff, e.z];
  const inspectingSeats = view === 'interior' && getPart(selectedPartId ?? undefined)?.slot === 'seats';
  const preset = inspectingSeats
    ? {
        pos: [v.cabin.hPointMid[0] + 0.18, v.cabin.hPointMid[1] + 0.46 + yOff, v.cabin.driverZ - 2.2] as Vec3,
        target: [v.cabin.hPointMid[0] + 0.04, v.cabin.hPointMid[1] + 0.3 + yOff, v.cabin.driverZ] as Vec3,
        fov: 40,
        firstPerson: false,
      }
    : getPreset(view, v, eye, yOff);
  const firstPerson = preset.firstPerson;
  const eyeKey = firstPerson ? eye.map((n) => n.toFixed(3)).join(',') : inspectingSeats ? 'seats' : '';

  useEffect(() => {
    anim.current = { pos: new THREE.Vector3(...preset.pos), target: new THREE.Vector3(...preset.target), fov: preset.fov };
  }, [view, vehicleId, eyeKey, inspectingSeats]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const stop = () => {
      if (!firstPerson) anim.current = null;
    };
    c.addEventListener('start', stop);
    return () => c.removeEventListener('start', stop);
  }, [firstPerson]);

  useFrame((_, dt) => {
    const a = anim.current;
    const c = controls.current;
    if (!a || !c) return;
    const k = 1 - Math.exp(-dt * (firstPerson ? 9 : 4));
    camera.position.lerp(a.pos, k);
    c.target.lerp(a.target, k);
    camera.fov += (a.fov - camera.fov) * k;
    camera.updateProjectionMatrix();
    c.update();
    if (camera.position.distanceTo(a.pos) < 0.003 && c.target.distanceTo(a.target) < 0.003) anim.current = null;
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={!firstPerson}
      enableZoom={!firstPerson}
      minDistance={firstPerson ? 0.05 : 1.2}
      maxDistance={firstPerson ? 0.6 : 14}
      maxPolarAngle={view === 'underbody' ? Math.PI * 0.75 : Math.PI * 0.495}
      rotateSpeed={firstPerson ? 0.35 : 0.8}
      enableDamping
      dampingFactor={0.12}
    />
  );
}
