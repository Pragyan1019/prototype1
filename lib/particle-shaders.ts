// The shape: morphs between two point clouds, breaks into dust half way, swells under the pointer.
export const shapeVertex = /* glsl */ `
precision highp float;
attribute vec3 position; attribute vec3 aPosB; attribute vec4 aNorA; attribute vec4 aNorB; attribute vec4 aRand;
uniform float uCopy, uBoom, uM, uTime, uAspect, uScale, uDpr, uHover, uPass;
uniform mat3 uRot; uniform vec2 uMouse, uOff;
varying vec4 vCol;
float ease(float t){ return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }
void main(){
  vec3 a = position / 12000.0, b = aPosB / 12000.0;
  // the change rolls through the shape from top to bottom, softened by a little randomness
  float key = clamp(0.5 - (a.y + b.y) * 0.2, 0.0, 1.0) * 0.8 + aRand.w * 0.2;
  float k = ease(clamp(uM * 1.6 - key * 0.6, 0.0, 1.0));
  float puff = 4.0 * k * (1.0 - k);
  vec3 p = mix(a, b, k);
  vec3 n = normalize(mix(aNorA.xyz, aNorB.xyz, k) / 127.0 + vec3(0.0001));
  float accent = mix(aNorA.w, aNorB.w, k) / 127.0;
  vec3 o = normalize(p + n * 0.25 + vec3(0.0001));
  float rad = 0.80 + 0.05 * sin(uTime * 1.3 + o.x * 3.0 + o.y * 4.0);
  p = mix(p, o * rad, puff * 0.45);
  // mid-change the shape breaks into dust, whirls round and gathers again; uBoom does the same on arrival
  float br = max(puff * puff, uBoom), fly = br * (0.10 + 1.25 * aRand.w * aRand.w * aRand.w);
  p += (o * 0.75 + aRand.xyz * 0.65) * fly;
  float tw = br * (0.5 + 1.3 * aRand.w), ct = cos(tw), st = sin(tw);
  p.xz = mat2(ct, st, -st, ct) * p.xz;
  n = normalize(mix(n, o, puff * 0.8));
  vec3 v = uRot * p, vn = uRot * n;
  // under the pointer the surface swells into a soft bubble
  float f0 = 4.2 / (4.2 + v.z);
  vec2 q = (vec2(v.x / uAspect, v.y) * f0 * uScale + uOff - uMouse) * vec2(uAspect, 1.0);
  float w = exp(-dot(q, q) / 0.045) * uHover;
  vec3 vo = normalize(v + vn * 0.2 + vec3(0.0001));
  v = mix(v, vo * 0.98, w * 0.6); vn = normalize(mix(vn, vo, w * 0.8));
  float loose = 0.007 + 0.020 * aRand.w * aRand.w * aRand.w + 0.05 * br * aRand.w + 0.02 * w * aRand.w;
  v += aRand.xyz * loose * (0.75 + 0.25 * sin(uTime * 0.9 + aRand.x * 30.0));
  float f = 4.2 / (4.2 + v.z);
  vec2 ndc = vec2(v.x / uAspect, v.y) * f * uScale + uOff;
  float facing = -vn.z;
  float lit = smoothstep(-0.55, 0.85, dot(vn, normalize(vec3(-0.45, 0.85, -0.38))));
  vec3 col = mix(vec3(0.60, 0.68, 0.91), vec3(1.0), lit);
  col = mix(col, vec3(0.90, 0.93, 1.0), (1.0 - lit) * aRand.w * 0.7);
  vec3 blue = mix(vec3(0.17, 0.29, 0.76), vec3(0.40, 0.54, 0.96), lit * 0.8 + aRand.w * 0.2);
  col = mix(col, blue, smoothstep(0.25, 0.8, accent) * (1.0 - puff * 0.6));
  col = mix(col, mix(vec3(0.16, 0.29, 0.80), vec3(0.50, 0.63, 1.0), aRand.x * 0.5 + 0.5), smoothstep(0.05, 0.75, br) * (0.45 + 0.5 * aRand.w));
  col = mix(col, vec3(0.33, 0.47, 0.93), clamp(w * 0.85, 0.0, 1.0));
  float size = (2.05 + aRand.w * 1.7) * uDpr * f * uScale * 1.75;
  float alpha = 0.55 + 0.4 * smoothstep(-0.1, 0.5, facing);
  float copy = (1.0 - smoothstep(-0.62, -0.12, ndc.x)) * (1.0 - smoothstep(-0.1, 0.35, ndc.y)) * uCopy;
  copy = max(copy, smoothstep(0.46, 0.66, ndc.x) * (1.0 - smoothstep(-0.28, 0.0, ndc.y)) * uCopy);
  float open = smoothstep(0.0, 0.3, br);
  alpha *= 1.0 - open * max(0.92 * copy, smoothstep(0.66, 0.97, abs(ndc.y)));
  // first pass lays down depth only, a touch behind the surface, so nothing shows through from the back
  float z = v.z;
  if (uPass < 0.5) { z += 0.055; size *= 2.3; alpha = 1.0; col = mix(mix(vec3(0.76, 0.82, 0.98), vec3(0.965, 0.975, 1.0), lit), col, smoothstep(0.25, 0.8, accent)); if (facing < 0.0 || br > 0.25) size = 0.0; }
  gl_Position = vec4(ndc, clamp(z / 3.0, -0.99, 0.99), 1.0);
  gl_PointSize = max(size, 0.0);
  vCol = vec4(col, alpha);
}`;

