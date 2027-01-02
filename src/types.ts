/**
 * Vehicle frame convention (meters): origin on the ground, midway between the axles.
 * +x points forward, +y up, +z to the vehicle's right. LHD driver sits at negative z.
 */
export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

export type VehicleId = 'evoXFE' | 'traverseRs' | 'golfTdi';
export type BodyStyle = 'sedan' | 'truck' | 'wagon' | 'hatch';
export type DataSource = 'manufacturer' | 'estimate';

export interface Dimensions {
  length: number;
  width: number;
  height: number;
  wheelbase: number;
  trackFront: number;
  trackRear: number;
  frontOverhang: number;
  rearOverhang: number;
  groundClearance: number;
  curbWeightLb: number;
}

export interface LightSpec {
  pos: Vec3;
  size: Vec3;
}

export interface BodyProfile {
  style: BodyStyle;
  /** y of the rocker / lower body edge */
  sill: number;
  /** Side outline from the front-bottom corner, over the top, to the rear-bottom corner. */
  lowerTop: Vec2[];
  /** Closed greenhouse (glass) polygon in side view. */
  greenhouse: Vec2[];
  greenhouseHalfWidthBottom: number;
  greenhouseHalfWidthTop: number;
  beltHeight: number;
  cowlX: number;
  /** Rear edge of the passenger cabin (used for interior cutaways). */
  cabinRearX: number;
  archRadius: number;
  /** Lower body cladding height, when a vehicle has it. */
  claddingHeight?: number;
  roofColorDefault?: string;
  bed?: {
    frontX: number;
    rearX: number;
    bottom: number;
    railHeight: number;
    floorHeight: number;
    wallThickness: number;
  };
  pillars: { a: [Vec2, Vec2]; b?: [Vec2, Vec2]; c?: [Vec2, Vec2]; d?: [Vec2, Vec2] };
  headlights: LightSpec;
  taillights: LightSpec;
  grille: LightSpec;
  mirror: Vec3;
}

export interface TireSpec {
  widthMm: number;
  aspect: number;
  rimIn: number;
}

export interface EngineProfile {
  id: string;
  name: string;
  layout: 'I4' | 'V6' | 'V8';
  cylinders: number;
  displacementL: number;
  hp: number;
  tq: number;
  idleRpm: number;
  /** Firing order expressed as bank index (0/1) per firing event, for exhaust character. */
  bankPattern: number[];
  turbo: boolean;
  /** Compression-ignition idle: lower, clattery pulses in the synth. */
  diesel?: boolean;
  source: DataSource;
}

export interface CabinPackage {
  driverZ: number;
  floorY: number;
  /** Accelerator heel point at mid pedal position (side view x, y). */
  heelPoint: Vec2;
  /** Accelerator pedal / foot angle from horizontal (deg). */
  pedalAngle: number;
  /** Seat H-point with the seat at mid track and mid height. */
  hPointMid: Vec2;
  seatCushionLength: number;
  seatBackHeight: number;
  /** Steering wheel centre at neutral tilt / telescope. */
  wheelCenter: Vec2;
  /** Column angle above horizontal (deg); wheel plane angle from vertical is the same. */
  columnAngle: number;
  columnLength: number;
  wheelDiameter: number;
  clusterCenter: Vec2;
  /** Inner roof line: front header to rear. */
  headliner: [Vec2, Vec2];
  windshieldTop: Vec2;
  defaults: ErgoSettings;
  ranges: ErgoRanges;
  rangesSource: DataSource;
}

export interface ErgoSettings {
  seatTrack: number;
  seatHeight: number;
  cushionTilt: number;
  recline: number;
  wheelTilt: number;
  wheelTelescope: number;
  pedalOffset: number;
}

export type ErgoRanges = { [K in keyof ErgoSettings]: [number, number] };

export interface Fitment {
  /** Largest overall tire diameter (m) that clears at stock ride height. */
  maxTireDiameter: number;
  maxRimIn: number;
  minRimIn: number;
}

export interface Vehicle {
  id: VehicleId;
  year: number;
  make: string;
  model: string;
  trim: string;
  shortName: string;
  drive: string;
  dims: Dimensions;
  body: BodyProfile;
  stockTire: TireSpec;
  fitment: Fitment;
  engines: EngineProfile[];
  cabin: CabinPackage;
  anchors: Record<string, Vec3>;
  defaultParts: Record<string, string>;
  paints: PaintOption[];
  defaultPaint: PaintState;
  stockClutchCapacityLbFt?: number;
  mechanicalLayout: 'transverseI4' | 'longitudinalV';
  /** Driven axles. FWD cars omit the rear differential and driveshaft in the X-ray view. */
  drivenAxles: 'fwd' | 'awd' | '4wd';
  notes: string[];
}

