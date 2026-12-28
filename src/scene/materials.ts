import * as THREE from 'three';
import type { PaintFinish } from '../types';

export function paintParams(color: string, finish: PaintFinish): THREE.MeshPhysicalMaterialParameters {
  const base: THREE.MeshPhysicalMaterialParameters = { color, side: THREE.DoubleSide };
  switch (finish) {
    case 'gloss':
      return { ...base, roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08 };
    case 'metallic':
      return { ...base, roughness: 0.38, metalness: 0.65, clearcoat: 1, clearcoatRoughness: 0.1 };
    case 'pearl':
      return { ...base, roughness: 0.32, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.06, iridescence: 0.35, iridescenceIOR: 1.6 };
    case 'matte':
      return { ...base, roughness: 0.82, metalness: 0.15, clearcoat: 0 };
    case 'candy':
      return { ...base, roughness: 0.14, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.02 };
  }
}

const cache = new Map<string, THREE.Material>();

function cached<T extends THREE.Material>(key: string, make: () => T): T {
  let m = cache.get(key);
  if (!m) {
    m = make();
    cache.set(key, m);
  }
  return m as T;
}

export const MAT = {
  blackPlastic: () => cached('blackPlastic', () => new THREE.MeshStandardMaterial({ color: '#111214', roughness: 0.7, metalness: 0.05 })),
  rubber: () => cached('rubber', () => new THREE.MeshStandardMaterial({ color: '#161616', roughness: 0.92, metalness: 0 })),
  chrome: () => cached('chrome', () => new THREE.MeshStandardMaterial({ color: '#f2f4f7', roughness: 0.06, metalness: 1 })),
  polished: () => cached('polished', () => new THREE.MeshStandardMaterial({ color: '#d9dde2', roughness: 0.18, metalness: 1 })),
  steel: () => cached('steel', () => new THREE.MeshStandardMaterial({ color: '#8b8f95', roughness: 0.45, metalness: 0.85 })),
  castIron: () => cached('castIron', () => new THREE.MeshStandardMaterial({ color: '#4a4c50', roughness: 0.75, metalness: 0.6 })),
  aluminum: () => cached('aluminum', () => new THREE.MeshStandardMaterial({ color: '#b5b9be', roughness: 0.35, metalness: 0.9 })),
  ceramicBlack: () => cached('ceramicBlack', () => new THREE.MeshStandardMaterial({ color: '#1d1e21', roughness: 0.55, metalness: 0.4 })),
  redAnodized: () => cached('redAnodized', () => new THREE.MeshStandardMaterial({ color: '#c3121c', roughness: 0.3, metalness: 0.8 })),
  blueSilicone: () => cached('blueSilicone', () => new THREE.MeshStandardMaterial({ color: '#1f5fd6', roughness: 0.6, metalness: 0 })),
  brass: () => cached('brass', () => new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.3, metalness: 1 })),
  carbon: () => cached('carbon', () => new THREE.MeshPhysicalMaterial({ color: '#1b1c1f', roughness: 0.35, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 })),
  titanium: () => cached('titanium', () => new THREE.MeshStandardMaterial({ color: '#7b63a8', roughness: 0.25, metalness: 1 })),
  interior: () => cached('interior', () => new THREE.MeshStandardMaterial({ color: '#202124', roughness: 0.85, metalness: 0.05, side: THREE.DoubleSide })),
  seat: () => cached('seat', () => new THREE.MeshStandardMaterial({ color: '#2a2b30', roughness: 0.9, metalness: 0 })),
  seatAccent: () => cached('seatAccent', () => new THREE.MeshStandardMaterial({ color: '#3d4048', roughness: 0.9, metalness: 0 })),
  wellLiner: () => cached('wellLiner', () => new THREE.MeshStandardMaterial({ color: '#0b0b0c', roughness: 1, metalness: 0, side: THREE.DoubleSide })),
  orange: () => cached('orange', () => new THREE.MeshStandardMaterial({ color: '#e07b1a', roughness: 0.4, metalness: 0.6 })),
  copper: () => cached('copper', () => new THREE.MeshStandardMaterial({ color: '#b8733a', roughness: 0.35, metalness: 0.9 })),
};

export function colorMat(color: string, roughness = 0.5, metalness = 0.3): THREE.MeshStandardMaterial {
  return cached(`c:${color}:${roughness}:${metalness}`, () => new THREE.MeshStandardMaterial({ color, roughness, metalness }));
}

export function emissiveMat(color: string, intensity = 2): THREE.MeshStandardMaterial {
  return cached(`e:${color}:${intensity}`, () => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.3 }));
}
