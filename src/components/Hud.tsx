import type { GameStats } from '../game/types';

type HudProps = {
  stats: GameStats;
};

export default function Hud({ stats }: HudProps) {
  return (
    <div className="w-full rounded-2xl bg-white/70 p-3 backdrop-blur-md shadow-sm">
      <div className="grid grid-cols-4 gap-2 text-center text-sm sm:text-base">
        <div>
          <p className="text-berry/70">Distance</p>
          <p className="font-bold text-berry">{Math.floor(stats.distance)}m</p>
        </div>
        <div>
          <p className="text-berry/70">Roses</p>
          <p className="font-bold text-berry">{stats.roses}</p>
        </div>
        <div>
          <p className="text-berry/70">Lives</p>
          <p className="font-bold text-berry">{stats.lives}</p>
        </div>
        <div>
          <p className="text-berry/70">Score</p>
          <p className="font-bold text-berry">{stats.score}</p>
        </div>
      </div>
      <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-rose/30">
        <div
          className="h-full bg-gradient-to-r from-blush to-berry transition-all"
          style={{ width: `${Math.floor(stats.progress * 100)}%` }}
        />
      </div>
      <p className="mt-1 text-center text-xs text-berry/70">Progress to reward</p>
    </div>
  );
}
