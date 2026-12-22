// Raised borders: finds where a distance field crosses a level and sweeps a small profile along that line.
import * as T from 'three';
import { H } from './terrain';
type Line = [number, number][];
const G = .5, R = 61, N = R * 2 / G;
/** Lines where f = 0, cut into pieces where `ok` fails */
export function contour(f: (x: number, z: number) => number, ok: (x: number, z: number) => boolean): Line[] {
  const v = new Float32Array((N + 1) * (N + 1)); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) v[j * (N + 1) + i] = f(i * G - R, j * G - R) || 1e-6;
  const pt = new Map<number, [number, number]>(), next = new Map<number, number>(), inn = new Set<number>(), cross = (i: number, j: number, d: 0 | 1) => { const k = (j * (N + 1) + i) * 2 + d; if (!pt.has(k)) { const a = v[j * (N + 1) + i], b = d ? v[(j + 1) * (N + 1) + i] : v[j * (N + 1) + i + 1], t = a / (a - b); pt.set(k, [(i + (d ? 0 : t)) * G - R, (j + (d ? t : 0)) * G - R]); } return k; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const c = [v[j * (N + 1) + i], v[j * (N + 1) + i + 1], v[(j + 1) * (N + 1) + i + 1], v[(j + 1) * (N + 1) + i]].map(q => q > 0), e = [() => cross(i, j, 0), () => cross(i + 1, j, 1), () => cross(i, j + 1, 0), () => cross(i, j, 1)], from: number[] = [], to: number[] = [];
    for (let k = 0; k < 4; k++) if (c[k] !== c[(k + 1) % 4]) (c[k] ? from : to).push(e[k]()); from.forEach((a, k) => { next.set(a, to[k]); inn.add(to[k]); });
  }
  const seen = new Set<number>(), out: Line[] = [], run = (s: number) => { const l: Line = []; let k: number | undefined = s; while (k !== undefined && !seen.has(k)) { seen.add(k); l.push(pt.get(k)!); k = next.get(k); } if (k === s && l.length > 3) l.push(l[0]); return l; };
  for (const s of [...[...next.keys()].filter(k => !inn.has(k)), ...next.keys()]) { if (seen.has(s)) continue; let l = run(s); if (l.length < 3) continue; for (let q = 0; q < 3; q++) l = l.map((p, i) => i && i < l.length - 1 ? [(l[i - 1][0] + p[0] * 2 + l[i + 1][0]) / 4, (l[i - 1][1] + p[1] * 2 + l[i + 1][1]) / 4] : p); let cur: Line = []; for (const p of l) if (ok(p[0], p[1])) cur.push(p); else { if (cur.length > 4) out.push(cur); cur = []; } if (cur.length > 4) out.push(cur); }
  return out;
}
/** Sweeps profile points (across, up) along the lines. Colour changes every `len` metres. */
export function sweep(lines: Line[], prof: [number, number][], cols: string[], len: number, lift = 0): T.BufferGeometry {
  const pos: number[] = [], col: number[] = [], idx: number[] = [], C = cols.map(c => new T.Color(c)), n = prof.length;
  for (const raw of lines) {
    const l: Line = [raw[0]]; for (const p of raw) { const q = l[l.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > .4) l.push(p); } let s = 0; const at = l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: p[0], z: p[1], nx: -(b[1] - a[1]) / d, nz: (b[0] - a[0]) / d, y: H(p[0], p[1]) + lift }; });
    for (let i = 1; i < l.length; i++) { const c = C[Math.floor(s / len) % C.length], o = pos.length / 3; s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); for (const q of [at[i - 1], at[i]]) for (const [u, v] of prof) { pos.push(q.x + q.nx * u, q.y + v, q.z + q.nz * u); col.push(c.r, c.g, c.b); } for (let k = 0; k < n - 1; k++) idx.push(o + k, o + k + 1, o + n + k, o + k + 1, o + n + k + 1, o + n + k); }
    for (const [end, dir] of [[at[0], 1], [at[at.length - 1], -1]] as const) { const o = pos.length / 3, c = C[0]; for (const [u, v] of prof) { pos.push(end.x + end.nx * u, end.y + v, end.z + end.nz * u); col.push(c.r, c.g, c.b); } for (let k = 1; k < n - 1; k++) if (dir > 0) idx.push(o, o + k + 1, o + k); else idx.push(o, o + k, o + k + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const tube = (r: number, n = 6): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [Math.cos(a) * r, Math.sin(a) * r * 1.15 - .02]; });
export const slab = (w: number, h: number): [number, number][] => [[w, -.05], [w, h], [w, h], [-w, h], [-w, h], [-w, -.05]];
