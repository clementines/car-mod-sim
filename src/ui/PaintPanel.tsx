import type { PaintFinish } from '../types';
import { useBuild, useStore, useVehicle } from '../store';

const FINISHES: PaintFinish[] = ['gloss', 'metallic', 'pearl', 'matte', 'candy'];

export function PaintPanel() {
  const v = useVehicle();
  const build = useBuild();
  const setPaint = useStore((s) => s.setPaint);
  const p = build.paint;
  return (
    <div className="paint-panel">
      <h4>Factory colors</h4>
      <div className="swatches">
        {v.paints
          .filter((c) => c.oem)
          .map((c) => (
            <button
              key={c.name}
              className={`swatch ${p.name === c.name ? 'active' : ''}`}
              style={{ background: c.color }}
              title={`${c.name} (${c.finish})`}
              onClick={() => setPaint({ color: c.color, finish: c.finish, name: c.name })}
            />
          ))}
      </div>
      <h4>Custom shop colors</h4>
      <div className="swatches">
        {v.paints
          .filter((c) => !c.oem)
          .map((c) => (
            <button
              key={c.name}
              className={`swatch ${p.name === c.name ? 'active' : ''}`}
              style={{ background: c.color }}
              title={`${c.name} (${c.finish})`}
              onClick={() => setPaint({ color: c.color, finish: c.finish, name: c.name })}
            />
          ))}
        <label className="swatch picker" title="Pick any color">
          <input type="color" value={p.color} onChange={(e) => setPaint({ color: e.target.value, name: 'Custom' })} />
        </label>
      </div>
      <div className="paint-name">{p.name}</div>
      <h4>Finish</h4>
      <div className="seg">
        {FINISHES.map((f) => (
          <button key={f} className={p.finish === f ? 'active' : ''} onClick={() => setPaint({ finish: f })}>
            {f}
          </button>
        ))}
      </div>
      {v.body.style !== 'truck' && (
        <>
          <h4>Roof</h4>
          <div className="seg">
            <button className={!p.roofColor ? 'active' : ''} onClick={() => setPaint({ roofColor: null })}>
              Body color
            </button>
            <button className={p.roofColor === '#0b0b0d' ? 'active' : ''} onClick={() => setPaint({ roofColor: '#0b0b0d' })}>
              Black{v.id === 'evoXFE' ? ' (FE)' : ''}
            </button>
            <label className="seg-color">
              <input type="color" value={p.roofColor ?? '#000000'} onChange={(e) => setPaint({ roofColor: e.target.value })} />
            </label>
          </div>
        </>
      )}
    </div>
  );
}
