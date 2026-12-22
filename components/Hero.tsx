'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Icon from './Icon';
import type { Particles } from '@/lib/particles';

const SHAPES = [
  { label: 'AI agents', url: '/shapes/robot.bin', yaw: 0.16, sway: 0.34, tilt: 0.02, shadow: 0.72 },
  { label: 'Web and mobile apps', url: '/shapes/code.bin', yaw: 0, sway: 0.42, tilt: 0.04, shadow: 1 },
  { label: 'Data platforms', url: '/shapes/data.bin', yaw: 0, sway: 0.4, tilt: 0, shadow: 0.74 },
  { label: 'Custom AI', url: '/shapes/chip.bin', yaw: 0, sway: 0.3, tilt: 0, shadow: 1 },
  { label: 'Machine learning', url: '/shapes/net.bin', yaw: 0.2, sway: 0.42, tilt: 0.05, shadow: 0.95 },
];

export default function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const engine = useRef<Particles | null>(null);
  const [shape, setShape] = useState(0);
  const [ready, setReady] = useState(false);

  // The headline paints first. three.js is a separate file that loads once the page is up.
  useEffect(() => {
    let gone = false;
    const load = async () => {
      const { createParticles } = await import('@/lib/particles');
      if (gone || !canvas.current) return;
      try {
        engine.current = createParticles(canvas.current, {
          shapes: SHAPES,
          shadow: shadow.current,
          onShape: setShape,
          onReady: () => setReady(true),
        });
      } catch {
        // no WebGL: the hero stands on its own without the particles
      }
    };
    const idle = 'requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 1200 }) : 0;
    if (!idle) void load();
    return () => {
      gone = true;
      if (idle) cancelIdleCallback(idle);
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);

  const follow = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    engine.current?.point((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };

  return (
    <section id="top" className="hero" onPointerMove={follow} onPointerLeave={() => engine.current?.point(null)}>
      <div className="p3d-floor" />
      <div className="p3d-shadow" ref={shadow} />
      <div className="p3d-glow" />
      <canvas className={ready ? 'p3d-cv on' : 'p3d-cv'} ref={canvas} aria-hidden="true" />
      <div className="hero-in">
        <div className="hero-copy">
          <h1>
            We build the AI <span>your business runs on.</span>
          </h1>
          <p>AI agents, web and mobile apps, data and cloud. Built by senior engineers who stay until it runs.</p>
          <a className="pill-cta" href="#contact">
            Start a project
            <Icon name="arrowUpRight" size={13} stroke={1.9} />
          </a>
        </div>
        <div className="p3d-ls" role="group" aria-label="What we build">
          {SHAPES.map((s, i) => (
            <button key={s.label} type="button" className={i === shape ? 'on' : undefined} aria-pressed={i === shape} onClick={() => engine.current?.show(i)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
