// Map layout shared by the simulation and the renderer. Blue base is bottom-left (-x,+z), red is top-right.
// Everything is mirrored across the river (x,z) -> (z,x), so both teams get exactly the same map.
import { MAZE } from './maze';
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
export const TOWERS: [number, number, number, P][] = [...blueT.map(([l, t, p]) => [0, l, t, p] as [number, number, number, P]), ...blueT.map(([l, t, p]) => [1, l, t, mir(p)] as [number, number, number, P])];
export const CORE: P[] = [[-B, B], [B, -B]];
export const SPAWN: P[] = [[-55, 55], [55, -55]];
export type CampKind = 'hyper' | 'double' | 'small';
const blueC: [CampKind, P][] = [['hyper', [-31, 7]], ['double', [-7, 31]], ['small', [-34, -10]], ['small', [10, 34]]];
export const CAMPS: [CampKind, P, number][] = [...blueC.map(([k, p]) => [k, p, 0] as [CampKind, P, number]), ...blueC.map(([k, p]) => [k, mir(p), 1] as [CampKind, P, number])];
const both = (l: [number, number, number][]) => l.flatMap(([x, z, r]) => (x === z ? [[x, z, r]] : [[x, z, r], [z, x, r]]) as [number, number, number][]);
/** Tall grass: jungle doors and dead ends of the maze, the outer edge of the side lanes, and the corners around both river monsters */
export const BUSHES: [number, number, number][] = both([[-13.5, 21, 2.3], [-42.5, -18, 2.2], [-41.8, 14, 2.1], [-18, 41.8, 2.2], [18, 42.5, 2.2], [-19, -8, 2.4], [8, 19, 2.4], [-29, -20, 2], [-13, -5, 2.1], [5, 13, 2.1],
  [-54.1, -25, 1.9], [-54.1, -37, 1.9], [-53, -53, 2.5], [25, 54.1, 1.9], [37, 54.1, 1.9], [53, 53, 2.5], [-39, 4.6, 1.9], [-20.3, -1.7, 1.9], [-1.6, 23.2, 1.9], [4.4, 36, 1.9], [23.2, 36, 1.9], [-41.4, -31, 1.8], [31.5, 41.3, 1.9], [-28.5, 16, 1.8]]);
