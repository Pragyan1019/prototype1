'use client';

import { useEffect, useRef, type RefObject } from 'react';
import type { Halo } from '@/lib/halo';
import { prefersStill, watch } from '@/lib/motion';

/** The dust behind the testimonials. It is only loaded when the section is getting close. */
export default function TestimonialHalo({ turn, at }: { turn: number; at: RefObject<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const halo = useRef<Halo | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const area = el.closest('section')!;
    let gone = false;
    const load = async () => {
      const { createHalo } = await import('@/lib/halo');
      if (gone) return;
      try {
        halo.current = createHalo(el, () => at.current);
      } catch {
        // no WebGL: the section stands on its own without the dust
      }
    };
    const unwatch = watch(
      el,
      (near) => {
        if (!near) return;
        unwatch();
        void load();
      },
      { rootMargin: '700px' },
    );
    const follow = (e: PointerEvent) => e.pointerType === 'mouse' && halo.current?.point(e.clientX, e.clientY);
    const leave = () => halo.current?.point(null);
    area.addEventListener('pointermove', follow);
    area.addEventListener('pointerleave', leave);
    return () => {
      gone = true;
      unwatch();
      area.removeEventListener('pointermove', follow);
      area.removeEventListener('pointerleave', leave);
      halo.current?.dispose();
      halo.current = null;
    };
  }, [at]);

  useEffect(() => {
    if (turn !== 0 && !prefersStill()) halo.current?.ripple();
  }, [turn]);

  return <canvas className="tq-halo" ref={canvas} aria-hidden="true" />;
}
