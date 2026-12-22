import { timer, type Timer } from 'd3-timer';

/** True when the visitor has asked their system for less motion. */
export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A clock that only runs while it is wanted. `draw` gets the seconds played so far, so a paused
 * scene picks up exactly where it stopped and nothing runs off screen.
 */
export function createClock(draw: (seconds: number) => void, start = 0) {
  let played = start;
  let last = 0;
  let running: Timer | null = null;
  return {
    play() {
      if (running) return;
      last = performance.now();
      running = timer(() => {
        const now = performance.now();
        // after a hidden tab or a long task, carry on from here instead of jumping ahead
        played += Math.min(0.05, (now - last) / 1000);
        last = now;
        draw(played);
      });
    },
    pause() {
      running?.stop();
      running = null;
    },
    seek(seconds: number) {
      played = seconds;
      draw(played);
    },
  };
}

export type Clock = ReturnType<typeof createClock>;

/** Calls back when an element comes near the screen and when it leaves it. */
export function watch(el: Element, onChange: (visible: boolean) => void, options?: IntersectionObserverInit) {
  const io = new IntersectionObserver((entries) => onChange(entries[entries.length - 1].isIntersecting), options);
  io.observe(el);
  return () => io.disconnect();
}
