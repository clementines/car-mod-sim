import { Html } from '@react-three/drei';
import type { ServiceProcedure, Vehicle } from '../types';
import { useStore } from '../store';
import { procedureFor } from '../data/service/procedures';
import { getPart } from '../data/parts';

function anchorOf(v: Vehicle, proc: ServiceProcedure, slot: string): [number, number, number] {
  const a = v.anchors;
  if (proc.accessView === 'clutch') return a.clutch ?? a.transmission ?? [1, 0.5, -0.3];
  if (proc.accessView === 'filter') return a.dpf ?? a.exhaustStart ?? [0.5, 0.25, 0.1];
  if (proc.accessView === 'catback') return a.muffler ?? a.exhaustStart ?? [-1.4, 0.3, 0.2];
  if (proc.accessView === 'wheel' || proc.accessView === 'suspension') return [v.dims.wheelbase / 2, 0.35, v.dims.trackFront / 2];
  if (proc.accessView === 'engine') return a.engine ?? [1.3, 0.6, 0];
  if (slot === 'seats') return [v.cabin.hPointMid[0], v.cabin.hPointMid[1] + 0.12, v.cabin.driverZ];
  if (proc.accessView === 'cabin') return a.dashTop ?? [0.5, 1, -0.2];
  return [0, 0.6, 0];
}

export function LaborViews({ v }: { v: Vehicle }) {
  const vehicleId = useStore((s) => s.vehicleId);
  const partId = useStore((s) => s.selectedPartId);
  const laborMode = useStore((s) => s.laborMode);
  const proc = partId ? procedureFor(vehicleId, partId) : undefined;
  const part = getPart(partId ?? undefined);
  if (!proc || !part) return null;

  const origin = anchorOf(v, proc, part.slot);
  const axis = proc.removalAxis;
  const pieces = proc.orderAvailable ? proc.pieces : [{ callout: 0, name: part.name }];

  if (laborMode === 'exploded') {
    return (
      <group>
        {pieces.map((piece, i) => {
          const spread = proc.orderAvailable ? 0.28 : 0.32;
          const pos: [number, number, number] = [
            origin[0] + axis[0] * spread * (i + 1),
            origin[1] + axis[1] * spread * (i + 1) + (i % 2) * 0.08,
            origin[2] + axis[2] * spread * (i + 1),
          ];
          return (
            <group key={`${piece.callout}-${piece.name}`} position={pos}>
              <mesh>
                <boxGeometry args={[0.12, 0.08, 0.08]} />
                <meshStandardMaterial color={proc.orderAvailable ? '#d8e6ee' : '#7d8d99'} metalness={0.4} roughness={0.45} />
              </mesh>
              <Html distanceFactor={8} position={[0, 0.12 + (i % 3) * 0.08, 0]} center>
                <div className="labor-callout" title={piece.name}>
                  <b>{proc.orderAvailable ? piece.callout : '—'}</b>
                  <span>{piece.name}</span>
                </div>
              </Html>
            </group>
          );
        })}
        {!proc.orderAvailable && (
          <Html position={[origin[0], origin[1] + 0.35, origin[2]]} center>
            <div className="labor-callout warn">Order unavailable</div>
          </Html>
        )}
      </group>
    );
  }

  const labels = proc.accessParts.filter((p) => p.source).map((p) => p.text);
  return (
    <group>
      <mesh position={origin}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color="#b6ff00" toneMapped={false} />
      </mesh>
      {proc.accessView === 'clutch' && (
        <mesh position={[origin[0], origin[1], origin[2] - 0.18]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.28, 24]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}
      {proc.accessView === 'catback' && (
        <mesh position={[origin[0] + 0.35, origin[1], origin[2]]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.8, 12]} />
          <meshBasicMaterial color="#ffb020" transparent opacity={0.7} depthWrite={false} />
        </mesh>
      )}
      {proc.accessView === 'filter' && (
        <mesh position={[origin[0], origin[1] - 0.08, origin[2]]}>
          <boxGeometry args={[0.42, 0.04, 0.28]} />
          <meshBasicMaterial color="#ff2fa0" transparent opacity={0.35} depthWrite={false} />
        </mesh>
      )}
      {proc.accessView === 'wheel' && (
        <mesh position={origin} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.28, 0.025, 10, 28]} />
          <meshBasicMaterial color="#b6ff00" toneMapped={false} />
        </mesh>
      )}
      <Html position={[origin[0], origin[1] + 0.28, origin[2]]} center>
        <div className="labor-callout">
          <b>{proc.accessView}</b>
          <span>{labels.length ? labels.join(' · ') : 'Access parts unavailable'}</span>
        </div>
      </Html>
    </group>
  );
}
