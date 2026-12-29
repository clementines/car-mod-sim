import { useStore } from '../store';
import { getPart } from '../data/parts';
import { procedureFor } from '../data/service/procedures';
import type { CitedLine, LaborTime } from '../types';

function Lines({ title, lines }: { title: string; lines: CitedLine[] }) {
  return (
    <section>
      <h4>{title}</h4>
      <ol className="labor-lines">
        {lines.map((item, i) => (
          <li key={`${title}-${i}`}>
            <div>{item.text}</div>
            {item.source ? (
              <div className="labor-source">
                <a href={item.source.url} target="_blank" rel="noreferrer">
                  {item.source.title}
                </a>
                <span>{item.source.configuration}</span>
              </div>
            ) : (
              <div className="labor-source">unavailable</div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function LaborBlock({ labor, note }: { labor: LaborTime | null; note?: string }) {
  return (
    <section>
      <h4>Labor</h4>
      {labor ? (
        <div className="labor-time">
          <div>
            {labor.operation}: {labor.time}
          </div>
          {labor.label && <div>{labor.label}</div>}
          <div className="labor-source">
            <a href={labor.source.url} target="_blank" rel="noreferrer">
              {labor.source.title}
            </a>
            <span>{labor.source.configuration}</span>
          </div>
        </div>
      ) : (
        <div className="labor-source">unavailable</div>
      )}
      {note && <p className="labor-note">{note}</p>}
    </section>
  );
}

export function LaborPanel() {
  const vehicleId = useStore((s) => s.vehicleId);
  const partId = useStore((s) => s.selectedPartId);
  const laborMode = useStore((s) => s.laborMode);
  const setLaborMode = useStore((s) => s.setLaborMode);
  const selectPart = useStore((s) => s.selectPart);
  if (!partId) return null;
  const part = getPart(partId);
  const proc = procedureFor(vehicleId, partId);
  if (!part || !proc) return null;

  return (
    <aside className="labor-panel">
      <div className="labor-head">
        <div>
          <div className="labor-kicker">Labor views</div>
          <strong>{part.name}</strong>
        </div>
        <button className="labor-close" onClick={() => selectPart(null)}>
          Close
        </button>
      </div>
      <div className="labor-modes">
        <button className={laborMode === 'exploded' ? 'on' : ''} onClick={() => setLaborMode('exploded')}>
          Exploded
        </button>
        <button className={laborMode === 'cutaway' ? 'on' : ''} onClick={() => setLaborMode('cutaway')}>
          Cutaway
        </button>
      </div>
      <p className="labor-assembly">
        Assembly: {proc.assembly.text}
        {proc.assembly.source ? ` — ${proc.assembly.source.configuration}` : ''}
      </p>
      {!proc.orderAvailable && <p className="labor-note">Exploded order unavailable. The pieces are shown without a sourced removal order.</p>}
      <Lines title="Access parts" lines={proc.accessParts} />
      <Lines title="Removal" lines={proc.removal} />
      <Lines title="Installation" lines={proc.installation} />
      <Lines title="Fasteners" lines={proc.fasteners} />
      <Lines title="One-time hardware" lines={proc.oneTime} />
      <Lines title="Fluids" lines={proc.fluids} />
      <Lines title="Tools" lines={proc.tools} />
      <LaborBlock labor={proc.labor} note={proc.unavailableNote} />
    </aside>
  );
}
