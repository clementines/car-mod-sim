import * as THREE from 'three';
import type { CabinPackage, ErgoSettings, Vec2, Vec3, Vehicle } from '../types';
import { type Anthro, anthro } from './anthropometry';
import { COMFORT, type Status, centeredness, statusOf } from './comfortRanges';

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

export interface CabinState {
  hPoint: Vec2;
  recline: number;
  cushionTilt: number;
  wheelCenter: Vec2;
  /** Column angle above horizontal (deg) after tilt. */
  column: number;
  /** Unit vector in the side view pointing up the wheel plane. */
  wheelUp: Vec2;
  /** Unit vector along the column toward the driver. */
  wheelAxis: Vec2;
  wheelR: number;
  columnPivot: Vec2;
  heel: Vec2;
  pedalAngle: number;
}

export function resolveCabin(c: CabinPackage, s: ErgoSettings): CabinState {
  const col0 = c.columnAngle * D2R;
  const pivot: Vec2 = [c.wheelCenter[0] + c.columnLength * Math.cos(col0), c.wheelCenter[1] - c.columnLength * Math.sin(col0)];
  const col = (c.columnAngle + s.wheelTilt) * D2R;
  const len = c.columnLength + s.wheelTelescope;
  const wheelCenter: Vec2 = [pivot[0] - len * Math.cos(col), pivot[1] + len * Math.sin(col)];
  return {
    hPoint: [c.hPointMid[0] + s.seatTrack, c.hPointMid[1] + s.seatHeight],
    recline: s.recline,
    cushionTilt: s.cushionTilt,
    wheelCenter,
    column: c.columnAngle + s.wheelTilt,
    wheelUp: [Math.sin(col), Math.cos(col)],
    wheelAxis: [-Math.cos(col), Math.sin(col)],
    wheelR: c.wheelDiameter / 2,
    columnPivot: pivot,
    heel: [c.heelPoint[0] - s.pedalOffset, c.heelPoint[1]],
    pedalAngle: c.pedalAngle,
  };
}

function rot([x, y]: Vec2, a: number): Vec2 {
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
}

function v3(p: Vec2, z: number) {
  return new THREE.Vector3(p[0], p[1], z);
}

/** Two-bone IK. Returns the middle joint and the (possibly clamped) end point. */
export function twoBone(root: THREE.Vector3, target: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3) {
  const d = target.clone().sub(root);
  const dist = d.length();
  const reach = l1 + l2;
  const reached = dist <= reach * 0.999;
  const L = THREE.MathUtils.clamp(dist, Math.abs(l1 - l2) + 1e-4, reach * 0.999);
  const dir = d.normalize();
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  const joint = root.clone().add(dir.clone().multiplyScalar(a)).add(p.multiplyScalar(h));
  const end = root.clone().add(dir.clone().multiplyScalar(L));
  return { joint, end, reached, ratio: dist / reach };
}

function angleAt(j: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) {
  return a.clone().sub(j).angleTo(b.clone().sub(j)) * R2D;
}

export interface Posture {
  a: Anthro;
  cabin: CabinState;
  hips: [THREE.Vector3, THREE.Vector3];
  knees: [THREE.Vector3, THREE.Vector3];
  ankles: [THREE.Vector3, THREE.Vector3];
  heels: [THREE.Vector3, THREE.Vector3];
  balls: [THREE.Vector3, THREE.Vector3];
  shoulders: [THREE.Vector3, THREE.Vector3];
  elbows: [THREE.Vector3, THREE.Vector3];
  hands: [THREE.Vector3, THREE.Vector3];
  pelvis: THREE.Vector3;
  neck: THREE.Vector3;
  eye: THREE.Vector3;
  headCenter: THREE.Vector3;
  headTop: THREE.Vector3;
  legReached: boolean;
  armReached: boolean;
}

