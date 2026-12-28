import { useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../types';

export function Pipe({
  points,
  radius,
  material,
  segments = 48,
}: {
  points: Vec3[];
  radius: number;
  material: THREE.Material;
  segments?: number;
}) {
  const geom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    return new THREE.TubeGeometry(curve, segments, radius, 14, false);
  }, [JSON.stringify(points), radius, segments]);
  return <mesh geometry={geom} material={material} castShadow />;
}

export function Box({
  pos,
  size,
  material,
  rot,
}: {
  pos: Vec3;
  size: Vec3;
  material: THREE.Material;
  rot?: Vec3;
}) {
  return (
    <mesh position={pos} rotation={rot ?? [0, 0, 0]} material={material} castShadow>
      <boxGeometry args={size} />
    </mesh>
  );
}

/** Cylinder whose axis lies along the given world axis. */
export function Cyl({
  pos,
  radius,
  length,
  axis = 'y',
  material,
  radiusTop,
  segments = 24,
}: {
  pos: Vec3;
  radius: number;
  length: number;
  axis?: 'x' | 'y' | 'z';
  material: THREE.Material;
  radiusTop?: number;
  segments?: number;
}) {
  const rot: Vec3 = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0];
  return (
    <mesh position={pos} rotation={rot} material={material} castShadow>
      <cylinderGeometry args={[radiusTop ?? radius, radius, length, segments]} />
    </mesh>
  );
}

/** Box stretched between two points. */
export function Beam({ a, b, thickness, depth, material }: { a: Vec3; b: Vec3; thickness: number; depth?: number; material: THREE.Material }) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return { pos: va.add(vb).multiplyScalar(0.5), quat, len };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat} material={material} castShadow>
      <boxGeometry args={[thickness, len, depth ?? thickness]} />
    </mesh>
  );
}

/** Thin capsule between two points (used for the manikin and tubes). */
export function Limb({ a, b, radius, material }: { a: THREE.Vector3; b: THREE.Vector3; radius: number; material: THREE.Material }) {
  const dir = b.clone().sub(a);
  const len = Math.max(0.001, dir.length());
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const pos = a.clone().add(b).multiplyScalar(0.5);
  return (
    <mesh position={pos} quaternion={quat} material={material} castShadow>
      <capsuleGeometry args={[radius, len, 6, 12]} />
    </mesh>
  );
}

export function helixPoints(base: Vec3, height: number, radius: number, turns: number, steps = 80): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * turns * Math.PI * 2;
    pts.push([base[0] + Math.cos(a) * radius, base[1] + t * height, base[2] + Math.sin(a) * radius]);
  }
  return pts;
}
