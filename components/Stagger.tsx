'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { prefersStill } from '@/lib/motion';

/**
 * Its children arrive one after another the first time they are seen. Cards that come into view
 * together queue up; on a phone, where they come one at a time, none of them waits.
 * Without JavaScript, or with reduced motion, everything is simply there.
 */
export default function Stagger({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersStill()) return;
    const waiting = Array.from(root.current!.children as HTMLCollectionOf<HTMLElement>).filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    waiting.forEach((el) => el.classList.add('st-wait'));
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            el.style.setProperty('--queue', String(i));
            el.classList.replace('st-wait', 'st-in');
            io.unobserve(el);
          });
      },
      { threshold: 0.2 },
    );
    waiting.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className={className} ref={root}>
      {children}
    </div>
  );
}
