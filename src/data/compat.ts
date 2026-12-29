import type { Build, Part, Vehicle } from '../types';
import { getPart } from './parts';
import { installedParts, rideHeight, stockTireDiameter, wheelSetup } from './derive';
import { computeStats } from './stats';

export type Severity = 'ok' | 'info' | 'warn' | 'error';

export interface CompatMessage {
  severity: Severity;
  text: string;
}

export interface ExhaustLink {
  slot: string;
  part: Part;
}

const EXHAUST_ORDER = ['downpipe', 'testPipe', 'dpf', 'catback'];

export function exhaustChain(build: Build): ExhaustLink[] {
  return EXHAUST_ORDER.map((slot) => ({ slot, part: getPart(build.parts[slot]) }))
    .filter((l): l is ExhaustLink => !!l.part && !!l.part.exhaust);
}

function has(parts: Part[], tag: string) {
  return parts.some((p) => p.tags?.includes(tag));
}

export function checkBuild(v: Vehicle, build: Build): CompatMessage[] {
  const msgs: CompatMessage[] = [];
  const parts = installedParts(build);
  const ids = new Set(parts.map((p) => p.id));
  const stats = computeStats(v, build);

  for (const p of parts) {
    if (!p.fits.includes(v.id)) msgs.push({ severity: 'error', text: `${p.name} does not fit the ${v.shortName}.` });
  }

  // Exhaust chain continuity
  const chain = exhaustChain(build);
  for (let i = 0; i + 1 < chain.length; i++) {
    const a = chain[i].part.exhaust!;
    const b = chain[i + 1].part.exhaust!;
    if (a.outlet !== b.inlet) {
      msgs.push({ severity: 'error', text: `Exhaust mismatch: ${chain[i].part.name} outlet does not mate with ${chain[i + 1].part.name}.` });
    }
  }
  if (chain.length === 3 && !msgs.some((m) => m.text.startsWith('Exhaust mismatch'))) {
    msgs.push({ severity: 'ok', text: 'Exhaust path: turbo → ' + chain.map((l) => l.part.name.replace(/\(.*\)/, '').trim()).join(' → ') + ' → tips' });
  }
  const catted = chain.some((l) => l.part.exhaust?.catted);
  if (chain.length && !catted) msgs.push({ severity: 'warn', text: 'No catalytic converter in the exhaust path (not emissions legal).' });
  const nonStockExhaust = chain.filter((l) => !l.part.stock && (l.slot === 'downpipe' || l.slot === 'testPipe'));
  if (nonStockExhaust.length) {
    msgs.push({ severity: 'info', text: 'Aftermarket downpipe / test pipe: expect a check-engine light and emissions-legality issues without a tune.' });
  }
  if (ids.has('golf-dpf-delete')) {
    msgs.push({ severity: 'warn', text: 'DPF delete: not emissions legal. The factory calibration expects the particulate filter.' });
  }

  // Wideband sensor needs a bung
  if (has(parts, 'needsBung')) {
    if (has(parts, 'widebandBung')) {
      msgs.push({ severity: 'ok', text: 'Wideband sensor mounts in the extra O2 bung on the MAP GESi test pipe.' });
    } else {
      msgs.push({ severity: 'warn', text: 'AEM wideband needs an O2 bung for its LSU 4.9 sensor. The MAP test pipe with additional O2 bung provides one.' });
    }
  }

  // Gauges need a pod
  const gauges = parts.filter((p) => p.slot === 'gaugeWideband' || p.slot === 'gaugeBoost');
  if (gauges.length && !build.parts.gaugePod) {
    msgs.push({ severity: 'info', text: 'No gauge pod installed, so gauges are placed on the dash top.' });
  }
  if (build.parts.gaugePod && !gauges.length) msgs.push({ severity: 'info', text: 'Gauge pod installed with empty 52mm holes.' });

  // 3-port EBCS vent
  if (has(parts, 'bcs3port')) {
    if (has(parts, 'bcsVent')) msgs.push({ severity: 'ok', text: 'GrimmSpeed 3-port EBCS vents into the MAP intake vent port.' });
    else msgs.push({ severity: 'warn', text: '3-port EBCS needs a vent back to the intake; the factory intake needs a fitting (MAP AI-Rev3-WB has one).' });
  }
  if (has(parts, 'intake3in') && !has(parts, 'inlet3in')) {
    msgs.push({ severity: 'info', text: '3" intake mates best with the MAP 3" turbo inlet pipe.' });
  }

  // Tune
  if (stats.untunedGainsHp > 0) {
    msgs.push({ severity: 'warn', text: `About ${stats.untunedGainsHp} hp of bolt-on gains need an ECU tune (only partial gains shown).` });
  }

  // Clutch vs torque
  if (stats.clutchCapacity && stats.tq > stats.clutchCapacity * 0.95) {
    msgs.push({ severity: 'error', text: `Estimated ${stats.tq} lb-ft is at or above clutch capacity (${stats.clutchCapacity} lb-ft).` });
  } else if (stats.clutchCapacity && stats.tq > stats.clutchCapacity * 0.85) {
    msgs.push({ severity: 'warn', text: `Torque is close to clutch capacity (${stats.clutchCapacity} lb-ft).` });
  }
  if (ids.has('evo-clutch-kit-exedy')) {
    msgs.push({ severity: 'ok', text: 'Twin-plate kit includes CMC upgrade, Monoloc collar, OEM throwout bearing and fork stop.' });
  }
  if (ids.has('golf-clutch-sbc-stage2')) {
    msgs.push({ severity: 'ok', text: 'South Bend Stage 2 Daily clutch, listed at 395 lb-ft, keeps the dual-mass flywheel.' });
  }

  // Tire clearance
  const ws = wheelSetup(v, build);
  const rh = rideHeight(build);
  const lift = Math.min(rh.front, rh.rear);
  const allowed = v.fitment.maxTireDiameter + Math.max(0, lift) * 0.9 + Math.min(0, lift) * 0.6;
  if (ws.tireDiameter > allowed + 0.003) {
    msgs.push({ severity: 'warn', text: `Tires (${ws.sizeLabel}) may rub at this ride height. Stock is ${(stockTireDiameter(v) / 0.0254).toFixed(1)}".` });
  }
  if (ws.rimIn > v.fitment.maxRimIn || ws.rimIn < v.fitment.minRimIn) {
    msgs.push({ severity: 'warn', text: `${ws.rimIn}" rims are outside the typical ${v.fitment.minRimIn}-${v.fitment.maxRimIn}" fitment (brake / fender clearance).` });
  }
  if (stats.groundClearanceIn < 4.5) {
    msgs.push({ severity: 'warn', text: `Ground clearance about ${stats.groundClearanceIn.toFixed(1)}" (scraping risk).` });
  }

  return msgs;
}
