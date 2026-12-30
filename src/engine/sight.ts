// Line of sight: jungle walls hide what stands behind them. A half-metre grid of what is solid, walked along the line between two points.
import { M, WALLS, hyp, seg } from '../map/layout';
const N = M * 4, solid = new Uint8Array(N * N);
// a little thinner than the wall itself, so nobody vanishes while brushing past a corner
for (const w of WALLS) { const r = w.r - .3, at = (v: number) => Math.floor((v + M) * 2); for (let j = Math.max(0, at(Math.min(w.z, w.z2) - r)); j <= Math.min(N - 1, at(Math.max(w.z, w.z2) + r)); j++) for (let i = Math.max(0, at(Math.min(w.x, w.x2) - r)); i <= Math.min(N - 1, at(Math.max(w.x, w.x2) + r)); i++) if (seg((i + .5) / 2 - M, (j + .5) / 2 - M, [w.x, w.z], [w.x2, w.z2]) < r) solid[j * N + i] = 1; }
/** Is this point inside a wall? For whoever is there it means: up in the air, over it */
export const inWall = (x: number, z: number) => { const i = Math.floor((x + M) * 2), j = Math.floor((z + M) * 2); return i >= 0 && j >= 0 && i < N && j < N && solid[j * N + i] === 1; };
/** Can two points see each other? The same answer both ways. Whoever flies over a wall sees and is seen */
export function los(ax: number, az: number, bx: number, bz: number) {
  if (inWall(ax, az) || inWall(bx, bz)) return true; const n = Math.ceil(hyp(bx - ax, bz - az) / .4); for (let i = 0; i < n; i++) { const k = (i + .5) / n; if (inWall(ax + (bx - ax) * k, az + (bz - az) * k)) return false; } return true;
}
