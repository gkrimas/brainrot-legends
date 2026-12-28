// Walking: collision with scenery and maze walls, and A* path finding. The maze has three layouts, each with its own grid.
import { M, PROPS, THICK, WALLS, hyp, phaseAt, seg } from '../map/layout';
const N = M * 2, grids = [0, 1, 2].map(() => new Uint8Array(N * N)), BOUND = 56.5, buckets: number[][] = Array.from({ length: N * N }, () => []);
PROPS.forEach((p, i) => { for (let z = -2; z <= 2; z++) for (let x = -2; x <= 2; x++) { const cx = Math.floor(p.x + M) + x, cz = Math.floor(p.z + M) + z; if (cx < 0 || cz < 0 || cx >= N || cz >= N) continue; buckets[cz * N + cx].push(i); if (hyp(cx + .5 - M - p.x, cz + .5 - M - p.z) < p.r + .75) for (const g of grids) g[cz * N + cx] = 1; } });
for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (Math.max(Math.abs(x + .5 - M), Math.abs(z + .5 - M)) > BOUND) for (const g of grids) g[z * N + x] = 1;
const near: number[][] = Array.from({ length: N * N }, () => []);
WALLS.forEach((w, i) => { for (let z = Math.floor(Math.min(w.z, w.z2) + M) - 2; z <= Math.max(w.z, w.z2) + M + 2; z++) for (let x = Math.floor(Math.min(w.x, w.x2) + M) - 2; x <= Math.max(w.x, w.x2) + M + 2; x++) { if (x < 0 || z < 0 || x >= N || z >= N) continue; near[z * N + x].push(i); if (seg(x + .5 - M, z + .5 - M, [w.x, w.z], [w.x2, w.z2]) < THICK + .75) grids.forEach((g, f) => { if (w.mask >> f & 1) g[z * N + x] = 1; }); } });
let phase = 0, blocked: Uint8Array = grids[0];
/** Where nobody can walk in this layout of the maze, with the buildings still standing */
export function ground(p: number, solids: { x: number; z: number; r: number }[]): Uint8Array { const o = grids[p].slice(); for (const b of solids) { const m = b.r + .85, k = Math.ceil(m); for (let z = -k; z <= k; z++) for (let x = -k; x <= k; x++) { const cx = Math.floor(b.x + M) + x, cz = Math.floor(b.z + M) + z; if (cx >= 0 && cz >= 0 && cx < N && cz < N && hyp(cx + .5 - M - b.x, cz + .5 - M - b.z) < m) o[cz * N + cx] = 1; } } return o; }
/** Follows the match clock. True when the maze has just changed */
export function mazeTick(t: number): boolean { const p = phaseAt(t); if (p === phase) return false; phase = p; return t > .1; }
export function setMaze(p: number, g: Uint8Array) { phase = p; blocked = g; }
const cell = (x: number, z: number) => Math.max(0, Math.min(N - 1, Math.floor(z + M))) * N + Math.max(0, Math.min(N - 1, Math.floor(x + M)));
/** Pushes a body out of trees, rocks and the map border. */
export function collide(u: { x: number; z: number }, r = .5) {
  u.x = Math.max(-BOUND, Math.min(BOUND, u.x)); u.z = Math.max(-BOUND, Math.min(BOUND, u.z));
  for (const i of buckets[cell(u.x, u.z)]) { const p = PROPS[i], dx = u.x - p.x, dz = u.z - p.z, d = hyp(dx, dz), m = p.r + r; if (d < m) { const k = d > .001 ? (m - d) / d : 1; u.x += dx * k; u.z += dz * k; } }
  for (const i of near[cell(u.x, u.z)]) { const w = WALLS[i]; if (!(w.mask >> phase & 1)) continue; const cx = Math.max(Math.min(w.x, w.x2), Math.min(Math.max(w.x, w.x2), u.x)), cz = Math.max(Math.min(w.z, w.z2), Math.min(Math.max(w.z, w.z2), u.z)), dx = u.x - cx, dz = u.z - cz, d = hyp(dx, dz), m = THICK + r; if (d < m) { if (d > .001) { u.x += dx * (m - d) / d; u.z += dz * (m - d) / d; } else if (w.x === w.x2) u.x += u.x > u.z ? -m : m; else u.z += u.x > u.z ? m : -m; } }
}
/** After a leap or blink: nearest spot where a body fits */
export function openAt(u: { x: number; z: number }) { u.x = Math.max(-BOUND, Math.min(BOUND, u.x)); u.z = Math.max(-BOUND, Math.min(BOUND, u.z)); const c = cell(u.x, u.z); if (blocked[c]) { const o = openCell(c); if (o !== c) { u.x = o % N + .5 - M; u.z = (o / N | 0) + .5 - M; } } collide(u, .55); }
export function clear(ax: number, az: number, bx: number, bz: number) { const d = hyp(bx - ax, bz - az), n = Math.ceil(d / .6); for (let i = 1; i <= n; i++) if (blocked[cell(ax + (bx - ax) * i / n, az + (bz - az) * i / n)]) return false; return true; }
const g = new Float32Array(N * N), from = new Int32Array(N * N), mark = new Int32Array(N * N); let stamp = 0;
const heap: number[] = [], hk: number[] = [];
function push(i: number, k: number) { let c = heap.length; heap.push(i); hk.push(k); while (c) { const p = c - 1 >> 1; if (hk[p] <= hk[c]) break; const a = heap[p], b = hk[p]; heap[p] = heap[c]; hk[p] = hk[c]; heap[c] = a; hk[c] = b; c = p; } }
function pop() { const r = heap[0], a = heap.pop()!, k = hk.pop()!; if (heap.length) { heap[0] = a; hk[0] = k; let c = 0; for (; ;) { let m = c; const l = c * 2 + 1; if (l < heap.length && hk[l] < hk[m]) m = l; if (l + 1 < heap.length && hk[l + 1] < hk[m]) m = l + 1; if (m === c) break; const b = heap[m], q = hk[m]; heap[m] = heap[c]; hk[m] = hk[c]; heap[c] = b; hk[c] = q; c = m; } } return r; }
function openCell(i: number) { if (!blocked[i]) return i; const x = i % N, z = i / N | 0; for (let r = 1; r < 8; r++) { let b = -1, v = 1e9; for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { const a = x + dx, q = z + dz; if (a < 0 || q < 0 || a >= N || q >= N || blocked[q * N + a]) continue; const d = dx * dx + dz * dz; if (d < v) { v = d; b = q * N + a; } } if (b >= 0) return b; } return i; }
/** A* over 1-unit cells, then string pulling. Returns way points as flat [x,z,x,z...]. */
export function findPath(ax: number, az: number, bx: number, bz: number): number[] {
  if (clear(ax, az, bx, bz)) return [bx, bz];
  const s = openCell(cell(ax, az)), e = openCell(cell(bx, bz)), ex = e % N, ez = e / N | 0; stamp++; heap.length = hk.length = 0; g[s] = 0; mark[s] = stamp; from[s] = -1; push(s, 0); let n = 0, ok = false;
  while (heap.length && n++ < 9000) { const c = pop(); if (c === e) { ok = true; break; } const x = c % N, z = c / N | 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const a = x + dx, b = z + dz; if (a < 0 || b < 0 || a >= N || b >= N) continue; const i = b * N + a; if (blocked[i] || (dx && dz && (blocked[z * N + a] || blocked[b * N + x]))) continue; const q = g[c] + (dx && dz ? 1.414 : 1); if (mark[i] === stamp && q >= g[i]) continue; mark[i] = stamp; g[i] = q; from[i] = c; push(i, q + hyp(a - ex, b - ez) * 1.25); } }
  if (!ok) return [bx, bz];
  const pts: number[] = []; for (let c = e; c !== -1; c = from[c]) pts.unshift(c % N + .5 - M, (c / N | 0) + .5 - M);
  const out: number[] = []; let i = 0, cx = ax, cz = az; const k = pts.length / 2; while (i < k - 1) { let j = Math.min(k - 1, i + 24); while (j > i + 1 && !clear(cx, cz, pts[j * 2], pts[j * 2 + 1])) j--; cx = pts[j * 2]; cz = pts[j * 2 + 1]; out.push(cx, cz); i = j; }
  return out.length ? out : [bx, bz];
}
