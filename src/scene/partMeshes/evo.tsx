import type { Vec3 } from '../../types';
import { MAT, colorMat } from '../materials';
import { Box, Cyl, Pipe } from '../primitives';
import type { PartMeshProps } from './types';

const INLET_START: Vec3 = [1.62, 0.76, -0.25];

export function EvoIntake({ v, params }: PartMeshProps) {
  const a = v.anchors.airbox;
  if (params.kind === 'map') {
    return (
      <group>
        <mesh position={[a[0] + 0.06, a[1] - 0.02, a[2] - 0.04]} rotation={[0, 0.6, Math.PI / 2]} material={colorMat('#c3121c', 0.8, 0)}>
          <cylinderGeometry args={[0.07, 0.085, 0.2, 20]} />
        </mesh>
        <mesh position={[a[0] + 0.12, a[1] - 0.02, a[2] - 0.08]} rotation={[0, 0.6, Math.PI / 2]} material={MAT.polished()}>
          <cylinderGeometry args={[0.072, 0.072, 0.02, 20]} />
        </mesh>
        <Pipe points={[[a[0] - 0.02, a[1] - 0.02, a[2] + 0.04], [a[0] - 0.12, a[1] + 0.01, a[2] + 0.18], INLET_START]} radius={0.038} material={MAT.polished()} />
        <Cyl pos={[a[0] - 0.1, a[1] + 0.06, a[2] + 0.17]} radius={0.007} length={0.04} material={MAT.brass()} />
      </group>
    );
  }
  return (
    <group>
      <Box pos={a} size={[0.3, 0.18, 0.26]} material={MAT.blackPlastic()} />
      <Pipe points={[[a[0] - 0.1, a[1] + 0.04, a[2] + 0.1], [a[0] - 0.14, a[1] + 0.04, a[2] + 0.22], INLET_START]} radius={0.036} material={MAT.blackPlastic()} />
    </group>
  );
}

export function EvoInlet({ v, params }: PartMeshProps) {
  const t = v.anchors.turbo;
  const pts: Vec3[] = [INLET_START, [1.68, 0.78, -0.12], [t[0], t[1] + 0.06, t[2] - 0.15]];
  if (params.kind === 'map') {
    return (
      <group>
        <Pipe points={pts} radius={0.038} material={MAT.aluminum()} />
        <Cyl pos={[INLET_START[0], INLET_START[1], INLET_START[2] + 0.02]} radius={0.042} length={0.05} axis="z" material={MAT.blueSilicone()} />
        <Cyl pos={[t[0], t[1] + 0.06, t[2] - 0.16]} radius={0.042} length={0.04} axis="z" material={MAT.blueSilicone()} />
      </group>
    );
  }
  return <Pipe points={pts} radius={0.032} material={MAT.rubber()} />;
}

export function EvoBcs({ v, params, ctx }: PartMeshProps) {
  const b = v.anchors.bcs;
  if (params.kind === 'grimmspeed') {
    const vent = ctx.has('map-evox-ai-rev3-wb');
    const a = v.anchors.airbox;
    return (
      <group>
        <Box pos={b} size={[0.05, 0.05, 0.04]} material={MAT.redAnodized()} />
        <Cyl pos={[b[0], b[1] + 0.04, b[2]]} radius={0.016} length={0.04} material={MAT.blackPlastic()} />
        {[-0.015, 0, 0.015].map((dz) => (
          <Cyl key={dz} pos={[b[0] + 0.035, b[1], b[2] + dz]} radius={0.004} length={0.025} axis="x" material={MAT.brass()} />
        ))}
        <Pipe points={[[b[0] + 0.045, b[1], b[2] - 0.015], [1.68, 0.72, -0.1], [v.anchors.turbo[0], v.anchors.turbo[1] + 0.1, v.anchors.turbo[2] - 0.08]]} radius={0.004} material={MAT.blueSilicone()} />
        <Pipe points={[[b[0] + 0.045, b[1], b[2]], [1.7, 0.62, 0.0], [v.anchors.turbo[0] + 0.05, v.anchors.turbo[1], v.anchors.turbo[2] + 0.05]]} radius={0.004} material={MAT.blueSilicone()} />
        {vent && <Pipe points={[[b[0] + 0.045, b[1], b[2] + 0.015], [b[0] + 0.05, b[1] + 0.02, b[2] - 0.1], [a[0] - 0.1, a[1] + 0.07, a[2] + 0.17]]} radius={0.004} material={MAT.blueSilicone()} />}
      </group>
    );
  }
  return (
    <group>
      <Cyl pos={b} radius={0.018} length={0.05} material={MAT.blackPlastic()} />
      <Pipe points={[[b[0], b[1] - 0.02, b[2]], [1.68, 0.66, -0.05], [v.anchors.turbo[0], v.anchors.turbo[1] + 0.08, v.anchors.turbo[2] - 0.08]]} radius={0.004} material={MAT.rubber()} />
    </group>
  );
}

