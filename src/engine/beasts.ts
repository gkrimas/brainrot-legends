// Moves of the jungle monsters and bosses. Every one is announced on the floor and asks for one clear answer:
// walk out, walk in, step aside, stand still, or parry (hit the monster at the flash). Failing hurts, answering well opens the monster up.
import { Hero, TICK, type Unit, type World } from './world';
import { hyp } from '../map/layout';
export type Move = 'slam' | 'ring' | 'charge' | 'rain' | 'pounce' | 'still' | 'parry';
export interface Act { m: Move; name: string; t: number; /** announced for this long */ dur: number; x: number; z: number; dir: number; r: number; far: number; /** target when it started */ to: Unit; pads: { x: number; z: number; at: number; hit: boolean }[]; hit: Set<number>; early: Set<number>; seed: number; fired: boolean }
/** What each one can do, in turn. Each entry: move, name, damage against the monster's attack */
const SETS: Record<string, [Move, string, number][]> = {
  small: [['pounce', 'Pulo do Pão', 2.1], ['ring', 'Coaxo 3000', 1.8]],
  hyper: [['still', 'Não se mexa', 2.3], ['rain', 'Sinal ruim', 1.1], ['parry', 'Soco de tela', 3]],
  double: [['charge', 'Chifrada', 2.5], ['parry', 'Marretada', 3], ['slam', 'Pisão', 2.2]],
  turtle: [['parry', 'Pinça Sigma', 2.6], ['ring', 'Onda de areia', 1.8], ['charge', 'Corrida de lado', 2.1], ['rain', 'Chuva de conchas', 1]],
  lord: [['parry', 'Soco do Chad', 2.3], ['slam', 'Leg day', 1.8], ['rain', 'Chuva de halteres', .9], ['still', 'Mewing', 1.8]]
};
export const PARRY = .55, STILL = .45;
/** Hollow part of the ring move, as a share of its radius */
export const HOLE = .62;
const say = (w: World, u: Unit, k: 'start' | 'fire' | 'parry' | 'early' | 'open', x = u.x, z = u.z, to = 0) => { if (!w.quiet && u.act) w.ev.push({ t: 'beast', id: u.id, k, m: u.act.m, name: u.act.name, x, z, r: u.act.r, to }); };
const prey = (w: World, u: Unit, r: number, x = u.x, z = u.z) => w.units.filter(o => o.alive && o.team !== u.team && o.team < 2 && (o.kind === 'hero' || o.kind === 'pet') && o.inv <= 0 && hyp(o.x - x, o.z - z) < r + o.r * .5);
/** Runs the current move, or starts one. True while the monster is busy with it. */
export function beast(w: World, u: Unit): boolean {
  const boss = u.kind === 'boss', set = SETS[u.sub]; if (!set) return false; let a = u.act;
  if (!a) {
    if (!u.tgt || (u.actCd -= TICK) > 0 || u.wind > 0 || hyp(u.tgt.x - u.x, u.tgt.z - u.z) > 9.5) return false; const [m, name] = set[u.actN++ % set.length], t = u.tgt, dir = Math.atan2(t.x - u.x, t.z - u.z), big = boss ? 1 : 0;
    a = u.act = { m, name, t: 0, dur: (m === 'still' || m === 'parry' ? 1.45 : m === 'ring' ? 1.5 : m === 'rain' ? .8 : 1.15) + big * .1, x: m === 'pounce' ? t.x : u.x, z: m === 'pounce' ? t.z : u.z, dir, r: m === 'slam' ? 4 + big * 1.8 : m === 'ring' ? 6.4 + big * 2 : m === 'charge' ? 1.3 + big * .6 : m === 'rain' ? 1.7 + big * .6 : m === 'pounce' ? 2.6 : m === 'still' ? 8.5 + big * 1.5 : 1.6 + big, far: m === 'charge' ? 8.5 + big : 0, to: t, pads: [], hit: new Set(), early: new Set(), seed: w.tick * 31 + u.id, fired: false };
    u.actCd = boss ? 4.6 : 5.2; u.dir = dir; u.path = []; say(w, u, 'start'); return true;
  }
  const dmg = u.atk * (set.find(s => s[0] === a!.m)?.[2] ?? 2), hurt = (o: Unit, cc: 'up' | 'stun' | 'slow', s: number) => { if (a!.hit.has(o.id)) return; a!.hit.add(o.id); w.hurt(u, o, dmg, true); if (!(o instanceof Hero) || !o.alive) return; const k = s * (1 - o.ten); if (cc === 'slow') { o.slowT = Math.max(o.slowT, k); o.slowV = Math.max(o.slowV, .4); } else { o.stun = Math.max(o.stun, k); o.wind = 0; if (cc === 'up') o.air = Math.max(o.air, k); } };
  a.t += TICK; u.wind = 0; const end = () => { u.act = null; return true; }, open = (s: number) => { u.openT = s; u.stun = Math.max(u.stun, s); say(w, u, 'open'); };
  if (a.m === 'rain') { const n = boss ? 5 : 4, i = a.pads.length; if (i < n && a.t >= i * .42 && a.to.alive) { const v = i % 2 ? 10 : 0; a.pads.push({ x: a.to.x + (a.to.x - a.to.px) * v, z: a.to.z + (a.to.z - a.to.pz) * v, at: a.t + a.dur, hit: false }); } for (const p of a.pads) if (!p.hit && a.t >= p.at) { p.hit = true; a.hit.clear(); say(w, u, 'fire', p.x, p.z); for (const o of prey(w, u, a.r, p.x, p.z)) hurt(o, 'slow', .8); } return a.t > n * .42 + a.dur + .1 || (!a.to.alive && a.pads.every(p => p.hit)) ? end() : true; }
  if (a.t < a.dur) return true;
  switch (a.m) {
    case 'slam': say(w, u, 'fire'); for (const o of prey(w, u, a.r)) hurt(o, 'up', .7); return end();
    case 'ring': say(w, u, 'fire'); for (const o of prey(w, u, a.r)) if (hyp(o.x - u.x, o.z - u.z) > a.r * HOLE) hurt(o, 'slow', 1.6); return end();
    case 'still': say(w, u, 'fire'); for (const o of prey(w, u, a.r)) if (a.early.has(o.id)) hurt(o, 'stun', .9); return end();
    case 'parry': { say(w, u, 'fire'); if (a.to.alive && hyp(a.to.x - u.x, a.to.z - u.z) < 9) hurt(a.to, 'stun', .8); return end(); }
    case 'pounce': { const k = Math.min(1, (a.t - a.dur) / .22); if (!a.fired) { a.fired = true; a.pads.push({ x: u.x, z: u.z, at: 0, hit: false }); } const p = a.pads[0]; u.x = p.x + (a.x - p.x) * k; u.z = p.z + (a.z - p.z) * k; if (k < 1) return true; say(w, u, 'fire', a.x, a.z); for (const o of prey(w, u, a.r, a.x, a.z)) hurt(o, 'up', .5); if (!a.hit.size) open(1.1); return end(); }
    case 'charge': { const v = 21 * TICK, x = u.x, z = u.z; u.x += Math.sin(a.dir) * v; u.z += Math.cos(a.dir) * v; u.dir = a.dir; u.moving = true; if (!a.fired) { a.fired = true; say(w, u, 'fire'); } for (const o of prey(w, u, a.r + .3)) hurt(o, 'up', .7); if (hyp(x - a.x, z - a.z) > a.far || a.t > a.dur + .6) { if (!a.hit.size) open(1.9); return end(); } return true; }
  }
  return end();
}
/** Someone pressed attack on it. Right at the flash it is a parry; too soon and this swing can no longer be parried. */
export function parry(w: World, h: Hero): boolean {
  for (const u of w.mon) {
    const a = u.act; if (!a || a.m !== 'parry' || !u.alive || !h.alive || u.stun > 0 || hyp(u.x - h.x, u.z - h.z) - u.r > Math.max(h.range + 1.5, 5) || w.out(h)) continue; if (a.early.has(h.id)) return false;
    if (a.t < a.dur - PARRY) { a.early.add(h.id); say(w, u, 'early', h.x, h.z, h.id); return false; }
    say(w, u, 'parry', h.x, h.z, h.id); u.act = null; u.stun = Math.max(u.stun, 2.1); u.openT = 2.4; for (let i = 0; i < 3; i++) h.cds[i] = Math.max(0, h.cds[i] - 1.5); h.shield = Math.max(h.shield, 60 + h.lvl * 14); h.shT = Math.max(h.shT, 3); w.addAura(h, 4); return true;
  }
  return false;
}
/** Watches who moves while the "stand still" eye is open. Runs once per tick, after everyone has moved. */
export function watch(w: World) { w.mon.length = 0; for (const u of w.units) if (u.act && u.alive) w.mon.push(u); for (const u of w.mon) { const a = u.act; if (!a || a.m !== 'still' || a.t < a.dur - STILL) continue; for (const o of w.heroes) if (o.alive && !a.early.has(o.id) && o.pushT <= 0 && hyp(o.x - o.px, o.z - o.pz) > .07 && hyp(o.x - u.x, o.z - u.z) < a.r) { a.early.add(o.id); say(w, u, 'early', o.x, o.z, o.id); } } }
/** What a bot should do about the moves around it: a point to walk to, 'stay', or null for nothing. `wits` is how often it reads the move right. */
export function answer(w: World, h: Hero, wits: number): [number, number] | 'stay' | null {
  for (const u of w.mon) {
    const a = u.act; if (!a || !u.alive || h.team === u.team) continue; const dx = h.x - u.x, dz = h.z - u.z, d = hyp(dx, dz) || 1; if (d > 12 || a.t < .28 || Math.abs(Math.sin(a.seed * 12.9898 + h.id * 78.233) * 43758.5453) % 1 > wits) continue; const nx = dx / d, nz = dz / d;
    switch (a.m) {
      case 'slam': if (d < a.r + h.r + .3) return [u.x + nx * (a.r + 2), u.z + nz * (a.r + 2)]; break;
      case 'ring': if (d > a.r * HOLE - .7 && d < a.r + 2) return [u.x + nx * a.r * HOLE * .55, u.z + nz * a.r * HOLE * .55]; break;
      case 'pounce': { const ex = h.x - a.x, ez = h.z - a.z, e = hyp(ex, ez); if (e < a.r + h.r + .2) return e > .2 ? [h.x + ex / e * 3.4, h.z + ez / e * 3.4] : [h.x + nx * 3.4, h.z + nz * 3.4]; break; }
      case 'charge': { const s = dx * Math.cos(a.dir) - dz * Math.sin(a.dir), f = dx * Math.sin(a.dir) + dz * Math.cos(a.dir); if (f > -1 && f < a.far + 2 && Math.abs(s) < a.r + h.r + .4) { const k = s < 0 ? -1 : 1; return [h.x + Math.cos(a.dir) * k * 3, h.z - Math.sin(a.dir) * k * 3]; } break; }
      case 'rain': if (a.pads.some(p => !p.hit && hyp(p.x - h.x, p.z - h.z) < a.r + h.r)) { const k = a.seed % 2 ? 1 : -1; return [h.x - nz * k * 3.2 + nx * .4, h.z + nx * k * 3.2 + nz * .4]; } break;
      case 'still': if (d < a.r + .5 && a.t > a.dur - STILL - .2) return 'stay'; break;
      case 'parry': if (a.t > a.dur - PARRY + .12 && (a.to === h || d < 5)) parry(w, h); break;
    }
  }
  return null;
}