export type PaintFinish = 'gloss' | 'metallic' | 'pearl' | 'matte' | 'candy';

export interface PaintOption {
  name: string;
  color: string;
  finish: PaintFinish;
  oem?: boolean;
}

export interface PaintState {
  color: string;
  finish: PaintFinish;
  roofColor: string | null;
  name: string;
}

export type PartCategory =
  | 'Engine'
  | 'Exhaust'
  | 'Drivetrain'
  | 'Suspension'
  | 'Rims'
  | 'Tires'
  | 'Body'
  | 'Lighting'
  | 'Glass'
  | 'Interior';

export type RimStyle = 'fiveSpoke' | 'splitFive' | 'mesh' | 'sixSpoke' | 'tenSpoke' | 'beadlock' | 'dish' | 'multiSpoke';
export type TireType = 'street' | 'performance' | 'allTerrain' | 'mudTerrain';

export type PartVisual =
  | { kind: 'mesh'; mesh: string; params?: Record<string, string | number | boolean> }
  | { kind: 'rideHeight'; front: number; rear: number }
  | { kind: 'wheel'; style: RimStyle; diameterIn: number; widthIn: number; color: string; metalness: number; lipColor?: string }
  | { kind: 'tire'; type: TireType; widthMm: number; overallDiameter?: number; whiteLetters?: boolean }
  | { kind: 'tint'; opacity: number }
  | { kind: 'neon'; color: string }
  | { kind: 'lightTint'; color: string };

export interface PartSound {
  exhaustLoudness?: number;
  exhaustBrightness?: number;
  intakeHiss?: number;
  turboWhistle?: number;
  solenoidTick?: boolean;
}

export interface Part {
  id: string;
  brand: string;
  partNumber?: string;
  name: string;
  category: PartCategory;
  slot: string;
  fits: VehicleId[];
  stock?: boolean;
  description?: string;
  stats?: {
    hp?: number;
    tq?: number;
    weightLb?: number;
    clutchCapacityLbFt?: number;
    requiresTune?: boolean;
    isTune?: boolean;
  };
  statsSource?: DataSource;
  visual?: PartVisual[];
  components?: { partNumber: string; name: string }[];
  sound?: PartSound;
  /** Exhaust chain connection spec, e.g. { inlet: 'turbo', outlet: 'dp-3in' }. */
  exhaust?: { inlet: string; outlet: string; o2Bungs?: number; catted?: boolean };
  tags?: string[];
}

export interface Build {
  vehicleId: VehicleId;
  engineId: string;
  parts: Record<string, string>;
  paint: PaintState;
}

export type ViewId =
  | 'front34'
  | 'rear34'
  | 'side'
  | 'wheel'
  | 'engineBay'
  | 'underbody'
  | 'drivetrain'
  | 'trunk'
  | 'interior'
  | 'ergoSide'
  | 'driverEye';

export type AppMode = 'garage' | 'ergo';

export type LaborMode = 'exploded' | 'cutaway';

export type AccessView = 'clutch' | 'catback' | 'filter' | 'wheel' | 'engine' | 'suspension' | 'body' | 'cabin' | 'lighting' | 'glass';

export interface ProcedureSource {
  title: string;
  url: string;
  configuration: string;
}

/** A cited line, or the word unavailable when no matching public page supports it. */
export interface CitedLine {
  text: string;
  source?: ProcedureSource;
}

export interface LaborTime {
  operation: string;
  time: string;
  label?: string;
  source: ProcedureSource;
}

export interface ServiceProcedure {
  vehicleId: VehicleId;
  partId: string;
  assembly: CitedLine;
  accessView: AccessView;
  view: ViewId;
  removalAxis: Vec3;
  /** Pieces in the sourced removal order. Empty when the order is unavailable. */
  pieces: { callout: number; name: string }[];
  orderAvailable: boolean;
  /** Parts named by the source that stay on the vehicle and define the access path. */
  accessParts: CitedLine[];
  removal: CitedLine[];
  installation: CitedLine[];
  fasteners: CitedLine[];
  oneTime: CitedLine[];
  fluids: CitedLine[];
  tools: CitedLine[];
  labor: LaborTime | null;
  sources: ProcedureSource[];
  unavailableNote?: string;
}

export interface DriverState {
  preset: 'f05' | 'm50' | 'm95' | 'custom';
  statureM: number;
  /** 0 = average leg/torso ratios, 1 = long legs and a short torso. */
  proportion: number;
}
