import { useMemo } from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import type { Vehicle } from '../types';
import type { ErgoResult } from './kinematics';
import { Limb } from '../scene/primitives';

const dummy = new THREE.MeshStandardMaterial({ color: '#f2b632', roughness: 0.55, metalness: 0.1 });
const joint = new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.6 });

function Joint({ p, r }: { p: THREE.Vector3; r: number }) {
  return (
    <mesh position={p} material={joint}>
      <sphereGeometry args={[r, 12, 12]} />
    </mesh>
  );
}

export function Manikin({ result, firstPerson }: { result: ErgoResult; firstPerson: boolean }) {
  const P = result.posture;
  const r = P.a.limbRadius;
  const torsoQuat = useMemo(() => {
    const dir = P.neck.clone().sub(P.pelvis).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }, [P]);
  const torsoLen = P.neck.distanceTo(P.pelvis);
  const torsoMid = P.neck.clone().add(P.pelvis).multiplyScalar(0.5);
  return (
    <group>
      {!firstPerson && (
        <>
          <mesh position={torsoMid} quaternion={torsoQuat} material={dummy} castShadow>
            <boxGeometry args={[r * 4.2, torsoLen, P.a.shoulderHalf * 2]} />
          </mesh>
          <mesh position={P.headCenter} material={dummy} castShadow>
            <sphereGeometry args={[0.065 * P.a.stature, 20, 20]} />
          </mesh>
          <Limb a={P.neck} b={P.headCenter} radius={r * 0.8} material={joint} />
          <mesh position={P.eye.clone().add(new THREE.Vector3(0.02, 0, 0))} material={joint}>
            <sphereGeometry args={[0.012, 8, 8]} />
          </mesh>
        </>
      )}
      {[0, 1].map((i) => (
        <group key={i}>
          <Limb a={P.hips[i]} b={P.knees[i]} radius={r * 1.5} material={dummy} />
          <Limb a={P.knees[i]} b={P.ankles[i]} radius={r * 1.15} material={dummy} />
          <Limb a={P.heels[i]} b={P.balls[i]} radius={r * 0.8} material={joint} />
          <Joint p={P.knees[i]} r={r * 1.3} />
          <Limb a={P.shoulders[i]} b={P.elbows[i]} radius={r} material={dummy} />
          <Limb a={P.elbows[i]} b={P.hands[i]} radius={r * 0.85} material={dummy} />
          <Joint p={P.elbows[i]} r={r * 0.9} />
          <mesh position={P.hands[i]} material={joint}>
            <sphereGeometry args={[r * 1.1, 10, 10]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Sightlines({ v, result }: { v: Vehicle; result: ErgoResult }) {
  const eye = result.posture.eye;
  const z = eye.z;
  const down = result.metrics.find((m) => m.id === 'downVision')!.value;
  const up = result.metrics.find((m) => m.id === 'upVision')!.value;
  const D = Math.PI / 180;
  const groundDist = eye.y / Math.tan(Math.max(0.5, down) * D);
  const toGround: [number, number, number][] = [
    [eye.x, eye.y, z],
    [eye.x + groundDist, 0.01, z],
  ];
  const upLen = 4;
  const toUp: [number, number, number][] = [
    [eye.x, eye.y, z],
    [eye.x + upLen * Math.cos(up * D), eye.y + upLen * Math.sin(up * D), z],
  ];
  const toCluster: [number, number, number][] = [
    [eye.x, eye.y, z],
    [v.cabin.clusterCenter[0], v.cabin.clusterCenter[1], z],
  ];
  return (
    <group>
      <Line points={toGround} color="#39ff14" lineWidth={2} dashed dashSize={0.1} gapSize={0.05} />
      <Line points={toUp} color="#00e5ff" lineWidth={2} dashed dashSize={0.1} gapSize={0.05} />
      <Line points={toCluster} color="#ffcc00" lineWidth={1.5} />
      <mesh position={[eye.x + groundDist, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.12, 0.18, 24]} />
        <meshBasicMaterial color="#39ff14" />
      </mesh>
    </group>
  );
}
