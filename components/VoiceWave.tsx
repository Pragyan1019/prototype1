'use client';

import { useEffect, useRef } from 'react';
import { createClock, prefersStill, watch } from '@/lib/motion';

const PITCH = 26; // px from one bar to the next
const BAR = 14;
const SPEED = 620; // px a second, how fast a new voice travels outwards
const { sin, exp, abs, min, max, PI } = Math;

/**
 * A voice wave rising from the foot of the testimonials. It murmurs quietly, and each time `voice` changes a swell
 * runs out from the middle, as if the next person had started to speak. It also rises under the cursor.
 */
export default function VoiceWave({ voice }: { voice: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const speak = useRef<() => void>(() => {});

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    let width = 0;
    let height = 0;
    let paint: CanvasGradient;
    let now = 0;
    let spokeAt = -9;
    let pointer: number | null = null;
    let lift = 0;
    let liftX = 0;

    const draw = (t: number) => {
      now = t;
      if (pointer !== null) liftX += (pointer - liftX) * 0.12;
      lift += ((pointer === null ? 0 : 1) - lift) * 0.06;
      const since = t - spokeAt;
      const middle = width / 2;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = paint;
      const n = Math.ceil(middle / PITCH);
      for (let i = -n; i <= n; i++) {
        const x = middle + i * PITCH;
        const d = abs(x - middle);
        const murmur = 0.5 + 0.5 * sin(i * 0.42 + t * 1.5) * sin(i * 0.17 - t * 0.9);
        const syllable = 0.45 + 0.55 * abs(sin(i * 0.9 + t * 3.1) * sin(i * 0.31 - t * 2.2));
        const swell = exp(-(((d - since * SPEED) / 230) ** 2)) * exp(-since * 0.35);
        const under = lift * exp(-(((x - liftX) / 120) ** 2));
        const size = min(1, 0.14 + 0.2 * murmur + (0.66 * swell + 0.4 * under) * syllable);
        const h = max(BAR, size * height);
        ctx.globalAlpha = min(1, 0.5 + 0.3 * murmur + 0.3 * swell + 0.2 * under);
        ctx.beginPath();
        ctx.roundRect(x - BAR / 2, height - h, BAR, h + BAR, BAR / 2);
        ctx.fill();
      }
    };

    const fit = () => {
      const ratio = min(2, devicePixelRatio);
      width = el.clientWidth;
      height = el.clientHeight;
      el.width = width * ratio;
      el.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint = ctx.createLinearGradient(0, 0, 0, height);
      paint.addColorStop(0, 'rgba(255,255,255,.62)');
      paint.addColorStop(1, 'rgba(255,255,255,.16)');
      draw(now);
    };

    const clock = createClock(draw, PI);
    const size = new ResizeObserver(fit);
    fit();
    size.observe(el);
    if (prefersStill()) return () => size.disconnect();

    speak.current = () => {
      spokeAt = now;
    };
    const stage = el.closest('section')!;
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const x = e.clientX - el.getBoundingClientRect().left;
      if (pointer === null && lift < 0.05) liftX = x;
      pointer = x;
    };
    const leave = () => {
      pointer = null;
    };
    stage.addEventListener('pointermove', follow);
    stage.addEventListener('pointerleave', leave);
    const unwatch = watch(el, (visible) => (visible ? clock.play() : clock.pause()));
    return () => {
      unwatch();
      clock.pause();
      size.disconnect();
      stage.removeEventListener('pointermove', follow);
      stage.removeEventListener('pointerleave', leave);
    };
  }, []);

  useEffect(() => speak.current(), [voice]);

  return <canvas className="tq-wave" ref={canvas} aria-hidden="true" />;
}
