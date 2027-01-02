import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ErgoSettings, Vehicle } from '../../types';
import { resolveCabin } from '../../ergo/kinematics';
import { MAT, colorMat } from '../materials';
import { Box, Cyl } from '../primitives';

function Seat({
  x,
  y,
  z,
  tilt,
  recline,
  length,
  backHeight,
  sport,
  recaro,
  stitch,
}: {
  x: number;
  y: number;
  z: number;
  tilt: number;
  recline: number;
  length: number;
  backHeight: number;
  sport: boolean;
  recaro: boolean;
  stitch: boolean;
}) {
  const D = Math.PI / 180;
  const shell = recaro ? colorMat('#121316', 0.34, 0.22) : MAT.seat();
  const bolster = recaro ? colorMat('#0c0d10', 0.3, 0.24) : MAT.seatAccent();
  const insert = recaro ? colorMat('#2a2c31', 0.72, 0.04) : shell;
  const stitchMat = colorMat(recaro ? '#8d1a22' : '#c3121c', 0.55, 0.05);
  const heat = colorMat('#c46a28', 0.45, 0.05);
  const bolsterZ = recaro ? 0.25 : 0.22;
  const bolsterH = recaro ? 0.16 : 0.1;
  return (
    <group position={[x, y, z]}>
      <group rotation={[0, 0, tilt * D]}>
        <Box pos={[length / 2 - 0.12, -0.14, 0]} size={[length, 0.12, recaro ? 0.44 : 0.5]} material={shell} />
        {(sport || recaro) && (
          <>
            <Box pos={[length / 2 - 0.12, -0.07, bolsterZ]} size={[length * 0.92, bolsterH, recaro ? 0.1 : 0.07]} material={bolster} />
            <Box pos={[length / 2 - 0.12, -0.07, -bolsterZ]} size={[length * 0.92, bolsterH, recaro ? 0.1 : 0.07]} material={bolster} />
          </>
        )}
        {recaro && <Box pos={[length / 2 - 0.12, -0.075, 0]} size={[length * 0.62, 0.012, 0.2]} material={insert} />}
        {stitch && (
          <>
            <Box pos={[length / 2 - 0.12, -0.068, 0.11]} size={[length * 0.72, 0.008, 0.01]} material={stitchMat} />
            <Box pos={[length / 2 - 0.12, -0.068, -0.11]} size={[length * 0.72, 0.008, 0.01]} material={stitchMat} />
          </>
        )}
        {recaro && (
          <>
            <Box pos={[length / 2 - 0.1, -0.058, 0]} size={[0.16, 0.012, 0.17]} material={heat} />
            <Box pos={[length / 2 - 0.08, -0.04, bolsterZ + 0.055]} size={[0.14, 0.018, 0.012]} material={heat} />
          </>
        )}
      </group>
      <group rotation={[0, 0, recline * D]}>
        <Box pos={[-0.17, backHeight / 2 - 0.12, 0]} size={[recaro ? 0.13 : 0.12, backHeight, recaro ? 0.4 : 0.5]} material={shell} />
        {(sport || recaro) && (
          <>
            <Box pos={[-0.11, backHeight / 2 - 0.12, recaro ? 0.25 : 0.23]} size={[recaro ? 0.17 : 0.12, backHeight * (recaro ? 0.9 : 0.8), recaro ? 0.11 : 0.07]} material={bolster} />
            <Box pos={[-0.11, backHeight / 2 - 0.12, recaro ? -0.25 : -0.23]} size={[recaro ? 0.17 : 0.12, backHeight * (recaro ? 0.9 : 0.8), recaro ? 0.11 : 0.07]} material={bolster} />
          </>
        )}
        {recaro && (
          <>
            <Box pos={[-0.1, backHeight * 0.46, 0]} size={[0.02, backHeight * 0.52, 0.2]} material={insert} />
            <Box pos={[-0.09, backHeight * 0.78, 0.145]} size={[0.08, 0.16, 0.07]} material={insert} />
            <Box pos={[-0.09, backHeight * 0.78, -0.145]} size={[0.08, 0.16, 0.07]} material={insert} />
            <Box pos={[-0.08, backHeight * 0.78, 0.22]} size={[0.14, 0.2, 0.09]} material={bolster} />
            <Box pos={[-0.08, backHeight * 0.78, -0.22]} size={[0.14, 0.2, 0.09]} material={bolster} />
            <Box pos={[-0.085, backHeight * 0.4, 0]} size={[0.012, 0.14, 0.15]} material={heat} />
            <Box pos={[-0.02, backHeight * 0.4, 0.31]} size={[0.012, 0.12, 0.012]} material={heat} />
            <Box pos={[-0.17, backHeight + 0.06, 0]} size={[0.11, 0.28, 0.26]} material={shell} />
            <Box pos={[-0.16, backHeight + 0.04, 0.15]} size={[0.1, 0.2, 0.05]} material={bolster} />
            <Box pos={[-0.16, backHeight + 0.04, -0.15]} size={[0.1, 0.2, 0.05]} material={bolster} />
            <group position={[-0.108, backHeight + 0.08, 0]}>
              <RecaroMark face={1} />
            </group>
            <group position={[-0.232, backHeight + 0.08, 0]}>
              <RecaroMark face={-1} />
            </group>
          </>
        )}
        {stitch && (
          <>
            <Box pos={[-0.095, backHeight / 2 - 0.12, 0.09]} size={[0.008, backHeight * 0.62, 0.01]} material={stitchMat} />
            <Box pos={[-0.095, backHeight / 2 - 0.12, -0.09]} size={[0.008, backHeight * 0.62, 0.01]} material={stitchMat} />
          </>
        )}
        {!recaro && <Box pos={[-0.17, backHeight - 0.02, 0]} size={[0.1, 0.2, 0.28]} material={shell} />}
      </group>
    </group>
  );
}

