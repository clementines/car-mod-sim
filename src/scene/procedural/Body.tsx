import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Edges } from '@react-three/drei';
import type { PaintState, Vec2, Vec3, Vehicle } from '../../types';
import { stockTireDiameter } from '../../data/derive';
import { MAT, emissiveMat, paintParams } from '../materials';
import { Beam, Box } from '../primitives';
import { type Arch, arcPoints, bottomEdge, deform, extrudeSymmetric, finish, shapeFrom, smoothstep } from './geometry';

export interface BodyClip {
  lower: THREE.Plane[];
  glass: THREE.Plane[];
}

interface Props {
  v: Vehicle;
  paint: PaintState;
  tint: number;
  lightTintColor: string | null;
  xray: boolean;
  clip: BodyClip | null;
}

const GHOST = new THREE.MeshStandardMaterial({ color: '#6fd0ff', transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide });
const GHOST_GLASS = new THREE.MeshStandardMaterial({ color: '#6fd0ff', transparent: true, opacity: 0.04, depthWrite: false, side: THREE.DoubleSide });

function useArches(v: Vehicle): Arch[] {
  return useMemo(() => {
    const r = stockTireDiameter(v) / 2;
    return [
      { x: v.dims.wheelbase / 2, cy: r, r: v.body.archRadius },
      { x: -v.dims.wheelbase / 2, cy: r, r: v.body.archRadius },
    ];
  }, [v]);
}

function lowerBodyGeometry(v: Vehicle, arches: Arch[]) {
  const b = v.body;
  const first = b.lowerTop[0];
  const last = b.lowerTop[b.lowerTop.length - 1];
  const pts = [...bottomEdge(last[0], first[0], b.sill, arches), ...b.lowerTop];
  const g = extrudeSymmetric(shapeFrom(pts), v.dims.width / 2, 0.06);
  bodyDeform(g, v, ...bodyExtent(v));
  return finish(g);
}

function bodyExtent(v: Vehicle): [number, number] {
  const b = v.body;
  return [b.lowerTop[0][0], b.bed ? b.bed.rearX : b.lowerTop[b.lowerTop.length - 1][0]];
}

function planScale(v: Vehicle, xFront: number, xRear: number, x: number, y: number) {
  const b = v.body;
  const xc = (xFront + xRear) / 2;
  const half = (xFront - xRear) / 2;
  const corner = b.style === 'truck' ? 0.07 : 0.15;
  const t = smoothstep(half * 0.55, half * 1.01, Math.abs(x - xc));
  let s = 1 - corner * t ** 1.6;
  s *= 1 - 0.05 * smoothstep(b.beltHeight - 0.2, b.beltHeight + 0.03, y);
  s *= 1 - 0.035 * (1 - smoothstep(b.sill, b.sill + 0.14, y));
  return s;
}

function bodyDeform(g: THREE.BufferGeometry, v: Vehicle, xFront: number, xRear: number) {
  const b = v.body;
  const hw = v.dims.width / 2;
  deform(g, (p) => {
    p.y -= 0.035 * (p.z / hw) ** 2 * smoothstep(b.beltHeight - 0.3, b.beltHeight - 0.05, p.y);
    p.z *= planScale(v, xFront, xRear, p.x, p.y);
  });
}

function greenhouseHalfWidth(v: Vehicle, y: number) {
  const b = v.body;
  const yTop = Math.max(...b.greenhouse.map((p) => p[1]));
  return THREE.MathUtils.lerp(b.greenhouseHalfWidthBottom, b.greenhouseHalfWidthTop, smoothstep(b.beltHeight, yTop, y));
}

function greenhouseGeometry(v: Vehicle) {
  const b = v.body;
  const g = extrudeSymmetric(shapeFrom(b.greenhouse), b.greenhouseHalfWidthBottom, 0.03);
  deform(g, (p) => {
    const k = greenhouseHalfWidth(v, p.y) / b.greenhouseHalfWidthBottom;
    p.z *= k;
  });
  return finish(g, Math.PI / 4);
}

