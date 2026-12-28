import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3, Vehicle } from '../../types';
import { MAT } from '../materials';
import type { PartMeshProps } from './types';

export interface GaugeMount {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
}

function nominalEye(v: Vehicle) {
  const c = v.cabin;
  return new THREE.Vector3(c.hPointMid[0] - 0.17, c.hPointMid[1] + 0.68, c.driverZ);
}

function basis(normal: THREE.Vector3, upHint: THREE.Vector3) {
  const z = normal.clone().normalize();
  const y = upHint.clone().sub(z.clone().multiplyScalar(upHint.dot(z))).normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

/** Pod location on the driver A-pillar, or dash-top fallback when no pod is installed. */
export function gaugeMounts(v: Vehicle, hasPod: boolean): { mounts: GaugeMount[]; center: Vec3; podQuat: THREE.Quaternion } {
  const eye = nominalEye(v);
  if (hasPod && v.anchors.gaugePod) {
    const [p1, p2] = v.body.pillars.a;
    const dir = new THREE.Vector3(p2[0] - p1[0], p2[1] - p1[1], 0).normalize();
    const center = new THREE.Vector3(...v.anchors.gaugePod);
    const normal = eye.clone().sub(center).normalize();
    const quat = basis(normal, dir);
    const along = dir.clone().sub(normal.clone().multiplyScalar(dir.dot(normal))).normalize();
    const mounts = [0.034, -0.034].map((o) => ({ pos: center.clone().add(along.clone().multiplyScalar(o)).add(normal.clone().multiplyScalar(0.012)), quat }));
    return { mounts, center: v.anchors.gaugePod, podQuat: quat };
  }
  const d = new THREE.Vector3(...v.anchors.dashTop);
  const normal = eye.clone().sub(d).normalize();
  const quat = basis(normal, new THREE.Vector3(0, 1, 0));
  const side = new THREE.Vector3(0, 0, 1);
  const mounts = [-0.032, 0.032].map((o) => ({ pos: d.clone().add(side.clone().multiplyScalar(o)).add(new THREE.Vector3(0, 0.03, 0)), quat }));
  return { mounts, center: v.anchors.dashTop, podQuat: quat };
}

export function GaugePod({ v }: PartMeshProps) {
  const { center, podQuat } = gaugeMounts(v, true);
  return (
    <group position={center} quaternion={podQuat}>
      <mesh material={MAT.blackPlastic()}>
        <boxGeometry args={[0.075, 0.15, 0.03]} />
      </mesh>
      {[0.034, -0.034].map((y) => (
        <mesh key={y} position={[0, y, 0.01]} rotation={[Math.PI / 2, 0, 0]} material={MAT.blackPlastic()}>
          <cylinderGeometry args={[0.032, 0.034, 0.03, 24, 1, true]} />
        </mesh>
      ))}
    </group>
  );
}

export function AemGauge({ v, params, ctx }: PartMeshProps) {
  const type = String(params.type);
  const index = Number(params.index ?? 0);
  const { mounts } = gaugeMounts(v, ctx.hasSlot('gaugePod'));
  const m = mounts[index] ?? mounts[0];
  const { canvas, tex } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { canvas, tex };
  }, []);
  const lastDraw = useRef(0);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t - lastDraw.current < 0.25 && lastDraw.current !== 0) return;
    lastDraw.current = t;
    const ctx2 = canvas.getContext('2d')!;
    ctx2.fillStyle = '#050505';
    ctx2.beginPath();
    ctx2.arc(128, 128, 128, 0, Math.PI * 2);
    ctx2.fill();
    const on = ctx.engineOn;
    let text = type === 'wideband' ? '-- --' : '0.0';
    let frac = 0;
    if (on) {
      if (type === 'wideband') {
        const afr = 14.7 + Math.sin(t * 1.7) * 0.15 + (Math.random() - 0.5) * 0.08;
        text = afr.toFixed(1);
        frac = (afr - 10) / 10;
      } else {
        const psi = -10.2 + Math.sin(t * 2.3) * 0.15;
        text = psi.toFixed(1);
        frac = (psi + 30) / 65;
      }
    }
    const leds = 24;
    for (let i = 0; i < leds; i++) {
      const a = Math.PI * 0.75 + (i / (leds - 1)) * Math.PI * 1.5;
      ctx2.fillStyle = on && i / (leds - 1) <= frac ? '#ff5a1f' : '#2a1208';
      ctx2.beginPath();
      ctx2.arc(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104, 7, 0, Math.PI * 2);
      ctx2.fill();
    }
    ctx2.fillStyle = on ? '#ff6a2a' : '#3a1a0c';
    ctx2.font = 'bold 64px monospace';
    ctx2.textAlign = 'center';
    ctx2.fillText(text, 128, 148);
    ctx2.font = 'bold 22px sans-serif';
    ctx2.fillStyle = '#cfcfcf';
    ctx2.fillText(type === 'wideband' ? 'AFR' : 'PSI', 128, 190);
    ctx2.font = '16px sans-serif';
    ctx2.fillText('AEM', 128, 80);
    tex.needsUpdate = true;
  });
  return (
    <group position={m.pos} quaternion={m.quat}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.012]} material={MAT.blackPlastic()}>
        <cylinderGeometry args={[0.027, 0.027, 0.04, 24]} />
      </mesh>
      <mesh position={[0, 0, 0.0085]}>
        <circleGeometry args={[0.025, 32]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.0083]} material={MAT.chrome()}>
        <ringGeometry args={[0.025, 0.0275, 32]} />
      </mesh>
    </group>
  );
}
