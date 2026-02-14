export type InputState = {
  jumpQueued: boolean;
  slideQueued: boolean;
  pauseQueued: boolean;
};

export const createInput = (): InputState => ({
  jumpQueued: false,
  slideQueued: false,
  pauseQueued: false,
});

export const bindInput = (target: HTMLElement, input: InputState): (() => void) => {
  let touchStartY = 0;

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.code === 'Space' || event.code === 'ArrowUp') {
      event.preventDefault();
      input.jumpQueued = true;
    }

    if (event.code === 'ArrowDown') {
      input.slideQueued = true;
    }

    if (event.code === 'KeyP') {
      input.pauseQueued = true;
    }
  };

  const onPointerDown = () => {
    input.jumpQueued = true;
  };

  const onTouchStart = (event: TouchEvent) => {
    touchStartY = event.touches[0]?.clientY ?? 0;
    input.jumpQueued = true;
  };

  const onTouchEnd = (event: TouchEvent) => {
    const touchEndY = event.changedTouches[0]?.clientY ?? touchStartY;
    if (touchEndY - touchStartY > 50) {
      input.slideQueued = true;
    }
  };

  window.addEventListener('keydown', onKeyDown, { passive: false });
  target.addEventListener('pointerdown', onPointerDown);
  target.addEventListener('touchstart', onTouchStart, { passive: true });
  target.addEventListener('touchend', onTouchEnd, { passive: true });

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    target.removeEventListener('pointerdown', onPointerDown);
    target.removeEventListener('touchstart', onTouchStart);
    target.removeEventListener('touchend', onTouchEnd);
  };
};