function roofGeometry(v: Vehicle) {
  const b = v.body;
  const yTop = Math.max(...b.greenhouse.map((p) => p[1]));
  const top = b.greenhouse.filter((p) => p[1] >= yTop - 0.05).sort((p, q) => q[0] - p[0]);
  const pts: Vec2[] = [...top.map(([x, y]) => [x, y + 0.008] as Vec2), ...[...top].reverse().map(([x, y]) => [x, y - 0.025] as Vec2)];
  const hw = b.greenhouseHalfWidthTop + 0.015;
  const g = extrudeSymmetric(shapeFrom(pts), hw, 0.015, 2);
  deform(g, (p) => {
    p.y += 0.012 * (1 - Math.min(1, (p.z / hw) ** 2));
  });
  return finish(g);
}

function claddingGeometry(v: Vehicle, arches: Arch[]) {
  const b = v.body;
  const ch = b.claddingHeight!;
  const frontX = b.lowerTop[0][0];
  const rearX = b.lowerTop[b.lowerTop.length - 1][0];
  const [front, rear] = [...arches].sort((p, q) => q.x - p.x);
  const thetaC = (a: Arch) => Math.asin(Math.min(0.99, (ch - a.cy) / a.r));
  const alpha = (a: Arch) => Math.asin(Math.max(-0.99, (b.sill - a.cy) / a.r));
  const pieces: Vec2[][] = [
    [[rearX, b.sill], ...arcPoints(rear.x, rear.cy, rear.r, Math.PI - alpha(rear), Math.PI - thetaC(rear), 10), [rearX, ch]],
    [...arcPoints(rear.x, rear.cy, rear.r, thetaC(rear), alpha(rear), 10), ...arcPoints(front.x, front.cy, front.r, Math.PI - alpha(front), Math.PI - thetaC(front), 10)],
    [...arcPoints(front.x, front.cy, front.r, thetaC(front), alpha(front), 10), [frontX, b.sill], [frontX, ch]],
  ];
  const geoms = pieces.map((pts) => {
    const g = extrudeSymmetric(shapeFrom(pts), v.dims.width / 2 + 0.012, 0.04, 2);
    bodyDeform(g, v, frontX, rearX);
    return finish(g);
  });
  const flareGeoms = arches.map((a) => {
    const al = alpha(a);
    const outer = arcPoints(a.x, a.cy, a.r + 0.075, al, Math.PI - al, 20);
    const inner = arcPoints(a.x, a.cy, a.r - 0.005, Math.PI - al, al, 20);
    return shapeFrom([...outer, ...inner]);
  });
  return { geoms, flareGeoms };
}

function wellLinerGeometry(r: number, depth: number) {
  const g = new THREE.CylinderGeometry(r, r, depth, 24, 1, true, Math.PI / 2, Math.PI);
  g.rotateX(Math.PI / 2);
  return g;
}

