import type { FC } from 'react';
import type { Build, Vehicle } from '../../types';
import type { WheelSetup } from '../../data/derive';

export interface PartCtx {
  build: Build;
  wheel: WheelSetup;
  engineOn: boolean;
  has: (partId: string) => boolean;
  hasSlot: (slot: string) => boolean;
  highlight: boolean;
}

export interface PartMeshProps {
  v: Vehicle;
  params: Record<string, string | number | boolean>;
  ctx: PartCtx;
}

export type PartMesh = FC<PartMeshProps>;
