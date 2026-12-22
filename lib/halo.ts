import { BufferAttribute, BufferGeometry, Camera, NormalBlending, Points, RawShaderMaterial, Scene, Vector2, WebGLRenderer } from 'three';
import { createClock, prefersStill, watch } from './motion';

const MOST = 120000; // grains, on the widest screen
const AREA = 7; // square px of dust field for each grain
const REACH = 640; // px the field stretches to each side
const STEP = 390; // px the dust travels when the carousel moves by one card

// Grains are spread evenly and each one shows or hides by where it is, so dust can stream past
// while the halo itself stays gathered round the middle card.
const vertex = /* glsl */ `
precision highp float;
attribute vec4 position; attribute vec2 aOwn;
uniform vec2 uHalf, uMouse; uniform float uTime, uFlow, uSince, uHover, uDpr, uSpread, uWide;
varying vec4 vCol;
float nz(vec2 q){ return sin(q.x * 2.1 + sin(q.y * 1.7)) * 0.5 + sin(q.y * 3.3 + sin(q.x * 1.3 + 2.0)) * 0.3 + sin(q.x * 4.7 - q.y * 3.1) * 0.2; }
void main(){
  float depth = 0.35 + 0.65 * position.z, wide = uWide;
  vec2 p = position.xy * vec2(wide, 325.0);
  p.x = mod(p.x - uFlow * depth + wide, 2.0 * wide) - wide;
  vec2 q = p * 0.012 + vec2(uTime * 0.10, -uTime * 0.07) + position.z * 0.6;
  p += 13.0 * vec2(nz(q), nz(q.yx + 4.0));

  // how far outside the middle card this grain is
  vec2 off = abs(p) - vec2(150.0, 170.0);
  float d = length(max(off, 0.0));
  float ring = exp(-pow((d - uSince * 330.0) / 62.0, 2.0)) * exp(-uSince * 1.15);
  p += normalize(p + 0.001) * ring * 26.0 * (0.4 + position.w);

  // smoke-like thick and thin patches
  float patchy = clamp(0.72 + 0.6 * nz(vec2(p.x + uFlow * 0.6, p.y) * 0.0062 + vec2(0.0, uTime * 0.06)), 0.0, 1.3);
  float near = exp(-d * d / (uSpread * uSpread));
  float far = 0.30 * exp(-pow(p.x / (uSpread * 5.2), 2.0)) * exp(-pow(p.y / 200.0, 2.0));
  float dens = (near * 1.2 + far) * patchy + 0.75 * ring;

  vec2 m = p - uMouse;
  p += normalize(m + 0.001) * exp(-dot(m, m) / 9000.0) * uHover * 46.0 * (0.4 + position.w);

  float edge = (1.0 - smoothstep(0.62, 0.92, abs(p.y) / uHalf.y)) * (1.0 - smoothstep(0.7, 1.0, abs(p.x) / wide));
  float shown = smoothstep(0.0, 0.16, dens * edge - aOwn.x);
  vec3 deep = vec3(0.13, 0.25, 0.76), mid = vec3(0.27, 0.42, 0.94), pale = vec3(0.56, 0.68, 0.99);
  float hue = aOwn.y;
  vec3 col = hue < 0.45 ? mix(deep, mid, hue / 0.45) : mix(mid, pale, (hue - 0.45) / 0.55);
  gl_Position = vec4(p / uHalf * vec2(1.0, -1.0), 0.0, 1.0);
  gl_PointSize = shown < 0.01 ? 0.0 : (1.15 + 0.95 * position.w * position.w * position.w + 0.4 * ring) * uDpr;
  vCol = vec4(col, shown * (0.42 + 0.4 * position.z));
}`;

const fragment = /* glsl */ `
precision mediump float; varying vec4 vCol;
void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
  float a = vCol.a * (1.0 - smoothstep(0.55, 1.0, r)); gl_FragColor = vec4(vCol.rgb * a, a); }`;

/** Fine blue dust gathered round the front testimonial. `place` is read every frame: where the carousel stands, in cards. */
export function createHalo(canvas: HTMLCanvasElement, place: () => number) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setClearColor(0x000000, 0);
  const base = new Float32Array(MOST * 4);
  const own = new Float32Array(MOST * 2);
  for (let i = 0; i < MOST; i++) {
    base.set([Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random(), Math.random()], i * 4);
    own.set([Math.random(), Math.random()], i * 2);
  }
  const grains = new BufferGeometry();
  grains.setAttribute('position', new BufferAttribute(base, 4));
  grains.setAttribute('aOwn', new BufferAttribute(own, 2));
  const uniforms = {
    uHalf: { value: new Vector2(1, 1) },
    uMouse: { value: new Vector2() },
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uSince: { value: 9 },
    uHover: { value: 0 },
    uDpr: { value: 1 },
    uSpread: { value: 105 },
    uWide: { value: 1 },
  };
  const material = new RawShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    premultipliedAlpha: true,
    blending: NormalBlending,
    depthTest: false,
    depthWrite: false,
  });
  const points = new Points(grains, material);
  points.frustumCulled = false;
  const scene = new Scene().add(points);
  const camera = new Camera(); // the shader places the grains on screen itself

  const pointer = { x: 0, y: 0, inside: false };
  let last = 0;
  const draw = (time: number) => {
    const dt = Math.max(0, time - last);
    last = time;
    const u = uniforms;
    u.uTime.value = time;
    u.uSince.value += dt;
    u.uFlow.value = place() * STEP;
    if (u.uHover.value < 0.02) u.uMouse.value.set(pointer.x, pointer.y);
    u.uMouse.value.lerp(new Vector2(pointer.x, pointer.y), 1 - Math.exp(-dt * 8));
    u.uHover.value += ((pointer.inside ? 1 : 0) - u.uHover.value) * (1 - Math.exp(-dt * 4));
    renderer.render(scene, camera);
  };
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const ratio = Math.min(1.5, window.devicePixelRatio || 1);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    uniforms.uHalf.value.set(w / 2, h / 2);
    uniforms.uDpr.value = ratio;
    uniforms.uSpread.value = w < 700 ? 70 : 105;
    const wide = Math.min(REACH, w / 2 + 40);
    uniforms.uWide.value = wide;
    grains.setDrawRange(0, Math.min(MOST, Math.round((wide * 2 * 650) / AREA)));
    draw(last);
  };

  const clock = createClock(draw, 2);
  const size = new ResizeObserver(fit);
  size.observe(canvas);
  const unwatch = prefersStill() ? () => {} : watch(canvas, (visible) => (visible ? clock.play() : clock.pause()));

  return {
    /** A soft ring runs out through the dust. */
    ripple() {
      uniforms.uSince.value = 0;
    },
    /** Pointer position in the window, or null when it has left. */
    point(x: number | null, y = 0) {
      pointer.inside = x !== null;
      if (x === null) return;
      const r = canvas.getBoundingClientRect();
      pointer.x = x - r.left - r.width / 2;
      pointer.y = y - r.top - r.height / 2;
    },
    dispose() {
      clock.pause();
      unwatch();
      size.disconnect();
      grains.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}

export type Halo = ReturnType<typeof createHalo>;
