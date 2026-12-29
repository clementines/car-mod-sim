import { MAT, colorMat } from '../materials';
import { Box, Cyl, Pipe } from '../primitives';
import type { PartMeshProps } from './types';

export function GolfIntake({ v, params }: PartMeshProps) {
  const a = v.anchors.airbox;
  const e = v.anchors.engine;
  if (params.kind === 'cai') {
    return (
      <group>
        <mesh position={a} rotation={[0, 0, Math.PI / 2]} material={colorMat('#c3121c', 0.8, 0)}>
          <cylinderGeometry args={[0.065, 0.08, 0.18, 20]} />
        </mesh>
        <Pipe points={[[a[0] - 0.08, a[1], a[2]], [a[0] - 0.22, a[1] + 0.02, a[2] + 0.15], [e[0] + 0.08, e[1] + 0.22, -0.08]]} radius={0.036} material={MAT.polished()} />
      </group>
    );
  }
  return (
    <group>
      <Box pos={a} size={[0.28, 0.16, 0.24]} material={MAT.blackPlastic()} />
      <Pipe points={[[a[0] - 0.1, a[1], a[2] + 0.06], [a[0] - 0.24, a[1] + 0.01, a[2] + 0.18], [e[0] + 0.06, e[1] + 0.2, -0.06]]} radius={0.034} material={MAT.blackPlastic()} />
    </group>
  );
}

export function GolfDpf({ v, params }: PartMeshProps) {
  const e = v.anchors.engine;
  const s = v.anchors.exhaustStart;
  const d = v.anchors.dpf;
  const end = v.anchors.dpfEnd;
  const deleted = params.kind === 'delete';
  const pipeMat = deleted ? MAT.polished() : MAT.steel();
  const radius = deleted ? 0.032 : 0.028;
  return (
    <group>
      <Pipe points={[[e[0] - 0.05, e[1] - 0.18, 0.12], [s[0], s[1] + 0.04, 0.1], s, [d[0] + 0.22, d[1], d[2]]]} radius={radius} material={pipeMat} />
      {deleted ? (
        <Pipe points={[[d[0] + 0.22, d[1], d[2]], d, end]} radius={0.032} material={MAT.polished()} />
      ) : (
        <group>
          <Cyl pos={d} radius={0.095} length={0.38} axis="x" material={MAT.steel()} />
          <Cyl pos={[d[0] + 0.2, d[1], d[2]]} radius={0.04} length={0.06} axis="x" material={MAT.castIron()} />
          <Cyl pos={[d[0] - 0.2, d[1], d[2]]} radius={0.04} length={0.06} axis="x" material={MAT.castIron()} />
          <Cyl pos={[d[0] + 0.08, d[1] + 0.1, d[2]]} radius={0.012} length={0.04} material={MAT.steel()} />
          <Pipe points={[[d[0] - 0.22, d[1], d[2]], end]} radius={0.028} material={MAT.steel()} />
        </group>
      )}
    </group>
  );
}

export function GolfExhaust({ v, params }: PartMeshProps) {
  const s = v.anchors.dpfEnd;
  const m = v.anchors.muffler;
  const dual = params.kind === 'dual';
  const pipeMat = dual ? MAT.polished() : MAT.steel();
  const tailX = Math.min(...v.body.lowerTop.map((p) => p[0])) - 0.02;
  return (
    <group>
      <Pipe points={[s, [-0.8, 0.25, 0.18], [m[0] + 0.28, m[1], m[2]]]} radius={0.026} material={pipeMat} />
      <Box pos={m} size={[0.42, 0.16, 0.28]} material={pipeMat} />
      {(dual ? [0.28, 0.46] : [0.36]).map((z) => (
        <Cyl key={z} pos={[tailX, 0.26, z]} radius={0.038} length={0.12} axis="x" material={MAT.chrome()} />
      ))}
    </group>
  );
}

export function GolfClutch({ v, params, ctx }: PartMeshProps) {
  const c = v.anchors.clutch;
  const glow = ctx.highlight;
  if (params.kind === 'sbcStage2') {
    return (
      <group>
        <Cyl pos={c} radius={0.128} length={0.028} axis="z" material={colorMat('#c4a15a', 0.45, 0.7)} />
        <Cyl pos={[c[0], c[1], c[2] - 0.04]} radius={0.132} length={0.034} axis="z" material={colorMat(glow ? '#ff7a1a' : '#3a3d42', 0.35, 0.65)} />
        <Cyl pos={[c[0], c[1], c[2] - 0.08]} radius={0.12} length={0.05} axis="z" material={MAT.castIron()} />
        <Cyl pos={[c[0], c[1], c[2] - 0.12]} radius={0.03} length={0.03} axis="z" material={MAT.chrome()} />
      </group>
    );
  }
  return (
    <group>
      <Cyl pos={c} radius={0.12} length={0.03} axis="z" material={MAT.steel()} />
      <Cyl pos={[c[0], c[1], c[2] - 0.04]} radius={0.125} length={0.03} axis="z" material={MAT.castIron()} />
      <Cyl pos={[c[0], c[1], c[2] - 0.085]} radius={0.118} length={0.055} axis="z" material={MAT.aluminum()} />
    </group>
  );
}

export function GolfSpoiler({ v, ctx }: PartMeshProps) {
  const s = v.anchors.spoiler;
  const paint = colorMat(ctx.build.paint.color, 0.3, 0.25);
  return (
    <group>
      <Box pos={[s[0], s[1] + 0.03, 0]} size={[0.16, 0.03, 1.15]} rot={[0, 0, 0.18]} material={paint} />
      {[-0.48, 0.48].map((z) => (
        <Box key={z} pos={[s[0] + 0.02, s[1] - 0.01, z]} size={[0.08, 0.04, 0.04]} material={paint} />
      ))}
    </group>
  );
}
