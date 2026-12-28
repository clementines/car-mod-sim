import { MAT, colorMat } from '../materials';
import { Box, Cyl, Pipe } from '../primitives';
import type { PartMeshProps } from './types';

export function TruckIntake({ v, params }: PartMeshProps) {
  const a = v.anchors.airbox;
  const e = v.anchors.engine;
  if (params.kind === 'cai') {
    return (
      <group>
        <mesh position={[a[0] + 0.05, a[1] - 0.05, a[2]]} rotation={[0, 0, Math.PI / 2]} material={colorMat('#c3121c', 0.8, 0)}>
          <cylinderGeometry args={[0.085, 0.1, 0.25, 20]} />
        </mesh>
        <Box pos={[a[0], a[1] - 0.05, a[2] + 0.14]} size={[0.4, 0.3, 0.02]} material={MAT.aluminum()} />
        <Pipe points={[[a[0] - 0.08, a[1] - 0.05, a[2]], [a[0] - 0.25, a[1] + 0.03, a[2] + 0.25], [e[0] + 0.25, e[1] + 0.25, 0]]} radius={0.05} material={MAT.blackPlastic()} />
      </group>
    );
  }
  return (
    <group>
      <Box pos={a} size={[0.38, 0.22, 0.3]} material={MAT.blackPlastic()} />
      <Pipe points={[[a[0] - 0.15, a[1] + 0.05, a[2] + 0.1], [a[0] - 0.3, a[1] + 0.06, a[2] + 0.3], [e[0] + 0.25, e[1] + 0.25, 0]]} radius={0.05} material={MAT.blackPlastic()} />
    </group>
  );
}

export function TruckExhaust({ v, params }: PartMeshProps) {
  const s = v.anchors.exhaustStart;
  const m = v.anchors.muffler;
  const head = <Pipe points={[[v.anchors.engine[0] - 0.2, v.anchors.engine[1] - 0.25, 0.3], [1.65, 0.65, 0.3], s]} radius={0.035} material={MAT.steel()} />;
  if (params.kind === 'dual') {
    return (
      <group>
        {head}
        <Pipe points={[s, [0.4, 0.58, 0.3], [m[0] + 0.3, m[1], m[2] - 0.05]]} radius={0.04} material={MAT.steel()} />
        <Box pos={m} size={[0.6, 0.22, 0.3]} material={MAT.polished()} />
        {[-1, 1].map((side) => (
          <group key={side}>
            <Pipe points={[[m[0] - 0.3, m[1], m[2] * 0.5], [-1.6, 0.66, side * 0.3], [-2.6, 0.66, side * 0.75], [-3.05, 0.58, side * 0.78]]} radius={0.035} material={MAT.steel()} />
            <Cyl pos={[-3.08, 0.58, side * 0.78]} radius={0.05} length={0.14} axis="x" material={MAT.chrome()} />
          </group>
        ))}
      </group>
    );
  }
  const t = v.anchors.tailpipe;
  return (
    <group>
      {head}
      <Pipe points={[s, [0.4, 0.58, 0.32], [m[0] + 0.3, m[1], m[2]]]} radius={0.04} material={MAT.steel()} />
      <Box pos={m} size={[0.6, 0.22, 0.3]} material={MAT.steel()} />
      <Pipe points={[[m[0] - 0.3, m[1], m[2]], [-1.5, 0.62, 0.55], [-2.2, 0.6, 0.72], t]} radius={0.04} material={MAT.steel()} />
      <Cyl pos={t} radius={0.048} length={0.1} axis="x" material={MAT.chrome()} />
    </group>
  );
}

export function Tonneau({ v }: PartMeshProps) {
  const bed = v.body.bed!;
  const len = bed.frontX - bed.rearX;
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <Box key={i} pos={[bed.frontX - (len / 3) * (i + 0.5), bed.railHeight + 0.035, 0]} size={[len / 3 - 0.01, 0.03, v.dims.width - 0.08]} material={colorMat('#141416', 0.6, 0.2)} />
      ))}
    </group>
  );
}

export function RunningBoards({ v }: PartMeshProps) {
  const wb = v.dims.wheelbase / 2;
  const x0 = wb - v.body.archRadius - 0.05;
  const x1 = v.body.bed ? v.body.bed.frontX + 0.05 : -wb + v.body.archRadius;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box pos={[(x0 + x1) / 2, v.body.sill - 0.07, s * (v.dims.width / 2 + 0.04)]} size={[x0 - x1, 0.04, 0.17]} material={MAT.blackPlastic()} />
          <Box pos={[(x0 + x1) / 2, v.body.sill - 0.048, s * (v.dims.width / 2 + 0.04)]} size={[x0 - x1 - 0.04, 0.006, 0.14]} material={MAT.aluminum()} />
        </group>
      ))}
    </group>
  );
}

export function BedRack({ v }: PartMeshProps) {
  const bed = v.body.bed!;
  const hw = v.dims.width / 2 - 0.08;
  const y = bed.railHeight + 0.38;
  const mat = colorMat('#1a1a1c', 0.6, 0.3);
  return (
    <group>
      {[bed.frontX - 0.12, (bed.frontX + bed.rearX) / 2, bed.rearX + 0.12].map((x) =>
        [-1, 1].map((s) => <Box key={`${x}${s}`} pos={[x, bed.railHeight + 0.19, s * hw]} size={[0.04, 0.38, 0.04]} material={mat} />),
      )}
      {[-1, 1].map((s) => (
        <Box key={s} pos={[(bed.frontX + bed.rearX) / 2, y, s * hw]} size={[bed.frontX - bed.rearX - 0.2, 0.04, 0.04]} material={mat} />
      ))}
      {[bed.frontX - 0.12, (bed.frontX + bed.rearX) / 2, bed.rearX + 0.12].map((x) => (
        <Box key={x} pos={[x, y, 0]} size={[0.04, 0.04, hw * 2]} material={mat} />
      ))}
    </group>
  );
}
