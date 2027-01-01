import type { Vec3, Vehicle, ViewId } from '../types';

export interface CameraPreset {
  pos: Vec3;
  target: Vec3;
  fov: number;
  firstPerson: boolean;
}

export const VIEW_LABELS: Record<ViewId, string> = {
  front34: 'Front',
  rear34: 'Rear',
  side: 'Side',
  wheel: 'Wheel',
  engineBay: 'Engine Bay',
  underbody: 'Underbody',
  drivetrain: 'Drivetrain X-ray',
  trunk: 'Trunk',
  interior: 'Interior',
  ergoSide: 'Side Cutaway',
  driverEye: "Driver's Eye",
};

export const GARAGE_VIEWS: ViewId[] = ['front34', 'rear34', 'side', 'wheel', 'engineBay', 'underbody', 'drivetrain', 'trunk', 'interior'];
export const ERGO_VIEWS: ViewId[] = ['ergoSide', 'driverEye'];

export function getPreset(view: ViewId, v: Vehicle, eye: Vec3, yOff: number): CameraPreset {
  const L = v.dims.length;
  const H = v.dims.height;
  const W = v.dims.width;
  const wb = v.dims.wheelbase / 2;
  const fp = (look: Vec3): CameraPreset => ({ pos: eye, target: [eye[0] + look[0], eye[1] + look[1], eye[2] + look[2]], fov: 70, firstPerson: true });
  switch (view) {
    case 'front34':
      return { pos: [L * 1.12, H * 0.9 + 0.5, -L * 1.12], target: [0.1, H * 0.4, 0], fov: 38, firstPerson: false };
    case 'rear34':
      return { pos: [-L * 1.12, H + 0.55, L * 1.0], target: [0, H * 0.4, 0], fov: 38, firstPerson: false };
    case 'side':
      return { pos: [0, H * 0.5 + 0.2, -L * 1.5], target: [0, H * 0.4, 0], fov: 36, firstPerson: false };
    case 'wheel':
      return { pos: [wb + 0.9, 0.55 + yOff, -(W / 2 + 1.5)], target: [wb, 0.38 + yOff, -W / 2], fov: 40, firstPerson: false };
    case 'engineBay':
      return { pos: [wb + 2.5, H + 1.25 + yOff, -1.9], target: [v.anchors.engine[0], v.anchors.engine[1] + yOff, 0], fov: 40, firstPerson: false };
    case 'underbody':
      return { pos: [L * 0.45, 0.3, -L * 0.95], target: [0, 1.65, 0], fov: 50, firstPerson: false };
    case 'drivetrain':
      return { pos: [-L * 0.3, L * 1.7 + yOff, -0.25], target: [0.1, 0.4 + yOff, 0], fov: 40, firstPerson: false };
    case 'trunk': {
      const focus: Vec3 = v.anchors.battery ?? (v.anchors.bedCenter ? [v.anchors.bedCenter[0], v.anchors.bedCenter[1], 0] : [v.body.cabinRearX - 0.35, v.body.beltHeight - 0.25, 0]);
      return { pos: [focus[0] - 1.35, focus[1] + 0.85 + yOff, focus[2] + 1.15], target: [focus[0], focus[1] + yOff, focus[2]], fov: 42, firstPerson: false };
    }
    case 'interior':
    case 'driverEye':
      return fp([0.3, -0.06, 0.04]);
    case 'ergoSide': {
      const c = v.cabin;
      return {
        pos: [c.hPointMid[0] + 0.35, c.hPointMid[1] + 0.35 + yOff, c.driverZ - 2.9],
        target: [c.hPointMid[0] + 0.35, c.hPointMid[1] + 0.3 + yOff, c.driverZ],
        fov: 40,
        firstPerson: false,
      };
    }
  }
}
