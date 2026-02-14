import { useEffect, useMemo, useState } from 'react';
import Modal from './components/Modal';
import Overlay from './components/Overlay';
import MenuScreen from './screens/MenuScreen';
import GameScreen from './screens/GameScreen';
import FinaleScreen from './screens/FinaleScreen';
import type { GameMode, GameStats } from './game/types';
import { clearBestStats, loadBestStats, saveBestStats } from './utils/storage';

const EMPTY_STATS: GameStats = {
  distance: 0,
  roses: 0,
  score: 0,
  lives: 10,
  speed: 0,
  progress: 0,
};

const DODGE_POSITIONS = [
  { left: 16, top: 28 },
  { left: 84, top: 28 },
  { left: 16, top: 76 },
  { left: 84, top: 76 },
  { left: 50, top: 18 },
];

export default function App() {
  const [mode, setMode] = useState<GameMode>('menu');
  const [lastStats, setLastStats] = useState<GameStats>(EMPTY_STATS);
  const [accepted, setAccepted] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [notYetPos, setNotYetPos] = useState(DODGE_POSITIONS[1]);
  const [best, setBest] = useState(() => loadBestStats());
  const [, setTitleClicks] = useState(0);

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes rise {
        0% { transform: translateY(0) scale(0.85); opacity: 0; }
        10% { opacity: 1; }
        100% { transform: translateY(-360px) scale(1.1); opacity: 0; }
      }
    `;
    document.head.append(style);
    return () => {
      style.remove();
    };
  }, []);

  const statsLabel = useMemo(
    () => `Distance ${Math.floor(lastStats.distance)}m • Roses ${lastStats.roses} • Score ${lastStats.score}`,
    [lastStats],
  );

  const startRun = () => {
    setAccepted(false);
    setNotYetPos(DODGE_POSITIONS[1]);
    setTitleClicks(0);
    setMode('playing');
    setLastStats(EMPTY_STATS);
  };

  const handleRunFinished = (stats: GameStats, won: boolean) => {
    setLastStats(stats);
    const nextBest = {
      bestDistance: Math.max(best.bestDistance, stats.distance),
      bestRoses: Math.max(best.bestRoses, stats.roses),
    };
    setBest(nextBest);
    saveBestStats(nextBest);

    if (won) {
      setMode('win');
      window.setTimeout(() => {
        setMode('finale');
      }, 1100);
      return;
    }

    setMode('gameover');
  };

  return (
    <main className="min-h-screen px-4 py-8 text-berry sm:py-12">
      <div className="mx-auto flex min-h-[80vh] w-full max-w-6xl flex-col items-center justify-center gap-5">
        {mode === 'menu' ? (
          <MenuScreen
            best={best}
            onStart={startRun}
            onTitleClick={() => {
              setTitleClicks((prev) => {
                const next = prev + 1;
                if (next >= 5) {
                  setAccepted(false);
                  setShowNudge(false);
                  setNotYetPos(DODGE_POSITIONS[1]);
                  setMode('finale');
                  return 0;
                }
                return next;
              });
            }}
            onResetBest={() => {
              clearBestStats();
              setBest({ bestDistance: 0, bestRoses: 0 });
            }}
          />
        ) : null}

        {mode === 'playing' || mode === 'paused' ? (
          <div className="relative w-full">
            <GameScreen
              paused={mode === 'paused'}
              onPauseToggle={() => setMode((prev) => (prev === 'paused' ? 'playing' : 'paused'))}
              onGameOver={(stats) => handleRunFinished(stats, false)}
              onWin={(stats) => handleRunFinished(stats, true)}
            />
          </div>
        ) : null}

        {mode === 'win' ? (
          <div className="animate-floaty rounded-3xl bg-white/80 px-10 py-8 text-center shadow-glow">
            <h2 className="text-4xl font-black text-blush">Goal Reached! 💘</h2>
            <p className="mt-2 text-berry/80">Preparing your special finale...</p>
          </div>
        ) : null}

        {mode === 'gameover' ? (
          <div className="relative w-full max-w-xl">
            <Overlay
              title="Game Over"
              subtitle={statsLabel}
              primaryLabel="Retry"
              onPrimary={startRun}
              secondaryLabel="Back to Menu"
              onSecondary={() => setMode('menu')}
            />
            <div className="h-48 rounded-3xl bg-white/40" />
          </div>
        ) : null}

        {mode === 'finale' ? (
          <FinaleScreen
            accepted={accepted}
            notYetPos={notYetPos}
            onYes={() => setAccepted(true)}
            onNotYet={() => {
              const idx = Math.floor(Math.random() * DODGE_POSITIONS.length);
              setNotYetPos(DODGE_POSITIONS[idx]);
              if (!accepted) {
                setShowNudge(true);
              }
            }}
          />
        ) : null}

        {mode === 'gameover' || mode === 'finale' || mode === 'win' ? (
          <button
            type="button"
            onClick={() => {
              setTitleClicks(0);
              setMode('menu');
            }}
            className="rounded-xl border border-berry/20 bg-white/70 px-5 py-2 font-semibold"
          >
            Main menu
          </button>
        ) : null}
      </div>

      {showNudge ? (
        <Modal
          title="Tiny suggestion"
          message="The YES button has excellent reviews and guaranteed smiles."
          onClose={() => setShowNudge(false)}
        />
      ) : null}
    </main>
  );
}
