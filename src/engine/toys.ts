// Things in the arena that act on their own: conveyor belts, trampolines and floor holes, the power cut, the creature that hunts whoever
// walks alone in the dark, and the first strike out of tall grass. Both halves of the map have the same set, so no team gains from them.
import { sin, cos, atan2 } from './dmath';
import { BELT, BELTS, PADR, PADS, baseD, hyp, laneD, onBelt, riverD } from '../map/layout';
import type { OpOf } from './cast';
import { clear } from './nav';
import { Hero, Unit, type World } from './world';
const TICK = 1 / 30, HOP = .9;
export const DARK = 12, FLICKER = 2.5, READY = 1.1, GRASS = .16, STARE = 2.4;
/** Follows one hero while its back is turned. side 0 lives in the blue jungle, 1 in the red one */
export interface Ghost { side: number; x: number; z: number; px: number; pz: number; dir: number; to: Hero | null; t: number; cd: number; gaze: number; still: boolean }
export const ghosts = (): Ghost[] => [0, 1].map(side => ({ side, x: 0, z: 0, px: 0, pz: 0, dir: 0, to: null, t: 0, cd: 0, gaze: 0, still: false }));
const jump: Record<string, OpOf<'dash'>> = { hop: { k: 'dash', mode: 'jump', r: 0, m: 0, over: true, look: 'hop' }, clip: { k: 'dash', mode: 'jump', r: 0, m: 0, over: true, look: 'clip' } };
/** Deep in the jungle of one side: neither lane, river nor base */
const den = (h: Hero, side: number) => (h.x > h.z ? 1 : 0) === side && laneD(h.x, h.z) > 4.6 && riverD(h.x, h.z) > 5 && baseD(h.x, h.z) > 15;
const alone = (w: World, h: Hero) => !w.heroes.some(o => o !== h && o.team === h.team && o.alive && hyp(o.x - h.x, o.z - h.z) < 7.5);
/** The hero has it in front of its eyes */
const sees = (h: Hero, g: Ghost) => { const dx = g.x - h.x, dz = g.z - h.z, d = hyp(dx, dz) || 1; return !(h.stun > 0 || h.sleep > 0 || h.fear > 0) && (sin(h.dir) * dx + cos(h.dir) * dz) / d > .42; };
export function toys(w: World) {
  if (w.lights > 0) w.lights -= TICK; else if (w.t >= w.lightAt) { w.lightAt += 150; w.lights = DARK; w.ev.push({ t: 'toy', k: 'dark', id: 0, x: 0, z: 0 }); }
  for (const h of w.heroes) {
    if (h.hopCd > 0) h.hopCd -= TICK; if (h.ambCd > 0) h.ambCd -= TICK; h.belt = -1; if (!h.alive) { h.ambT = h.amb = 0; continue; }
    if (h.bush >= 0 && h.combat <= 0 && h.ambCd <= 0 && !h.seen[1 - h.team]) { if ((h.ambT += TICK) >= READY) { if (h.amb <= 0) w.ev.push({ t: 'toy', k: 'ready', id: h.id, x: h.x, z: h.z }); h.amb = 1.5; } } else { h.ambT = 0; if (h.amb > 0) h.amb -= TICK; }
    if (h.dash) continue; const i = BELTS.findIndex(b => onBelt(b, h.x, h.z) >= 0); if (i >= 0) { const b = BELTS[i]; h.belt = i; h.x += b.dx * BELT * TICK; h.z += b.dz * BELT * TICK; }
    if (h.hopCd > 0 || h.root > 0 || w.out(h)) continue; const k = PADS.findIndex(p => hyp(p.x - h.x, p.z - h.z) < PADR); if (k < 0 || ((h.bot || h.auto) && h.via !== k)) continue;
    const p = PADS[k], dx = p.x2 - h.x, dz = p.z2 - h.z, dir = atan2(dx, dz), sk = h.def0.kit[0]; h.via = -1; h.hopCd = 4; h.recall = 0; h.wind = 0; w.halt(h); h.dir = dir; h.inv = Math.max(h.inv, HOP); w.ev.push({ t: 'toy', k: p.clip ? 'clip' : 'hop', id: h.id, x: p.x, z: p.z });
    h.dash = { vx: dx / HOP, vz: dz / HOP, t: HOP, t0: HOP, op: jump[p.clip ? 'clip' : 'hop'], c: { h, i: 0, sk, dmg: 0, ult: false, dir, ox: h.x, oz: h.z, ax: p.x2, az: p.z2, foe: null }, hit: new Set(), carry: [], foe: null, acc: 0, mode: 'jump' };
  }
  for (const g of w.ghosts) ghost(w, g);
}
function ghost(w: World, g: Ghost) {
  const on = w.night > .6 || w.lights > 0; g.px = g.x; g.pz = g.z; if (g.cd > 0) g.cd -= TICK;
  if (!g.to) { if (!on || g.cd > 0 || w.tick % 15) return; const l = w.heroes.filter(h => h.alive && h.inv <= 0 && den(h, g.side) && alone(w, h)); if (!l.length) return; const h = l[Math.floor(w.R() * l.length)], a = h.dir + Math.PI + (w.R() - .5) * 1.4; g.to = h; g.x = g.px = h.x + sin(a) * 12; g.z = g.pz = h.z + cos(a) * 12; g.t = 15; g.gaze = 0; g.still = false; w.ev.push({ t: 'toy', k: 'near', id: h.id, x: g.x, z: g.z }); return; }
  const h = g.to, dx = h.x - g.x, dz = h.z - g.z, d = hyp(dx, dz) || 1, off = (k: 'lost' | 'grab' | 'stare', cd: number) => { g.to = null; g.cd = cd; w.ev.push({ t: 'toy', k, id: h.id, x: g.x, z: g.z }); };
  if ((g.t -= TICK) <= 0 || !on || !h.alive || d > 24 || laneD(h.x, h.z) < 3.6 || baseD(h.x, h.z) < 14 || !alone(w, h)) return off('lost', 16);
  g.dir = atan2(dx, dz); g.still = d < 13 && sees(h, g); if (g.still) { if ((g.gaze += TICK) >= STARE) { w.gain(h, 60, 0); w.addAura(h, 6); off('stare', 34); } return; }
  g.gaze = Math.max(0, g.gaze - TICK * .4); const v = (d > 10 ? 8 : 6.7) * TICK; g.x += dx / d * v; g.z += dz / d * v;
  if (d < 1.5 && h.inv <= 0) { h.hp = Math.max(1, h.hp - h.max * .1); h.recall = 0; const by = new Unit('camp', 2, g.x, g.z); h.ccBy = by; h.fear = Math.max(h.fear, .9 * (1 - h.ten)); h.slowT = Math.max(h.slowT, 1.8); h.slowV = Math.max(h.slowV, .3); h.dash = null; w.halt(h); off('grab', 34); }
}
/** First hit out of tall grass on a hero: more damage and a short slow. Returns the damage factor. */
export function strikeOut(w: World, h: Hero, t: Unit): number { if (h.amb <= 0 || t.kind !== 'hero' || t.team === h.team) return 1; h.amb = h.ambT = 0; h.ambCd = 9; t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, .3); t.slowT = Math.max(t.slowT, 1.1); w.ev.push({ t: 'toy', k: 'ambush', id: t.id, x: t.x, z: t.z, by: h.id }); return 1 + GRASS; }
/** Bots: a belt or a jump on the way, when it clearly saves time */
export function route(h: Hero, x: number, z: number): [number, number] {
  h.via = -1; const d = hyp(x - h.x, z - h.z); if (d < 11 || h.dash) return [x, z]; const v = 5.2; let best = d / v * (clear(h.x, h.z, x, z) ? 1 : 1.3) - .7, to: [number, number] = [x, z];
  BELTS.forEach(b => { const k = onBelt(b, h.x, h.z), in0 = k >= 0, t = (in0 ? 0 : hyp(b.x - h.x, b.z - h.z)) / v + b.len * (in0 ? 1 - k : 1) / (v + BELT) + hyp(x - b.x2, z - b.z2) / v; if (t < best && !(in0 && k > .93)) { best = t; h.via = -1; to = in0 || hyp(b.x - h.x, b.z - h.z) < 1.6 ? [b.x2, b.z2] : [b.x + b.dx, b.z + b.dz]; } });
  if (h.hopCd <= 0) PADS.forEach((p, i) => { const t = hyp(p.x - h.x, p.z - h.z) / v + HOP + .3 + hyp(x - p.x2, z - p.z2) / v; if (t < best) { best = t; h.via = i; to = [p.x, p.z]; } });
  return to;
}
/** Bots: turn round and stare it down when it comes close. `wits` is how often they notice. */
export function face(w: World, h: Hero, wits: number): boolean { for (const g of w.ghosts) { if (g.to !== h || hyp(g.x - h.x, g.z - h.z) > 8.5 || Math.abs(sin(g.cd * 7.1 + h.id * 78.233 + Math.floor(w.t / 16)) * 43758.5453) % 1 > wits || w.heroes.some(o => o.team !== h.team && o.alive && o.seen[h.team] && hyp(o.x - h.x, o.z - h.z) < 11)) continue; h.dir = atan2(g.x - h.x, g.z - h.z); return true; } return false; }
