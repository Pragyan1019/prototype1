import { easePolyInOut } from 'd3-ease';
import { interpolateNumber } from 'd3-interpolate';
import { BufferAttribute, BufferGeometry, Int16BufferAttribute, Matrix3, NormalBlending, Camera, Points, RawShaderMaterial, Scene, Vector2, WebGLRenderer, type IUniform } from 'three';
import { createClock, prefersStill, watch } from './motion';
import { dustFragment, dustVertex, shapeFragment, shapeVertex } from './particle-shaders';

const POINTS = 49152;
const GRAINS = 21000;
const HOLD = 3.1; // seconds a shape stays
const MORPH = 2.5; // seconds it takes to become the next one
const DUST_LIFE = 7.5;
const TAU = Math.PI * 2;

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const settle = easePolyInOut.exponent(2);

export type Shape = { url: string; yaw: number; sway: number; tilt: number; shadow: number };

type Options = {
  shapes: Shape[];
  shadow?: HTMLElement | null;
  onShape?: (index: number) => void;
  onReady?: () => void;
};

type Cloud = { position: BufferAttribute; normal: BufferAttribute };
type Uniforms = Record<string, IUniform>;

/** Every shape file: 3 x int16 position per point, then 4 x int8 normal and glow per point, all in the same point order. */
async function loadCloud(url: string, signal: AbortSignal): Promise<Cloud> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = await res.arrayBuffer();
  return {
    position: new Int16BufferAttribute(new Int16Array(buf, 0, POINTS * 3), 3),
    normal: new BufferAttribute(new Int8Array(buf, POINTS * 6, POINTS * 4), 4),
  };
}

function onSphere(out: number[] | Float32Array, at: number) {
  const u = Math.random() * 2 - 1;
  const a = Math.random() * TAU;
  const s = Math.sqrt(1 - u * u);
  out[at] = s * Math.cos(a);
  out[at + 1] = u;
  out[at + 2] = s * Math.sin(a);
}

