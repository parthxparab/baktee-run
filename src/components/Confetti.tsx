import { useEffect } from 'react';
import confetti from 'canvas-confetti';

type ConfettiProps = {
  fire: boolean;
};

export default function Confetti({ fire }: ConfettiProps) {
  useEffect(() => {
    if (!fire) {
      return;
    }

    const end = Date.now() + 1500;
    const tick = () => {
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.55 },
        colors: ['#ff4f81', '#ff7aa2', '#ffd1e1', '#7a1f48'],
      });
      if (Date.now() < end) {
        window.requestAnimationFrame(tick);
      }
    };

    tick();
  }, [fire]);

  return null;
}
