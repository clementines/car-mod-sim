import { type ReactNode, useMemo } from 'react';
import * as THREE from 'three';
import type { WheelSetup } from '../../data/derive';
import { MAT, colorMat } from '../materials';

function tireGeometry(rimR: number, R: number, w: number) {
  const c = Math.min(0.035, (R - rimR) * 0.35);
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(rimR, -w / 2 + 0.01));
  pts.push(new THREE.Vector2(R - c, -w / 2));
  for (let i = 0; i <= 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2);
    pts.push(new THREE.Vector2(R - c + Math.cos(a) * c, -w / 2 + c + Math.sin(a) * c));
  }
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    pts.push(new THREE.Vector2(R - c + Math.cos(a) * c, w / 2 - c + Math.sin(a) * c));
  }
  pts.push(new THREE.Vector2(rimR, w / 2 - 0.01));
  const g = new THREE.LatheGeometry(pts, 64);
  g.rotateX(Math.PI / 2);
  return g;
}

function Spokes({ setup, faceZ }: { setup: WheelSetup; faceZ: number }) {
  const rimR = setup.rimDiameter / 2;
  const mat = colorMat(setup.color, setup.metalness > 0.8 ? 0.15 : 0.35, setup.metalness);
  const hubR = rimR * 0.22;
  const items: ReactNode[] = [];
  const place = (angle: number, width: number, key: string, depth = 0.03) => {
    const len = rimR * 0.97 - hubR;
    const r = hubR + len / 2;
    items.push(
      <mesh key={key} position={[Math.cos(angle) * r, Math.sin(angle) * r, faceZ]} rotation={[0, 0, angle - Math.PI / 2]} material={mat} castShadow>
        <boxGeometry args={[width, len, depth]} />
      </mesh>,
    );
  };
  switch (setup.style) {
    case 'fiveSpoke':
      for (let i = 0; i < 5; i++) place((i / 5) * Math.PI * 2, rimR * 0.32, `s${i}`);
      break;
    case 'splitFive':
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        place(a - 0.11, rimR * 0.1, `a${i}`);
        place(a + 0.11, rimR * 0.1, `b${i}`);
      }
      break;
    case 'sixSpoke':
      for (let i = 0; i < 6; i++) place((i / 6) * Math.PI * 2, rimR * 0.26, `s${i}`, 0.04);
      break;
    case 'tenSpoke':
      for (let i = 0; i < 10; i++) place((i / 10) * Math.PI * 2, rimR * 0.09, `s${i}`);
      break;
    case 'multiSpoke':
      for (let i = 0; i < 14; i++) place((i / 14) * Math.PI * 2, rimR * 0.07, `s${i}`);
      break;
    case 'mesh':
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        place(a + 0.16, rimR * 0.05, `a${i}`, 0.02);
        place(a - 0.16, rimR * 0.05, `b${i}`, 0.025);
      }
      break;
    case 'beadlock':
      for (let i = 0; i < 8; i++) place((i / 8) * Math.PI * 2, rimR * 0.16, `s${i}`, 0.035);
      break;
    case 'dish':
      break;
  }
  return (
    <group>
      {items}
      {setup.style === 'dish' && (
        <mesh position={[0, 0, faceZ]} rotation={[Math.PI / 2, 0, 0]} material={mat}>
          <cylinderGeometry args={[rimR * 0.95, rimR * 0.95, 0.02, 40]} />
        </mesh>
      )}
      <mesh position={[0, 0, faceZ + 0.005]} rotation={[Math.PI / 2, 0, 0]} material={mat}>
        <cylinderGeometry args={[hubR, hubR, 0.05, 24]} />
      </mesh>
      <mesh position={[0, 0, faceZ + 0.03]} rotation={[Math.PI / 2, 0, 0]} material={MAT.blackPlastic()}>
        <cylinderGeometry args={[hubR * 0.45, hubR * 0.45, 0.012, 20]} />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        return (
          <mesh key={i} position={[Math.cos(a) * hubR * 0.7, Math.sin(a) * hubR * 0.7, faceZ + 0.03]} rotation={[Math.PI / 2, 0, 0]} material={MAT.chrome()}>
            <cylinderGeometry args={[0.009, 0.009, 0.02, 8]} />
          </mesh>
        );
      })}
      {setup.style === 'beadlock' &&
        Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return (
            <mesh key={`bolt${i}`} position={[Math.cos(a) * rimR * 0.93, Math.sin(a) * rimR * 0.93, faceZ + 0.025]} rotation={[Math.PI / 2, 0, 0]} material={MAT.chrome()}>
              <cylinderGeometry args={[0.006, 0.006, 0.015, 6]} />
            </mesh>
          );
        })}
    </group>
  );
}

