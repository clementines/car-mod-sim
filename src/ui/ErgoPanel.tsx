import { useState } from 'react';
import type { ErgoRanges, ErgoSettings } from '../types';
import { useBuild, useStore, useVehicle } from '../store';
import { DRIVER_PRESETS, anthro, formatProportion, formatSegmentCm, formatStature } from '../ergo/anthropometry';
import { autoFit } from '../ergo/autofit';
import { gaugePosFor, useErgoResult } from '../ergo/useErgo';
import { SideViewSvg } from '../ergo/SideViewSvg';
import { ComparePanel } from './ComparePanel';

const UNLOCKED: ErgoRanges = {
  seatTrack: [-0.25, 0.25],
  seatHeight: [-0.08, 0.1],
  cushionTilt: [0, 25],
  recline: [0, 55],
  wheelTilt: [-12, 12],
  wheelTelescope: [-0.08, 0.08],
  pedalOffset: [-0.05, 0.1],
};

const SLIDERS: { key: keyof ErgoSettings; label: string; unit: 'mm' | 'deg'; hint: string }[] = [
  { key: 'seatTrack', label: 'Seat fore / aft', unit: 'mm', hint: '+ = forward' },
  { key: 'seatHeight', label: 'Seat height', unit: 'mm', hint: '' },
  { key: 'cushionTilt', label: 'Cushion tilt', unit: 'deg', hint: 'front edge up' },
  { key: 'recline', label: 'Seatback recline', unit: 'deg', hint: 'from vertical' },
  { key: 'wheelTilt', label: 'Wheel tilt', unit: 'deg', hint: '+ = column up' },
  { key: 'wheelTelescope', label: 'Wheel telescope', unit: 'mm', hint: '+ = toward driver' },
  { key: 'pedalOffset', label: 'Pedal extenders', unit: 'mm', hint: 'aftermarket' },
];

export function effectiveRanges(base: ErgoRanges, unlocked: boolean): ErgoRanges {
  if (!unlocked) return base;
  const out = { ...base };
  for (const k of Object.keys(UNLOCKED) as (keyof ErgoRanges)[]) {
    out[k] = [Math.min(base[k][0], UNLOCKED[k][0]), Math.max(base[k][1], UNLOCKED[k][1])];
  }
  return out;
}

