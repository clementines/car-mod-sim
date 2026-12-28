import type { Part, VehicleId } from '../../types';

const ALL: VehicleId[] = ['evoXFE', 'f150Stx', 'outbackWilderness'];

export const commonParts: Part[] = [
  {
    id: 'stock-ecu',
    brand: 'OEM',
    name: 'Factory ECU calibration',
    category: 'Engine',
    slot: 'tune',
    fits: ALL,
    stock: true,
  },
  { id: 'tint-35', brand: 'Generic', name: 'Window tint 35%', category: 'Glass', slot: 'tint', fits: ALL, visual: [{ kind: 'tint', opacity: 0.72 }] },
  { id: 'tint-20', brand: 'Generic', name: 'Window tint 20%', category: 'Glass', slot: 'tint', fits: ALL, visual: [{ kind: 'tint', opacity: 0.84 }] },
  { id: 'tint-5', brand: 'Generic', name: 'Window tint 5% (limo)', category: 'Glass', slot: 'tint', fits: ALL, visual: [{ kind: 'tint', opacity: 0.93 }] },
  { id: 'neon-blue', brand: 'NFS', name: 'Underglow neon: blue', category: 'Lighting', slot: 'neon', fits: ALL, visual: [{ kind: 'neon', color: '#1e90ff' }] },
  { id: 'neon-green', brand: 'NFS', name: 'Underglow neon: green', category: 'Lighting', slot: 'neon', fits: ALL, visual: [{ kind: 'neon', color: '#39ff14' }] },
  { id: 'neon-purple', brand: 'NFS', name: 'Underglow neon: purple', category: 'Lighting', slot: 'neon', fits: ALL, visual: [{ kind: 'neon', color: '#b026ff' }] },
  { id: 'neon-red', brand: 'NFS', name: 'Underglow neon: red', category: 'Lighting', slot: 'neon', fits: ALL, visual: [{ kind: 'neon', color: '#ff1a1a' }] },
  { id: 'lights-smoked', brand: 'Generic', name: 'Smoked light tint', category: 'Lighting', slot: 'lightTint', fits: ALL, visual: [{ kind: 'lightTint', color: '#2a2a2e' }] },
  { id: 'lights-yellow', brand: 'Generic', name: 'Selective-yellow headlight film', category: 'Lighting', slot: 'lightTint', fits: ALL, visual: [{ kind: 'lightTint', color: '#ffc21a' }] },
];