/** Conveyor belts: they carry every hero standing on them from (x, z) to (x2, z2), w metres to each side */
export interface Belt { x: number; z: number; x2: number; z2: number; w: number; len: number; dx: number; dz: number }
export const BELT = 3.1;
const belt = (x: number, z: number, x2: number, z2: number, w: number): Belt => { const len = hyp(x2 - x, z2 - z); return { x, z, x2, z2, w, len, dx: (x2 - x) / len, dz: (z2 - z) / len }; };
export const BELTS: Belt[] = [...([[-54.7, 31, -54.7, -9, 1.35], [-32, 54.7, 9, 54.7, 1.35], [-39, 28.5, -39, 17.5, 1.45], [-28.5, 36, -15.5, 36, 1.45]] as [number, number, number, number, number][]).flatMap(([a, b, c, d, w]) => [belt(a, b, c, d, w), belt(b, a, d, c, w)]), belt(-5, -5, -15.5, -15.2, 1.5), belt(5, 5, 15.5, 15.5, 1.5)];
/** Where a point is on a belt: 0..1 along it, or -1 when it is not on it */
export const onBelt = (b: Belt, x: number, z: number, m = 0) => { const a = (x - b.x) * b.dx + (z - b.z) * b.dz, s = Math.abs((z - b.z) * b.dx - (x - b.x) * b.dz); return a < -m || a > b.len + m || s > b.w + m ? -1 : Math.max(0, Math.min(1, a / b.len)); };
/** Trampolines (holes in the floor on the office side): they throw a hero from (x, z) to (x2, z2) */
export interface Pad { x: number; z: number; x2: number; z2: number; clip: boolean }
export const PADR = 1.15, PADS: Pad[] = ([[-20, 5.4, -10, 15.8], [-8.6, 18.4, -18.2, 7], [-26.5, -11.5, -17.5, -17.8], [10.5, 28, 17.6, 18.4]] as [number, number, number, number][]).flatMap(([x, z, x2, z2]) => [{ x, z, x2, z2, clip: x > z }, { x: z, z: x, x2: z2, z2: x2, clip: z > x }]);
export const seg = (x: number, z: number, a: P, b: P) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return hyp(x - a[0] - dx * t, z - a[1] - dz * t); };
const near = (p: P[], x: number, z: number) => { let d = 1e9; for (let i = 1; i < p.length; i++) d = Math.min(d, seg(x, z, p[i - 1], p[i])); return d; };
export const laneD = (x: number, z: number) => Math.min(near(PATHS[0], x, z), near(PATHS[1], x, z), near(PATHS[2], x, z));
export const riverD = (x: number, z: number) => Math.min(near(RIVER, x, z), hyp(x - 22, z - 22) - 2.4, hyp(x + 22, z + 22) - 2.4);
export const baseD = (x: number, z: number) => Math.min(hyp(x + B, z - B), hyp(x - B, z + B));
export const inRiver = (x: number, z: number) => riverD(Math.min(x, z), Math.max(x, z)) < 5.4 && laneD(x, z) > 4;
export const campD = (x: number, z: number) => Math.min(...CAMPS.map(c => hyp(x - c[1][0], z - c[1][1])));
export function rng(seed: number) { let s = seed | 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export interface Prop { x: number; z: number; r: number; s: number; rot: number; edge: boolean; kind: 'tree' | 'rock'; v: number }
/** Maze walls of the jungles. Each stands in some of the three phases (bit 0, 1, 2); 7 = never moves. */
export interface MazeWall { x: number; z: number; x2: number; z2: number; mask: number }
export const PITCH = 6.2, PHASE = 18, WARN = 3, THICK = .5;
const clearOf = (x: number, z: number, r: number) => Math.max(Math.abs(x), Math.abs(z)) < 46.5 && laneD(x, z) > 4.9 + r && riverD(x, z) > 5.4 + r && baseD(x, z) > 13.6 + r && campD(x, z) > 4.2 + r && BUSHES.every(b => hyp(x - b[0], z - b[1]) > b[2] + r + .2) && BELTS.every(b => onBelt(b, x, z, r + .7) < 0) && PADS.every(p => hyp(x - p.x, z - p.z) > 1.9 + r && hyp(x - p.x2, z - p.z2) > 1.6 + r) && TOWERS.every(t => hyp(x - t[3][0], z - t[3][1]) > 3.2 + r);
/** Cells you can stand on for one phase, from the border inwards: used to prove that nobody can be walled in */
export function sealed(walls: MazeWall[], solids: { x: number; z: number; r: number }[], phase: number): boolean {
  const n = M * 2, b = new Uint8Array(n * n), up = walls.filter(w => w.mask >> phase & 1); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i + .5 - M, z = j + .5 - M; if (Math.max(Math.abs(x), Math.abs(z)) > 55.5 || up.some(w => seg(x, z, [w.x, w.z], [w.x2, w.z2]) < THICK + .8) || solids.some(p => hyp(p.x - x, p.z - z) < p.r + .8)) b[j * n + i] = 1; }
  const q = [(48 + M) * n + 14], see = new Uint8Array(n * n); see[q[0]] = 1; while (q.length) { const c = q.pop()!; for (const d of [1, -1, n, -n]) if (!b[c + d] && !see[c + d]) { see[c + d] = 1; q.push(c + d); } } for (let c = 0; c < n * n; c++) if (!b[c] && !see[c]) return true; return false;
}
export function carve(): MazeWall[] {
  const R = rng(4242), out: MazeWall[] = [], n = 9, cand: MazeWall[] = []; for (let i = -n; i < n; i++) for (let j = -n; j <= n; j++) for (const v of [0, 1]) { const a = (v ? j : i) * PITCH + 1.5, b = (v ? i : j) * PITCH + 1.5, x2 = v ? a : a + PITCH, z2 = v ? b + PITCH : b; if (b < a || z2 < x2) continue; let ok = true; for (let k = 0; k <= 6; k++) if (!clearOf(a + (x2 - a) * k / 6, b + (z2 - b) * k / 6, THICK)) ok = false; if (ok) cand.push({ x: a, z: b, x2, z2, mask: 7 }); }
  for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
  const masks = [7, 7, 1, 2, 4, 3, 5, 6, 1, 2, 4]; for (const w of cand) { if (R() < .22) continue; const q = { ...w, mask: masks[Math.floor(R() * masks.length)] }, t = [...out, q]; let bad = false; for (const f of [0, 1, 2]) if (q.mask >> f & 1 && sealed(t, [], f)) { bad = true; break; } if (!bad) out.push(q); }
  return out;
}
/** Result of carve(), stored so that phones do not have to compute it (tools/maze.ts) */
export const WALLS: MazeWall[] = MAZE.flatMap(([a, b, v, mask]) => { const x = a * PITCH + 1.5, z = b * PITCH + 1.5, x2 = x + (v ? 0 : PITCH), z2 = z + (v ? PITCH : 0); return [{ x, z, x2, z2, mask }, { x: z, z: x, x2: z2, z2: x2, mask }]; }).filter(w => [0, .25, .5, .75, 1].every(k => { const x = w.x + (w.x2 - w.x) * k, z = w.z + (w.z2 - w.z) * k; return BELTS.every(b => onBelt(b, x, z, 1.1) < 0) && PADS.every(p => hyp(x - p.x, z - p.z) > 2 && hyp(x - p.x2, z - p.z2) > 1.7) && BUSHES.every(b => hyp(x - b[0], z - b[1]) > b[2] - .6); }));
export interface Prop { x: number; z: number; r: number; s: number; rot: number; edge: boolean; kind: 'tree' | 'rock'; v: number }
/** Solid scenery: a few things inside the maze and a ring around the map */
export const PROPS: Prop[] = (() => {
  const R = rng(77), out: Prop[] = [], put = (x: number, z: number, edge = false) => { if (out.some(p => hyp(p.x - x, p.z - z) < (edge ? 2.6 : 5))) return false; const p = { x, z, r: .8, s: .85 + R() * .4, rot: R() * 6.28, edge, kind: R() < .35 ? 'rock' as const : 'tree' as const, v: R() < .5 ? 0 : 1 }; out.push(p, { ...p, x: z, z: x }); return true; };
  let n = 0; for (let i = 0; i < 6000 && n < 15; i++) { const x = (R() - .5) * 2 * (B - 3), z = (R() - .5) * 2 * (B - 3); if (z < x || !clearOf(x, z, 1.1) || WALLS.some(w => seg(x, z, [w.x, w.z], [w.x2, w.z2]) < 3.1)) continue; if (put(x, z)) n++; }
  for (let i = 0; i < 2600; i++) { const x = (R() - .5) * 2 * (M - 1), z = (R() - .5) * 2 * (M - 1); if (z >= x && Math.max(Math.abs(x), Math.abs(z)) > B + 8.8 && baseD(x, z) > 17) put(x, z, true); }
  return out;
})();
/** Which maze layout stands at time t */
export const phaseAt = (t: number) => Math.floor(t / PHASE) % 3;
/** 0 = flat, 1 = fully up */
export function wallUp(w: MazeWall, t: number): number { const k = Math.floor(t / PHASE), a = w.mask >> (k % 3) & 1, p = k ? w.mask >> ((k + 2) % 3) & 1 : a, f = Math.min(1, (t - k * PHASE) / .7); return a === p ? a : a ? f : 1 - f; }
/** 0..1 while a wall is about to rise (1) or sink (-1) */
export function wallWarn(w: MazeWall, t: number): number { const k = Math.floor(t / PHASE), left = (k + 1) * PHASE - t; if (left > WARN) return 0; const a = w.mask >> (k % 3) & 1, b = w.mask >> ((k + 1) % 3) & 1; return a === b ? 0 : (b ? 1 : -1) * (1 - left / WARN); }
