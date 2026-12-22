'use client';

import { easeCubicInOut, easeCubicOut } from 'd3-ease';
import { interpolateNumber, piecewise } from 'd3-interpolate';
import { timer } from 'd3-timer';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import TestimonialHalo from './TestimonialHalo';
import { quotes } from '@/content/site';
import { prefersStill, watch } from '@/lib/motion';

const N = quotes.length;
const REST = 3400; // ms each person keeps the front
const FAR = 2.5; // where a card wraps round to the other side, out of sight
const x = piecewise(interpolateNumber, [0, 390, 700, 960]);
const scale = piecewise(interpolateNumber, [1, 0.86, 0.74, 0.62]);
const opacity = piecewise(interpolateNumber, [1, 1, 1, 1, 1, 0]);

const TONES = [
  ['#5677e1', 'linear-gradient(160deg,#6f8bea,#3f5fcf)'],
  ['#b06a00', 'linear-gradient(160deg,#c98414,#9a5b00)'],
  ['#c2491a', 'linear-gradient(160deg,#d9612c,#ab3f14)'],
  ['#17806a', 'linear-gradient(160deg,#219079,#126a57)'],
];

/** Card i's place when the belt stands at `at`: 0 is the middle, negative is to the left. */
const place = (i: number, at: number) => {
  const d = (((i - at) % N) + N) % N;
  return d > N / 2 ? d - N : d;
};

const pose = (i: number, at: number) => {
  const d = place(i, at);
  const a = Math.abs(d);
  return {
    transform: `translateX(${(Math.sign(d) * x(a / 3)).toFixed(2)}px) scale(${scale(a / 3).toFixed(4)})`,
    opacity: Number(opacity(Math.min(1, a / FAR)).toFixed(3)),
    zIndex: 10 - Math.round(a * 2),
  };
};

export default function Testimonials() {
  // `by` is who asked for the move: the page itself, or the visitor
  const [{ turn, by }, setMove] = useState<{ turn: number; by: 'page' | 'visitor' }>({ turn: 0, by: 'page' });
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const at = useRef(0);

  useEffect(() => watch(stage.current!, setSeen, { threshold: 0.35 }), []);

  // It moves on by itself while it is on screen and nobody is pointing at it or tabbing through it.
  useEffect(() => {
    if (!seen || held || prefersStill()) return;
    const t = setTimeout(() => setMove({ turn: turn + 1, by: 'page' }), REST);
    return () => clearTimeout(t);
  }, [turn, seen, held]);

  useEffect(() => {
    const from = at.current;
    const place = (value: number) => {
      at.current = value;
      cards.current.forEach((el, i) => el && Object.assign(el.style, pose(i, value)));
    };
    if (from === turn) return;
    if (prefersStill()) return place(turn);
    const move = interpolateNumber(from, turn);
    const t = timer((ms) => {
      const k = Math.min(1, ms / (by === 'page' ? 1200 : 750));
      place(move(by === 'page' ? easeCubicInOut(k) : easeCubicOut(k)));
      if (k < 1) return;
      t.stop();
      stage.current?.classList.remove('gliding');
    });
    // the arrows step aside while the cards pass under them
    stage.current?.classList.toggle('gliding', by === 'page');
    return () => t.stop();
  }, [turn, by]);

  const step = (n: number) => setMove({ turn: turn + n, by: 'visitor' });
  const front = ((turn % N) + N) % N;
  return (
    <section className="tqs" aria-label="What clients say" aria-roledescription="carousel">
      <div className="split sec-head tq-head">
        <h2 className="sec-h">What clients say</h2>
        <p aria-live={by === 'visitor' ? 'polite' : 'off'}>
          {front + 1} of {N}
        </p>
      </div>
      <div
        className="tq-stage"
        ref={stage}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={(e) => e.target.matches(':focus-visible') && setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        <TestimonialHalo turn={turn} at={at} />
        {quotes.map((q, i) => (
          <figure key={q.name} className={i === front ? 'tq on' : 'tq'} aria-hidden={i !== front} ref={(el) => void (cards.current[i] = el)} style={pose(i, 0)}>
            <svg viewBox="0 0 32 24" width="32" height="24" aria-hidden="true" style={{ color: i === front ? TONES[i % 4][0] : undefined }}>
              <path d="M0 24V14C0 6 4 1 12 0v5c-4 1-6 4-6 8h6v11H0Zm18 0V14c0-8 4-13 12-14v5c-4 1-6 4-6 8h6v11H18Z" fill="currentColor" />
            </svg>
            <blockquote>{q.text}</blockquote>
            <figcaption>
              <span className="tq-av" style={{ background: TONES[i % 4][1] }} aria-hidden="true">
                {q.name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')}
              </span>
              <span>
                <b>{q.name}</b>
                {q.role}, {q.company}
              </span>
            </figcaption>
          </figure>
        ))}
        <button type="button" className="tq-btn tq-prev" onClick={() => step(-1)} aria-label="Previous testimonial">
          <Icon name="chevronLeft" size={16} stroke={1.8} />
        </button>
        <button type="button" className="tq-btn tq-next" onClick={() => step(1)} aria-label="Next testimonial">
          <Icon name="chevronRight" size={16} stroke={1.8} />
        </button>
      </div>
    </section>
  );
}
