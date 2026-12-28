import type { Vehicle } from '../types';
import type { ErgoResult } from './kinematics';

const STATUS_COLOR = { good: '#39ff14', fair: '#ffb020', poor: '#ff3b3b' };

/** 2D side-view package drawing: body outline, seat, wheel, manikin and sightlines. */
export function SideViewSvg({ v, result, height = 210, showLabels = true }: { v: Vehicle; result: ErgoResult; height?: number; showLabels?: boolean }) {
  const P = result.posture;
  const cab = P.cabin;
  const x0 = cab.hPoint[0] - 1.05;
  const x1 = cab.heel[0] + 1.25;
  const yTop = Math.max(...v.body.greenhouse.map((p) => p[1])) + 0.1;
  const y0 = Math.max(0, v.cabin.floorY - 0.35);
  const w = x1 - x0;
  const h = yTop - y0;
  const X = (x: number) => x - x0;
  const Y = (y: number) => yTop - y;
  const pt = (p: { x: number; y: number }) => `${X(p.x)},${Y(p.y)}`;
  const poly = (pts: [number, number][]) => pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
  const statusOf = (id: string) => result.metrics.find((m) => m.id === id)?.status ?? 'good';
  const R = 1;
  const wc = cab.wheelCenter;
  const up = cab.wheelUp;
  const r = cab.wheelR;
  const eye = P.eye;
  const down = result.metrics.find((m) => m.id === 'downVision')?.value ?? 5;
  const upAng = result.metrics.find((m) => m.id === 'upVision')?.value ?? 10;
  const ray = (deg: number, len: number) => `${X(eye.x)},${Y(eye.y)} ${X(eye.x + len * Math.cos((deg * Math.PI) / 180))},${Y(eye.y + len * Math.sin((deg * Math.PI) / 180))}`;
  const seatD = (cab.cushionTilt * Math.PI) / 180;
  const backD = (cab.recline * Math.PI) / 180;
  const H = cab.hPoint;

  return (
    <svg className="side-svg" viewBox={`0 0 ${w} ${h}`} style={{ height }} preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id={`clip-${v.id}`}>
          <rect x={0} y={0} width={w} height={h} />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip-${v.id})`} strokeLinejoin="round" strokeLinecap="round">
        <polyline points={poly(v.body.lowerTop)} fill="none" stroke="#2c6f86" strokeWidth={0.012} />
        <polygon points={poly(v.body.greenhouse)} fill="rgba(0,229,255,0.05)" stroke="#2c6f86" strokeWidth={0.012} />
        <line x1={X(v.cabin.headliner[0][0])} y1={Y(v.cabin.headliner[0][1])} x2={X(v.cabin.headliner[1][0])} y2={Y(v.cabin.headliner[1][1])} stroke="#4c5a66" strokeWidth={0.01} />
        <line x1={0} y1={Y(v.cabin.floorY)} x2={w} y2={Y(v.cabin.floorY)} stroke="#33404a" strokeWidth={0.01} />
        <polyline points={ray(-down, 6)} fill="none" stroke={STATUS_COLOR[statusOf('downVision')]} strokeWidth={0.006} strokeDasharray="0.03 0.02" />
        <polyline points={ray(upAng, 3)} fill="none" stroke={STATUS_COLOR[statusOf('upVision')]} strokeWidth={0.006} strokeDasharray="0.03 0.02" />
        <line x1={X(eye.x)} y1={Y(eye.y)} x2={X(v.cabin.clusterCenter[0])} y2={Y(v.cabin.clusterCenter[1])} stroke={STATUS_COLOR[statusOf('clusterView')]} strokeWidth={0.005} />
        {/* seat */}
        <line
          x1={X(H[0] - 0.12)}
          y1={Y(H[1] - 0.09)}
          x2={X(H[0] - 0.12 + v.cabin.seatCushionLength * Math.cos(seatD))}
          y2={Y(H[1] - 0.09 + v.cabin.seatCushionLength * Math.sin(seatD))}
          stroke="#555b66"
          strokeWidth={0.06}
        />
        <line x1={X(H[0] - 0.13)} y1={Y(H[1] - 0.1)} x2={X(H[0] - 0.13 - 0.75 * Math.sin(backD))} y2={Y(H[1] - 0.1 + 0.75 * Math.cos(backD))} stroke="#555b66" strokeWidth={0.07} />
        {/* steering wheel and column */}
        <line x1={X(cab.columnPivot[0])} y1={Y(cab.columnPivot[1])} x2={X(wc[0])} y2={Y(wc[1])} stroke="#777" strokeWidth={0.02} />
        <line x1={X(wc[0] - up[0] * r)} y1={Y(wc[1] - up[1] * r)} x2={X(wc[0] + up[0] * r)} y2={Y(wc[1] + up[1] * r)} stroke={STATUS_COLOR[statusOf('kneeClear')]} strokeWidth={0.03} />
        {/* manikin (right side) */}
        <polyline points={[P.hips[R], P.knees[R], P.ankles[R], P.balls[R]].map(pt).join(' ')} fill="none" stroke={STATUS_COLOR[statusOf('knee')]} strokeWidth={0.05} />
        <polyline points={[P.pelvis, P.neck].map(pt).join(' ')} fill="none" stroke={STATUS_COLOR[statusOf('recline')]} strokeWidth={0.09} />
        <polyline points={[P.shoulders[R], P.elbows[R], P.hands[R]].map(pt).join(' ')} fill="none" stroke={STATUS_COLOR[statusOf('elbow')]} strokeWidth={0.04} />
        <circle cx={X(P.headCenter.x)} cy={Y(P.headCenter.y)} r={0.065 * P.a.stature} fill="none" stroke={STATUS_COLOR[statusOf('headroom')]} strokeWidth={0.02} />
        <circle cx={X(eye.x)} cy={Y(eye.y)} r={0.012} fill="#fff" />
        {showLabels && (
          <text x={0.03} y={0.1} fontSize={0.07} fill="#8aa">
            {v.shortName}
          </text>
        )}
      </g>
    </svg>
  );
}
