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

function TransverseMechanicals({ v }: { v: Vehicle }) {
  const e = v.anchors.engine;
  const t = v.anchors.turbo ?? ([e[0] + 0.32, e[1] - 0.06, e[2] + 0.14] as const);
  const tr = v.anchors.transmission;
  const wb = v.dims.wheelbase / 2;
  const nose = Math.max(...v.body.lowerTop.map((p) => p[0]));
  const awd = v.drivenAxles !== 'fwd';
  const stripe = v.id === 'evoXFE' || v.id === 'traverseRs' ? '#c3121c' : '#2b2c30';
  return (
    <group>
      <Box pos={e} size={[0.42, 0.46, 0.6]} material={MAT.castIron()} />
      <Box pos={[e[0] - 0.02, e[1] + 0.26, e[2]]} size={[0.26, 0.07, 0.56]} material={colorMat('#2b2c30', 0.5, 0.5)} />
      <Box pos={[e[0] - 0.02, e[1] + 0.3, e[2]]} size={[0.06, 0.012, 0.4]} material={colorMat(stripe, 0.5, 0.3)} />
      <Box pos={[e[0] + 0.25, e[1] - 0.02, e[2] + 0.05]} size={[0.1, 0.12, 0.42]} material={MAT.castIron()} />
      <Cyl pos={[t[0], t[1], t[2]]} radius={0.08} length={0.09} axis="z" material={MAT.castIron()} />
      <Cyl pos={[t[0], t[1] + 0.03, t[2] - 0.1]} radius={0.085} length={0.08} axis="z" material={MAT.aluminum()} />
      <Box pos={[nose - 0.08, 0.42, 0]} size={[0.08, 0.28, Math.min(1.25, v.dims.width - 0.5)]} material={MAT.aluminum()} />
      <Box pos={[nose - 0.2, 0.58, 0]} size={[0.05, 0.36, 0.7]} material={MAT.blackPlastic()} />
      <Pipe points={[[t[0], t[1] + 0.06, t[2] - 0.14], [nose - 0.28, 0.48, 0.28], [nose - 0.1, 0.42, 0.5]]} radius={0.03} material={MAT.aluminum()} />
      <Pipe points={[[nose - 0.1, 0.42, -0.5], [nose - 0.4, 0.58, -0.32], [e[0] + 0.05, e[1] + 0.25, -0.2]]} radius={0.03} material={MAT.aluminum()} />
      <Box pos={tr} size={[0.36, 0.34, 0.34]} material={MAT.aluminum()} />
      {awd && (
        <>
          <Box pos={[tr[0] - 0.18, 0.34, -0.05]} size={[0.2, 0.18, 0.2]} material={MAT.aluminum()} />
          <Pipe points={[[tr[0] - 0.25, 0.32, -0.05], [0, 0.3, 0], [-wb + 0.15, 0.32, 0]]} radius={0.035} material={MAT.steel()} />
          <Box pos={[-wb, 0.33, 0]} size={[0.26, 0.22, 0.3]} material={MAT.aluminum()} />
        </>
      )}
      {!awd && <Cyl pos={[-wb, stockTireDiameter(v) / 2, 0]} radius={0.03} length={v.dims.trackRear - 0.2} axis="z" material={MAT.steel()} />}
      <HalfShafts v={v} />
      <Box pos={[-0.7, 0.28, 0]} size={[0.55, 0.18, 0.9]} material={MAT.blackPlastic()} />
      <Box pos={[wb, 0.2, 0]} size={[0.46, 0.05, Math.min(1.1, v.dims.width - 0.6)]} material={MAT.steel()} />
      <Box pos={[-wb, 0.22, 0]} size={[0.42, 0.05, Math.min(1.1, v.dims.width - 0.6)]} material={MAT.steel()} />
      {v.id === 'evoXFE' && v.anchors.battery && <EvoBattery pos={v.anchors.battery} />}
    </group>
  );
}

/** Approximate S65D26L case in the trunk. Size and passenger-side placement are estimates. */
function EvoBattery({ pos }: { pos: [number, number, number] }) {
  return (
    <group>
      <Box pos={pos} size={[0.26, 0.2, 0.17]} material={colorMat('#1a1c20', 0.55, 0.15)} />
      <Box pos={[pos[0], pos[1] + 0.11, pos[2]]} size={[0.25, 0.025, 0.16]} material={colorMat('#c5c8cc', 0.45, 0.2)} />
      <Cyl pos={[pos[0] + 0.08, pos[1] + 0.14, pos[2] - 0.045]} radius={0.012} length={0.03} material={MAT.steel()} />
      <Cyl pos={[pos[0] + 0.08, pos[1] + 0.14, pos[2] + 0.045]} radius={0.012} length={0.03} material={colorMat('#b42318', 0.4, 0.3)} />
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

export function Mechanicals({ v }: { v: Vehicle }) {
  switch (v.mechanicalLayout) {
    case 'transverseI4':
      return <TransverseMechanicals v={v} />;
    case 'longitudinalV':
      return <TruckMechanicals v={v} />;
  }
}
