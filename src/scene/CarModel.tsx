import { Component, type ReactNode, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { Build, Vec3, Vehicle, ViewId } from '../types';
import { useStore } from '../store';
import { VEHICLES } from '../data/vehicles';
import { getPart } from '../data/parts';
import { lightTint, meshVisuals, neonColor, rideHeight, stockTireDiameter, tintOpacity, wheelSetup } from '../data/derive';
import { ProceduralBody, type BodyClip } from './procedural/Body';
import { Wheel } from './procedural/Wheel';
import { Cabin } from './procedural/Cabin';
import { Mechanicals } from './procedural/Mechanicals';
import { PART_MESHES } from './partMeshes';
import type { PartCtx } from './partMeshes/types';
import { paintParams } from './materials';
import { Manikin, Sightlines } from '../ergo/Manikin';
import { useErgoResult } from '../ergo/useErgo';
import { LaborViews } from './LaborViews';

export const XRAY_VIEWS: ViewId[] = ['engineBay', 'underbody', 'drivetrain', 'trunk'];

export function bodyOffset(v: Vehicle, build: Build) {
  const ws = wheelSetup(v, build);
  const rh = rideHeight(build);
  const lift = (ws.tireDiameter - stockTireDiameter(v)) / 2;
  return { y: lift + (rh.front + rh.rear) / 2, pitch: Math.atan2(rh.front - rh.rear, v.dims.wheelbase), ws };
}

/* ---------- optional .glb override ---------- */

function useGlbUrl(id: string) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    const candidate = `${import.meta.env.BASE_URL}models/${id}.glb`;
    setUrl(null);
    fetch(candidate, { method: 'HEAD' })
      .then((r) => {
        const type = r.headers.get('content-type') ?? '';
        if (alive && r.ok && !type.includes('text/html')) setUrl(candidate);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [id]);
  return url;
}

class GlbBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function GltfBody({ url, build, tint, onAnchors }: { url: string; build: Build; tint: number; onAnchors: (a: Record<string, Vec3>) => void }) {
  const gltf = useGLTF(url);
  const scene = useMemo(() => gltf.scene.clone(true), [gltf]);
  const paintMat = useMemo(() => new THREE.MeshPhysicalMaterial(paintParams(build.paint.color, build.paint.finish)), [build.paint.color, build.paint.finish]);
  useEffect(() => {
    const anchors: Record<string, Vec3> = {};
    scene.traverse((o) => {
      if (o.name.startsWith('wheel_')) o.visible = false;
      if (o.name.startsWith('anchor_')) {
        const p = new THREE.Vector3();
        o.getWorldPosition(p);
        anchors[o.name.slice(7)] = [p.x, p.y, p.z];
      }
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mesh.material = mats.map((m) => {
        const n = (m.name || '').toLowerCase();
        if (n.includes('paint') || o.name.toLowerCase().startsWith('body')) return paintMat;
        if (n.includes('glass')) {
          const g = (m as THREE.MeshStandardMaterial).clone();
          g.transparent = true;
          g.opacity = tint;
          return g;
        }
        return m;
      }) as unknown as THREE.Material;
      if (Array.isArray(mesh.material) && mesh.material.length === 1) mesh.material = mesh.material[0];
    });
    onAnchors(anchors);
  }, [scene, paintMat, tint, onAnchors]);
  return <primitive object={scene} />;
}

/* ---------- neon underglow ---------- */

function Neon({ v, color }: { v: Vehicle; color: string }) {
  const len = v.dims.length * 0.8;
  const hw = v.dims.width / 2 - 0.12;
  const y = v.body.sill - 0.02;
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, y, s * hw]}>
          <boxGeometry args={[len, 0.015, 0.015]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
      {[-len / 2.6, 0, len / 2.6].map((x) => (
        <pointLight key={x} position={[x, Math.max(0.08, y - 0.05), 0]} color={color} intensity={1.6} distance={2.6} decay={1.6} />
      ))}
    </group>
  );
}

function NeonGlow({ v, color }: { v: Vehicle; color: string }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
      <planeGeometry args={[v.dims.length * 1.15, v.dims.width * 1.5]} />
      <meshBasicMaterial map={tex} color={color} transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
}

/* ---------- main ---------- */

