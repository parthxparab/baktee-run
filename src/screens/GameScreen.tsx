import { useEffect, useMemo, useRef, useState } from 'react';
import Hud from '../components/Hud';
import Overlay from '../components/Overlay';
import { GameEngine } from '../game/engine';
import { GAME_HEIGHT, GAME_WIDTH } from '../game/constants';
import { createInput, bindInput } from '../game/input';
import { renderGame } from '../game/render';
import type { GameStats } from '../game/types';

type GameScreenProps = {
  paused: boolean;
  onPauseToggle: () => void;
  onGameOver: (stats: GameStats) => void;
  onWin: (stats: GameStats) => void;
};

const DEFAULT_STATS: GameStats = {
  distance: 0,
  roses: 0,
  score: 0,
  lives: 10,
  speed: 0,
  progress: 0,
};

export default function GameScreen({ paused, onPauseToggle, onGameOver, onWin }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);
  const engineRef = useRef<GameEngine | null>(null);
  const [stats, setStats] = useState<GameStats>(DEFAULT_STATS);
  const input = useMemo(() => createInput(), []);

  useEffect(() => {
    const engine = new GameEngine();
    engineRef.current = engine;

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(GAME_WIDTH * dpr);
    canvas.height = Math.floor(GAME_HEIGHT * dpr);
    canvas.style.width = `${GAME_WIDTH}px`;
    canvas.style.height = `${GAME_HEIGHT}px`;

    const unbind = bindInput(canvas, input);

    const loop = (time: number) => {
      if (!lastRef.current) {
        lastRef.current = time;
      }
      const dt = (time - lastRef.current) / 1000;
      lastRef.current = time;

      if (input.pauseQueued) {
        input.pauseQueued = false;
        onPauseToggle();
      }

      if (!paused) {
        engine.update(dt, input);
      }

      const nextStats = engine.getStats();
      setStats(nextStats);

      renderGame(context, engine.state, dpr);

      if (engine.state.isOver) {
        onGameOver(nextStats);
        return;
      }
      if (engine.state.isWon) {
        onWin(nextStats);
        return;
      }

      rafRef.current = window.requestAnimationFrame(loop);
    };

    rafRef.current = window.requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
      unbind();
    };
  }, [input, onGameOver, onPauseToggle, onWin, paused]);

  return (
    <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center gap-3">
      <Hud stats={stats} />
      <div className="relative w-full overflow-hidden rounded-3xl border border-white/50 bg-white/30 p-2 shadow-glow">
        <div className="w-full overflow-auto">
          <canvas
            ref={canvasRef}
            className="mx-auto block rounded-2xl bg-[#ffe9f1]"
            width={GAME_WIDTH}
            height={GAME_HEIGHT}
          />
        </div>

        {paused ? (
          <Overlay
            title="Paused"
            subtitle="Press P or tap resume to continue."
            primaryLabel="Resume"
            onPrimary={onPauseToggle}
          />
        ) : null}
      </div>
      <p className="text-sm text-berry/80">Tap/click canvas to jump and start moving.</p>
    </div>
  );
}
