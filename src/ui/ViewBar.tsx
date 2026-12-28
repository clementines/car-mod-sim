import { useState } from 'react';
import { encodeShare, useStore } from '../store';
import { VEHICLES } from '../data/vehicles';
import { ERGO_VIEWS, GARAGE_VIEWS, VIEW_LABELS } from '../scene/CameraPresets';

export function ViewBar() {
  const mode = useStore((s) => s.mode);
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const views = mode === 'ergo' ? ERGO_VIEWS : GARAGE_VIEWS;
  return (
    <div className="viewbar">
      {views.map((id) => (
        <button key={id} className={view === id ? 'active' : ''} onClick={() => setView(id)}>
          {VIEW_LABELS[id]}
        </button>
      ))}
    </div>
  );
}

export function BuildManager() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const vehicleId = useStore((s) => s.vehicleId);
  const build = useStore((s) => s.builds[s.vehicleId]);
  const ergo = useStore((s) => s.ergo[s.vehicleId]);
  const saved = useStore((s) => s.saved);
  const saveBuild = useStore((s) => s.saveBuild);
  const loadBuild = useStore((s) => s.loadBuild);
  const deleteSaved = useStore((s) => s.deleteSaved);
  const resetBuild = useStore((s) => s.resetBuild);

  const share = async () => {
    const url = `${location.origin}${location.pathname}#build=${encodeShare(build, ergo)}`;
    try {
      await navigator.clipboard.writeText(url);
      setMsg('Share link copied');
    } catch {
      window.prompt('Copy this link', url);
    }
    setTimeout(() => setMsg(''), 2000);
  };

  return (
    <div className="build-manager">
      <button onClick={() => setOpen(!open)}>Builds</button>
      <button onClick={share}>Share</button>
      <button
        onClick={() => {
          if (confirm('Reset this vehicle to stock?')) resetBuild();
        }}
      >
        Reset
      </button>
      {msg && <span className="toast">{msg}</span>}
      {open && (
        <div className="builds-pop">
          <div className="save-row">
            <input placeholder={`${VEHICLES[vehicleId].shortName} build name`} value={name} onChange={(e) => setName(e.target.value)} />
            <button
              onClick={() => {
                saveBuild(name.trim() || `${VEHICLES[vehicleId].shortName} build`);
                setName('');
              }}
            >
              Save
            </button>
          </div>
          {saved.length === 0 && <div className="empty">No saved builds yet.</div>}
          <ul>
            {saved.map((s, i) => (
              <li key={s.savedAt}>
                <button className="load" onClick={() => loadBuild(s.build)}>
                  <b>{s.name}</b>
                  <small>
                    {VEHICLES[s.build.vehicleId].shortName} · {new Date(s.savedAt).toLocaleString()}
                  </small>
                </button>
                <button className="del" onClick={() => deleteSaved(i)}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
