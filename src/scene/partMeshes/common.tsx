import { useMemo } from 'react';
import * as THREE from 'three';
import { stockTireDiameter } from '../../data/derive';
import { MAT, colorMat, emissiveMat } from '../materials';
import { Box, Pipe, helixPoints } from '../primitives';
import type { PartMeshProps } from './types';

export function Springs({ v, params }: PartMeshProps) {
  const r = stockTireDiameter(v) / 2;
  const wb = v.dims.wheelbase / 2;
  const mat = colorMat(String(params.color ?? '#333'), 0.35, 0.4);
  const height = v.body.style === 'truck' ? 0.38 : 0.3;
  const corners: [number, number][] = [];
  for (const x of [wb, -wb]) for (const s of [-1, 1]) corners.push([x, s * (v.dims.trackFront / 2 - 0.22)]);
  return (
    <group>
      {corners.map(([x, z]) => (
        <group key={`${x}${z}`}>
          <Pipe points={helixPoints([x, r + 0.06, z], height, 0.06, 6, 120)} radius={0.009} material={mat} segments={160} />
          <mesh position={[x, r + 0.06 + height / 2, z]} material={MAT.steel()}>
            <cylinderGeometry args={[0.022, 0.022, height + 0.08, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function logoTexture(text: string, color: string, bg: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);
  if (text) {
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    const words = text.split(' ');
    ctx.font = 'italic 900 52px Arial Black, sans-serif';
    words.forEach((w, i) => ctx.fillText(w, 128, 200 - (words.length - 1 - i) * 56));
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Mudflaps({ v, params, ctx }: PartMeshProps) {
  const color = String(params.color ?? '#111');
  const logo = String(params.logo ?? '');
  const logoColor = String(params.logoColor ?? '#fff');
  const tex = useMemo(() => logoTexture(logo, logoColor, color), [logo, logoColor, color]);
  const r = stockTireDiameter(v) / 2;
  const R = ctx.wheel.tireDiameter / 2;
  const wb = v.dims.wheelbase / 2;
  const width = ctx.wheel.tireWidth + 0.06;
  const top = r + 0.08;
  const bottom = Math.max(0.07, r - R + 0.08);
  const h = top - bottom;
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), [tex]);
  return (
    <group>
      {[wb, -wb].map((x) =>
        [-1, 1].map((s) => (
          <group key={`${x}${s}`} position={[x - R - 0.035, bottom + h / 2, s * (v.dims.trackFront / 2)]}>
            <mesh material={colorMat(color, 0.8, 0)}>
              <boxGeometry args={[0.008, h, width]} />
            </mesh>
            <mesh position={[-0.0045, -h * 0.12, 0]} rotation={[0, -Math.PI / 2, 0]} material={mat}>
              <planeGeometry args={[width * 0.95, Math.min(h * 0.7, width * 0.95)]} />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
}

export function LightBar({ v, params }: PartMeshProps) {
  if (params.mount === 'bumper') {
    const x = Math.max(...v.body.lowerTop.map((p) => p[0])) + 0.04;
    return (
      <group position={[x, 0.5, 0]}>
        <Box pos={[0, 0, 0]} size={[0.06, 0.07, 0.52]} material={MAT.blackPlastic()} />
        <Box pos={[0.031, 0, 0]} size={[0.005, 0.05, 0.5]} material={emissiveMat('#f4f8ff', 2.5)} />
      </group>
    );
  }
  const yTop = Math.max(...v.body.greenhouse.map((p) => p[1]));
  const front = v.body.greenhouse.filter((p) => p[1] >= yTop - 0.05).sort((a, b) => b[0] - a[0])[0];
  return (
    <group position={[front[0] - 0.05, yTop + 0.075, 0]}>
      <Box pos={[0, 0, 0]} size={[0.08, 0.09, 1.27]} material={MAT.blackPlastic()} />
      <Box pos={[0.041, 0, 0]} size={[0.005, 0.065, 1.24]} material={emissiveMat('#f4f8ff', 2.5)} />
      {[-0.5, 0.5].map((z) => (
        <Box key={z} pos={[-0.04, -0.05, z]} size={[0.14, 0.06, 0.035]} material={MAT.blackPlastic()} />
      ))}
    </group>
  );
}

export function FrontLip({ v, params }: PartMeshProps) {
  const x = Math.max(...v.body.lowerTop.map((p) => p[0]));
  return <Box pos={[x - 0.06, v.body.sill + 0.03, 0]} size={[0.2, 0.018, v.dims.width - 0.2]} material={colorMat(String(params.color ?? '#1a1a1c'), 0.3, 0.3)} />;
}
