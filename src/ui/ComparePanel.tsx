import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../store';
import { VEHICLES, VEHICLE_ORDER } from '../data/vehicles';
import { evaluateFor, gaugePosFor } from '../ergo/useErgo';
import { autoFit } from '../ergo/autofit';
import { SideViewSvg } from '../ergo/SideViewSvg';
import { formatProportion, formatStature } from '../ergo/anthropometry';
import { COMFORT } from '../ergo/comfortRanges';
import { effectiveRanges } from './ErgoPanel';

const ROWS = ['knee', 'hip', 'elbow', 'headroom', 'kneeClear', 'downVision', 'upVision', 'clusterView'];

export function ComparePanel({ onClose }: { onClose: () => void }) {
  const builds = useStore((s) => s.builds);
  const ergo = useStore((s) => s.ergo);
  const stature = useStore((s) => s.driver.statureM);
  const proportion = useStore((s) => s.driver.proportion);
  const unlock = useStore((s) => s.unlockRanges);
  const setErgoFor = useStore((s) => s.setErgoFor);
  const [busy, setBusy] = useState(false);

  const results = useMemo(
    () => VEHICLE_ORDER.map((id) => ({ id, v: VEHICLES[id], r: evaluateFor(VEHICLES[id], builds[id], ergo[id], stature, proportion) })),
    [builds, ergo, stature, proportion],
  );

  const fitAll = () => {
    setBusy(true);
    setTimeout(() => {
      for (const id of VEHICLE_ORDER) {
        const v = VEHICLES[id];
        setErgoFor(id, autoFit(v, stature, effectiveRanges(v.cabin.ranges, unlock), ergo[id], { gaugePos: gaugePosFor(v, builds[id]) }, proportion));
      }
      setBusy(false);
    }, 10);
  };

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Same driver, three vehicles</h2>
          <span className="muted">{formatStature(stature)} · {formatProportion(proportion)} · each vehicle uses its own seat / wheel settings</span>
          <button className="accent-btn" onClick={fitAll} disabled={busy}>
            {busy ? 'Fitting…' : 'Auto-fit all'}
          </button>
          <button onClick={onClose}>Close</button>
        </div>
        <div className="compare-grid">
          {results.map(({ id, v, r }) => (
            <div key={id} className="compare-col">
              <div className="compare-title">
                {v.shortName}
                <span className={`score-pill ${r.score >= 80 ? 'good' : r.score >= 55 ? 'fair' : 'poor'}`}>{r.score}</span>
              </div>
              <SideViewSvg v={v} result={r} height={170} showLabels={false} />
              <table className="metrics">
                <tbody>
                  {ROWS.map((rid) => {
                    const m = r.metrics.find((x) => x.id === rid);
                    if (!m) return null;
                    return (
                      <tr key={rid} className={m.status}>
                        <td>{COMFORT[rid].label}</td>
                        <td className="val">
                          {m.value.toFixed(0)}
                          {m.unit === '°' ? '°' : ` ${m.unit}`}
                        </td>
                        <td>
                          <span className={`dot ${m.status}`} />
                        </td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td>Road visible ahead of bumper</td>
                    <td className="val">{Math.max(0, r.roadAheadM).toFixed(1)} m</td>
                    <td />
                  </tr>
                </tbody>
              </table>
              {r.flags.map((f) => (
                <div key={f} className="flag">
                  {f}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