export function ProceduralBody({ v, paint, tint, lightTintColor, xray, clip }: Props) {
  const b = v.body;
  const arches = useArches(v);
  const halfW = v.dims.width / 2;

  const lowerGeom = useMemo(() => lowerBodyGeometry(v, arches), [v, arches]);
  const glassGeom = useMemo(() => greenhouseGeometry(v), [v]);
  const roofGeom = useMemo(() => roofGeometry(v), [v]);
  const cladding = useMemo(() => (b.claddingHeight ? claddingGeometry(v, arches) : null), [v, arches, b.claddingHeight]);
  const linerGeom = useMemo(() => wellLinerGeometry(b.archRadius - 0.01, 0.42), [b.archRadius]);

  const bedGeoms = useMemo(() => {
    if (!b.bed) return null;
    const bed = b.bed;
    const rear = arches.find((a) => a.x < 0)!;
    const pts = [...bottomEdge(bed.rearX, bed.frontX, bed.bottom, [rear]), [bed.frontX, bed.railHeight] as Vec2, [bed.rearX, bed.railHeight] as Vec2];
    const wall = extrudeSymmetric(shapeFrom(pts), bed.wallThickness / 2, 0.02, 2);
    return { wall: finish(wall) };
  }, [b.bed, arches]);

  const paintMat = useMemo(() => new THREE.MeshPhysicalMaterial(paintParams(paint.color, paint.finish)), [paint.color, paint.finish]);
  const roofMat = useMemo(
    () => (paint.roofColor ? new THREE.MeshPhysicalMaterial(paintParams(paint.roofColor, 'gloss')) : paintMat),
    [paint.roofColor, paintMat],
  );
  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#0d1724',
        roughness: 0.04,
        metalness: 0.15,
        clearcoat: 1,
        envMapIntensity: 1.6,
        transparent: true,
        opacity: tint,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [tint],
  );
  const claddingMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1d1e20', roughness: 0.85, metalness: 0.05 }), []);
  const cutawayGhost = useMemo(() => GHOST.clone(), []);
  const cutawayGhostGlass = useMemo(() => GHOST_GLASS.clone(), []);

  useEffect(() => {
    for (const m of [paintMat, cutawayGhost]) {
      m.clippingPlanes = clip ? clip.lower : null;
      m.clipIntersection = true;
      m.needsUpdate = true;
    }
    for (const m of [glassMat, cutawayGhostGlass]) {
      m.clippingPlanes = clip ? clip.glass : null;
      m.clipIntersection = true;
      m.needsUpdate = true;
    }
  }, [clip, paintMat, glassMat, cutawayGhost, cutawayGhostGlass]);

  const bodyMat = xray ? cutawayGhost : paintMat;
  const topMat = xray ? GHOST : roofMat;
  const trim = xray ? GHOST : MAT.blackPlastic();
  const pillarMat = xray ? GHOST : paint.roofColor ? roofMat : MAT.blackPlastic();

  const headColor = lightTintColor ?? '#e8f0ff';
  const headMat = emissiveMat(headColor, lightTintColor === '#2a2a2e' ? 0.4 : 1.6);
  const tailMat = emissiveMat(lightTintColor === '#2a2a2e' ? '#5a0a0a' : '#ff1a1a', 1.2);

  const pillars = Object.values(b.pillars).filter(Boolean) as [Vec2, Vec2][];
  const sides = [-1, 1];
  const [xF, xR] = bodyExtent(v);
  const lightZ = (pos: Vec3, size: Vec3) => planScale(v, xF, xR, pos[0], pos[1]) * (pos[2] + size[2] / 2) - size[2] / 2;
  const headZ = lightZ(b.headlights.pos, b.headlights.size);
  const tailZ = lightZ(b.taillights.pos, b.taillights.size);

  return (
    <group>
      <mesh geometry={lowerGeom} material={bodyMat} castShadow receiveShadow>
        {xray && <Edges threshold={28} color="#7fe3ff" />}
      </mesh>
      <mesh geometry={glassGeom} material={xray ? cutawayGhostGlass : glassMat} />
      <mesh geometry={roofGeom} material={topMat} castShadow />

      {pillars.map(([p1, p2], i) =>
        sides.map((s) => {
          const a: Vec3 = [p1[0], p1[1], s * (greenhouseHalfWidth(v, p1[1]) + 0.012)];
          const c: Vec3 = [p2[0], p2[1], s * (greenhouseHalfWidth(v, p2[1]) + 0.012)];
          return <Beam key={`${i}${s}`} a={a} b={c} thickness={i === 0 ? 0.075 : 0.09} depth={0.03} material={pillarMat} />;
        }),
      )}

      {/* wheel well liners */}
      {!xray &&
        arches.map((a) =>
          sides.map((s) => (
            <mesh key={`${a.x}${s}`} geometry={linerGeom} material={MAT.wellLiner()} position={[a.x, a.cy, s * (halfW - 0.24)]} />
          )),
        )}

      {/* lights, grille, mirrors */}
      {sides.map((s) => (
        <group key={s}>
          <Box pos={[b.headlights.pos[0], b.headlights.pos[1], s * headZ]} size={b.headlights.size} material={headMat} />
          <Box pos={[b.taillights.pos[0], b.taillights.pos[1], s * tailZ]} size={b.taillights.size} material={tailMat} />
          <Box pos={[b.mirror[0], b.mirror[1], s * b.mirror[2]]} size={[0.14, 0.11, 0.16]} material={xray ? GHOST : paintMat} />
          <Box pos={[b.mirror[0] + 0.02, b.mirror[1] - 0.04, s * (b.mirror[2] - 0.09)]} size={[0.06, 0.03, 0.1]} material={trim} />
        </group>
      ))}
      <Box pos={b.grille.pos} size={b.grille.size} material={v.body.style === 'truck' && !xray ? MAT.chrome() : trim} />
      {v.body.style === 'truck' && <Box pos={[b.grille.pos[0] + 0.01, b.grille.pos[1], 0]} size={[0.05, b.grille.size[1] * 0.8, b.grille.size[2] * 0.92]} material={trim} />}

      {v.id === 'evoXFE' && (
        <group>
          <Box pos={[1.6, 0.845, 0]} size={[0.32, 0.02, 0.36]} material={trim} rot={[0, 0, -0.12]} />
          <Box pos={[1.75, 0.83, 0.42]} size={[0.22, 0.02, 0.12]} material={trim} rot={[0, 0, -0.12]} />
          <Box pos={[1.75, 0.83, -0.42]} size={[0.22, 0.02, 0.12]} material={trim} rot={[0, 0, -0.12]} />
          <Box pos={[2.27, 0.27, 0]} size={[0.12, 0.05, 1.5]} material={trim} />
          <Box pos={[-2.16, 0.33, 0]} size={[0.12, 0.12, 1.3]} material={trim} />
        </group>
      )}

      {v.body.style === 'truck' && (
        <group>
          <Box pos={[2.78, 0.62, 0]} size={[0.16, 0.3, v.dims.width - 0.06]} material={xray ? GHOST : MAT.chrome()} />
          <Box pos={[-3.04, 0.66, 0]} size={[0.14, 0.18, v.dims.width - 0.1]} material={xray ? GHOST : MAT.chrome()} />
        </group>
      )}

      {(v.body.style === 'hatch' || v.body.style === 'wagon') && (
        <group>
          <Box pos={[b.grille.pos[0] + 0.01, b.grille.pos[1] + 0.02, 0]} size={[0.02, 0.025, b.grille.size[2] * 0.92]} material={xray ? GHOST : MAT.chrome()} />
          <Box pos={[Math.min(...b.lowerTop.map((p) => p[0])) + 0.04, 0.28, 0]} size={[0.08, 0.06, 1.35]} material={trim} />
        </group>
      )}

      {cladding && (
        <group>
          {cladding.geoms.map((g, i) => (
            <mesh key={i} geometry={g} material={xray ? GHOST : claddingMat} castShadow />
          ))}
          {cladding.flareGeoms.map((shape, i) =>
            sides.map((s) => (
              <mesh key={`${i}${s}`} position={[0, 0, s > 0 ? halfW - 0.035 : -halfW - 0.005]} material={xray ? GHOST : claddingMat} castShadow>
                <extrudeGeometry args={[shape, { depth: 0.04, bevelEnabled: false, curveSegments: 12 }]} />
              </mesh>
            )),
          )}
        </group>
      )}

      {b.bed && bedGeoms && (
        <group>
          {sides.map((s) => (
            <mesh key={s} geometry={bedGeoms.wall} material={bodyMat} position={[0, 0, s * (halfW - b.bed!.wallThickness / 2 - 0.02)]} castShadow />
          ))}
          {sides.map((s) => (
            <Box
              key={`cap${s}`}
              pos={[(b.bed!.frontX + b.bed!.rearX) / 2, b.bed!.railHeight + 0.012, s * (halfW - b.bed!.wallThickness / 2 - 0.02)]}
              size={[b.bed!.frontX - b.bed!.rearX, 0.025, b.bed!.wallThickness + 0.02]}
              material={trim}
            />
          ))}
          <Box
            pos={[(b.bed.frontX + b.bed.rearX) / 2, b.bed.floorHeight, 0]}
            size={[b.bed.frontX - b.bed.rearX, 0.04, v.dims.width - 2 * b.bed.wallThickness - 0.04]}
            material={xray ? GHOST : MAT.blackPlastic()}
          />
          <Box
            pos={[b.bed.frontX - 0.04, (b.bed.floorHeight + b.bed.railHeight) / 2, 0]}
            size={[0.08, b.bed.railHeight - b.bed.floorHeight, v.dims.width - 0.08]}
            material={bodyMat}
          />
          <Box
            pos={[b.bed.rearX + 0.03, (b.bed.bottom + 0.02 + b.bed.railHeight) / 2, 0]}
            size={[0.07, b.bed.railHeight - b.bed.bottom - 0.02, v.dims.width - 0.06]}
            material={bodyMat}
          />
        </group>
      )}
    </group>
  );
}
