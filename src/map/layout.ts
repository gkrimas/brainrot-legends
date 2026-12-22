// Map layout shared by the simulation and the renderer. Blue base is bottom-left (-x,+z), red is top-right.
// Everything is mirrored across the river (x,z) -> (z,x), so both teams get exactly the same map.
/** Math.hypot is several times slower in V8, and this runs millions of times per match */
export const hyp = (a: number, b: number) => Math.sqrt(a * a + b * b);
export const M = 62, B = 48;
export type P = [number, number];
export const LANES = ['EXP', 'Mid', 'Gold'] as const;
export const PATHS: P[][] = [[[-B, B], [-B, -B + 7], [-B + 7, -B], [B, -B]], [[-B, B], [B, -B]], [[-B, B], [B - 7, B], [B, B - 7], [B, -B]]];
export const RIVER: P[] = [[-46, -46], [-27, -25], [-9, -10], [9, 9], [26, 26], [46, 46]];
const mir = ([x, z]: P): P => [z, x];
export const PIT = { turtle: [22, 22] as P, lord: [-22, -22] as P };
const blueT: [number, number, P][] = [[0, 1, [-51.5, -14]], [0, 2, [-51.5, 6]], [0, 3, [-51.5, 26]], [1, 1, [-14, 7.5]], [1, 2, [-25.5, 19]], [1, 3, [-37, 30.5]], [2, 1, [14, 51.5]], [2, 2, [-6, 51.5]], [2, 3, [-26, 51.5]]];
/** [team, lane, tier, position]; tier 1 is the outer tower */
export const TOWERS: [number, number, number, P][] = [...blueT.map(([l, t, p]) => [0, l, t, p] as [number, number, number, P]), ...blueT.map(([l, t, p]) => [1, 2 - l === 1 ? 1 : l === 0 ? 2 : 0, t, mir(p)] as [number, number, number, P])];
export const CORE: P[] = [[-B, B], [B, -B]];
export const SPAWN: P[] = [[-55, 55], [55, -55]];
export type CampKind = 'hyper' | 'double' | 'small';
const blueC: [CampKind, P][] = [['hyper', [-31, 7]], ['double', [-7, 31]], ['small', [-34, -10]], ['small', [10, 34]]];
export const CAMPS: [CampKind, P, number][] = [...blueC.map(([k, p]) => [k, p, 0] as [CampKind, P, number]), ...blueC.map(([k, p]) => [k, mir(p), 1] as [CampKind, P, number])];
const halfB: [number, number, number][] = [[-13.5, 21, 2.3], [-42.5, -18, 2.2], [-41.5, 14, 2.3], [-18, 41.5, 2.3], [18, 42.5, 2.2], [-19, -8, 2.4], [8, 19, 2.4], [-29, -20, 2]];
export const BUSHES: [number, number, number][] = [...halfB, ...halfB.map(([x, z, r]) => [z, x, r] as [number, number, number]), [-5, -13, 2.1], [-13, -5, 2.1], [5, 13, 2.1], [13, 5, 2.1]].filter((b, i, a) => a.findIndex(c => hyp(c[0] - b[0], c[1] - b[1]) < 1) === i) as [number, number, number][];
export const seg = (x: number, z: number, a: P, b: P) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return hyp(x - a[0] - dx * t, z - a[1] - dz * t); };
const near = (p: P[], x: number, z: number) => { let d = 1e9; for (let i = 1; i < p.length; i++) d = Math.min(d, seg(x, z, p[i - 1], p[i])); return d; };
export const laneD = (x: number, z: number) => Math.min(near(PATHS[0], x, z), near(PATHS[1], x, z), near(PATHS[2], x, z));
export const riverD = (x: number, z: number) => Math.min(near(RIVER, x, z), hyp(x - 22, z - 22) - 2.4, hyp(x + 22, z + 22) - 2.4);
export const baseD = (x: number, z: number) => Math.min(hyp(x + B, z - B), hyp(x - B, z + B));
export const inRiver = (x: number, z: number) => riverD(x, z) < 5.4 && laneD(x, z) > 4;
export const campD = (x: number, z: number) => Math.min(...CAMPS.map(c => hyp(x - c[1][0], z - c[1][1])));
export function rng(seed: number) { let s = seed | 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export interface Prop { x: number; z: number; r: number; s: number; rot: number; edge: boolean; kind: 'tree' | 'rock'; v: number }
/** Solid trees and rocks. Clumps keep a clear gap between them so the jungle always stays walkable. */
export const PROPS: Prop[] = (() => {
  const R = rng(77), clumps: [number, number, number][] = [], out: Prop[] = [];
  const free = (x: number, z: number, r: number) => laneD(x, z) > 5.4 + r && riverD(x, z) > 5.6 + r && baseD(x, z) > 13.5 + r && campD(x, z) > 4.6 + r && BUSHES.every(b => hyp(x - b[0], z - b[1]) > b[2] + r + .4) && TOWERS.every(t => hyp(x - t[3][0], z - t[3][1]) > 3 + r);
  for (let i = 0; i < 16000; i++) { const r = (i < 5000 ? 1.6 : .5) + R() * 2.2, x = (R() - .5) * 2 * (B - 4), z = (R() - .5) * 2 * (B - 4); if (z < x || Math.max(Math.abs(x), Math.abs(z)) > B - 4 || !free(x, z, r) || clumps.some(c => hyp(c[0] - x, c[1] - z) < c[2] + r + 2.9)) continue; clumps.push([x, z, r]); }
  const put = (x: number, z: number, both: boolean, edge = false) => { if (out.some(p => hyp(p.x - x, p.z - z) < (edge ? 2.4 : 1.6))) return; const kind = R() < .2 ? 'rock' as const : 'tree' as const, s = .85 + R() * .4, p = { x, z, r: .8, s, rot: R() * 6.28, edge, kind, v: R() < .5 ? 0 : 1 }; out.push(p); if (both) out.push({ ...p, x: z, z: x }); };
  for (const [x, z, r] of clumps) { put(x, z, true); for (let i = 0; i < r * 9; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * r; put(x + Math.sin(a) * d, z + Math.cos(a) * d, true); } }
  for (let i = 0; i < 2600; i++) { const x = (R() - .5) * 2 * (M - 1), z = (R() - .5) * 2 * (M - 1); if (z >= x && Math.max(Math.abs(x), Math.abs(z)) > B + 8.5 && baseD(x, z) > 17) put(x, z, true, true); }
  return out;
})();
