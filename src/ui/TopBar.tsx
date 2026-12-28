import { useStore } from '../store';
import { VEHICLES, VEHICLE_ORDER } from '../data/vehicles';
import { engineSynth } from '../audio/engineSynth';

export function TopBar() {
  const vehicleId = useStore((s) => s.vehicleId);
  const setVehicle = useStore((s) => s.setVehicle);
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const engineOn = useStore((s) => s.engineOn);
  const setEngineOn = useStore((s) => s.setEngineOn);
  const turntable = useStore((s) => s.turntable);
  const setTurntable = useStore((s) => s.setTurntable);

  return (
    <header className="topbar">
      <div className="logo">
        <span className="logo-main">MOD SHOP</span>
        <span className="logo-sub">underground garage</span>
      </div>
      <nav className="vehicle-tabs">
        {VEHICLE_ORDER.map((id) => {
          const v = VEHICLES[id];
          return (
            <button key={id} className={`skew-btn ${id === vehicleId ? 'active' : ''}`} onClick={() => setVehicle(id)}>
              <span>
                <small>
                  {v.year} {v.make}
                </small>
                {v.shortName}
              </span>
            </button>
          );
        })}
      </nav>
      <div className="top-actions">
        <div className="mode-toggle">
          <button className={mode === 'garage' ? 'active' : ''} onClick={() => setMode('garage')}>
            Garage
          </button>
          <button className={mode === 'ergo' ? 'active' : ''} onClick={() => setMode('ergo')}>
            Ergo Lab
          </button>
        </div>
        <button className={`engine-btn ${engineOn ? 'on' : ''}`} onClick={() => setEngineOn(!engineOn)} title="Start / stop engine (idle sound)">
          <span className="engine-dot" />
          {engineOn ? 'Engine Stop' : 'Engine Start'}
        </button>
        <button className="ghost-btn" disabled={!engineOn} onClick={() => engineSynth.rev()} title="Blip the throttle">
          Rev
        </button>
        <label className="check">
          <input type="checkbox" checked={turntable} onChange={(e) => setTurntable(e.target.checked)} /> Turntable
        </label>
      </div>
    </header>
  );
}
