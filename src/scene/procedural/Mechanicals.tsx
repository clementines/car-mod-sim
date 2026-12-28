import type { Vehicle } from '../../types';
import { stockTireDiameter } from '../../data/derive';
import { MAT, colorMat } from '../materials';
import { Box, Cyl, Pipe } from '../primitives';

function HalfShafts({ v }: { v: Vehicle }) {
  const r = stockTireDiameter(v) / 2;
  const wb = v.dims.wheelbase / 2;
  return (
    <>
      {[wb, -wb].map((x) => (
        <Cyl key={x} pos={[x, r, 0]} radius={0.022} length={v.dims.trackFront - 0.25} axis="z" material={MAT.steel()} />
      ))}
    </>
  );
}

function EvoMechanicals({ v }: { v: Vehicle }) {
  const e = v.anchors.engine;
  const t = v.anchors.turbo;
  const tr = v.anchors.transmission;
  const wb = v.dims.wheelbase / 2;
  return (
    <group>
      <Box pos={e} size={[0.42, 0.46, 0.6]} material={MAT.castIron()} />
      <Box pos={[e[0] - 0.02, e[1] + 0.26, e[2]]} size={[0.26, 0.07, 0.56]} material={colorMat('#2b2c30', 0.5, 0.5)} />
      <Box pos={[e[0] - 0.02, e[1] + 0.3, e[2]]} size={[0.06, 0.012, 0.4]} material={colorMat('#c3121c', 0.5, 0.3)} />
      <Box pos={[e[0] + 0.25, e[1] - 0.02, e[2] + 0.05]} size={[0.1, 0.12, 0.42]} material={MAT.castIron()} />
      {/* turbo: turbine + compressor housings */}
      <Cyl pos={t} radius={0.08} length={0.09} axis="z" material={MAT.castIron()} />
      <Cyl pos={[t[0], t[1] + 0.03, t[2] - 0.1]} radius={0.085} length={0.08} axis="z" material={MAT.aluminum()} />
      {/* intercooler, radiator, IC piping */}
      <Box pos={[2.18, 0.44, 0]} size={[0.08, 0.28, 1.25]} material={MAT.aluminum()} />
      <Box pos={[2.05, 0.6, 0]} size={[0.05, 0.4, 0.72]} material={MAT.blackPlastic()} />
      <Pipe points={[[t[0], t[1] + 0.06, t[2] - 0.14], [1.9, 0.5, 0.3], [2.14, 0.44, 0.55]]} radius={0.03} material={MAT.aluminum()} />
      <Pipe points={[[2.14, 0.44, -0.55], [1.85, 0.62, -0.35], [e[0] + 0.05, e[1] + 0.25, -0.2]]} radius={0.03} material={MAT.aluminum()} />
      {/* transmission, transfer, driveline */}
      <Box pos={tr} size={[0.36, 0.34, 0.34]} material={MAT.aluminum()} />
      <Box pos={[1.12, 0.34, -0.05]} size={[0.2, 0.18, 0.2]} material={MAT.aluminum()} />
      <Pipe points={[[1.05, 0.32, -0.05], [0, 0.3, 0], [-wb + 0.15, 0.32, 0]]} radius={0.035} material={MAT.steel()} />
      <Box pos={[-wb, 0.33, 0]} size={[0.26, 0.22, 0.3]} material={MAT.aluminum()} />
      <HalfShafts v={v} />
      <Cyl pos={[1.12, 0.42, 0]} radius={0.025} length={0.9} axis="z" material={MAT.steel()} />
      <Box pos={[-0.95, 0.3, 0]} size={[0.6, 0.2, 1.0]} material={MAT.blackPlastic()} />
      <Box pos={[wb, 0.22, 0]} size={[0.5, 0.05, 1.1]} material={MAT.steel()} />
      <Box pos={[-wb, 0.24, 0]} size={[0.45, 0.05, 1.1]} material={MAT.steel()} />
    </group>
  );
}

