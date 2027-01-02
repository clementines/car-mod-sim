import { create } from 'zustand';
import type { AppMode, Build, DriverState, ErgoSettings, LaborMode, PaintState, PartCategory, VehicleId, ViewId } from './types';
import { procedureFor } from './data/service/procedures';
import { VEHICLES } from './data/vehicles';
import { getPart } from './data/parts';
import { clampProportion } from './ergo/anthropometry';

export type MenuCategory = PartCategory | 'Paint' | null;

export interface SavedBuild {
  name: string;
  savedAt: number;
  build: Build;
}

interface State {
  vehicleId: VehicleId;
  builds: Record<VehicleId, Build>;
  ergo: Record<VehicleId, ErgoSettings>;
  driver: DriverState;
  mode: AppMode;
  view: ViewId;
  category: MenuCategory;
  selectedPartId: string | null;
  laborMode: LaborMode;
  turntable: boolean;
  unlockRanges: boolean;
  showSightlines: boolean;
  engineOn: boolean;
  saved: SavedBuild[];

  setVehicle: (id: VehicleId) => void;
  setMode: (m: AppMode) => void;
  setView: (v: ViewId) => void;
  setCategory: (c: MenuCategory) => void;
  selectPart: (partId: string | null) => void;
  setLaborMode: (mode: LaborMode) => void;
  installPart: (partId: string) => void;
  removeSlot: (slot: string) => void;
  resetBuild: () => void;
  setPaint: (p: Partial<PaintState>) => void;
  setEngine: (engineId: string) => void;
  setErgo: (s: Partial<ErgoSettings>) => void;
  setErgoFor: (id: VehicleId, s: ErgoSettings) => void;
  resetErgo: () => void;
  setDriver: (d: Partial<DriverState>) => void;
  setTurntable: (b: boolean) => void;
  setUnlockRanges: (b: boolean) => void;
  setShowSightlines: (b: boolean) => void;
  setEngineOn: (b: boolean) => void;
  saveBuild: (name: string) => void;
  loadBuild: (b: Build) => void;
  deleteSaved: (index: number) => void;
}

export function defaultBuild(id: VehicleId): Build {
  const v = VEHICLES[id];
  return { vehicleId: id, engineId: v.engines[0].id, parts: { ...v.defaultParts }, paint: { ...v.defaultPaint } };
}

