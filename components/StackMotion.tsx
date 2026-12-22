'use client';

import { timer, type Timer } from 'd3-timer';
import { useEffect, useRef, type ReactNode } from 'react';
import { prefersStill } from '@/lib/motion';
import { createScene } from '@/lib/timeline';

const GLIDE = 'cubic-bezier(.22,.8,.24,1)';

/** Moves the stack of cards. The cards themselves are plain server-rendered HTML. */
export default function StackMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cards = Array.from(root.current!.querySelectorAll<HTMLElement>('.wd-card'));
    const scenes = cards.map((c) => createScene(c.querySelector('.wd2')!));
    if (prefersStill()) {
      scenes.forEach((s) => s.rest());
      return;
    }

    // Text and picture glide in the first time a card arrives.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          e.target
            .querySelector('.wd2')!
            .animate([{ transform: 'translateY(36px) scale(.975)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1300, easing: GLIDE, fill: 'backwards', delay: 80 });
          e.target
            .querySelectorAll('.wd-pill, .wd-h, .wd-p')
            .forEach((el, i) => el.animate([{ transform: 'translateY(28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1100, easing: GLIDE, fill: 'backwards', delay: 40 + i * 80 }));
        }
      },
      { threshold: 0.12 },
    );
    cards.filter((c) => c.getBoundingClientRect().top > window.innerHeight).forEach((c) => io.observe(c));

    // A card eases back as the next one slides over it, and only an uncovered scene plays.
    const depth = cards.map(() => 0);
    let easing: Timer | null = null;
    const step = () => {
      const vh = window.innerHeight;
      const rects = cards.map((c) => c.getBoundingClientRect());
      let busy = false;
      cards.forEach((card, i) => {
        const next = rects[i + 1];
        const gap = next ? next.top - rects[i].top : Infinity;
        scenes[i].setPlaying(rects[i].top < vh * 0.75 && rects[i].bottom > 0 && gap > 60);
        const goal = next ? Math.min(1, Math.max(0, 1 - gap / card.offsetHeight)) : 0;
        let p = depth[i] + (goal - depth[i]) * 0.16;
        if (Math.abs(goal - p) < 0.001) p = goal;
        else busy = true;
        if (p === depth[i]) return;
        depth[i] = p;
        card.style.transform = p ? `scale(${(1 - p * 0.06).toFixed(5)})` : '';
      });
      if (!busy) {
        easing?.stop();
        easing = null;
      }
    };
    const wake = () => {
      easing ??= timer(step);
    };
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    wake();
    return () => {
      io.disconnect();
      easing?.stop();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      scenes.forEach((s) => s.stop());
    };
  }, []);

  return (
    <div className="wd-stack" ref={root}>
      {children}
    </div>
  );
}
