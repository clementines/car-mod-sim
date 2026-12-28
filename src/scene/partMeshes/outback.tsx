import { MAT, colorMat } from '../materials';
import { Box, Cyl, Pipe } from '../primitives';
import type { PartMeshProps } from './types';

export function BoxerIntake({ v, params }: PartMeshProps) {
  const a = v.anchors.airbox;
  const e = v.anchors.engine;
  if (params.kind === 'cai') {
    return (
      <group>
        <mesh position={a} rotation={[0, 0, Math.PI / 2]} material={colorMat('#c3121c', 0.8, 0)}>
          <cylinderGeometry args={[0.07, 0.085, 0.2, 20]} />
        </mesh>
        <Pipe points={[[a[0] - 0.1, a[1], a[2]], [a[0] - 0.3, a[1] + 0.02, a[2] - 0.2], [e[0] + 0.05, e[1] + 0.25, 0.05]]} radius={0.04} material={MAT.polished()} />
      </group>
    );
  }
  return (
    <group>
      <Box pos={a} size={[0.3, 0.18, 0.28]} material={MAT.blackPlastic()} />
      <Pipe points={[[a[0] - 0.12, a[1], a[2] - 0.1], [a[0] - 0.3, a[1] + 0.02, a[2] - 0.25], [e[0] + 0.05, e[1] + 0.25, 0.05]]} radius={0.04} material={MAT.blackPlastic()} />
    </group>
  );
}

export function BoxerExhaust({ v, params }: PartMeshProps) {
  const s = v.anchors.exhaustStart;
  const m = v.anchors.muffler;
  const quad = params.kind === 'quad';
  const pipeMat = quad ? MAT.polished() : MAT.steel();
  return (
    <group>
      <Pipe points={[[v.anchors.engine[0], v.anchors.engine[1] - 0.15, -0.3], [s[0] + 0.1, s[1] + 0.02, -0.1], s]} radius={0.03} material={MAT.steel()} />
      <Pipe points={[[v.anchors.engine[0], v.anchors.engine[1] - 0.15, 0.3], [s[0] + 0.1, s[1] + 0.02, 0.1], s]} radius={0.03} material={MAT.steel()} />
      <Pipe points={[s, [0, 0.33, 0], [-1.3, 0.34, 0], [m[0] + 0.3, m[1], 0]]} radius={0.032} material={pipeMat} />
      <Box pos={m} size={[0.3, 0.2, 0.95]} material={pipeMat} />
      {[-1, 1].map((side) =>
        (quad ? [0.36, 0.5] : [0.45]).map((z) => <Cyl key={`${side}${z}`} pos={[-2.5, 0.38, side * z]} radius={0.045} length={0.14} axis="x" material={MAT.chrome()} />),
      )}
    </group>
  );
}

export function RoofRails({ v, params }: PartMeshProps) {
  const yTop = Math.max(...v.body.greenhouse.map((p) => p[1]));
  const roof = v.body.greenhouse.filter((p) => p[1] >= yTop - 0.03).map((p) => p[0]);
  const x0 = Math.max(...roof) - 0.05;
  const x1 = Math.min(...roof) + 0.02;
  const hw = v.body.greenhouseHalfWidthTop - 0.04;
  const mat = colorMat(String(params.color ?? '#1b1b1d'), 0.5, 0.3);
  const accent = colorMat(String(params.accent ?? '#b8733a'), 0.3, 0.9);
  const y = yTop + 0.07;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box pos={[(x0 + x1) / 2, y, s * hw]} size={[x0 - x1, 0.035, 0.045]} material={mat} />
          {[x0 - 0.05, (x0 + x1) / 2, x1 + 0.05].map((x) => (
            <Box key={x} pos={[x, yTop + 0.035, s * hw]} size={[0.08, 0.07, 0.04]} material={mat} />
          ))}
          <Box pos={[x0 - 0.05, y + 0.02, s * hw]} size={[0.06, 0.01, 0.05]} material={accent} />
        </group>
      ))}
      {[x0 - 0.35, x1 + 0.45].map((x) => (
        <Box key={x} pos={[x, y + 0.015, 0]} size={[0.05, 0.025, hw * 2]} material={mat} />
      ))}
    </group>
  );
}

export function RoofBasket({ v }: PartMeshProps) {
  const yTop = Math.max(...v.body.greenhouse.map((p) => p[1]));
  const y = yTop + 0.13;
  const hw = v.body.greenhouseHalfWidthTop - 0.08;
  const len = 1.25;
  const xc = -0.85;
  const mat = colorMat('#121214', 0.55, 0.4);
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box pos={[xc, y, s * hw]} size={[len, 0.03, 0.03]} material={mat} />
          <Box pos={[xc, y + 0.1, s * hw]} size={[len, 0.025, 0.025]} material={mat} />
        </group>
      ))}
      {[-len / 2, -len / 4, 0, len / 4, len / 2].map((dx) => (
        <group key={dx}>
          <Box pos={[xc + dx, y, 0]} size={[0.025, 0.025, hw * 2]} material={mat} />
          {[-1, 1].map((s) => (
            <Box key={s} pos={[xc + dx, y + 0.05, s * hw]} size={[0.025, 0.1, 0.025]} material={mat} />
          ))}
        </group>
      ))}
      <mesh position={[xc + 0.25, y + 0.11, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.rubber()}>
        <torusGeometry args={[0.3, 0.09, 12, 32]} />
      </mesh>
      <Cyl pos={[xc + 0.25, y + 0.1, 0]} radius={0.22} length={0.17} material={colorMat('#1c1c1e', 0.4, 0.5)} />
      <Box pos={[xc - 0.35, y + 0.08, 0.25]} size={[0.35, 0.12, 0.25]} material={colorMat('#3d4a2f', 0.8, 0)} />
    </group>
  );
}

export function SkidPlate({ v }: PartMeshProps) {
  const x = Math.max(...v.body.lowerTop.map((p) => p[0]));
  return (
    <group>
      <Box pos={[x - 0.35, v.body.sill - 0.04, 0]} size={[0.7, 0.012, 1.05]} material={MAT.aluminum()} />
      <Box pos={[x - 0.02, v.body.sill + 0.02, 0]} size={[0.14, 0.012, 1.05]} rot={[0, 0, 0.9]} material={MAT.aluminum()} />
      <Box pos={[x - 0.01, v.body.sill + 0.05, 0]} size={[0.01, 0.03, 0.3]} material={MAT.copper()} />
    </group>
  );
}

export function RockSliders({ v }: PartMeshProps) {
  const wb = v.dims.wheelbase / 2;
  const x0 = wb - v.body.archRadius - 0.04;
  const x1 = -wb + v.body.archRadius + 0.04;
  const mat = colorMat('#141416', 0.6, 0.4);
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Pipe points={[[x0, v.body.sill + 0.02, s * (v.dims.width / 2 + 0.02)], [x1, v.body.sill + 0.02, s * (v.dims.width / 2 + 0.02)]]} radius={0.03} material={mat} segments={4} />
          <Pipe points={[[x0 - 0.05, v.body.sill - 0.03, s * (v.dims.width / 2 - 0.05)], [x1 + 0.05, v.body.sill - 0.03, s * (v.dims.width / 2 - 0.05)]]} radius={0.025} material={mat} segments={4} />
        </group>
      ))}
    </group>
  );
}
