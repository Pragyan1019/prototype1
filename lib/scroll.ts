import Lenis from 'lenis';

let lenis: Lenis | null = null;

/** Starts smooth scrolling for the page. Lenis itself stands down for people who prefer less motion. */
export function startSmoothScroll() {
  // links to a section travel there smoothly, and are marked so nothing on the way interrupts them
  lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: { userData: { jump: true } } });
  return () => {
    lenis?.destroy();
    lenis = null;
  };
}

/** True while the page is on its way to a section someone clicked. */
export const isJumping = () => Boolean(lenis?.userData.jump);

/** Carries the page to `top` and holds the wheel until it arrives. */
export function glideTo(top: number, seconds: number, easing: (t: number) => number) {
  lenis?.scrollTo(top, { duration: seconds, easing, lock: true, force: true });
}
