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
export const TOWERS: [number, number, number, P][] = [...blueT.map(([l, t, p]) => [0, l, t, p] as [number, number, number, P]), ...blueT.map(([l, t, p]) => [1, l, t, mir(p)] as [number, number, number, P])];
export const CORE: P[] = [[-B, B], [B, -B]];
export const SPAWN: P[] = [[-55, 55], [55, -55]];
export type CampKind = 'hyper' | 'double' | 'small';
const blueC: [CampKind, P][] = [['hyper', [-31, 7]], ['double', [-7, 31]], ['small', [-34, -10]], ['small', [10, 34]]];
export const CAMPS: [CampKind, P, number][] = [...blueC.map(([k, p]) => [k, p, 0] as [CampKind, P, number]), ...blueC.map(([k, p]) => [k, mir(p), 1] as [CampKind, P, number])];
/** One quarter of the jungle is drawn by hand (blue, EXP side); the other three are its mirror images, so nobody has the better forest */
const four = <R,>(l: number[][], f: (m: (x: number, z: number) => P, q: number[]) => R): R[] => l.flatMap(q => [(x: number, z: number): P => [x, z], (x: number, z: number): P => [z, x], (x: number, z: number): P => [-z, -x], (x: number, z: number): P => [-x, -z]].map(m => f(m, q)));
/** Jungle walls: thick ridges from (x, z) to (x2, z2) that reach r metres to each side. They never move */
export interface Wall { x: number; z: number; x2: number; z2: number; r: number }
export const WALLS: Wall[] = four([
  [-42.2, 28.5, -42.2, 15.8, 1.1], // between the side lane and the way in from the base
  [-35, 24.6, -34.4, 19.4, 2], [-34.4, 19.4, -27.4, 16, 2.4], // hook behind the big camp
  [-41, 8.4, -41, 2.6, 2.2], [-40.6, 1.4, -33, -.8, 2.1], [-33, -.8, -26, -1.8, 2], // hook between the two camps
  [-22, 8.2, -17.9, 2.8, 2.2], [-11.4, -.4, -10.4, .3, 1.3], // along the middle lane
  [-17.8, -5.7, -24.6, -10.7, 2.1], [-24.6, -10.7, -27.1, -11.6, 2.1], // along the river
  [-41.2, -6.4, -41.2, -13.4, 1.9], [-41.2, -13.4, -40.4, -16.8, 2.1], [-40.4, -16.8, -33.4, -17.7, 2.2], // around the small camp
  [-40.4, -25.2, -41.4, -30.2, 1.4], // where lane, river and jungle meet
  [-56.6, -18.6, -56.6, -20.8, 2.9], [-56.6, -29.6, -56.6, -32.4, 2.9], [-56.6, -41.4, -56.6, -44.6, 2.9], // outer edge of the side lane
], (m, [a, b, c, d, r]) => { const [x, z] = m(a, b), [x2, z2] = m(c, d); return { x, z, x2, z2, r }; });
/** Tall grass, always against a wall or across a gap: [x, z, radius, and how far it stretches to both sides of that point] */
export type Bush = [number, number, number, number, number];
export const BUSHES: Bush[] = [...four([
  [-41.3, 12.7, 1.6, .7, 0], [-41, -2.1, 1.6, .7, 0], [-37, -21.6, 1.7, 1.4, 0], // the three gaps to the side lane
  [-32.8, 15, 1.5, 1.5, -.75], [-37.7, 5.8, 1.3, 0, 1.4], [-24, 11.3, 1.7, .6, .6], // big camp
  [-22.7, -5.3, 1.4, 1.5, 1.1], [-13.1, -3, 1.9, 0, 0], [-38.3, -10, 1.2, 0, 1.6], // crossroads, tip of the jungle, small camp
  [-29.6, -16.4, 1.7, .9, .7], [-19, -10.9, 1.4, 1.4, 1.1], [-42, -35, 1.6, 0, .8], // river
  [-54.4, -25.2, 1.6, 0, 1.4], [-54.4, -37, 1.6, 0, 1.4], // side lane
], (m, [x, z, r, a, b]): Bush => { const [cx, cz] = m(x, z), [hx, hz] = m(a, b); return [cx, cz, r, hx, hz]; }), [-53, -53, 2.5, 0, 0], [53, 53, 2.5, 0, 0]];
/** Conveyor belts: they carry every hero standing on them from (x, z) to (x2, z2), w metres to each side */
export interface Belt { x: number; z: number; x2: number; z2: number; w: number; len: number; dx: number; dz: number }
export const BELT = 3.1;
const belt = (x: number, z: number, x2: number, z2: number, w: number): Belt => { const len = hyp(x2 - x, z2 - z); return { x, z, x2, z2, w, len, dx: (x2 - x) / len, dz: (z2 - z) / len }; };
export const BELTS: Belt[] = four([[-54.7, 31, -54.7, -9, 1.35], [-38.7, 28.5, -38.7, 17.5, 1.45]], (m, [a, b, c, d, w]) => belt(...m(a, b), ...m(c, d), w));
/** Where a point is on a belt: 0..1 along it, or -1 when it is not on it */
export const onBelt = (b: Belt, x: number, z: number, m = 0) => { const a = (x - b.x) * b.dx + (z - b.z) * b.dz, s = Math.abs((z - b.z) * b.dx - (x - b.x) * b.dz); return a < -m || a > b.len + m || s > b.w + m ? -1 : Math.max(0, Math.min(1, a / b.len)); };
/** Trampolines (holes in the floor on the office side): they throw a hero from (x, z) to (x2, z2) */
export interface Pad { x: number; z: number; x2: number; z2: number; clip: boolean }
export const PADR = 1.15, PADS: Pad[] = four([[-23.6, 3.2, -19.2, 11.6], [-27.2, -7, -21, -15]], (m, [a, b, c, d]) => { const [x, z] = m(a, b), [x2, z2] = m(c, d); return { x, z, x2, z2, clip: x > z }; });
export const seg = (x: number, z: number, a: P, b: P) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return hyp(x - a[0] - dx * t, z - a[1] - dz * t); };
/** How far a point is from the nearest jungle wall; below zero inside one */
export const wallD = (x: number, z: number) => { let d = 99; for (const w of WALLS) { const e = seg(x, z, [w.x, w.z], [w.x2, w.z2]) - w.r; if (e < d) d = e; } return d; };
/** The same for a patch of tall grass */
export const bushD = (b: Bush, x: number, z: number) => (b[3] || b[4] ? seg(x, z, [b[0] - b[3], b[1] - b[4]], [b[0] + b[3], b[1] + b[4]]) : hyp(x - b[0], z - b[1])) - b[2];
/** Which patch of tall grass a point is in, or -1 */
export const grassAt = (x: number, z: number) => BUSHES.findIndex(b => Math.abs(x - b[0]) < 4 && Math.abs(z - b[1]) < 4 && bushD(b, x, z) < 0);
const near = (p: P[], x: number, z: number) => { let d = 1e9; for (let i = 1; i < p.length; i++) d = Math.min(d, seg(x, z, p[i - 1], p[i])); return d; };
export const laneD = (x: number, z: number) => Math.min(near(PATHS[0], x, z), near(PATHS[1], x, z), near(PATHS[2], x, z));
export const riverD = (x: number, z: number) => Math.min(near(RIVER, x, z), hyp(x - 22, z - 22) - 2.4, hyp(x + 22, z + 22) - 2.4);
export const baseD = (x: number, z: number) => Math.min(hyp(x + B, z - B), hyp(x - B, z + B));
export const inRiver = (x: number, z: number) => riverD(Math.min(x, z), Math.max(x, z)) < 5.4 && laneD(x, z) > 4;
export const campD = (x: number, z: number) => Math.min(...CAMPS.map(c => hyp(x - c[1][0], z - c[1][1])));
export function rng(seed: number) { let s = seed | 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export interface Prop { x: number; z: number; r: number }
/** Solid scenery: a ring around the map */
export const PROPS: Prop[] = (() => {
  const R = rng(77), out: Prop[] = [], put = (x: number, z: number) => { if (out.some(p => hyp(p.x - x, p.z - z) < 2.6)) return; const p = { x, z, r: .8 }; out.push(p, { ...p, x: z, z: x }); };
  for (let i = 0; i < 2600; i++) { const x = (R() - .5) * 2 * (M - 1), z = (R() - .5) * 2 * (M - 1); if (z >= x && Math.max(Math.abs(x), Math.abs(z)) > B + 8.8 && baseD(x, z) > 17) put(x, z); }
  return out;
})();
