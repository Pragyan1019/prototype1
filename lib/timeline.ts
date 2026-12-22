import { easeCubicOut, easePolyInOut, easeQuadInOut } from 'd3-ease';
import { interpolateNumber } from 'd3-interpolate';
import { createClock } from './motion';

/*
 * The product scenes are ordinary HTML. Each moving part says what it does in a data-tl attribute,
 * with times in tenths of a second on a 12 second script:
 *
 *   u|d|l|r|f|p IN OUT    rise, drop, slide from the left or right, fade or pop in at IN, leave at OUT
 *   wipe AT FOR           line of text arrives
 *   grow AT FOR           bar fills from its origin
 *   draw AT FOR           line draws itself (needs pathLength="1")
 *   count AT FOR          number runs from 0 to 100
 *   press AT              button is pressed
 *   move AT FOR X0 Y0 X1 Y1   travels between two points, in tenths of a pixel
 *
 * One clock per scene drives all of them, so parts can never drift apart, and a style is only
 * written when its value has really changed.
 */
const SCRIPT = 120;
const LOOP_SECONDS = 14;
const END = 109.2; // everything clears together before the loop starts again
const LEAVE = 6;

type Pose = { o?: number; x?: number; y?: number; s?: number; sx?: number; dash?: number; text?: number };

const FROM: Record<string, Pose & { take: number }> = {
  u: { y: 18, take: 9.6 },
  d: { y: -14, take: 8.4 },
  l: { x: -28, take: 10.8 },
  r: { x: 28, take: 10.8 },
  p: { s: 0.8, take: 7.2 },
  f: { take: 6 },
};

const grow = easePolyInOut.exponent(2.4);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const part = (t: number, at: number, take: number) => clamp((t - at) / take);
const leave = (t: number) => 1 - part(t, END, LEAVE);

// quick start, steady middle, soft stop
const cruise = (k: number) => (k < 0.2 ? 3 * k * k : k > 0.8 ? 1 - 3 * (1 - k) ** 2 : 0.12 + ((k - 0.2) * 0.76) / 0.6);

function track(spec: string): (t: number) => Pose {
  const [kind, ...rest] = spec.split(' ');
  const [a, b, ...c] = rest.map(Number);
  switch (kind) {
    case 'wipe':
      return (t) => {
        const k = easeCubicOut(part(t, a, b));
        return { o: k * leave(t), y: 9 * (1 - k) };
      };
    case 'grow':
      return (t) => ({ sx: grow(part(t, a, b)), o: leave(t) });
    case 'draw':
      return (t) => ({ dash: 1 - easeQuadInOut(part(t, a, b)) * leave(t) });
    case 'count':
      return (t) => ({ text: Math.round(100 * easeCubicOut(part(t, a, b)) * leave(t)) });
    case 'press':
      return (t) => ({ s: 1 - 0.06 * (t < a + 1.6 ? easeQuadInOut(part(t, a - 1.2, 2.8)) : 1 - easeCubicOut(part(t, a + 1.6, 5))) });
    case 'move': {
      const x = interpolateNumber(c[0] / 10, c[2] / 10);
      const y = interpolateNumber(c[1] / 10, c[3] / 10);
      return (t) => {
        const k = part(t, a, b === 5 ? 10.8 : b);
        return { o: Math.min(1, k / 0.2, (1 - k) / 0.2), x: x(cruise(k)), y: y(cruise(k)) };
      };
    }
  }
  const from = FROM[kind];
  const stays = b >= 110;
  const crossfade = kind === 'f';
  return (t) => {
    // a part that is there from the start fades back in as the loop closes
    const k = a === 0 ? 1 : easeCubicOut(part(t, a + (crossfade ? 2.2 : 0), from.take));
    const out = easeQuadInOut(stays ? part(t, END, LEAVE) : part(t, b, crossfade ? 3.1 : LEAVE));
    const back = a === 0 ? part(t, 114, 6) : 0;
    return {
      o: Math.max(k * (1 - out), back),
      x: (from.x ?? 0) * (1 - k),
      y: (from.y ?? 0) * (1 - k) - (crossfade || kind === 'p' ? 0 : 10 * out),
      s: from.s === undefined ? 1 : from.s + (1 - from.s) * k,
    };
  };
}

export function createScene(root: Element) {
  const parts = Array.from(root.querySelectorAll<HTMLElement | SVGPathElement>('[data-tl]'), (el) => ({
    el,
    pose: track(el.dataset.tl!),
    opacity: '',
    transform: '',
    other: '',
  }));

  const draw = (seconds: number) => {
    const t = ((seconds % LOOP_SECONDS) / LOOP_SECONDS) * SCRIPT;
    for (const p of parts) {
      const { o, x = 0, y = 0, s = 1, sx, dash, text } = p.pose(t);
      if (o !== undefined) {
        const opacity = o.toFixed(3);
        if (opacity !== p.opacity) p.el.style.opacity = p.opacity = opacity;
      }
      if (dash !== undefined || text !== undefined) {
        const other = dash === undefined ? String(text) : dash.toFixed(4);
        if (other === p.other) continue;
        p.other = other;
        if (dash === undefined) p.el.textContent = other;
        else p.el.style.strokeDashoffset = other;
        continue;
      }
      const transform = sx === undefined ? `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(4)})` : `scaleX(${sx.toFixed(4)})`;
      if (transform !== p.transform) p.el.style.transform = p.transform = transform;
    }
  };

  const clock = createClock(draw);
  draw(0);
  return {
    setPlaying(on: boolean) {
      root.classList.toggle('playing', on);
      if (on) clock.play();
      else clock.pause();
    },
    /** The finished picture, for people who prefer no motion. */
    rest: () => clock.seek(LOOP_SECONDS * 0.89),
    stop: clock.pause,
  };
}