export const shapeFragment = /* glsl */ `
precision mediump float; varying vec4 vCol;
void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard;
  float a = vCol.a * (1.0 - smoothstep(0.28, 0.5, r)); gl_FragColor = vec4(vCol.rgb * a, a); }`;

// Blue powder: thrown out from behind the shape in plumes, slowing in the air, drifting, fading.
export const dustVertex = /* glsl */ `
precision highp float;
attribute vec4 position; attribute vec4 aE;
uniform float uTime, uAge, uSeed, uAspect, uScale, uDpr, uHover, uKind, uCopy; uniform vec2 uMouse, uOff;
varying vec4 vC; varying float vSoft;
float nz(vec3 q){ return sin(q.x * 2.1 + sin(q.y * 1.7 + q.z)) * 0.5 + sin(q.y * 3.3 + sin(q.z * 2.3 + q.x * 1.3)) * 0.3 + sin(q.z * 4.7 + q.x * 3.1) * 0.2; }
void main(){
  float LIFE = 7.5;
  float always = step(uAge, -0.5);
  float age = mix(uAge, fract(aE.x + uTime / LIFE) * LIFE, always);
  vec3 d = position.xyz;
  float plume = 0.5 + 0.5 * nz(d * 2.2 + uSeed);
  float reach = (0.42 + 2.5 * plume * plume * plume) * (0.35 + 0.65 * sqrt(position.w));
  reach *= mix(1.0, 0.85, always);
  float go = 1.0 - exp(-age * mix(2.3, 0.42, always));
  vec3 v = vec3(0.0, 0.0, 0.9) + d * vec3(1.5, 1.05, 0.8) * reach * go;
  float air = 0.05 + 0.10 * age;
  vec3 w = v * 1.8 + uSeed;
  v += air * vec3(nz(w.yzx + age * 0.16), nz(w.zxy - age * 0.13), nz(w + age * 0.1)) * (0.6 + 0.5 * aE.y);
  v.y -= 0.008 * age * age;
  if (uKind > 1.5) v = vec3(v.xy * 1.25, -0.6 - 1.9 * go * aE.y);
  float f = 4.2 / (4.2 + max(v.z, -3.2));
  vec2 ndc = vec2(v.x / uAspect, v.y) * f * uScale + uOff;
  vec2 q = (ndc - uMouse) * vec2(uAspect, 1.0);
  ndc += normalize(q + 0.0001) * exp(-dot(q, q) / 0.07) * uHover * 0.16 * (0.4 + aE.y) / vec2(uAspect, 1.0);
  float a = smoothstep(0.0, 0.18, age) * (1.0 - smoothstep(1.4 + 2.6 * aE.z, 4.2 + 3.3 * aE.z, age));
  // stay clear of the headline and thin out before the edges
  float copy = (1.0 - smoothstep(-0.62, -0.12, ndc.x)) * (1.0 - smoothstep(-0.1, 0.35, ndc.y));
  float list = smoothstep(0.46, 0.66, ndc.x) * (1.0 - smoothstep(-0.28, 0.0, ndc.y));
  a *= 1.0 - 0.94 * max(copy, list) * uCopy;
  a *= (1.0 - smoothstep(0.72, 0.99, abs(ndc.y))) * (1.0 - smoothstep(0.78, 1.0, abs(ndc.x)));
  vec3 deep = vec3(0.10, 0.21, 0.72), mid = vec3(0.24, 0.40, 0.95), pale = vec3(0.60, 0.71, 1.0);
  float hue = aE.w * 0.75 + 0.25 * (1.0 - plume);
  vec3 col = hue < 0.5 ? mix(deep, mid, hue * 2.0) : mix(mid, pale, hue * 2.0 - 1.0);
  float size = (1.25 + 2.6 * aE.y * aE.y * aE.y) * f;
  vSoft = 0.0; float al = 0.8;
  if (uKind > 0.5) { size = (45.0 + 150.0 * aE.y * aE.y) * (0.5 + 0.5 * go + 0.08 * age) * uScale * 1.7; al = 0.075; vSoft = 1.0; col = mix(col, mid, 0.5); }
  if (uKind > 1.5) { size = (2.0 + 7.0 * aE.z * aE.z) * f; al = 0.32; vSoft = 0.6; }
  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = a < 0.004 ? 0.0 : size * uDpr;
  vC = vec4(col, a * al);
}`;

export const dustFragment = /* glsl */ `
precision mediump float; varying vec4 vC; varying float vSoft;
void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
  float g = 1.0 - r * r; float a = vC.a * mix(smoothstep(0.0, 0.5, g), g * g, vSoft); gl_FragColor = vec4(vC.rgb * a, a); }`;
