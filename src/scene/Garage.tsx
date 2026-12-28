import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store';
import { CarModel } from './CarModel';
import { CameraRig } from './CameraRig';

const SHOWROOM_VIEWS = new Set(['front34', 'rear34', 'side']);

function Turntable() {
  const group = useRef<THREE.Group>(null);
  const turntable = useStore((s) => s.turntable);
  const view = useStore((s) => s.view);
  const mode = useStore((s) => s.mode);
  const spinning = turntable && mode === 'garage' && SHOWROOM_VIEWS.has(view);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    if (spinning) g.rotation.y += dt * 0.18;
    else {
      const target = Math.round(g.rotation.y / (Math.PI * 2)) * Math.PI * 2;
      g.rotation.y += (target - g.rotation.y) * (1 - Math.exp(-dt * 4));
    }
  });
  return (
    <group ref={group}>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <cylinderGeometry args={[3.7, 3.7, 0.04, 96]} />
        <meshStandardMaterial color="#16181d" roughness={0.35} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.62, 3.7, 96]} />
        <meshBasicMaterial color="#b6ff00" toneMapped={false} />
      </mesh>
      <CarModel />
    </group>
  );
}

function NeonTubes() {
  const tubes: { pos: [number, number, number]; rot: [number, number, number]; len: number; color: string }[] = [
    { pos: [0, 4.2, -9], rot: [0, 0, Math.PI / 2], len: 16, color: '#00e5ff' },
    { pos: [0, 3.6, -9], rot: [0, 0, Math.PI / 2], len: 12, color: '#b6ff00' },
    { pos: [-9, 4.2, 0], rot: [Math.PI / 2, 0, 0], len: 16, color: '#b6ff00' },
    { pos: [9, 4.2, 0], rot: [Math.PI / 2, 0, 0], len: 16, color: '#00e5ff' },
    { pos: [0, 4.2, 9], rot: [0, 0, Math.PI / 2], len: 16, color: '#ff2fa0' },
  ];
  return (
    <group>
      {tubes.map((t, i) => (
        <mesh key={i} position={t.pos} rotation={t.rot}>
          <cylinderGeometry args={[0.04, 0.04, t.len, 8]} />
          <meshBasicMaterial color={t.color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export function Garage() {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [5, 2, -5], fov: 38, near: 0.02, far: 100 }}
      gl={{ antialias: true, localClippingEnabled: true, toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
    >
      <color attach="background" args={['#05070c']} />
      <fog attach="fog" args={['#05070c', 12, 30]} />
      <ambientLight intensity={0.25} />
      <spotLight position={[4, 8, -3]} angle={0.5} penumbra={0.6} intensity={120} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} />
      <spotLight position={[-5, 6, 4]} angle={0.6} penumbra={0.8} intensity={60} color="#9fdcff" />
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={2.2} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 2, 1]} />
        <Lightformer intensity={1.4} position={[-6, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[10, 1.2, 1]} color="#b6ff00" />
        <Lightformer intensity={1.4} position={[6, 2, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[10, 1.2, 1]} color="#00e5ff" />
        <Lightformer intensity={1} position={[0, 1.5, 7]} scale={[10, 1, 1]} color="#ffffff" />
        <Lightformer intensity={0.8} position={[0, 1.5, -7]} rotation={[0, Math.PI, 0]} scale={[10, 1, 1]} color="#ff2fa0" />
      </Environment>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <MeshReflectorMaterial
          blur={[300, 80]}
          resolution={1024}
          mixBlur={1}
          mixStrength={18}
          roughness={0.9}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0b0d12"
          metalness={0.6}
          mirror={0.4}
        />
      </mesh>
      <gridHelper args={[60, 60, '#14303a', '#0c1a20']} position={[0, -0.035, 0]} />
      <NeonTubes />
      <Turntable />
      <ContactShadows position={[0, 0.002, 0]} opacity={0.6} scale={12} blur={2.4} far={3} />
      <CameraRig />
    </Canvas>
  );
}