export function EvoDownpipe({ v, params }: PartMeshProps) {
  const t = v.anchors.turbo;
  const end = v.anchors.downpipeEnd;
  const pts: Vec3[] = [[t[0] + 0.06, t[1] - 0.04, t[2]], [t[0] + 0.1, t[1] - 0.2, t[2] - 0.02], [1.62, 0.24, 0.1], end];
  if (params.kind === 'map') {
    return (
      <group>
        <Pipe points={pts} radius={0.038} material={MAT.ceramicBlack()} />
        <Pipe points={[[t[0] + 0.02, t[1] - 0.06, t[2] + 0.06], [t[0] + 0.09, t[1] - 0.15, t[2] + 0.04], [t[0] + 0.1, t[1] - 0.22, t[2] - 0.0]]} radius={0.016} material={MAT.ceramicBlack()} />
        <Cyl pos={[t[0] + 0.15, t[1] - 0.16, t[2]]} radius={0.01} length={0.03} axis="x" material={MAT.steel()} />
      </group>
    );
  }
  return (
    <group>
      <Box pos={[t[0] + 0.08, t[1] - 0.08, t[2]]} size={[0.11, 0.12, 0.12]} material={MAT.castIron()} />
      <Pipe points={pts.slice(1)} radius={0.032} material={MAT.steel()} />
      <Cyl pos={[1.63, 0.25, 0.1]} radius={0.06} length={0.22} axis="x" material={MAT.steel()} />
    </group>
  );
}

export function EvoFrontPipe({ v, params, ctx }: PartMeshProps) {
  const a = v.anchors.downpipeEnd;
  const b = v.anchors.testPipeEnd;
  const mid: Vec3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  if (params.kind === 'gesi') {
    const wideband = ctx.has('aem-30-4110');
    return (
      <group>
        <Pipe points={[a, mid, b]} radius={0.038} material={MAT.polished()} />
        <Cyl pos={mid} radius={0.058} length={0.2} axis="x" material={MAT.polished()} />
        <Cyl pos={[a[0] - 0.12, a[1] + 0.045, a[2]]} radius={0.01} length={0.03} material={MAT.steel()} />
        <Cyl pos={[mid[0] - 0.18, mid[1] + 0.045, mid[2]]} radius={0.01} length={0.03} material={MAT.steel()} />
        {wideband && (
          <group>
            <Cyl pos={[a[0] - 0.12, a[1] + 0.08, a[2]]} radius={0.012} length={0.05} material={colorMat('#d0d0d0', 0.3, 0.9)} />
            <Pipe points={[[a[0] - 0.12, a[1] + 0.1, a[2]], [a[0] - 0.3, a[1] + 0.2, a[2] - 0.3], [0.7, 0.55, -0.45]]} radius={0.004} material={MAT.blackPlastic()} />
          </group>
        )}
      </group>
    );
  }
  return (
    <group>
      <Pipe points={[a, mid, b]} radius={0.03} material={MAT.steel()} />
      <mesh position={mid} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.7]} material={MAT.steel()}>
        <cylinderGeometry args={[0.09, 0.09, 0.36, 20]} />
      </mesh>
      <Box pos={[mid[0], mid[1] + 0.1, mid[2]]} size={[0.42, 0.01, 0.24]} material={MAT.aluminum()} />
    </group>
  );
}

export function EvoCatback({ v, params }: PartMeshProps) {
  const s = v.anchors.testPipeEnd;
  const m = v.anchors.muffler;
  const pts: Vec3[] = [s, [-0.6, 0.21, 0.05], [-1.3, 0.23, 0.08], [m[0] + 0.3, m[1] - 0.02, m[2] - 0.05]];
  if (params.kind === 'ti') {
    return (
      <group>
        <Pipe points={pts} radius={0.038} material={MAT.titanium()} />
        <Cyl pos={m} radius={0.1} length={0.5} axis="x" material={MAT.polished()} />
        <Pipe points={[[m[0] - 0.25, m[1], m[2]], [-2.15, m[1] - 0.02, m[2] + 0.1], [-2.27, m[1] - 0.02, m[2] + 0.12]]} radius={0.04} material={MAT.titanium()} />
        <Cyl pos={[-2.25, m[1] - 0.02, m[2] + 0.12]} radius={0.058} length={0.12} axis="x" material={MAT.titanium()} />
      </group>
    );
  }
  if (params.kind === 'tomei') {
    const tipZ = 0.4;
    return (
      <group>
        <Pipe points={pts} radius={0.04} material={MAT.titanium()} />
        <Cyl pos={m} radius={0.076} length={0.52} axis="x" material={MAT.titanium()} />
        {[-0.16, 0.16].map((dx) => (
          <Cyl key={dx} pos={[m[0] + dx, m[1], m[2]]} radius={0.08} length={0.018} axis="x" material={MAT.steel()} />
        ))}
        <Pipe points={[[m[0] - 0.26, m[1], m[2]], [-2.12, 0.27, tipZ], [-2.26, 0.26, tipZ]]} radius={0.04} material={MAT.titanium()} />
        <Cyl pos={[-2.28, 0.26, tipZ]} radius={0.0575} length={0.14} axis="x" material={MAT.titanium()} />
        <Cyl pos={[-2.35, 0.26, tipZ]} radius={0.052} length={0.012} axis="x" material={colorMat('#3d6f9a', 0.22, 1)} />
      </group>
    );
  }
  return (
    <group>
      <Pipe points={pts} radius={0.03} material={MAT.steel()} />
      <Box pos={m} size={[0.45, 0.18, 0.36]} material={MAT.steel()} />
      {[0.1, 0.24].map((dz) => (
        <Cyl key={dz} pos={[-2.2, m[1] - 0.04, m[2] + dz]} radius={0.04} length={0.12} axis="x" material={MAT.chrome()} />
      ))}
    </group>
  );
}

