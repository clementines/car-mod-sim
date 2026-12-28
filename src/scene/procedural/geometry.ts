import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Vec2 } from '../../types';

export interface Arch {
  x: number;
  cy: number;
  r: number;
}

export function smoothstep(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function arcPoints(cx: number, cy: number, r: number, a0: number, a1: number, n = 18): Vec2[] {
  const pts: Vec2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}

/** Bottom edge from rear to front at height `y`, with wheel arches cut in. */
export function bottomEdge(xRear: number, xFront: number, y: number, arches: Arch[]): Vec2[] {
  const pts: Vec2[] = [[xRear, y]];
  for (const a of [...arches].sort((p, q) => p.x - q.x)) {
    if (a.x - a.r < xRear || a.x + a.r > xFront) continue;
    const s = Math.max(-0.99, Math.min(0.99, (y - a.cy) / a.r));
    const alpha = Math.asin(s);
    pts.push(...arcPoints(a.x, a.cy, a.r, Math.PI - alpha, alpha, 22));
  }
  pts.push([xFront, y]);
  return pts;
}

export function shapeFrom(points: Vec2[]): THREE.Shape {
  const pts = points.filter((p, i) => {
    const q = points[(i + points.length - 1) % points.length];
    return i === 0 || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4;
  });
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
}

/** Extrude a side-view shape symmetrically across the vehicle width. */
export function extrudeSymmetric(shape: THREE.Shape, halfWidth: number, bevel: number, bevelSegments = 3): THREE.BufferGeometry {
  const depth = Math.max(0.005, 2 * halfWidth - 2 * bevel);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.6,
    bevelSegments,
    curveSegments: 12,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

export function deform(g: THREE.BufferGeometry, fn: (v: THREE.Vector3) => void): THREE.BufferGeometry {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    fn(v);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  return g;
}

export function finish(g: THREE.BufferGeometry, crease = Math.PI / 5): THREE.BufferGeometry {
  const out = toCreasedNormals(g, crease);
  out.computeBoundingSphere();
  return out;
}