export function createParticles(canvas: HTMLCanvasElement, { shapes, shadow, onShape, onReady }: Options) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.sortObjects = false; // the scene is drawn in the order it is built
  const scene = new Scene();
  const camera = new Camera(); // the shaders place points on screen themselves
  const still = prefersStill();
  const abort = new AbortController();
  const trash: { dispose(): void }[] = [renderer];

  // values every material reads; three picks up a change to the shared object
  const shared: Uniforms = {
    uTime: { value: 0 },
    uAspect: { value: 1 },
    uScale: { value: 1 },
    uDpr: { value: 1 },
    uHover: { value: 0 },
    uCopy: { value: 1 },
    uMouse: { value: new Vector2() },
    uOff: { value: new Vector2() },
  };

  const addPoints = (geometry: BufferGeometry, uniforms: Uniforms, vertexShader: string, fragmentShader: string, depth: { test: boolean; write: boolean }) => {
    const material = new RawShaderMaterial({
      uniforms: { ...shared, ...uniforms },
      vertexShader,
      fragmentShader,
      transparent: true,
      premultipliedAlpha: true,
      blending: NormalBlending,
      depthTest: depth.test,
      depthWrite: depth.write,
    });
    const points = new Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);
    trash.push(material, geometry);
    return points;
  };

  /* ---- dust ---- */
  const dir = new Float32Array(GRAINS * 4);
  const own = new Float32Array(GRAINS * 4);
  for (let i = 0; i < GRAINS; i++) {
    onSphere(dir, i * 4);
    dir[i * 4 + 1] = dir[i * 4 + 1] * 0.95 + 0.08;
    dir[i * 4 + 2] = dir[i * 4 + 2] * 0.8 + 0.2;
    dir[i * 4 + 3] = Math.random();
    for (let c = 0; c < 4; c++) own[i * 4 + c] = Math.random();
  }
  const dirs = new BufferAttribute(dir, 4);
  const owns = new BufferAttribute(own, 4);
  const HAZE = 1;
  const GRAIN = 0;
  const SPECK = 2;
  const addDust = (kind: number, first: number, count: number, age: IUniform, seed: IUniform) => {
    const g = new BufferGeometry();
    g.setAttribute('position', dirs);
    g.setAttribute('aE', owns);
    g.setDrawRange(first, count);
    return addPoints(g, { uKind: { value: kind }, uAge: age, uSeed: seed }, dustVertex, dustFragment, { test: false, write: false });
  };
  addDust(HAZE, 200, 90, { value: -1 }, { value: 3.1 });
  addDust(GRAIN, 9000, 9000, { value: -1 }, { value: 3.1 });
  const bursts = [0, 1].map(() => {
    const age: IUniform<number> = { value: 99 };
    const seed: IUniform<number> = { value: 0 };
    return { age, seed, grains: addDust(GRAIN, 0, GRAINS, age, seed), rest: [addDust(HAZE, 0, 200, age, seed)] };
  });
  let slot = 0;
  let seeds = 0;
  const burst = () => {
    slot = 1 - slot;
    bursts[slot].age.value = 0;
    bursts[slot].seed.value = (seeds += 2.7) % 40;
  };

  /* ---- shape: first pass lays down depth, second draws the points, so nothing shows through from behind ---- */
  const random = new Float32Array(POINTS * 4);
  for (let i = 0; i < POINTS; i++) {
    onSphere(random, i * 4);
    random[i * 4 + 3] = Math.random();
  }
  const body = new BufferGeometry();
  body.setAttribute('aRand', new BufferAttribute(random, 4));
  const morph: Uniforms = { uBoom: { value: 0 }, uM: { value: 0 }, uRot: { value: new Matrix3() } };
  const solid = [
    addPoints(body, { ...morph, uPass: { value: 0 } }, shapeVertex, shapeFragment, { test: true, write: true }),
    addPoints(body, { ...morph, uPass: { value: 1 } }, shapeVertex, shapeFragment, { test: true, write: false }),
  ];
  solid.forEach((p) => (p.visible = false));
  // a few grains fly past in front
  bursts.forEach((b) => b.rest.push(addDust(SPECK, 12000, 90, b.age, b.seed)));

  const clouds: Cloud[] = [];
  let bound = '';
  const bind = (a: number, b: number) => {
    if (bound === `${a}:${b}`) return;
    bound = `${a}:${b}`;
    body.setAttribute('position', clouds[a].position);
    body.setAttribute('aNorA', clouds[a].normal);
    body.setAttribute('aPosB', clouds[b].position);
    body.setAttribute('aNorB', clouds[b].normal);
  };

  /* ---- state ---- */
  let current = 0;
  let next = 0;
  let progress = 0;
  let held = 0;
  let wanted = -1;
  let arrival = 1;
  let burstDone = false;
  const pointer = { x: 0, y: 0, inside: false };
  const lag = new Vector2();
  const mouse = shared.uMouse.value as Vector2;
  let width = 0;
  let height = 0;
  let quality = 1;
  let slow = 0;
  let before = 0;
  let last = 0;

  const start = (i: number) => {
    if (!clouds[i] || i === current) return false;
    next = i;
    progress = 0.0001;
    burstDone = false;
    onShape?.(i);
    return true;
  };

  const resize = () => {
    const ratio = Math.min(1.5, window.devicePixelRatio || 1) * quality;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    bursts.forEach((b) => b.grains.geometry.setDrawRange(0, Math.round(GRAINS * quality * quality)));
  };

  const draw = (time: number) => {
    const dt = Math.max(0, time - last);
    last = time;

    // a computer that cannot keep up gets a lower drawing resolution instead of stutter
    const now = performance.now();
    const raw = now - before;
    before = now;
    if (raw < 100) slow += ((raw > 21 ? 1 : 0) - slow) * 0.02;
    const drop = slow > 0.6 && quality > 0.7;
    if (drop) {
      quality *= 0.8;
      slow = 0;
    }
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || !clouds[current]) return;
    if (drop || w !== width || h !== height) {
      width = w;
      height = h;
      resize();
    }

    if (arrival > 0) {
      if (arrival === 1) burst();
      arrival = Math.max(0, arrival - dt / 1.9 - 0.00001);
    }
    if (progress > 0.2 && !burstDone) {
      burstDone = true;
      burst();
    }
    if (progress > 0) {
      progress += dt / MORPH;
      if (progress >= 1) {
        current = next;
        progress = 0;
        held = 0;
      }
    } else {
      held += dt;
      if (wanted >= 0) {
        if (wanted === current || start(wanted)) wanted = -1;
      } else if (held > HOLD) start((current + 1) % shapes.length);
    }
    render(time, dt);
  };

  const render = (time: number, dt: number) => {
    const target = progress > 0 ? next : current;
    const turn = ease(progress);
    const mix = (k: 'yaw' | 'sway' | 'tilt' | 'shadow') => interpolateNumber(shapes[current][k], shapes[target][k])(turn);
    const follow = (rate: number) => 1 - Math.exp(-dt * rate);

    // two easing steps in a row: the bubble follows the pointer with no jerk at the start
    let hover = shared.uHover.value as number;
    hover += ((pointer.inside ? 1 : 0) - hover) * follow(pointer.inside ? 3 : 1.6);
    if (hover < 0.02) {
      mouse.set(pointer.x, pointer.y);
      lag.copy(mouse);
    }
    lag.x += (pointer.x - lag.x) * follow(7);
    lag.y += (pointer.y - lag.y) * follow(7);
    mouse.lerp(lag, follow(7));

    const ry = mix('yaw') + Math.sin(time * 0.5) * mix('sway') + mouse.x * hover * 0.22 + TAU * turn;
    const rx = mix('tilt') + Math.sin(time * 0.37 + 1) * 0.05 - mouse.y * hover * 0.14;
    const [cx, sx, cy, sy] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry)];
    (morph.uRot.value as Matrix3).set(cy, 0, sy, sx * sy, cx, -sx * cy, -cx * sy, sx, cx * cy);
    morph.uBoom.value = settle(arrival);
    morph.uM.value = progress;

    const aspect = width / height;
    const narrow = width < 901;
    const bob = Math.sin(time * 0.8) * 0.012;
    shared.uTime.value = time;
    shared.uAspect.value = aspect;
    shared.uScale.value = narrow ? Math.min(0.66, aspect * 0.75) : 0.6 * Math.min(1, aspect / 1.6);
    shared.uDpr.value = renderer.getPixelRatio() * Math.min(1.25, Math.max(0.75, height / 860));
    shared.uHover.value = hover;
    shared.uCopy.value = narrow ? 0 : 1;
    (shared.uOff.value as Vector2).set(narrow ? 0 : 0.07, (narrow ? 0.1 : 0.09) + bob);
    for (const b of bursts) {
      b.age.value += dt;
      const live = b.age.value < DUST_LIFE;
      b.grains.visible = live;
      b.rest.forEach((p) => (p.visible = live));
    }

    bind(current, target);
    renderer.render(scene, camera);
    if (shadow) shadow.style.transform = `translateX(-50%) scale(${(mix('shadow') * (1 - 0.1 * Math.sin(Math.PI * turn)) - bob * 2).toFixed(4)},1)`;
  };

  const clock = createClock(draw);
  const drawStill = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height || !clouds[current]) return;
    resize();
    render(1, 0);
  };
  if (still) {
    arrival = 0;
    window.addEventListener('resize', drawStill);
  }
  const unwatch = still ? () => {} : watch(canvas, (visible) => (visible ? clock.play() : clock.pause()));

  // One shape at a time, so the first is on screen long before the last has arrived.
  void (async () => {
    for (let i = 0; i < shapes.length; i++) {
      try {
        clouds[i] = await loadCloud(shapes[i].url, abort.signal);
      } catch {
        if (abort.signal.aborted) return;
        await new Promise((r) => setTimeout(r, 2000));
        if (abort.signal.aborted) return;
        i--;
        continue;
      }
      if (i > 0) continue;
      solid.forEach((p) => (p.visible = true));
      if (still) drawStill();
      onReady?.();
    }
  })();

  return {
    /** Pointer position over the canvas from 0 to 1, or null when it has left. */
    point(x: number | null, y = 0) {
      pointer.inside = x !== null && x >= -0.15 && x <= 1.15 && y >= -0.12 && y <= 1.12;
      if (x === null) return;
      pointer.x = x * 2 - 1;
      pointer.y = 1 - y * 2;
    },
    show(i: number) {
      if (!still) {
        wanted = i === (progress > 0 ? next : current) ? -1 : i;
        return;
      }
      if (!clouds[i]) return;
      current = i;
      onShape?.(i);
      drawStill();
    },
    dispose() {
      abort.abort();
      clock.pause();
      unwatch();
      window.removeEventListener('resize', drawStill);
      trash.forEach((t) => t.dispose());
    },
  };
}

export type Particles = ReturnType<typeof createParticles>;