export function CarModel() {
  const vehicleId = useStore((s) => s.vehicleId);
  const build = useStore((s) => s.builds[s.vehicleId]);
  const mode = useStore((s) => s.mode);
  const view = useStore((s) => s.view);
  const engineOn = useStore((s) => s.engineOn);
  const settings = useStore((s) => s.ergo[s.vehicleId]);
  const showSightlines = useStore((s) => s.showSightlines);
  const category = useStore((s) => s.category);
  const selectedPartId = useStore((s) => s.selectedPartId);
  const laborMode = useStore((s) => s.laborMode);
  const ergo = useErgoResult();

  const baseVehicle = VEHICLES[vehicleId];
  const [anchorOverrides, setAnchorOverrides] = useState<Record<string, Vec3>>({});
  useEffect(() => setAnchorOverrides({}), [vehicleId]);
  const v = useMemo(() => ({ ...baseVehicle, anchors: { ...baseVehicle.anchors, ...anchorOverrides } }), [baseVehicle, anchorOverrides]);
  const glbUrl = useGlbUrl(vehicleId);

  const { y: yOff, pitch, ws } = bodyOffset(v, build);
  const laborCutaway = mode === 'garage' && !!selectedPartId && laborMode === 'cutaway';
  const xray = XRAY_VIEWS.includes(view) || laborCutaway || (mode === 'ergo' && view === 'ergoSide');
  const cutaway = mode === 'ergo' || view === 'interior';
  const inspectingSeats = view === 'interior' && getPart(selectedPartId ?? undefined)?.slot === 'seats';
  const firstPerson = (view === 'driverEye' || view === 'interior') && !inspectingSeats;

  const clip: BodyClip | null = useMemo(() => {
    if (!cutaway) return null;
    const b = v.body;
    const zi = b.greenhouseHalfWidthBottom - 0.02;
    const box = (yPlane: THREE.Plane) => [
      new THREE.Plane(new THREE.Vector3(1, 0, 0), -b.cowlX),
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), b.cabinRearX),
      new THREE.Plane(new THREE.Vector3(0, 0, -1), -zi),
      new THREE.Plane(new THREE.Vector3(0, 0, 1), -zi),
      yPlane,
    ];
    return {
      lower: box(new THREE.Plane(new THREE.Vector3(0, -1, 0), b.beltHeight - 0.03 + yOff)),
      glass: box(new THREE.Plane(new THREE.Vector3(0, 1, 0), -(b.beltHeight - 0.005 + yOff))),
    };
  }, [cutaway, v, yOff]);

  const bodyRef = useRef<THREE.Group>(null);
  const liftRef = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 6);
    if (bodyRef.current) {
      bodyRef.current.position.y += (yOff - bodyRef.current.position.y) * k;
      bodyRef.current.rotation.z += (pitch - bodyRef.current.rotation.z) * k;
    }
    if (liftRef.current) {
      const target = view === 'underbody' ? 1.6 : 0;
      liftRef.current.position.y += (target - liftRef.current.position.y) * (1 - Math.exp(-dt * 3));
    }
  });

  const ids = new Set(Object.values(build.parts));
  const slots = new Set(Object.keys(build.parts));
  const ctx: PartCtx = {
    build,
    wheel: ws,
    engineOn,
    has: (id) => ids.has(id),
    hasSlot: (s) => slots.has(s),
    highlight: view === 'drivetrain' || category === 'Drivetrain',
  };
  const neon = neonColor(build);
  const tint = tintOpacity(build);
  const R = ws.tireDiameter / 2;
  const wb = v.dims.wheelbase / 2;
  const steer = mode === 'garage' && (view === 'front34' || view === 'rear34' || view === 'side') ? 0.2 : 0;
  const caliper = v.id === 'evoXFE' || v.id === 'traverseRs' ? '#c3121c' : '#8a8d92';

  const procedural = (
    <ProceduralBody v={v} paint={build.paint} tint={tint} lightTintColor={lightTint(build)} xray={xray} clip={clip} />
  );

  return (
    <group ref={liftRef}>
      <group ref={bodyRef}>
        {glbUrl && !xray ? (
          <GlbBoundary fallback={procedural}>
            <Suspense fallback={procedural}>
              <GltfBody url={glbUrl} build={build} tint={tint} onAnchors={setAnchorOverrides} />
            </Suspense>
          </GlbBoundary>
        ) : (
          procedural
        )}
        <Mechanicals v={v} />
        <Cabin v={v} settings={settings} engineOn={engineOn} showHeadliner={!XRAY_VIEWS.includes(view)} recaro={build.parts.seats === 'evo-recaro-leather-heated'} />
        {meshVisuals(build).map(({ partId, mesh, params }) => {
          const M = PART_MESHES[mesh];
          return M ? <M key={`${partId}:${mesh}`} v={v} params={params} ctx={ctx} /> : null;
        })}
        {neon && <Neon v={v} color={neon} />}
        {mode === 'ergo' && (
          <>
            <Manikin result={ergo} firstPerson={firstPerson} />
            {showSightlines && view === 'ergoSide' && <Sightlines v={v} result={ergo} />}
          </>
        )}
      </group>
      {[wb, -wb].map((x) =>
        ([-1, 1] as const).map((s) => (
          <group key={`${x}${s}`} position={[x, R, s * (x > 0 ? v.dims.trackFront : v.dims.trackRear) / 2]} rotation={[0, x > 0 ? steer : 0, 0]}>
            <Wheel setup={ws} side={s} caliperColor={caliper} />
          </group>
        )),
      )}
      {neon && view !== 'underbody' && <NeonGlow v={v} color={neon} />}
      {mode === 'garage' && selectedPartId && <LaborViews v={v} />}
    </group>
  );
}
