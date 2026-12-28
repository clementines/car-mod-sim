import { AemGauge, GaugePod } from './gauges';
import { FrontLip, LightBar, Mudflaps, Springs } from './common';
import { CmcBracket, EvoBcs, EvoCatback, EvoClutch, EvoDownpipe, EvoFrontPipe, EvoInlet, EvoIntake, EvoWing } from './evo';
import { BedRack, RunningBoards, Tonneau, TruckExhaust, TruckIntake } from './truck';
import { BoxerExhaust, BoxerIntake, RockSliders, RoofBasket, RoofRails, SkidPlate } from './outback';
import type { PartMesh } from './types';

export const PART_MESHES: Record<string, PartMesh> = {
  evoIntake: EvoIntake,
  evoInlet: EvoInlet,
  evoBcs: EvoBcs,
  evoDownpipe: EvoDownpipe,
  evoFrontPipe: EvoFrontPipe,
  evoCatback: EvoCatback,
  evoClutch: EvoClutch,
  cmcBracket: CmcBracket,
  evoWing: EvoWing,
  gaugePod: GaugePod,
  aemGauge: AemGauge,
  springs: Springs,
  mudflaps: Mudflaps,
  lightBar: LightBar,
  frontLip: FrontLip,
  truckIntake: TruckIntake,
  truckExhaust: TruckExhaust,
  tonneau: Tonneau,
  runningBoards: RunningBoards,
  bedRack: BedRack,
  boxerIntake: BoxerIntake,
  boxerExhaust: BoxerExhaust,
  roofRails: RoofRails,
  roofBasket: RoofBasket,
  skidPlate: SkidPlate,
  rockSliders: RockSliders,
};
