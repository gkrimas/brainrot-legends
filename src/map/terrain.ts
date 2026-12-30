// Relief and ground paint. The match itself is flat; everything drawn is lifted by H(x, z).
import * as T from 'three';
import { BUSHES, CAMPS, TOWERS, baseD, bushD, laneD, riverD, rng, seg, wallD } from './layout';
export const WORLD = 80, HN = 321, STEP = WORLD * 2 / (HN - 1), WATER = -.62;
const hs = new Float32Array(HN * HN), sm = (a: number, b: number, v: number) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const R = rng(5), perm = Array.from({ length: 256 }, () => R());
const vn = (x: number, z: number) => { const a = Math.floor(x), b = Math.floor(z), u = sm(0, 1, x - a), v = sm(0, 1, z - b), g = (i: number, j: number) => perm[(i * 57 + j * 131 & 255 + 0) & 255]; return (g(a, b) * (1 - u) + g(a + 1, b) * u) * (1 - v) + (g(a, b + 1) * (1 - u) + g(a + 1, b + 1) * u) * v; };
/** Smooth value noise, 0..1 */
export const noise = (x: number, z: number) => vn(x + 100, z + 100) * .6 + vn(x * 2.1 + 40, z * 2.1 + 90) * .28 + vn(x * 4.3 + 7, z * 4.3 + 11) * .12;
/** The same noise as a push of about -1..1, f = how often it turns per metre */
const wob = (x: number, z: number, f: number, o: number) => Math.max(-1, Math.min(1, (noise(x * f + o, z * f - o) - .5) * 2.7));
/** Only the drawing wanders. The match keeps the plain shapes of layout.ts, so nothing here may stray far from them */
const bridge = (x: number, z: number) => Math.min(riverD(x, z), Math.max(8.9 - Math.min(Math.hypot(x - 53, z - 53), Math.hypot(x + 53, z + 53)), Math.min(seg(x, z, [44, 44], [60, 60]), seg(x, z, [-44, -44], [-60, -60]))));
/** Distance to the river as it is drawn: banks that wander, on to the two springs outside the map, round an island of grass in each corner */
export const riverV = (x: number, z: number, w = 0) => { const r = bridge(x, z); if (r > 12) return r; const k = wob(x, z, .19, 7) * .75 + wob(x, z, .6, 31) * .32, calm = sm(3.9, 6.5, laneD(x, z)); return r + k * calm * (k < 0 ? sm(.2, 1.6, w || (Math.max(Math.abs(x), Math.abs(z)) < 61 ? wallD(x, z) : 9)) : 1); };
/** Distance to the lanes as they are drawn: worn edges */
export const laneV = (x: number, z: number) => { const l = laneD(x, z); if (l > 9) return l; return l + (wob(x, z, .27, 3) * .42 + wob(x, z, .9, 17) * .2) * sm(6, 8.5, bridge(x, z)) * sm(14, 17, baseD(x, z)); };
/** Distance to the jungle walls as they are drawn: never outside the real ones */
export const wallV = (x: number, z: number) => wallD(x, z) + .16 + wob(x, z, .42, 11) * .16 + wob(x, z, 1.1, 5) * .1;
const raw = (x: number, z: number) => {
  const l = laneD(x, z), b = baseD(x, z), wd = Math.max(Math.abs(x), Math.abs(z)) < 61 ? wallD(x, z) : 9, r = riverV(x, z, wd), free = sm(13.5, 18, b) * sm(4.2, 7.5, bridge(x, z)); let t = 9; for (const q of TOWERS) t = Math.min(t, Math.hypot(q[3][0] - x, q[3][1] - z));
  const roll = free * sm(3, 5.5, t) * (wob(x, z, .11, 23) * .17 * (.45 + .55 * sm(3, 6, l)) + wob(x, z, .37, 41) * .06 + .2 * (1 - sm(-.2, 1.9, wd)));
  return Math.max(roll - 1.55 * (1 - sm(3.3, 6.4, r)) * sm(3.95, 4.8, l) + 1.05 * (1 - sm(12.9, 14.6, b)) - (x < z ? 1.7 * sm(67, 72, Math.max(-x, z)) : 0), WATER - .42);
};
for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) hs[j * HN + i] = raw(i * STEP - WORLD, j * STEP - WORLD);
export const HEIGHTS = hs;
/** Ground height at a point */
export function H(x: number, z: number) { let a = (x + WORLD) / STEP, b = (z + WORLD) / STEP; a = Math.max(0, Math.min(HN - 1.001, a)); b = Math.max(0, Math.min(HN - 1.001, b)); const i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * HN + i; return (hs[k] * (1 - u) + hs[k + 1] * u) * (1 - v) + (hs[k + HN] * (1 - u) + hs[k + HN + 1] * u) * v; }
export const SN = 640;
/** Two maps of distances in metres, so the shader can draw sharp borders. A: lane, base, camp, tower. B: river, soft shade, lamp light, jungle wall. */
export function paint(lamps: readonly (readonly [number, number, number])[]) {
  const A = new Uint16Array(SN * SN * 4), C = new Uint16Array(SN * SN * 4), q = WORLD * 2 / SN, h = T.DataUtils.toHalfFloat, far = (x: number, z: number, l: readonly (readonly [number, number])[]) => { let d = 20; for (const p of l) { const a = Math.abs(p[0] - x), b = Math.abs(p[1] - z); d = Math.min(d, Math.hypot(a, b)); } return d; }, cs = CAMPS.map(c => c[1]), ts = TOWERS.map(t => t[3]);
  for (let j = 0; j < SN; j++) for (let i = 0; i < SN; i++) {
    const x = (i + .5) * q - WORLD, z = (j + .5) * q - WORLD, k = (j * SN + i) * 4, tw = far(x, z, ts); let bu = 9, li = 0; for (const p of lamps) { const a = p[0] - x, b = p[2] - z; if (Math.abs(a) < 6 && Math.abs(b) < 6) li = Math.max(li, 1 - Math.hypot(a, b) / 5.2); } for (const p of BUSHES) if (Math.abs(p[0] - x) < 5 && Math.abs(p[1] - z) < 5) bu = Math.min(bu, bushD(p, x, z));
    const wd = Math.max(Math.abs(x), Math.abs(z)) < 61 ? wallD(x, z) : 9; A[k] = h(Math.min(20, laneV(x, z))); A[k + 1] = h(Math.min(20, baseD(x, z))); A[k + 2] = h(far(x, z, cs)); A[k + 3] = h(tw);
    C[k] = h(Math.min(20, riverV(x, z, wd))); C[k + 1] = h(Math.min(1, .95 * (1 - sm(-.2, 1.5, wd)) + .5 * (1 - sm(-.6, .8, bu)) + .55 * (1 - sm(1.4, 2.6, tw)))); C[k + 2] = h(li * li); C[k + 3] = h(wd);
  }
  return [A, C] as const;
}