export function solvePosture(v: Vehicle, s: ErgoSettings, stature: number, proportion = 0): Posture {
  const c = v.cabin;
  const a = anthro(stature, proportion);
  const cab = resolveCabin(c, s);
  const dz = c.driverZ;
  const r = cab.recline * D2R;
  const H = cab.hPoint;
  const shoulderMid: Vec2 = [H[0] - a.trunk * Math.sin(r), H[1] + a.trunk * Math.cos(r)];
  const phi = 0.4 * r;
  const eyeOff = rot([0.035 * stature, 0.118 * stature], phi);
  const eye2: Vec2 = [shoulderMid[0] + eyeOff[0], shoulderMid[1] + eyeOff[1]];
  const topOff = rot([-0.025 * stature, 0.068 * stature], phi);
  const centerOff = rot([-0.04 * stature, 0.03 * stature], phi);

  const pa = cab.pedalAngle * D2R;
  const u: Vec2 = [Math.cos(pa), Math.sin(pa)];
  const n: Vec2 = [-Math.sin(pa), Math.cos(pa)];
  const footPts = (heel: Vec2) => ({
    ankle: [heel[0] + u[0] * 0.2 * a.footLen + n[0] * 0.045 * stature, heel[1] + u[1] * 0.2 * a.footLen + n[1] * 0.045 * stature] as Vec2,
    ball: [heel[0] + u[0] * 0.73 * a.footLen, heel[1] + u[1] * 0.73 * a.footLen] as Vec2,
  });

  const heelR = cab.heel;
  const heelL: Vec2 = [cab.heel[0] - 0.03, cab.heel[1]];
  const zFeet: [number, number] = [dz - 0.15, dz + 0.12];
  const zHips: [number, number] = [dz - a.hipHalf, dz + a.hipHalf];
  const hips: [THREE.Vector3, THREE.Vector3] = [v3(H, zHips[0]), v3(H, zHips[1])];
  const legs = [heelL, heelR].map((heel, i) => {
    const f = footPts(heel);
    const ik = twoBone(hips[i], v3(f.ankle, zFeet[i]), a.thigh, a.shank, new THREE.Vector3(0.35, 1, 0));
    return { ...ik, heel: v3(heel, zFeet[i]), ball: v3(f.ball, zFeet[i]) };
  });

  const shoulders: [THREE.Vector3, THREE.Vector3] = [v3(shoulderMid, dz - a.shoulderHalf), v3(shoulderMid, dz + a.shoulderHalf)];
  const grip = (side: number) => new THREE.Vector3(cab.wheelCenter[0], cab.wheelCenter[1], dz + side * cab.wheelR * 0.97);
  const arms = [-1, 1].map((side, i) => twoBone(shoulders[i], grip(side), a.upperArm, a.forearmHand, new THREE.Vector3(-0.3, -1, side * 0.7)));

  return {
    a,
    cabin: cab,
    hips,
    knees: [legs[0].joint, legs[1].joint],
    ankles: [legs[0].end, legs[1].end],
    heels: [legs[0].heel, legs[1].heel],
    balls: [legs[0].ball, legs[1].ball],
    shoulders,
    elbows: [arms[0].joint, arms[1].joint],
    hands: [arms[0].end, arms[1].end],
    pelvis: v3(H, dz),
    neck: v3(shoulderMid, dz),
    eye: v3(eye2, dz),
    headCenter: v3([eye2[0] + centerOff[0], eye2[1] + centerOff[1]], dz),
    headTop: v3([eye2[0] + topOff[0], eye2[1] + topOff[1]], dz),
    legReached: legs.every((l) => l.reached),
    armReached: arms.every((l) => l.reached),
  };
}

export interface Metric {
  id: string;
  label: string;
  value: number;
  unit: string;
  status: Status;
  note?: string;
}

export interface ErgoResult {
  posture: Posture;
  metrics: Metric[];
  score: number;
  fit: number;
  roadAheadM: number;
  flags: string[];
}

function lerpLine(line: [Vec2, Vec2], x: number) {
  const [[x0, y0], [x1, y1]] = line;
  const t = (x - x0) / (x1 - x0);
  return y0 + (y1 - y0) * t;
}

function segPointDist(a: THREE.Vector3, b: THREE.Vector3, p: THREE.Vector3) {
  const ab = b.clone().sub(a);
  const t = THREE.MathUtils.clamp(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1);
  return a.clone().add(ab.multiplyScalar(t)).distanceTo(p);
}

export interface EvalOptions {
  gaugePos?: Vec3 | null;
}

