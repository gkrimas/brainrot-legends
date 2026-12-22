// Relief and ground paint. The match itself is flat; everything drawn is lifted by H(x, z).
import { B, BUSHES, CAMPS, PROPS, TOWERS, baseD, campD, laneD, riverD, rng } from './layout';
export const WORLD = 80, HN = 321, STEP = WORLD * 2 / (HN - 1), WATER = -.62;
const hs = new Float32Array(HN * HN), sm = (a: number, b: number, v: number) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const R = rng(5), perm = Array.from({ length: 256 }, () => R());
const vn = (x: number, z: number) => { const a = Math.floor(x), b = Math.floor(z), u = sm(0, 1, x - a), v = sm(0, 1, z - b), g = (i: number, j: number) => perm[(i * 57 + j * 131 & 255 + 0) & 255]; return (g(a, b) * (1 - u) + g(a + 1, b) * u) * (1 - v) + (g(a, b + 1) * (1 - u) + g(a + 1, b + 1) * u) * v; };
/** Smooth value noise, 0..1 */
export const noise = (x: number, z: number) => vn(x + 100, z + 100) * .6 + vn(x * 2.1 + 40, z * 2.1 + 90) * .28 + vn(x * 4.3 + 7, z * 4.3 + 11) * .12;
const near = new Map<string, number[]>(); PROPS.forEach((p, i) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = `${(p.x >> 2) + a},${(p.z >> 2) + b}`; (near.get(k) ?? near.set(k, []).get(k)!).push(i); } });
const propD = (x: number, z: number) => { let d = 9; for (const i of near.get(`${x >> 2},${z >> 2}`) ?? []) d = Math.min(d, Math.hypot(PROPS[i].x - x, PROPS[i].z - z)); return d; };
const raw = (x: number, z: number) => {
  const l = laneD(x, z), r = riverD(x, z), b = baseD(x, z), e = Math.max(Math.abs(x), Math.abs(z)), n = noise(x * .16, z * .16), wild = sm(4, 8, l) * sm(4.6, 9, r) * sm(12, 16, b);
  let h = (n - .4) * .9 * wild + .32 * wild; h += .55 * (1 - sm(.6, 2.6, propD(x, z))) * wild; h -= 1.55 * (1 - sm(3.1, 6.4, r + (n - .5) * 1.6)) * sm(2.6, 6.5, l); h -= .28 * (1 - sm(2.5, 6.5, r)) * (1 - sm(2.6, 6.5, l)); h += 1.05 * (1 - sm(12.4, 15.6, b)); if (e < 58) h -= .3 * (1 - sm(1, 4.2, campD(x, z)));
  const c = e - 56.8 + (n - .5) * 5; if (c > 0) h += sm(0, 5, c) * 4.6 + sm(5, 16, c) * 5 + n * 2 * sm(0, 6, c); return h;
};
for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) hs[j * HN + i] = raw(i * STEP - WORLD, j * STEP - WORLD);
export const HEIGHTS = hs;
/** Ground height at a point */
export function H(x: number, z: number) { let a = (x + WORLD) / STEP, b = (z + WORLD) / STEP; a = Math.max(0, Math.min(HN - 1.001, a)); b = Math.max(0, Math.min(HN - 1.001, b)); const i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * HN + i; return (hs[k] * (1 - u) + hs[k + 1] * u) * (1 - v) + (hs[k + HN] * (1 - u) + hs[k + HN + 1] * u) * v; }
/** Where a hero, prop or effect stands: the ground, or just under the water surface */
export const stand = (x: number, z: number) => Math.max(H(x, z), WATER - .5);
export const SN = 640;
/** Two paint maps. A: path, cobble, base floor, red side. B: river bed, cliff, soft shade, dirt */
export function paint() {
  const A = new Uint8Array(SN * SN * 4), C = new Uint8Array(SN * SN * 4), q = WORLD * 2 / SN;
  for (let j = 0; j < SN; j++) for (let i = 0; i < SN; i++) {
    const x = (i + .5) * q - WORLD, z = (j + .5) * q - WORLD, k = (j * SN + i) * 4, n = noise(x * .35, z * .35), f = noise(x * 1.1 + 30, z * 1.1), l = laneD(x, z) + (n - .5) * 2.4 + (f - .5) * 1.3, r = riverD(x, z), b = baseD(x, z), e = Math.max(Math.abs(x), Math.abs(z)), side = (x - z) / 1.414;
    const lane = 1 - sm(2.7, 4.1, l), trail = e < 54 ? Math.max(0, 1 - Math.abs(noise(x * .07 + 9, z * .07 + 3) - .5) / .028) * .75 * sm(5, 7, r) : 0, camp = e < 58 ? 1 - sm(2.6, 4.4, campD(x, z) + (n - .5) * 2.2) : 0; let tw = 9; for (const t of TOWERS) tw = Math.min(tw, Math.hypot(t[3][0] - x, t[3][1] - z)); let bu = 9; for (const p of BUSHES) bu = Math.min(bu, Math.hypot(p[0] - x, p[1] - z) - p[2]);
    const cob = Math.max(lane * sm(.42, .62, noise(x * .12 + 50, z * .12)) * .9, 1 - sm(2.2, 3.6, tw + (n - .5) * 1.4), (1 - sm(1.6, 3, l)) * (1 - sm(15, 22, b)));
    A[k] = 255 * Math.min(1, Math.max(lane, trail, camp)); A[k + 1] = 255 * cob; A[k + 2] = 255 * (1 - sm(12.2, 13.6, b + (f - .5) * 1.2)); A[k + 3] = 255 * sm(-5.5, 5.5, side + (n - .5) * 9);
    const g = Math.hypot(H(x + .6, z) - H(x - .6, z), H(x, z + .6) - H(x, z - .6)) / 1.2; C[k] = 255 * (1 - sm(3.6, 5.8, r + (n - .5) * 1.8)); C[k + 1] = 255 * sm(.62, 1.15, g + (n - .5) * .4) * (e > 53 ? 1 : .6); C[k + 2] = 255 * Math.min(1, .75 * (1 - sm(.5, 2.7, propD(x, z))) + .5 * (1 - sm(-.6, .8, bu)) + .65 * (1 - sm(1.5, 3.6, tw)) + .35 * sm(56, 62, e)); C[k + 3] = 255 * Math.min(1, 1 - sm(.2, 1, Math.abs(l - 4.2)));
  }
  return [A, C] as const;
}
export const near2 = (x: number, z: number) => Math.min(laneD(x, z), riverD(x, z) - 1.6, baseD(x, z) - 9, Math.max(Math.abs(x), Math.abs(z)) > B + 9 ? 9 : 9);
export const campNear = (x: number, z: number, r: number) => CAMPS.some(c => Math.hypot(c[1][0] - x, c[1][1] - z) < r);
