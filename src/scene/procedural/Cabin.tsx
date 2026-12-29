import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ErgoSettings, Vehicle } from '../../types';
import { resolveCabin } from '../../ergo/kinematics';
import { MAT, colorMat } from '../materials';
import { Box, Cyl } from '../primitives';

function Seat({ x, y, z, tilt, recline, length, backHeight, sport }: { x: number; y: number; z: number; tilt: number; recline: number; length: number; backHeight: number; sport: boolean }) {
  const D = Math.PI / 180;
  return (
    <group position={[x, y, z]}>
      <group rotation={[0, 0, tilt * D]}>
        <Box pos={[length / 2 - 0.12, -0.14, 0]} size={[length, 0.12, 0.5]} material={MAT.seat()} />
        {sport && (
          <>
            <Box pos={[length / 2 - 0.12, -0.08, 0.22]} size={[length * 0.9, 0.1, 0.07]} material={MAT.seatAccent()} />
            <Box pos={[length / 2 - 0.12, -0.08, -0.22]} size={[length * 0.9, 0.1, 0.07]} material={MAT.seatAccent()} />
          </>
        )}
      </group>
      <group rotation={[0, 0, recline * D]}>
        <Box pos={[-0.17, backHeight / 2 - 0.12, 0]} size={[0.12, backHeight, 0.5]} material={MAT.seat()} />
        {sport && (
          <>
            <Box pos={[-0.12, backHeight / 2 - 0.15, 0.23]} size={[0.12, backHeight * 0.8, 0.07]} material={MAT.seatAccent()} />
            <Box pos={[-0.12, backHeight / 2 - 0.15, -0.23]} size={[0.12, backHeight * 0.8, 0.07]} material={MAT.seatAccent()} />
          </>
        )}
        <Box pos={[-0.17, backHeight - 0.02, 0]} size={[0.1, 0.2, 0.28]} material={MAT.seat()} />
      </group>
    </group>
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

export function Cabin({ v, settings, engineOn, showHeadliner = true }: { v: Vehicle; settings: ErgoSettings; engineOn: boolean; showHeadliner?: boolean }) {
  const c = v.cabin;
  const cab = resolveCabin(c, settings);
  const dz = c.driverZ;
  const b = v.body;
  const innerHalf = b.greenhouseHalfWidthBottom - 0.03;
  const dashRear = c.clusterCenter[0] - 0.07;
  const dashBottom = cab.wheelCenter[1] - 0.3;
  const dashTop = b.beltHeight + 0.03;
  const sport = v.id === 'evoXFE';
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
      <Seat x={cab.hPoint[0]} y={cab.hPoint[1]} z={dz} tilt={cab.cushionTilt} recline={cab.recline} length={c.seatCushionLength} backHeight={c.seatBackHeight} sport={sport} />
      <Seat
        x={c.hPointMid[0]}
        y={c.hPointMid[1]}
        z={-dz}
        tilt={c.defaults.cushionTilt}
        recline={c.defaults.recline}
        length={c.seatCushionLength}
        backHeight={c.seatBackHeight}
        sport={sport}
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
