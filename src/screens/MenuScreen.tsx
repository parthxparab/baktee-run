import type { BestStats } from '../utils/storage';

type MenuScreenProps = {
  best: BestStats;
  onStart: () => void;
  onResetBest: () => void;
  onTitleClick: () => void;
};

export default function MenuScreen({ best, onStart, onResetBest, onTitleClick }: MenuScreenProps) {
  return (
    <div className="mx-auto w-full max-w-xl rounded-3xl bg-white/75 p-6 text-center shadow-glow backdrop-blur-md">
      <h1 className="text-5xl font-black text-berry" onClick={onTitleClick}>
        Baktee Run 💘
      </h1>
      <p className="mt-2 text-berry/80">Run, jump, and collect roses to unlock something special.</p>

      <div className="mt-5 rounded-2xl bg-rose/20 p-4 text-berry">
        <p className="font-semibold">Best Distance: {Math.floor(best.bestDistance)}m</p>
        <p className="font-semibold">Best Roses: {best.bestRoses}</p>
      </div>

      <button
        type="button"
        onClick={onStart}
        className="mt-5 w-full rounded-xl bg-blush px-5 py-3 text-lg font-black text-white transition hover:brightness-105"
      >
        Start
      </button>

      <button
        type="button"
        onClick={onResetBest}
        className="mt-2 w-full rounded-xl border border-berry/20 px-5 py-3 font-semibold text-berry"
      >
        Reset best scores
      </button>

      <div className="mt-4 text-left text-sm text-berry/80">
        <p>Desktop: Space/ArrowUp jump, ArrowDown slide, P pause</p>
        <p>Mobile: Tap jump, swipe down to slide</p>
      </div>
    </div>
  );
}