export function ErgoControls() {
  const v = useVehicle();
  const build = useBuild();
  const driver = useStore((s) => s.driver);
  const setDriver = useStore((s) => s.setDriver);
  const settings = useStore((s) => s.ergo[s.vehicleId]);
  const setErgo = useStore((s) => s.setErgo);
  const resetErgo = useStore((s) => s.resetErgo);
  const unlock = useStore((s) => s.unlockRanges);
  const setUnlock = useStore((s) => s.setUnlockRanges);
  const showSightlines = useStore((s) => s.showSightlines);
  const setShowSightlines = useStore((s) => s.setShowSightlines);
  const ranges = effectiveRanges(v.cabin.ranges, unlock);
  const [busy, setBusy] = useState(false);
  const segments = anthro(driver.statureM, driver.proportion);

  const fit = () => {
    setBusy(true);
    setTimeout(() => {
      setErgo(autoFit(v, driver.statureM, ranges, settings, { gaugePos: gaugePosFor(v, build) }, driver.proportion));
      setBusy(false);
    }, 10);
  };

  return (
    <aside className="panel left-panel ergo-controls">
      <h3>Driver</h3>
      <div className="seg wrap">
        {DRIVER_PRESETS.map((p) => (
          <button key={p.id} className={driver.preset === p.id ? 'active' : ''} onClick={() => setDriver({ preset: p.id, statureM: p.statureM, proportion: 0 })}>
            {p.label}
          </button>
        ))}
      </div>
      <label className="slider">
        <span>
          Stature <b>{formatStature(driver.statureM)}</b>
        </span>
        <input
          type="range"
          min={1.45}
          max={2.05}
          step={0.005}
          value={driver.statureM}
          onChange={(e) => setDriver({ preset: 'custom', statureM: Number(e.target.value) })}
        />
      </label>
      <label className="slider">
        <span>
          Leg / torso <b>{formatProportion(driver.proportion)}</b>
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={driver.proportion}
          onChange={(e) => setDriver({ preset: 'custom', proportion: Number(e.target.value) })}
        />
      </label>
      <p className="footnote">
        Thigh {formatSegmentCm(segments.thigh)} · shank {formatSegmentCm(segments.shank)} · trunk {formatSegmentCm(segments.trunk)}. The leg / torso transfer is an estimate: stature stays fixed while length moves from the trunk onto the legs.
      </p>

      <h3>Seat &amp; controls</h3>
      {SLIDERS.map(({ key, label, unit, hint }) => {
        const [lo, hi] = ranges[key];
        const fixed = hi - lo < 1e-6;
        const scale = unit === 'mm' ? 1000 : 1;
        return (
          <label key={key} className={`slider ${fixed ? 'fixed' : ''}`}>
            <span>
              {label}{' '}
              <b>
                {(settings[key] * scale).toFixed(0)}
                {unit === 'mm' ? ' mm' : '°'}
              </b>
              {fixed ? <i> not adjustable</i> : hint && <i> {hint}</i>}
            </span>
            <input type="range" min={lo} max={hi} step={unit === 'mm' ? 0.001 : 0.5} value={settings[key]} disabled={fixed} onChange={(e) => setErgo({ [key]: Number(e.target.value) })} />
          </label>
        );
      })}
      <label className="check">
        <input type="checkbox" checked={unlock} onChange={(e) => setUnlock(e.target.checked)} /> Unlock ranges (what-if: aftermarket rails, hubs, pedals)
      </label>
      <label className="check">
        <input type="checkbox" checked={showSightlines} onChange={(e) => setShowSightlines(e.target.checked)} /> Show sightlines
      </label>
      <div className="btn-row">
        <button className="accent-btn" onClick={fit} disabled={busy}>
          {busy ? 'Fitting…' : 'Auto-fit driver'}
        </button>
        <button onClick={resetErgo}>Reset</button>
      </div>
      <p className="footnote">
        Adjustment ranges are {v.cabin.rangesSource === 'estimate' ? 'estimates' : 'manufacturer values'} for this vehicle; cabin geometry approximates published headroom and legroom. Joint-angle comfort ranges stay the same when leg / torso proportion changes.
      </p>
    </aside>
  );
}

export function ErgoMetrics() {
  const v = useVehicle();
  const result = useErgoResult();
  const [compare, setCompare] = useState(false);
  const scoreClass = result.score >= 80 ? 'good' : result.score >= 55 ? 'fair' : 'poor';
  return (
    <aside className="panel right-panel ergo-metrics">
      <div className="score-row">
        <div className={`score ${scoreClass}`}>
          <b>{result.score}</b>
          <span>comfort score</span>
        </div>
        <button className="accent-btn" onClick={() => setCompare(true)}>
          Compare all 3
        </button>
      </div>
      <SideViewSvg v={v} result={result} />
      {result.flags.length > 0 && (
        <ul className="compat">
          {result.flags.map((f) => (
            <li key={f} className="error">
              {f}
            </li>
          ))}
        </ul>
      )}
      <table className="metrics">
        <tbody>
          {result.metrics.map((m) => (
            <tr key={m.id} className={m.status}>
              <td>
                {m.label}
                {m.note && <small>{m.note}</small>}
              </td>
              <td className="val">
                {m.value.toFixed(0)}
                {m.unit === '°' ? '°' : ` ${m.unit}`}
              </td>
              <td>
                <span className={`dot ${m.status}`} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="footnote">Green / amber / red follow published preferred-driving-posture ranges (Porter &amp; Gyi; Hanson et al.).</p>
      {compare && <ComparePanel onClose={() => setCompare(false)} />}
    </aside>
  );
}
