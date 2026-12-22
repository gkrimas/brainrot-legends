// The red side is built from office parts: papered walls with skirting, doors, windows and pillars.
// Papered faces are measured in metres, so the paper keeps its scale everywhere. Colours above 1 glow.
import * as T from 'three';
import { skin } from '../scene/shade';
import { image } from '../scene/assets';
const PAPER = 3;
type V3 = [number, number, number];
class Kit {
  private p: { pos: number[]; nor: number[]; uv: number[]; col: number[] }[] = [0, 1].map(() => ({ pos: [], nor: [], uv: [], col: [] }));
  box(g: 0 | 1, [x, y, z]: V3, [a, b, c]: V3, color = '#ffffff', glow = 1, skip = '') {
    const k = new T.Color(color).multiplyScalar(glow), q = this.p[g], face = (n: V3, u: V3, v: V3, w: number, h: number) => { const o: V3 = [x + n[0] * a, y + n[1] * b, z + n[2] * c], s = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; for (const [i, j] of s) { const P: V3 = [o[0] + u[0] * w * i + v[0] * h * j, o[1] + u[1] * w * i + v[1] * h * j, o[2] + u[2] * w * i + v[2] * h * j]; q.pos.push(...P); q.nor.push(...n); q.uv.push((P[0] * u[0] + P[1] * u[1] + P[2] * u[2]) / PAPER, (P[0] * v[0] + P[1] * v[1] + P[2] * v[2]) / PAPER); q.col.push(k.r, k.g, k.b); } };
    if (!skip.includes('f')) face([0, 0, 1], [1, 0, 0], [0, 1, 0], a, b); if (!skip.includes('b')) face([0, 0, -1], [-1, 0, 0], [0, 1, 0], a, b); if (!skip.includes('r')) face([1, 0, 0], [0, 0, -1], [0, 1, 0], c, b); if (!skip.includes('l')) face([-1, 0, 0], [0, 0, 1], [0, 1, 0], c, b); if (!skip.includes('t')) face([0, 1, 0], [1, 0, 0], [0, 0, -1], a, c); return this;
  }
  geo() { const g = new T.BufferGeometry(), [a, b] = this.p, at = (k: 'pos' | 'nor' | 'uv' | 'col', n: number) => new T.Float32BufferAttribute([...a[k], ...b[k]], n); g.setAttribute('position', at('pos', 3)); g.setAttribute('normal', at('nor', 3)); g.setAttribute('uv', at('uv', 2)); g.setAttribute('color', at('col', 3)); g.addGroup(0, a.pos.length / 3, 0); g.addGroup(a.pos.length / 3, b.pos.length / 3, 1); return g; }
}
const SK = '#e3dcb0', CAP = '#4a4326', DARK = '#0a090c', FR = '#8d8468';
/** kind 0 plain, 1 closed door with an exit sign, 2 window with something behind it, 3 open doorway. neon marks walls that move. */
export function wallGeo(kind: number, h: number, len = 3.12, neon = false) {
  const k = new Kit(), t = .26; if (kind === 3) { for (const s of [-1, 1]) k.box(0, [s * (len + .75) / 2, h / 2, 0], [(len - .75) / 2, h / 2, t], undefined, 1, 't'); k.box(0, [0, (h + 2.35) / 2, 0], [.75, (h - 2.35) / 2, t], undefined, 1, 'tlr'); } else k.box(0, [0, h / 2, 0], [len, h / 2, t], undefined, 1, 't');
  for (const s of [-1, 1]) if (kind === 3) k.box(1, [s * (len + .75) / 2, .1, 0], [(len - .75) / 2, .1, t + .035], SK); if (kind !== 3) k.box(1, [0, .1, 0], [len + .02, .1, t + .035], SK); k.box(1, [0, h + .03, 0], [len + .03, .05, t + .05], CAP); if (neon) k.box(1, [0, h + .1, 0], [len - .1, .035, .06], '#ff3fa8', 3.2);
  for (const s of [-1, 1]) { const z = (d: number) => s * (t + d);
    if (kind === 0) { k.box(1, [s * 1.7, .55, z(.015)], [.09, .13, .02], '#f3eed6'); for (const y of [.49, .61]) k.box(1, [s * 1.7, y, z(.03)], [.03, .035, .012], '#5a543c'); }
    if (kind === 1 || kind === 3) { for (const q of [-1, 1]) k.box(1, [q * .8, 1.15, z(.02)], [.07, 1.17, .05], FR); k.box(1, [0, 2.38, z(.02)], [.87, .07, .05], FR); }
    if (kind === 1) { k.box(1, [0, 1.12, z(0)], [.74, 1.12, .02], '#c9c08c'); for (const y of [.62, 1.62]) k.box(1, [0, y, z(.02)], [.52, .4, .012], '#b5ab78'); k.box(1, [.6, 1.08, z(.06)], [.05, .05, .05], '#d8a83a'); k.box(1, [0, 2.62, z(.05)], [.4, .13, .05], '#19e07a', 2.6); k.box(1, [-.12, 2.62, z(.11)], [.16, .03, .01], '#ffffff', 2); k.box(1, [.1, 2.62, z(.11)], [.05, .075, .01], '#ffffff', 2); }
    if (kind === 2) { k.box(1, [0, 1.5, z(.02)], [1.3, .66, .04], FR); k.box(1, [0, 1.5, z(.05)], [1.18, .55, .02], DARK); const x = s * .35; for (const q of [-1, 1]) k.box(1, [x + q * .17, 1.66, z(.08)], [.06, .085, .01], '#ffffff', 3); for (let i = -3; i <= 3; i++) k.box(1, [x + i * .085, 1.3 + Math.abs(i) * .035, z(.08)], [.034, .06, .01], '#ffffff', 3); for (const q of [-.4, .4]) k.box(1, [q, 1.5, z(.075)], [.022, .55, .012], FR); } }
  return k.geo();
}
export function pillarGeo(h = 3.1) { const k = new Kit(); k.box(0, [0, h / 2, 0], [.7, h / 2, .7], undefined, 1, 't').box(1, [0, .1, 0], [.74, .1, .74], SK).box(1, [0, h + .03, 0], [.75, .05, .75], CAP).box(1, [.2, .55, .71], [.09, .13, .02], '#f3eed6').box(1, [-.72, h - .75, 0], [.03, .5, .09], '#fffbe0', 2.6); return k.geo(); }
/** Way into the red base: two pillars, a beam and a sign that promises an exit */
export function gateGeo() { const k = new Kit(); for (const s of [-1, 1]) k.box(0, [s * 4.7, 2.3, 0], [.62, 2.3, .62], undefined, 1, 't').box(1, [s * 4.7, .12, 0], [.67, .12, .67], SK).box(1, [s * 4.7, 4.63, 0], [.67, .05, .67], CAP); k.box(0, [0, 4.15, 0], [4.1, .42, .4], undefined, 1, 't').box(1, [0, 4.6, 0], [4.1, .05, .45], CAP); for (const s of [-1, 1]) k.box(1, [0, 4.15, s * .43], [1.35, .3, .05], '#14c46a', 2.2).box(1, [-.2, 4.15, s * .49], [.7, .05, .01], '#ffffff', 2).box(1, [.55, 4.15, s * .49], [.1, .16, .01], '#ffffff', 2).box(1, [.7, 4.15, s * .49], [.08, .09, .01], '#ffffff', 2); return k.geo(); }
let mats: Promise<[T.Material, T.Material]> | null = null;
/** [papered faces, everything else] */
export const officeMats = () => mats ??= image('tex/wallpaper.webp').then(i => { const t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; return [skin(new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .82, envMapIntensity: .5 }), { rim: .12, fade: true, foot: true }), skin(new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, envMapIntensity: .5 }), { rim: .15, fade: true, lit: true })] as [T.Material, T.Material]; });
