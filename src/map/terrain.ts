// Relief and ground paint. The match itself is flat; everything drawn is lifted by H(x, z).
import * as T from 'three';
import { B, BUSHES, CAMPS, PROPS, TOWERS, baseD, campD, laneD, riverD, rng, seg } from './layout';
export const WORLD = 80, HN = 321, STEP = WORLD * 2 / (HN - 1), WATER = -.62;
const hs = new Float32Array(HN * HN), sm = (a: number, b: number, v: number) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const R = rng(5), perm = Array.from({ length: 256 }, () => R());
const vn = (x: number, z: number) => { const a = Math.floor(x), b = Math.floor(z), u = sm(0, 1, x - a), v = sm(0, 1, z - b), g = (i: number, j: number) => perm[(i * 57 + j * 131 & 255 + 0) & 255]; return (g(a, b) * (1 - u) + g(a + 1, b) * u) * (1 - v) + (g(a, b + 1) * (1 - u) + g(a + 1, b + 1) * u) * v; };
/** Smooth value noise, 0..1 */
export const noise = (x: number, z: number) => vn(x + 100, z + 100) * .6 + vn(x * 2.1 + 40, z * 2.1 + 90) * .28 + vn(x * 4.3 + 7, z * 4.3 + 11) * .12;
const near = new Map<string, number[]>(); PROPS.forEach((p, i) => { if (p.edge) return; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = `${(p.x >> 2) + a},${(p.z >> 2) + b}`; (near.get(k) ?? near.set(k, []).get(k)!).push(i); } });
const propD = (x: number, z: number) => { let d = 9; for (const i of near.get(`${x >> 2},${z >> 2}`) ?? []) d = Math.min(d, Math.hypot(PROPS[i].x - x, PROPS[i].z - z)); return d; };
/** Distance to the river as it is drawn: it runs on to the two cups outside the map, round an island of grass in each corner */
export const riverV = (x: number, z: number) => Math.min(riverD(x, z), Math.max(8.9 - Math.min(Math.hypot(x - 53, z - 53), Math.hypot(x + 53, z + 53)), Math.min(seg(x, z, [44, 44], [60, 60]), seg(x, z, [-44, -44], [-60, -60]))));
const raw = (x: number, z: number) => {
  const l = laneD(x, z), r = riverV(x, z), b = baseD(x, z); return Math.max(-1.55 * (1 - sm(3.9, 6.2, r)) * sm(3.95, 4.8, l) + 1.05 * (1 - sm(12.9, 14.6, b)) - (x < z ? 1.7 * sm(67, 72, Math.max(-x, z)) : 0), WATER - .42);
};
for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) hs[j * HN + i] = raw(i * STEP - WORLD, j * STEP - WORLD);
export const HEIGHTS = hs;
/** Ground height at a point */
export function H(x: number, z: number) { let a = (x + WORLD) / STEP, b = (z + WORLD) / STEP; a = Math.max(0, Math.min(HN - 1.001, a)); b = Math.max(0, Math.min(HN - 1.001, b)); const i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * HN + i; return (hs[k] * (1 - u) + hs[k + 1] * u) * (1 - v) + (hs[k + HN] * (1 - u) + hs[k + HN + 1] * u) * v; }
export const SN = 640;
/** Two maps of distances in metres, so the shader can draw sharp borders. A: lane, base, camp, tower. B: river, soft shade, lamp light. */
export function paint(lamps: readonly (readonly [number, number, number])[]) {
  const A = new Uint16Array(SN * SN * 4), C = new Uint16Array(SN * SN * 4), q = WORLD * 2 / SN, h = T.DataUtils.toHalfFloat, far = (x: number, z: number, l: readonly (readonly [number, number])[]) => { let d = 20; for (const p of l) { const a = Math.abs(p[0] - x), b = Math.abs(p[1] - z); d = Math.min(d, Math.hypot(a, b)); } return d; }, cs = CAMPS.map(c => c[1]), ts = TOWERS.map(t => t[3]);
  for (let j = 0; j < SN; j++) for (let i = 0; i < SN; i++) {
    const x = (i + .5) * q - WORLD, z = (j + .5) * q - WORLD, k = (j * SN + i) * 4, tw = far(x, z, ts); let bu = 9, li = 0; for (const p of lamps) { const a = p[0] - x, b = p[2] - z; if (Math.abs(a) < 6 && Math.abs(b) < 6) li = Math.max(li, 1 - Math.hypot(a, b) / 5.2); } for (const p of BUSHES) bu = Math.min(bu, Math.hypot(p[0] - x, p[1] - z) - p[2]);
    A[k] = h(Math.min(20, laneD(x, z))); A[k + 1] = h(Math.min(20, baseD(x, z))); A[k + 2] = h(far(x, z, cs)); A[k + 3] = h(tw);
    C[k] = h(Math.min(20, riverV(x, z))); C[k + 1] = h(Math.min(1, .7 * (1 - sm(.4, 2.1, propD(x, z))) + .5 * (1 - sm(-.6, .8, bu)) + .55 * (1 - sm(1.4, 2.6, tw)))); C[k + 2] = h(li * li); C[k + 3] = 0;
  }
  return [A, C] as const;
}
export const near2 = (x: number, z: number) => Math.min(laneD(x, z), riverD(x, z) - 1.6, baseD(x, z) - 9, Math.max(Math.abs(x), Math.abs(z)) > B + 9 ? 9 : 9);
export const campNear = (x: number, z: number, r: number) => CAMPS.some(c => Math.hypot(c[1][0] - x, c[1][1] - z) < r);