function TreadBlocks({ R, w, type }: { R: number; w: number; type: WheelSetup['tireType'] }) {
  const ref = useMemo(() => {
    const count = type === 'mudTerrain' ? 30 : 40;
    const rows = type === 'mudTerrain' ? [-0.3, 0.3] : [-0.33, 0, 0.33];
    const size: [number, number, number] = type === 'mudTerrain' ? [0.07, 0.03, w * 0.36] : [0.045, 0.02, w * 0.26];
    const geom = new THREE.BoxGeometry(...size);
    const mesh = new THREE.InstancedMesh(geom, MAT.rubber(), count * rows.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    let k = 0;
    for (let i = 0; i < count; i++) {
      rows.forEach((row, j) => {
        const a = ((i + (j % 2) * 0.5) / count) * Math.PI * 2;
        q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), a - Math.PI / 2);
        m.compose(new THREE.Vector3(Math.cos(a) * (R + 0.006), Math.sin(a) * (R + 0.006), row * w), q, new THREE.Vector3(1, 1, 1));
        mesh.setMatrixAt(k++, m);
      });
    }
    mesh.castShadow = true;
    return mesh;
  }, [R, w, type]);
  return <primitive object={ref} />;
}

export function Wheel({ setup, side, caliperColor, spin = 0 }: { setup: WheelSetup; side: 1 | -1; caliperColor: string; spin?: number }) {
  const R = setup.tireDiameter / 2;
  const rimR = setup.rimDiameter / 2;
  const w = setup.tireWidth;
  const tire = useMemo(() => tireGeometry(rimR, R, w), [rimR, R, w]);
  const faceZ = w / 2 - 0.035;
  const rimMat = colorMat(setup.color, 0.3, setup.metalness);
  const lipMat = setup.lipColor ? colorMat(setup.lipColor, 0.2, 0.9) : rimMat;

  return (
    <group rotation={[0, side < 0 ? Math.PI : 0, 0]}>
      {/* brake (does not spin) */}
      <mesh position={[0, 0, faceZ - 0.09]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steel()}>
        <cylinderGeometry args={[rimR * 0.78, rimR * 0.78, 0.028, 36]} />
      </mesh>
      <mesh position={[-rimR * 0.62, rimR * 0.18, faceZ - 0.075]} material={colorMat(caliperColor, 0.4, 0.3)} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.09, rimR * 0.55, 0.07]} />
      </mesh>
      <group rotation={[0, 0, spin]}>
        <mesh geometry={tire} material={MAT.rubber()} castShadow receiveShadow />
        {setup.whiteLetters && (
          <mesh position={[0, 0, w / 2 - 0.004]} material={colorMat('#e8e8e8', 0.7, 0)}>
            <ringGeometry args={[rimR + (R - rimR) * 0.45, rimR + (R - rimR) * 0.62, 64]} />
          </mesh>
        )}
        {(setup.tireType === 'allTerrain' || setup.tireType === 'mudTerrain') && <TreadBlocks R={R} w={w} type={setup.tireType} />}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.castIron()}>
          <cylinderGeometry args={[rimR * 0.98, rimR * 0.98, setup.rimWidth * 0.95, 40, 1, true]} />
        </mesh>
        <mesh position={[0, 0, faceZ + 0.008]} material={lipMat}>
          <torusGeometry args={[rimR * 0.985, 0.012, 8, 48]} />
        </mesh>
        <Spokes setup={setup} faceZ={faceZ - 0.012} />
      </group>
    </group>
  );
}