function RecaroMark({ face }: { face: 1 | -1 }) {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 64);
    ctx.fillStyle = '#d5dbe2';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RECARO', 128, 34);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, []);
  return (
    <mesh rotation={[0, (face * Math.PI) / 2, 0]}>
      <planeGeometry args={[0.15, 0.038]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function ClusterFace({ engineOn, idleRpm, width, height }: { engineOn: boolean; idleRpm: number; width: number; height: number }) {
  const { canvas, tex } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { canvas, tex };
  }, []);
  const last = useRef({ rpm: -100, on: engineOn });
  useFrame(({ clock }) => {
    const rpm = engineOn ? idleRpm + Math.sin(clock.elapsedTime * 3.1) * 15 + Math.sin(clock.elapsedTime * 7.3) * 8 : 0;
    if (Math.abs(rpm - last.current.rpm) < 2 && last.current.on === engineOn) return;
    last.current = { rpm, on: engineOn };
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, 512, 256);
    const dial = (cx: number, label: string, frac: number, max: number) => {
      ctx.strokeStyle = engineOn ? '#e8f2ff' : '#555';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, 128, 105, Math.PI * 0.75, Math.PI * 2.25);
      ctx.stroke();
      ctx.fillStyle = engineOn ? '#cfe6ff' : '#444';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      for (let i = 0; i <= max; i++) {
        const a = Math.PI * 0.75 + (i / max) * Math.PI * 1.5;
        ctx.fillText(String(i), cx + Math.cos(a) * 82, 135 + Math.sin(a) * 82);
      }
      ctx.font = '14px sans-serif';
      ctx.fillText(label, cx, 200);
      const a = Math.PI * 0.75 + frac * Math.PI * 1.5;
      ctx.strokeStyle = '#ff3b1f';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, 128);
      ctx.lineTo(cx + Math.cos(a) * 95, 128 + Math.sin(a) * 95);
      ctx.stroke();
    };
    dial(128, 'x1000 r/min', rpm / 8000, 8);
    dial(384, 'MPH', 0, 16);
    tex.needsUpdate = true;
  });
  return (
    <mesh rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

export function Cabin({
  v,
  settings,
  engineOn,
  showHeadliner = true,
  recaro = false,
}: {
  v: Vehicle;
  settings: ErgoSettings;
  engineOn: boolean;
  showHeadliner?: boolean;
  recaro?: boolean;
}) {
  const c = v.cabin;
  const cab = resolveCabin(c, settings);
  const dz = c.driverZ;
  const b = v.body;
  const innerHalf = b.greenhouseHalfWidthBottom - 0.03;
  const dashRear = c.clusterCenter[0] - 0.07;
  const dashBottom = cab.wheelCenter[1] - 0.3;
  const dashTop = b.beltHeight + 0.03;
  const sport = v.id === 'evoXFE';
  const stitch = v.id === 'evoXFE';
  const col = cab.column * (Math.PI / 180);
  const wheelR = cab.wheelR;
  const D = Math.PI / 180;
  const pa = cab.pedalAngle * D;
  const headlinerLen = c.headliner[0][0] - b.cabinRearX;
  const headlinerSlope = Math.atan2(c.headliner[0][1] - c.headliner[1][1], c.headliner[0][0] - c.headliner[1][0]);
  const pedal = (zOff: number, along: number, h = 0.07) => {
    const x = cab.heel[0] + Math.cos(pa) * along;
    const y = cab.heel[1] + Math.sin(pa) * along + 0.02;
    return <Box key={zOff} pos={[x + 0.02, y, dz + zOff]} size={[0.015, h, 0.06]} material={MAT.aluminum()} rot={[0, 0, pa - Math.PI / 2]} />;
  };

  return (
    <group>
      {/* floor & toe board */}
      <Box pos={[(cab.heel[0] + b.cabinRearX) / 2, c.floorY - 0.015, 0]} size={[cab.heel[0] - b.cabinRearX + 0.2, 0.03, innerHalf * 2]} material={MAT.interior()} />
      <Box pos={[cab.heel[0] + 0.25, c.floorY + 0.14, 0]} size={[0.03, 0.4, innerHalf * 2]} material={MAT.interior()} rot={[0, 0, -0.75]} />

      {/* dash */}
      <Box pos={[(dashRear + b.cowlX) / 2, (dashTop + dashBottom) / 2, 0]} size={[b.cowlX - dashRear, dashTop - dashBottom, innerHalf * 2]} material={MAT.interior()} />
      <Box pos={[c.clusterCenter[0] - 0.02, dashTop + 0.03, dz]} size={[0.2, 0.06, 0.36]} material={MAT.interior()} />
      <group position={[dashRear - 0.002, c.clusterCenter[1], dz]}>
        <ClusterFace engineOn={engineOn} idleRpm={v.engines[0].idleRpm} width={0.3} height={0.11} />
      </group>
      <Box pos={[dashRear - 0.02, c.clusterCenter[1] - 0.12, 0]} size={[0.02, 0.12, 0.2]} material={colorMat('#0d1a2a', 0.2, 0.2)} />

      {/* center console */}
      <Box pos={[(dashRear + cab.hPoint[0]) / 2, (c.floorY + cab.hPoint[1]) / 2, 0]} size={[dashRear - cab.hPoint[0] + 0.1, cab.hPoint[1] - c.floorY, 0.22]} material={MAT.interior()} />
      {v.drive.toLowerCase().includes('manual') && (
        <group position={[cab.hPoint[0] + 0.42, cab.hPoint[1], 0]}>
          <Cyl pos={[0, 0.1, 0]} radius={0.008} length={0.2} material={MAT.steel()} />
          <mesh position={[0, 0.21, 0]} material={MAT.blackPlastic()}>
            <sphereGeometry args={[0.025, 12, 12]} />
          </mesh>
        </group>
      )}

      {showHeadliner && (
      <group position={[(c.headliner[0][0] + b.cabinRearX) / 2, (c.headliner[0][1] + c.headliner[1][1]) / 2 + 0.005, 0]} rotation={[0, 0, headlinerSlope]}>
        <Box pos={[0, 0, 0]} size={[headlinerLen, 0.01, b.greenhouseHalfWidthTop * 2]} material={colorMat('#5b5d63', 0.95, 0)} />
      </group>
      )}

      {/* seats */}
      <Seat x={cab.hPoint[0]} y={cab.hPoint[1]} z={dz} tilt={cab.cushionTilt} recline={cab.recline} length={c.seatCushionLength} backHeight={c.seatBackHeight} sport={sport} recaro={recaro} stitch={stitch} />
      <Seat
        x={c.hPointMid[0]}
        y={c.hPointMid[1]}
        z={-dz}
        tilt={c.defaults.cushionTilt}
        recline={c.defaults.recline}
        length={c.seatCushionLength}
        backHeight={c.seatBackHeight}
        sport={sport}
        recaro={recaro}
        stitch={stitch}
      />
      {[-1, 1].map((s) => (
        <Box key={s} pos={[c.hPointMid[0] + 0.05, c.floorY + 0.02, dz + s * 0.18]} size={[0.5, 0.03, 0.03]} material={MAT.steel()} />
      ))}

      {/* steering column and wheel */}
      <mesh
        position={[(cab.columnPivot[0] + cab.wheelCenter[0]) / 2, (cab.columnPivot[1] + cab.wheelCenter[1]) / 2, dz]}
        rotation={[0, 0, Math.PI / 2 - col]}
        material={MAT.blackPlastic()}
      >
        <cylinderGeometry args={[0.035, 0.05, Math.hypot(cab.columnPivot[0] - cab.wheelCenter[0], cab.columnPivot[1] - cab.wheelCenter[1]), 16]} />
      </mesh>
      <group position={[cab.wheelCenter[0], cab.wheelCenter[1], dz]} rotation={[0, 0, -col]}>
        <group rotation={[0, -Math.PI / 2, 0]}>
          <mesh material={colorMat('#1a1a1c', 0.6, 0.1)} castShadow>
            <torusGeometry args={[wheelR, 0.017, 12, 48]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.blackPlastic()}>
            <cylinderGeometry args={[wheelR * 0.4, wheelR * 0.42, 0.06, 24]} />
          </mesh>
          <Box pos={[wheelR * 0.68, 0, 0]} size={[wheelR * 0.6, 0.04, 0.02]} material={MAT.blackPlastic()} />
          <Box pos={[-wheelR * 0.68, 0, 0]} size={[wheelR * 0.6, 0.04, 0.02]} material={MAT.blackPlastic()} />
          <Box pos={[0, -wheelR * 0.68, 0]} size={[0.05, wheelR * 0.6, 0.02]} material={MAT.blackPlastic()} />
          {sport && <Box pos={[0, wheelR, 0.01]} size={[0.02, 0.025, 0.04]} material={colorMat('#c3121c', 0.6, 0)} />}
        </group>
      </group>

      {/* pedals */}
      {pedal(0.12, 0.17, 0.12)}
      {pedal(-0.02, 0.22)}
      {v.drive.toLowerCase().includes('manual') && pedal(-0.16, 0.22)}
    </group>
  );
}