function TruckMechanicals({ v }: { v: Vehicle }) {
  const e = v.anchors.engine;
  const wb = v.dims.wheelbase / 2;
  const r = stockTireDiameter(v) / 2;
  return (
    <group>
      {[-1, 1].map((s) => (
        <Box key={s} pos={[-0.15, 0.56, s * 0.56]} size={[5.6, 0.18, 0.08]} material={MAT.blackPlastic()} />
      ))}
      {[2.4, 1.2, 0, -1.2, -2.4].map((x) => (
        <Box key={x} pos={[x, 0.56, 0]} size={[0.08, 0.12, 1.1]} material={MAT.blackPlastic()} />
      ))}
      <Box pos={e} size={[0.62, 0.42, 0.42]} material={MAT.castIron()} />
      {[-1, 1].map((s) => (
        <Box key={s} pos={[e[0], e[1] + 0.2, s * 0.24]} size={[0.6, 0.12, 0.2]} rot={[s * 0.55, 0, 0]} material={colorMat('#2b2c30', 0.5, 0.5)} />
      ))}
      {[-1, 1].map((s) => (
        <Cyl key={`t${s}`} pos={[e[0] - 0.2, e[1] - 0.15, s * 0.36]} radius={0.065} length={0.08} axis="z" material={MAT.castIron()} />
      ))}
      <Box pos={[2.62, 1.0, 0]} size={[0.06, 0.6, 0.95]} material={MAT.blackPlastic()} />
      <mesh position={[1.08, 0.82, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.aluminum()}>
        <cylinderGeometry args={[0.2, 0.13, 0.95, 20]} />
      </mesh>
      <Box pos={v.anchors.transferCase} size={[0.3, 0.25, 0.3]} material={MAT.aluminum()} />
      <Pipe points={[[0.4, 0.66, 0.12], [1.2, 0.52, 0.12], [wb - 0.05, r + 0.02, 0.12]]} radius={0.03} material={MAT.steel()} />
      <mesh position={[wb, r, 0.12]} material={MAT.castIron()}>
        <sphereGeometry args={[0.13, 16, 16]} />
      </mesh>
      <Pipe points={[[0.2, 0.68, 0], [-0.8, 0.56, 0], [-wb + 0.1, r + 0.05, 0]]} radius={0.04} material={MAT.steel()} />
      <Cyl pos={[-wb, r, 0]} radius={0.05} length={v.dims.trackRear - 0.1} axis="z" material={MAT.castIron()} />
      <mesh position={[-wb, r, 0]} material={MAT.castIron()}>
        <sphereGeometry args={[0.16, 16, 16]} />
      </mesh>
      <Cyl pos={[wb, r, 0]} radius={0.024} length={v.dims.trackFront - 0.3} axis="z" material={MAT.steel()} />
      <Box pos={[-1.45, 0.62, -0.1]} size={[0.7, 0.3, 0.85]} material={MAT.blackPlastic()} />
      {[-1, 1].map((s) => (
        <Box key={`leaf${s}`} pos={[-wb, r - 0.05, s * 0.56]} size={[1.4, 0.04, 0.07]} material={MAT.steel()} />
      ))}
    </group>
  );
}

function BoxerMechanicals({ v }: { v: Vehicle }) {
  const e = v.anchors.engine;
  const wb = v.dims.wheelbase / 2;
  return (
    <group>
      <Box pos={e} size={[0.42, 0.3, 0.42]} material={MAT.castIron()} />
      {[-1, 1].map((s) => (
        <Box key={s} pos={[e[0], e[1], s * 0.33]} size={[0.38, 0.24, 0.2]} material={colorMat('#2b2c30', 0.5, 0.5)} />
      ))}
      <Cyl pos={[e[0] + 0.28, e[1] - 0.12, 0.08]} radius={0.07} length={0.08} axis="z" material={MAT.castIron()} />
      <Box pos={[e[0] - 0.05, e[1] + 0.22, 0]} size={[0.3, 0.06, 0.55]} material={MAT.aluminum()} />
      <Box pos={[2.15, 0.65, 0]} size={[0.05, 0.45, 0.75]} material={MAT.blackPlastic()} />
      <mesh position={[0.93, 0.48, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.aluminum()}>
        <cylinderGeometry args={[0.18, 0.12, 0.7, 20]} />
      </mesh>
      <Pipe points={[[0.55, 0.4, 0], [-0.3, 0.37, 0], [-wb + 0.12, 0.37, 0]]} radius={0.035} material={MAT.steel()} />
      <Box pos={[-wb, 0.36, 0]} size={[0.25, 0.2, 0.28]} material={MAT.aluminum()} />
      <HalfShafts v={v} />
      <Box pos={[-0.9, 0.38, 0]} size={[0.6, 0.18, 1.0]} material={MAT.blackPlastic()} />
    </group>
  );
}

export function Mechanicals({ v }: { v: Vehicle }) {
  switch (v.mechanicalLayout) {
    case 'transverseI4':
      return <EvoMechanicals v={v} />;
    case 'longitudinalV':
      return <TruckMechanicals v={v} />;
    case 'longitudinalBoxer':
      return <BoxerMechanicals v={v} />;
  }
}
