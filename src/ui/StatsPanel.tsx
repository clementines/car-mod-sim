import { useBuild, useStore, useVehicle } from '../store';
import { computeStats } from '../data/stats';
import { checkBuild } from '../data/compat';
import { installedParts, wheelSetup } from '../data/derive';
import { SLOT_LABELS } from '../data/parts';

function Bar({ label, value, stock, max, unit, invert }: { label: string; value: number; stock: number; max: number; unit: string; invert?: boolean }) {
  const pct = Math.min(100, (value / max) * 100);
  const stockPct = Math.min(100, (stock / max) * 100);
  const delta = value - stock;
  const better = invert ? delta < 0 : delta > 0;
  return (
    <div className="stat-bar">
      <div className="stat-label">
        <span>{label}</span>
        <span className="stat-val">
          {value.toLocaleString(undefined, { maximumFractionDigits: 1 })} {unit}
          {Math.abs(delta) > 0.05 && (
            <em className={better ? 'up' : 'down'}>
              {' '}
              ({delta > 0 ? '+' : ''}
              {delta.toLocaleString(undefined, { maximumFractionDigits: 1 })})
            </em>
          )}
        </span>
      </div>
      <div className="bar-track">
        <div className="bar-stock" style={{ width: `${stockPct}%` }} />
        <div className={`bar-fill ${better ? 'up' : Math.abs(delta) > 0.05 ? 'down' : ''}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function StatsPanel() {
  const v = useVehicle();
  const build = useBuild();
  const setEngine = useStore((s) => s.setEngine);
  const stats = computeStats(v, build);
  const stockStats = computeStats(v, { ...build, parts: v.defaultParts });
  const msgs = checkBuild(v, build);
  const ws = wheelSetup(v, build);
  const mods = installedParts(build).filter((p) => !p.stock);

  return (
    <aside className="panel right-panel">
      <div className="car-title">
        <div className="car-year">
          {v.year} {v.make}
        </div>
        <div className="car-name">
          {v.model} <span>{v.trim}</span>
        </div>
        <div className="car-drive">{v.drive}</div>
      </div>
      {v.engines.length > 1 ? (
        <select className="engine-select" value={build.engineId} onChange={(e) => setEngine(e.target.value)}>
          {v.engines.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
      ) : (
        <div className="engine-name">{v.engines[0].name}</div>
      )}

      <div className="stats">
        <Bar label="Power" value={stats.hp} stock={stats.stockHp} max={600} unit="hp" />
        <Bar label="Torque" value={stats.tq} stock={stats.stockTq} max={650} unit="lb-ft" />
        <Bar label="Curb weight" value={stats.weightLb} stock={stockStats.weightLb} max={6000} unit="lb" invert />
        {stats.clutchCapacity && <Bar label="Clutch capacity" value={stats.clutchCapacity} stock={stockStats.clutchCapacity ?? 0} max={700} unit="lb-ft" />}
        <Bar label="Ground clearance" value={stats.groundClearanceIn} stock={stockStats.groundClearanceIn} max={14} unit="in" />
        <div className="kv">
          <span>Wheels / tires</span>
          <b>{ws.sizeLabel}</b>
        </div>
        <div className="kv">
          <span>Power-to-weight</span>
          <b>{(stats.weightLb / stats.hp).toFixed(1)} lb/hp</b>
        </div>
        {stats.estimated && <div className="footnote">EST. = approximate gain; real results depend on tune, fuel and dyno.</div>}
      </div>

      <h4>Fitment &amp; compatibility</h4>
      <ul className="compat">
        {msgs.length === 0 && <li className="info">Stock configuration.</li>}
        {msgs.map((m, i) => (
          <li key={i} className={m.severity}>
            {m.text}
          </li>
        ))}
      </ul>

      <h4>Installed mods ({mods.length})</h4>
      <ul className="mods">
        {mods.map((p) => (
          <li key={p.id}>
            <span className="slot">{SLOT_LABELS[p.slot] ?? p.slot}</span> {p.partNumber ?? p.name}
          </li>
        ))}
      </ul>
    </aside>
  );
}
