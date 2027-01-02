import { MAT, colorMat } from '../materials';
import { Box, Cyl, Pipe } from '../primitives';
import type { PartMeshProps } from './types';

export function TraverseIntake({ v, params }: PartMeshProps) {
  const a = v.anchors.airbox;
  const e = v.anchors.engine;
  if (params.kind === 'cai') {
    return (
      <group>
        <mesh position={a} rotation={[0, 0, Math.PI / 2]} material={colorMat('#c3121c', 0.8, 0)}>
          <cylinderGeometry args={[0.07, 0.085, 0.2, 20]} />
        </mesh>
        <Pipe points={[[a[0] - 0.08, a[1], a[2]], [a[0] - 0.24, a[1] + 0.02, a[2] + 0.18], [e[0] + 0.1, e[1] + 0.22, -0.08]]} radius={0.04} material={MAT.polished()} />
      </group>
    );
  }
  return (
    <group>
      <Box pos={a} size={[0.32, 0.18, 0.26]} material={MAT.blackPlastic()} />
      <Pipe points={[[a[0] - 0.12, a[1], a[2] + 0.06], [a[0] - 0.26, a[1] + 0.01, a[2] + 0.2], [e[0] + 0.08, e[1] + 0.2, -0.06]]} radius={0.036} material={MAT.blackPlastic()} />
    </group>
  );
}

export function TraverseExhaust({ v, params }: PartMeshProps) {
  const s = v.anchors.exhaustStart;
  const m = v.anchors.muffler;
  const dual = params.kind === 'dual';
  const pipeMat = dual ? MAT.polished() : MAT.steel();
  const tailX = Math.min(...v.body.lowerTop.map((p) => p[0])) - 0.02;
  return (
    <group>
      <Pipe points={[s, [0.2, 0.34, 0.16], [m[0] + 0.32, m[1], m[2]]]} radius={0.03} material={pipeMat} />
      <Box pos={m} size={[0.48, 0.16, 0.28]} material={pipeMat} />
      {(dual ? [0.32, 0.52] : [0.4]).map((z) => (
        <Cyl key={z} pos={[tailX, 0.32, z]} radius={0.04} length={0.12} axis="x" material={MAT.chrome()} />
      ))}
    </group>
  );
}
