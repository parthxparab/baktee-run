import { useMemo } from 'react';
import Confetti from '../components/Confetti';

type FinaleScreenProps = {
  accepted: boolean;
  notYetPos: {
    left: number;
    top: number;
  };
  onYes: () => void;
  onNotYet: () => void;
};

const dateIdeas = [
  'picnic + charcuterie board',
  'cozy cafe + errands',
  'cooking dinner together + yapping while watching a movie',
];

export default function FinaleScreen({ accepted, notYetPos, onYes, onNotYet }: FinaleScreenProps) {
  const hearts = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 2.4}s`,
        duration: `${2.6 + Math.random() * 1.8}s`,
      })),
    [],
  );

  const shareDateIdea = async (idea: string): Promise<void> => {
    const message = `Baktee & Parth, will do ${idea} 💖`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Our Valentine Date Plan 💘',
          text: message,
        });
        return;
      }

      await navigator.clipboard.writeText(message);
      window.alert('Date idea copied. Paste it anywhere to share 💌');
    } catch {
      window.alert(`Share this: ${message}`);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white/85 p-8 text-center shadow-glow">
      <Confetti fire={accepted} />

      {accepted
        ? hearts.map((heart) => (
            <span
              key={heart.id}
              className="pointer-events-none absolute text-2xl"
              style={{
                left: heart.left,
                bottom: '-18px',
                animation: `rise ${heart.duration} ease-in infinite`,
                animationDelay: heart.delay,
              }}
            >
              💖
            </span>
          ))
        : null}

      <h2 className="text-4xl font-black text-berry">Baktee, will you be my Valentine? 💖</h2>
      <p className="mt-3 text-berry/85">You made it to the end. One final choice.</p>

      <div className="relative mx-auto mt-8 flex h-32 max-w-md items-center justify-center">
        <button
          type="button"
          onClick={onYes}
          className="relative z-20 rounded-xl bg-blush px-8 py-3 text-xl font-black text-white transition hover:scale-105"
        >
          YES!!!
        </button>

        <button
          type="button"
          onMouseEnter={onNotYet}
          onClick={onNotYet}
          className="absolute z-10 rounded-xl border border-berry/20 bg-white px-5 py-3 font-semibold text-berry transition"
          style={{
            left: `${notYetPos.left}%`,
            top: `${notYetPos.top}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          Not yet
        </button>
      </div>

      {accepted ? (
        <>
          <p className="mt-7 text-xl font-black text-blush">Achievement Unlocked: Valentine Secured 💘</p>
          <div className="mt-4 rounded-2xl bg-rose/20 p-4 text-left">
            <p className="mb-2 text-center text-lg font-bold text-berry">Plan our date</p>
            <div className="grid gap-2">
              {dateIdeas.map((idea) => (
                <button
                  type="button"
                  key={idea}
                  onClick={() => void shareDateIdea(idea)}
                  className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-berry shadow-sm transition hover:translate-y-[-1px]"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
