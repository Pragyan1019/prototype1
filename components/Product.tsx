'use client';

import { easePolyOut } from 'd3-ease';
import { interpolateNumber } from 'd3-interpolate';
import { timer, type Timer } from 'd3-timer';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { productUrl } from '@/content/site';
import { prefersStill, watch } from '@/lib/motion';

const COPY = 'Data2Insights is our own product. Ask your data in plain English, get the chart, and see the tables behind every answer.';
const SCROLL_KEYS = [' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
const GLIDE_MS = 950;
const easeOut = easePolyOut.exponent(4);

/**
 * As the video card comes into view the page glides the last stretch by itself, while the card opens
 * from a small washed tile to full size. The paragraph fills in word by word with the scroll.
 */
export default function Product() {
  const copy = useRef<HTMLParagraphElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const p = copy.current!;
    const t = track.current!;
    const c = card.current!;
    const v = video.current!;
    const still = prefersStill();
    const words = Array.from(p.querySelectorAll<HTMLElement>('.w'));
    let pinned = false;
    let gliding: Timer | null = null;
    let lastY = window.scrollY;
    let shown = -1;
    let frame = 0;

    const setMode = () => {
      pinned = window.innerWidth > 900 && !still;
      t.classList.toggle('pin', pinned);
      p.classList.toggle('rv', pinned);
      if (!pinned) c.classList.add('in');
    };
    const hold = (e: Event) => {
      if (gliding) e.preventDefault();
    };
    const holdKey = (e: KeyboardEvent) => {
      if (gliding && SCROLL_KEYS.includes(e.key)) e.preventDefault();
    };
    const release = () => {
      gliding?.stop();
      gliding = null;
      window.removeEventListener('wheel', hold);
      window.removeEventListener('touchmove', hold);
      window.removeEventListener('keydown', holdKey);
    };
    const glide = (from: number, to: number) => {
      const y = interpolateNumber(from, to);
      window.addEventListener('wheel', hold, { passive: false });
      window.addEventListener('touchmove', hold, { passive: false });
      window.addEventListener('keydown', holdKey);
      gliding = timer((ms) => {
        const k = Math.min(1, ms / GLIDE_MS);
        window.scrollTo({ top: y(easeOut(k)), behavior: 'instant' });
        if (k === 1) release();
      });
    };
    const paint = () => {
      frame = 0;
      const y = window.scrollY;
      const down = y > lastY;
      lastY = y;
      if (!pinned) return;
      const vh = window.innerHeight;
      const top = t.getBoundingClientRect().top;
      const rest = vh * 0.1;
      if (top > vh) c.classList.remove('in');
      else if (!c.classList.contains('in') && top < vh * 0.82) {
        c.classList.add('in');
        if (down && !gliding && top > rest + 12) glide(y, y + top - rest);
      }
      const filled = Math.min(1, Math.max(0, (vh * 0.72 - p.getBoundingClientRect().top) / (vh * 0.55)));
      const n = Math.round(filled * words.length);
      if (n !== shown) words.forEach((w, i) => w.classList.toggle('on', i < n));
      shown = n;
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(paint);
    };
    const onResize = () => {
      setMode();
      onScroll();
    };

    setMode();
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    // the film is only fetched and played near the screen
    const unwatch = watch(c, (near) => (near && !(still && v.muted) ? void v.play().catch(() => {}) : v.pause()), { rootMargin: '300px' });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
      release();
      unwatch();
    };
  }, []);

  const start = () => {
    const v = video.current!;
    if (playing) return;
    setPlaying(true);
    v.muted = false;
    v.currentTime = 0;
    void v.play().catch(() => {});
  };

  return (
    <section id="product" className="d2i">
      <div className="d2i-top">
        <h2 className="d2i-h">
          From <b>Data</b> to
          <br /> Decisions in Seconds
        </h2>
        <div className="d2i-side">
          <p className="d2i-p" ref={copy}>
            {COPY.split(' ').map((w, i) => (
              <span className="w" key={i}>
                {w}{' '}
              </span>
            ))}
          </p>
          <a className="d2i-try" href={productUrl}>
            Try Data2Insights
            <Icon name="arrowUpRight" size={13} stroke={1.8} />
          </a>
        </div>
      </div>
      <div className="d2i-track" ref={track}>
        <div className="d2i-stick">
          <div className={playing ? 'd2i-card playing' : 'd2i-card'} ref={card}>
            <video
              ref={video}
              className="d2i-vid"
              src="/media/data2insights.mp4"
              poster="/media/data2insights.jpg"
              muted
              loop
              playsInline
              preload="none"
              controls={playing}
              aria-label="Data2Insights answering a question with a chart"
            />
            {!playing && (
              <button type="button" className="d2i-play" onClick={start} aria-label="Watch the Data2Insights demo with sound">
                <span className="d2i-shade" />
                <span className="d2i-lab">
                  <svg viewBox="0 0 32 32" width="70" height="70" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10 6.5c0-1.6 1.7-2.5 3-1.7l13.3 9.5c1.2.8 1.2 2.6 0 3.4L13 27.2c-1.3.8-3-.1-3-1.7z" />
                  </svg>
                  <span className="d2i-bar" />
                  <span className="d2i-txt">Watch the demo</span>
                </span>
              </button>
            )}
            <span className="d2i-wash" />
          </div>
        </div>
      </div>
    </section>
  );
}