export function EvoClutch({ v, params, ctx }: PartMeshProps) {
  const c = v.anchors.clutch;
  const glow = ctx.highlight;
  if (params.kind === 'exedyTwin') {
    return (
      <group>
        <Cyl pos={[c[0], c[1], c[2] + 0.02]} radius={0.125} length={0.025} axis="z" material={colorMat('#d6b23a', 0.4, 0.8)} />
        <Cyl pos={[c[0], c[1], c[2] - 0.01]} radius={0.12} length={0.012} axis="z" material={MAT.steel()} />
        <Cyl pos={[c[0], c[1], c[2] - 0.035]} radius={0.125} length={0.025} axis="z" material={colorMat('#d6b23a', 0.4, 0.8)} />
        <Cyl pos={[c[0], c[1], c[2] - 0.07]} radius={0.13} length={0.03} axis="z" material={colorMat(glow ? '#ff7a1a' : '#c75b12', 0.4, 0.6)} />
        <Cyl pos={[c[0], c[1], c[2] - 0.1]} radius={0.035} length={0.03} axis="z" material={MAT.chrome()} />
        <Cyl pos={[c[0], c[1], c[2] - 0.12]} radius={0.028} length={0.012} axis="z" material={MAT.redAnodized()} />
        <Box pos={[c[0] - 0.08, c[1] + 0.06, c[2] - 0.13]} size={[0.18, 0.025, 0.025]} material={MAT.steel()} rot={[0, 0, 0.5]} />
        <Box pos={[c[0] - 0.16, c[1] + 0.12, c[2] - 0.13]} size={[0.02, 0.03, 0.03]} material={MAT.redAnodized()} />
      </group>
    );
  }
  return (
    <group>
      <Cyl pos={c} radius={0.12} length={0.03} axis="z" material={MAT.steel()} />
      <Cyl pos={[c[0], c[1], c[2] - 0.04]} radius={0.125} length={0.03} axis="z" material={MAT.castIron()} />
    </group>
  );
}

export function CmcBracket() {
  return (
    <group position={[0.98, 0.88, -0.48]}>
      <Box pos={[0, 0, 0]} size={[0.02, 0.12, 0.1]} material={MAT.redAnodized()} />
      <Cyl pos={[0.06, 0.02, 0]} radius={0.018} length={0.11} axis="x" material={MAT.aluminum()} />
      <Cyl pos={[0.08, 0.06, 0]} radius={0.015} length={0.03} material={MAT.blackPlastic()} />
    </group>
  );
}

export function EvoWing({ v, params, ctx }: PartMeshProps) {
  const s = v.anchors.spoiler;
  const paint = colorMat(ctx.build.paint.color, 0.3, 0.3);
  if (params.kind === 'gt') {
    return (
      <group>
        {[-0.45, 0.45].map((z) => (
          <Box key={z} pos={[s[0] - 0.05, s[1] + 0.15, z]} size={[0.12, 0.3, 0.015]} material={MAT.blackPlastic()} />
        ))}
        <Box pos={[s[0] - 0.08, s[1] + 0.31, 0]} size={[0.32, 0.02, 1.62]} rot={[0, 0, 0.08]} material={MAT.carbon()} />
        {[-0.82, 0.82].map((z) => (
          <Box key={z} pos={[s[0] - 0.08, s[1] + 0.3, z]} size={[0.38, 0.16, 0.01]} material={MAT.carbon()} />
        ))}
      </group>
    );
  }
  if (params.kind === 'ducktail') {
    return <Box pos={[-2.08, s[1] + 0.025, 0]} size={[0.12, 0.04, 1.4]} rot={[0, 0, 0.35]} material={MAT.carbon()} />;
  }
  return (
    <group>
      {[-0.5, 0.5].map((z) => (
        <Box key={z} pos={[s[0], s[1] + 0.06, z]} size={[0.14, 0.12, 0.04]} material={paint} />
      ))}
      <Box pos={[s[0] - 0.03, s[1] + 0.13, 0]} size={[0.24, 0.025, 1.42]} rot={[0, 0, 0.06]} material={paint} />
    </group>
  );
}