const LS_CURRENT = 'carModSim.current.v1';
const LS_SAVED = 'carModSim.saved.v1';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function encodeShare(build: Build, ergo?: ErgoSettings): string {
  const json = JSON.stringify({ b: build, e: ergo });
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeShare(s: string): { b: Build; e?: ErgoSettings } | null {
  try {
    const obj = JSON.parse(decodeURIComponent(escape(atob(s))));
    if (!obj?.b?.vehicleId || !VEHICLES[obj.b.vehicleId as VehicleId]) return null;
    return obj;
  } catch {
    return null;
  }
}

function sanitize(build: Build): Build {
  const parts: Record<string, string> = {};
  for (const [slot, id] of Object.entries(build.parts)) {
    const p = getPart(id);
    if (p && p.fits.includes(build.vehicleId) && p.slot === slot) parts[slot] = id;
  }
  return { ...defaultBuild(build.vehicleId), ...build, parts: { ...VEHICLES[build.vehicleId].defaultParts, ...parts } };
}

const initial = (() => {
  const builds = {
    evoXFE: defaultBuild('evoXFE'),
    traverseRs: defaultBuild('traverseRs'),
    golfTdi: defaultBuild('golfTdi'),
  } as Record<VehicleId, Build>;
  const ergo = {
    evoXFE: { ...VEHICLES.evoXFE.cabin.defaults },
    traverseRs: { ...VEHICLES.traverseRs.cabin.defaults },
    golfTdi: { ...VEHICLES.golfTdi.cabin.defaults },
  } as Record<VehicleId, ErgoSettings>;
  const stored = loadJson<{ builds?: Record<VehicleId, Build>; ergo?: Record<VehicleId, ErgoSettings>; vehicleId?: VehicleId; driver?: DriverState } | null>(
    LS_CURRENT,
    null,
  );
  let vehicleId: VehicleId = 'evoXFE';
  let driver: DriverState = { preset: 'm50', statureM: 1.755, proportion: 0 };
  if (stored) {
    for (const id of Object.keys(builds) as VehicleId[]) {
      if (stored.builds?.[id]) builds[id] = sanitize(stored.builds[id]);
      if (stored.ergo?.[id]) ergo[id] = { ...ergo[id], ...stored.ergo[id] };
    }
    if (stored.vehicleId && VEHICLES[stored.vehicleId]) vehicleId = stored.vehicleId;
    if (stored.driver) {
      driver = {
        ...stored.driver,
        proportion: clampProportion(stored.driver.proportion),
      };
    }
  }
  const hash = location.hash.match(/build=([^&]+)/);
  if (hash) {
    const shared = decodeShare(hash[1]);
    if (shared) {
      vehicleId = shared.b.vehicleId;
      builds[vehicleId] = sanitize(shared.b);
      if (shared.e) ergo[vehicleId] = { ...ergo[vehicleId], ...shared.e };
    }
  }
  return { builds, ergo, vehicleId, driver };
})();

export const useStore = create<State>((set, get) => ({
  vehicleId: initial.vehicleId,
  builds: initial.builds,
  ergo: initial.ergo,
  driver: initial.driver,
  mode: 'garage',
  view: 'front34',
  category: null,
  selectedPartId: null,
  laborMode: 'cutaway',
  turntable: true,
  unlockRanges: false,
  showSightlines: true,
  engineOn: false,
  saved: loadJson<SavedBuild[]>(LS_SAVED, []).filter((s) => s.build && VEHICLES[s.build.vehicleId]),

  setVehicle: (id) => set({ vehicleId: id, engineOn: false, selectedPartId: null, laborMode: 'cutaway' }),
  setMode: (m) => set({ mode: m, view: m === 'ergo' ? 'ergoSide' : 'front34', category: null, selectedPartId: null }),
  setView: (v) => set({ view: v }),
  setCategory: (c) => set({ category: c, selectedPartId: null }),
  selectPart: (partId) => {
    if (!partId) {
      set({ selectedPartId: null });
      return;
    }
    const { vehicleId } = get();
    const proc = procedureFor(vehicleId, partId);
    set({ selectedPartId: partId, laborMode: 'cutaway', view: proc?.view ?? get().view });
  },
  setLaborMode: (laborMode) => {
    const { vehicleId, selectedPartId } = get();
    const proc = selectedPartId ? procedureFor(vehicleId, selectedPartId) : undefined;
    set({ laborMode, view: proc?.view ?? get().view });
  },
  installPart: (partId) => {
    const p = getPart(partId);
    const { vehicleId, builds } = get();
    if (!p || !p.fits.includes(vehicleId)) return;
    const b = builds[vehicleId];
    set({ builds: { ...builds, [vehicleId]: { ...b, parts: { ...b.parts, [p.slot]: partId } } } });
  },
  removeSlot: (slot) => {
    const { vehicleId, builds } = get();
    const b = builds[vehicleId];
    const parts = { ...b.parts };
    const stock = VEHICLES[vehicleId].defaultParts[slot];
    if (stock) parts[slot] = stock;
    else delete parts[slot];
    set({ builds: { ...builds, [vehicleId]: { ...b, parts } } });
  },
  resetBuild: () => {
    const { vehicleId, builds } = get();
    set({ builds: { ...builds, [vehicleId]: defaultBuild(vehicleId) } });
  },
  setPaint: (p) => {
    const { vehicleId, builds } = get();
    const b = builds[vehicleId];
    set({ builds: { ...builds, [vehicleId]: { ...b, paint: { ...b.paint, ...p } } } });
  },
  setEngine: (engineId) => {
    const { vehicleId, builds } = get();
    set({ builds: { ...builds, [vehicleId]: { ...builds[vehicleId], engineId } } });
  },
  setErgo: (s) => {
    const { vehicleId, ergo } = get();
    set({ ergo: { ...ergo, [vehicleId]: { ...ergo[vehicleId], ...s } } });
  },
  setErgoFor: (id, s) => set({ ergo: { ...get().ergo, [id]: s } }),
  resetErgo: () => {
    const { vehicleId, ergo } = get();
    set({ ergo: { ...ergo, [vehicleId]: { ...VEHICLES[vehicleId].cabin.defaults } } });
  },
  setDriver: (d) => set({ driver: { ...get().driver, ...d } }),
  setTurntable: (b) => set({ turntable: b }),
  setUnlockRanges: (b) => set({ unlockRanges: b }),
  setShowSightlines: (b) => set({ showSightlines: b }),
  setEngineOn: (b) => set({ engineOn: b }),
  saveBuild: (name) => {
    const { vehicleId, builds, saved } = get();
    const next = [{ name, savedAt: Date.now(), build: builds[vehicleId] }, ...saved].slice(0, 30);
    localStorage.setItem(LS_SAVED, JSON.stringify(next));
    set({ saved: next });
  },
  loadBuild: (b) => {
    if (!VEHICLES[b.vehicleId]) return;
    const clean = sanitize(b);
    set({ vehicleId: clean.vehicleId, builds: { ...get().builds, [clean.vehicleId]: clean } });
  },
  deleteSaved: (index) => {
    const next = get().saved.filter((_, i) => i !== index);
    localStorage.setItem(LS_SAVED, JSON.stringify(next));
    set({ saved: next });
  },
}));

useStore.subscribe((s) => {
  try {
    localStorage.setItem(LS_CURRENT, JSON.stringify({ builds: s.builds, ergo: s.ergo, vehicleId: s.vehicleId, driver: s.driver }));
  } catch {
    /* storage full or unavailable */
  }
});

export function useVehicle() {
  const id = useStore((s) => s.vehicleId);
  return VEHICLES[id];
}

export function useBuild() {
  return useStore((s) => s.builds[s.vehicleId]);
}
