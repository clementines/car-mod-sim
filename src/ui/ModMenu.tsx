import type { Part, PartCategory, ViewId } from '../types';
import { type MenuCategory, useBuild, useStore, useVehicle } from '../store';
import { BUILD_SHEET_IDS, CATEGORIES, SLOT_LABELS, partsFor } from '../data/parts';
import { PaintPanel } from './PaintPanel';

const CATEGORY_VIEW: Record<string, ViewId> = {
  Engine: 'engineBay',
  Exhaust: 'underbody',
  Drivetrain: 'drivetrain',
  Suspension: 'wheel',
  Paint: 'front34',
  Rims: 'wheel',
  Tires: 'wheel',
  Body: 'rear34',
  Lighting: 'front34',
  Glass: 'side',
  Interior: 'interior',
};

function statLine(p: Part) {
  const s = p.stats;
  if (!s) return null;
  const bits: string[] = [];
  if (s.hp) bits.push(`${s.hp > 0 ? '+' : ''}${s.hp} hp`);
  if (s.tq) bits.push(`${s.tq > 0 ? '+' : ''}${s.tq} lb-ft`);
  if (s.weightLb) bits.push(`${s.weightLb > 0 ? '+' : ''}${s.weightLb} lb`);
  if (s.clutchCapacityLbFt) bits.push(`${s.clutchCapacityLbFt} lb-ft clutch`);
  return bits.length ? bits.join(' · ') : null;
}

function PartTile({ p, installed, selected }: { p: Part; installed: boolean; selected: boolean }) {
  const installPart = useStore((s) => s.installPart);
  const removeSlot = useStore((s) => s.removeSlot);
  const selectPart = useStore((s) => s.selectPart);
  const stats = statLine(p);
  return (
    <div className={`part-tile ${installed ? 'installed' : ''} ${selected ? 'selected' : ''}`}>
      <button className="part-select" onClick={() => selectPart(p.id)}>
      <div className="part-head">
        {p.partNumber && <span className="pn">{p.partNumber}</span>}
        <span className="badges">
          {p.stock && <span className="badge stock">STOCK</span>}
          {BUILD_SHEET_IDS.has(p.id) && <span className="badge sheet">BUILD SHEET</span>}
          {p.statsSource === 'estimate' && stats && <span className="badge est">EST.</span>}
          {p.stats?.requiresTune && <span className="badge tune">NEEDS TUNE</span>}
        </span>
      </div>
      <div className="part-name">{p.name}</div>
      <div className="part-brand">{p.brand}</div>
      {stats && <div className="part-stats">{stats}</div>}
      {p.description && <div className="part-desc">{p.description}</div>}
      {p.components && (
        <ul className="components">
          {p.components.map((c) => (
            <li key={c.partNumber}>
              <b>{c.partNumber}</b> {c.name}
            </li>
          ))}
        </ul>
      )}
      </button>
      <div className="part-actions">
        {!installed && (
          <button className="part-action-btn" onClick={() => installPart(p.id)}>
            Install
          </button>
        )}
        {installed && !p.stock && (
          <button className="part-action-btn" onClick={() => removeSlot(p.slot)}>
            Remove
          </button>
        )}
        {installed && p.stock && <span className="part-action">Equipped</span>}
        {installed && !p.stock && <span className="part-action">Installed</span>}
      </div>
    </div>
  );
}

export function ModMenu() {
  const v = useVehicle();
  const build = useBuild();
  const category = useStore((s) => s.category);
  const selectedPartId = useStore((s) => s.selectedPartId);
  const setCategory = useStore((s) => s.setCategory);
  const setView = useStore((s) => s.setView);
  const installPart = useStore((s) => s.installPart);

  const choose = (c: MenuCategory) => {
    setCategory(c);
    if (c) setView(CATEGORY_VIEW[c]);
  };

  const groups = ['Performance', 'Visual', 'Interior'] as const;
  const parts = category && category !== 'Paint' ? partsFor(v.id, category as PartCategory) : [];
  const slots = [...new Set(parts.map((p) => p.slot))];
  const sheetParts = [...BUILD_SHEET_IDS].filter((id) => !Object.values(build.parts).includes(id));

  return (
    <aside className="panel left-panel">
      {!category ? (
        <>
          {groups.map((g) => {
            const cats = CATEGORIES.filter((c) => c.group === g && (c.id === 'Paint' || partsFor(v.id, c.id as PartCategory).length > 0));
            if (cats.length === 0) return null;
            return (
              <div key={g} className="menu-group">
                <h3>{g}</h3>
                {cats.map((c) => (
                  <button key={c.id} className="menu-item" onClick={() => choose(c.id)}>
                    {c.label}
                    <span className="chev">›</span>
                  </button>
                ))}
              </div>
            );
          })}
          {v.id === 'evoXFE' && (
            <div className="menu-group">
              <h3>Your build sheet</h3>
              <button className="menu-item accent" disabled={sheetParts.length === 0} onClick={() => sheetParts.forEach((id) => installPart(id))}>
                {sheetParts.length ? `Install all build-sheet parts (${sheetParts.length} left)` : 'Build sheet fully installed'}
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <button className="back-btn" onClick={() => choose(null)}>
            ‹ Back
          </button>
          <h2 className="cat-title">{CATEGORIES.find((c) => c.id === category)?.label}</h2>
          {category === 'Paint' ? (
            <PaintPanel />
          ) : (
            <div className="part-list">
              {slots.map((slot) => (
                <div key={slot} className="slot-group">
                  <h4>{SLOT_LABELS[slot] ?? slot}</h4>
                  {parts
                    .filter((p) => p.slot === slot)
                    .map((p) => (
                      <PartTile key={p.id} p={p} installed={build.parts[slot] === p.id} selected={selectedPartId === p.id} />
                    ))}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </aside>
  );
}
