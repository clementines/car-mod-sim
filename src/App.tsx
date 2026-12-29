import { useEffect, useState } from 'react';
import { Garage } from './scene/Garage';
import { useStore } from './store';
import { TopBar } from './ui/TopBar';
import { ModMenu } from './ui/ModMenu';
import { StatsPanel } from './ui/StatsPanel';
import { LaborPanel } from './ui/LaborPanel';
import { BuildManager, ViewBar } from './ui/ViewBar';
import { ErgoControls, ErgoMetrics } from './ui/ErgoPanel';
import { EngineAudio } from './audio/EngineAudio';

export default function App() {
  const mode = useStore((s) => s.mode);
  const [panelsHidden, setPanelsHidden] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'h' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      setPanelsHidden((h) => !h);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="app">
      <Garage />
      <div className={`hud${panelsHidden ? ' panels-hidden' : ''}`}>
        <TopBar />
        {!panelsHidden &&
          (mode === 'garage' ? (
            <>
              <ModMenu />
              <StatsPanel />
              <LaborPanel />
            </>
          ) : (
            <>
              <ErgoControls />
              <ErgoMetrics />
            </>
          ))}
        <div className="bottombar">
          <ViewBar />
          <button className="panels-toggle" onClick={() => setPanelsHidden((h) => !h)} title="Toggle side panels (H)">
            {panelsHidden ? 'Show panels' : 'Hide panels'}
          </button>
          <BuildManager />
        </div>
      </div>
      <EngineAudio />
    </div>
  );
}