export function evaluate(v: Vehicle, s: ErgoSettings, stature: number, opts: EvalOptions = {}, proportion = 0): ErgoResult {
  const P = solvePosture(v, s, stature, proportion);
  const cab = P.cabin;
  const c = v.cabin;
  const flags: string[] = [];
  const m: Metric[] = [];
  const push = (id: string, value: number, note?: string) => {
    const def = COMFORT[id];
    m.push({ id, label: def.label, value, unit: def.unit, status: statusOf(id, value), note });
  };

  const R = 1; // right leg / right arm index
  push('recline', s.recline);
  push('hip', angleAt(P.hips[R], P.neck, P.knees[R]));
  push('knee', angleAt(P.knees[R], P.hips[R], P.ankles[R]));
  push('ankle', angleAt(P.ankles[R], P.knees[R], P.balls[R]));
  const thigh = P.knees[R].clone().sub(P.hips[R]);
  push('thighSupport', Math.atan2(thigh.y, thigh.x) * R2D - s.cushionTilt);
  const elbow = (angleAt(P.elbows[0], P.shoulders[0], P.hands[0]) + angleAt(P.elbows[1], P.shoulders[1], P.hands[1])) / 2;
  push('elbow', elbow);
  push('shoulder', angleAt(P.shoulders[R], P.hips[R], P.elbows[R]));

  const headroom = (lerpLine(c.headliner, P.headTop.x) - P.headTop.y - 0.01) * 1000;
  push('headroom', headroom);

  // knee / thigh to steering wheel rim
  let minClear = Infinity;
  const wc = new THREE.Vector3(cab.wheelCenter[0], cab.wheelCenter[1], c.driverZ);
  const up = new THREE.Vector3(cab.wheelUp[0], cab.wheelUp[1], 0);
  const lat = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < 48; i++) {
    const b = (i / 48) * Math.PI * 2;
    const p = wc.clone().add(up.clone().multiplyScalar(Math.cos(b) * cab.wheelR)).add(lat.clone().multiplyScalar(Math.sin(b) * cab.wheelR));
    if (Math.cos(b) > 0.2) continue;
    for (let k = 0; k < 2; k++) {
      minClear = Math.min(minClear, segPointDist(P.hips[k], P.knees[k], p) - P.a.limbRadius * 1.6, segPointDist(P.knees[k], P.ankles[k], p) - P.a.limbRadius * 1.3);
    }
  }
  push('kneeClear', minClear * 1000);

  // vision
  const eye = P.eye;
  let maxAng = -Math.PI / 2;
  for (const [x, y] of v.body.lowerTop) {
    if (x < v.body.cowlX - 0.01) continue;
    maxAng = Math.max(maxAng, Math.atan2(y - eye.y, x - eye.x));
  }
  const down = -maxAng * R2D;
  const frontX = Math.max(...v.body.lowerTop.map((p) => p[0]));
  const roadAhead = down > 0.5 ? eye.y / Math.tan(down * D2R) - (frontX - eye.x) : 99;
  push('downVision', down, `road visible ~${Math.max(0, roadAhead).toFixed(1)} m ahead of the bumper`);
  const upAng = Math.atan2(c.windshieldTop[1] - eye.y, c.windshieldTop[0] - eye.x) * R2D;
  push('upVision', upAng);

  // instrument cluster through the wheel
  const rimT = 0.018;
  const hubR = cab.wheelR * 0.42;
  let visible = 0;
  const N = 11;
  for (let i = 0; i < N; i++) {
    const target: Vec2 = [c.clusterCenter[0], c.clusterCenter[1] - 0.045 + (0.09 * i) / (N - 1)];
    const d: Vec2 = [target[0] - eye.x, target[1] - eye.y];
    // intersect eye + t*d with wheel plane: (p - wc) . axis = 0
    const ax = cab.wheelAxis;
    const denom = d[0] * ax[0] + d[1] * ax[1];
    if (Math.abs(denom) < 1e-6) continue;
    const t = ((cab.wheelCenter[0] - eye.x) * ax[0] + (cab.wheelCenter[1] - eye.y) * ax[1]) / denom;
    const px = eye.x + d[0] * t - cab.wheelCenter[0];
    const py = eye.y + d[1] * t - cab.wheelCenter[1];
    const sAlong = px * cab.wheelUp[0] + py * cab.wheelUp[1];
    const blocked = Math.abs(sAlong - cab.wheelR) < rimT || Math.abs(sAlong + cab.wheelR) < rimT || Math.abs(sAlong) < hubR;
    if (!blocked) visible++;
  }
  push('clusterView', (visible / N) * 100);

  if (opts.gaugePos) {
    const g = new THREE.Vector3(...opts.gaugePos);
    const los = new THREE.Vector3(1, -Math.tan(5 * D2R), 0).normalize();
    push('gaugeGlance', g.clone().sub(eye).angleTo(los) * R2D);
  }

  if (!P.legReached) flags.push('Pedals out of reach: leg fully extended. Move the seat forward.');
  if (!P.armReached) flags.push('Steering wheel out of reach: arms fully extended. Move the seat forward or telescope the wheel out.');
  if (headroom < 0) flags.push('Head contacts the headliner.');
  if (minClear < 0) flags.push('Knees / thighs collide with the steering wheel.');

  let wsum = 0;
  let score = 0;
  let fit = 0;
  for (const x of m) {
    const w = COMFORT[x.id].weight;
    wsum += w;
    score += w * (x.status === 'good' ? 1 : x.status === 'fair' ? 0.5 : 0);
    fit += w * centeredness(x.id, x.value);
  }
  if (!P.legReached || !P.armReached) score *= 0.6;
  return { posture: P, metrics: m, score: Math.round((score / wsum) * 100), fit: fit / wsum, roadAheadM: roadAhead, flags };
}
