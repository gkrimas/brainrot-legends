// Runs the hero passives of data/passives.ts. World calls these hooks; none of them draws or keeps time by itself.
import { cos, atan2 } from './dmath';
import { LAST_ATK, PASSIVES, type Gain } from '../data/passives';
import { hyp } from '../map/layout';
import { Hero, TICK, Unit, type World } from './world';
import type { Ctx } from './cast';
const D = (a: Unit, b: Unit) => hyp(a.x - b.x, a.z - b.z), solid = (u: Unit) => u.kind === 'tower' || u.kind === 'core';
const boom = (w: World, h: Hero, t: { x: number; z: number }, r: number, look: string, anim = 'tap') => w.ev.push({ t: 'boom', x: t.x, z: t.z, r, id: h.id, ult: false, look, shape: 'circ', dir: h.dir, ang: 0, len: 0, anim, size: 1 });
const ctx = (h: Hero, dmg: number, foe: Unit | null): Ctx => ({ h, i: 0, sk: h.def0.kit[0], dmg, ult: false, dir: h.dir, ox: h.x, oz: h.z, ax: h.x, az: h.z, foe });
/** Permanent and per-level bonuses, added while stats are computed */
export function gains(h: Hero, night: number): Required<Gain> & { size: number } {
  const o = { atk: 0, pow: 0, hp: 0, def: 0, as: 0, ms: 0, range: 0, ls: 0, cdr: 0, size: 0 }, p = h.pa, add = (g: Gain & { size?: number }, k: number) => { for (const q in o) o[q as 'atk'] += ((g as any)[q] ?? 0) * k; };
  if (p.grow) add(p.grow, h.lvl - 1); if (p.stack) add(p.stack, h.pn); if (p.night && night > .5) add(p.night, 1); return o;
}
/** Flat attack from last hits */
export const flat = (h: Hero) => h.pa.stack?.on === 'last' ? h.pn * LAST_ATK : 0;
/** Extra damage dealt by the hero */
export function deal(w: World, h: Hero, t: Unit, raw: number, skill: boolean): number {
  const p = h.pa; if (p.solo && !skill && !w.heroes.some(o => o.team !== h.team && o.alive && D(o, h) < p.solo!.r)) raw *= 1 + p.solo.m; if (p.ambush && t.kind === 'hero' && h.pt < -1) raw *= 1 + p.ambush; if (p.spell?.pow && skill && h.pt > 0) raw *= 1 + h.pn * .05; return raw;
}
/** Damage left after the target's passive; -1 = dodged */
export function take(w: World, src: Unit, h: Hero, raw: number, skill: boolean): number {
  const p = h.pa, tower = solid(src); if (!tower && p.blur && w.R() < p.blur) return -1; if (!tower && !skill && (p.dodge && w.R() < p.dodge || p.mist && h.pt > 0 && w.R() < p.mist.p)) return -1;
  if (p.back && !tower) { const a = atan2(src.x - h.x, src.z - h.z) - h.dir; if (cos(a) < -.1) raw *= 1 - p.back; } if (p.block && !tower) raw = Math.max(raw * .35, raw - p.block - h.lvl * 1.2); return raw;
}
/** After damage landed on the hero */
export function hurtBy(w: World, src: Unit | null, h: Hero, n: number, skill: boolean) {
  const p = h.pa; if (p.shell) { h.pv += n; if (h.pv > h.max * p.shell && !(h.icd.shell > w.t)) { h.pv = 0; h.icd.shell = w.t + 7; h.stun = h.sleep = h.fear = h.charm = h.hex = h.root = h.mute = h.slowT = 0; h.shield = Math.max(h.shield, h.max * .07); h.shT = 3; w.ev.push({ t: 'use', id: h.id, item: 'shell', x: h.x, z: h.z }); } }
  if (p.bank) h.pv = Math.min(h.max * p.bank.cap, h.pv + n * p.bank.p); if (p.stink && src && !skill && !solid(src) && src.alive && D(src, h) < 4) { const [s, t] = p.stink.slow!, [k, q] = p.stink.weak!; src.slowV = Math.max(src.slowT > 0 ? src.slowV : 0, s); src.slowT = Math.max(src.slowT, t); src.weak = Math.max(src.weakT > 0 ? src.weak : 0, k); src.weakT = Math.max(src.weakT, q); }
  if (p.panic && h.hp > 0 && h.hp < h.max * p.panic.at && !(h.icd.panic > w.t)) { h.icd.panic = w.t + p.panic.cd; h.stealth = 1.6; h.reveal = 0; w.sim.buff(h, { dur: 1.6, ms: .55, look: 'speed' }, null, 1); }
}
/** Basic attack about to go out: crit chance and multiplier */
export function crit(w: World, h: Hero): number { const p = h.pa.crit; return p && w.R() < p.p ? p.x : 0; }
/** A basic attack landed */
export function land(w: World, h: Hero, t: Unit, dmg: number) {
  const p = h.pa, hero = t.kind === 'hero', E = (e: Parameters<typeof w.sim.afflict>[2]) => { if (t.alive) w.sim.afflict(h, t, e, h.x, h.z, ctx(h, dmg, t)); };
  if (p.bank && h.pv > 5) { const v = h.pv; h.pv = 0; w.hurt(h, t, v, true); boom(w, h, t, 1.6, 'boom'); } if (p.over && h.pt > 0) { h.pt = 0; for (const o of w.enemies(h, 2.2, t.x, t.z)) if (!solid(o)) { w.hurt(h, o, h.atk * p.over.m + h.pow * .3, true); if (o === t && p.over.e) E(p.over.e); } boom(w, h, t, 2.2, p.over.look); }
  if (p.nth) { const q = p.nth, i = ++h.pc % q.n; if (i === 0 || q.pair && i === q.n - 1) { if (q.splash) { for (const o of w.enemies(h, q.splash, t.x, t.z)) if (!solid(o) && (o !== t || q.n > 1)) w.hurt(h, o, h.atk * q.m, true); } else if (!solid(t)) w.hurt(h, t, h.atk * q.m, true); if (q.look) boom(w, h, t, q.splash ?? 1.3, q.look); if (q.gold && t instanceof Hero) { const g = Math.min(t.gold, q.gold + h.lvl); t.gold -= g; w.gain(h, g, 0); } } }
  if (p.split) { let n = p.split.n; for (const o of w.enemies(h, 3.8, t.x, t.z).sort((a, b) => D(a, t) - D(b, t))) { if (o === t || solid(o) || !w.canSee(h.team, o)) continue; w.ev.push({ t: 'bolt', id: h.id, x: h.x, z: h.z, x2: o.x, z2: o.z, look: 'sting' }); w.hurt(h, o, h.atk * p.split.k, true); if (--n <= 0) break; } }
  if (p.bounce) { let a = t, k = p.bounce.k; const seen = new Set([t]); for (let i = 0; i < p.bounce.n; i++) { const b = w.enemies(h, 4.6, a.x, a.z).filter(o => !seen.has(o) && !solid(o)).sort((q, r) => D(q, a) - D(r, a))[0]; if (!b) break; seen.add(b); w.ev.push({ t: 'bolt', id: h.id, x: a.x, z: a.z, x2: b.x, z2: b.z, look: 'ball' }); w.hurt(h, b, h.atk * k, true); k *= p.bounce.k; a = b; } }
  if (p.twin && w.R() < p.twin.p && !solid(t)) w.sim.run([{ k: 'pet', ai: 'chase', hp: 170, m: .42, dur: 5, ms: 6.4, look: p.twin.look, size: .9 }], ctx(h, h.atk, t));
  if (p.bash && !solid(t) && w.R() < p.bash.p) { w.hurt(h, t, h.atk * p.bash.m, true); E({ stun: p.bash.s }); boom(w, h, t, 1.5, p.bash.look, 'fall'); }
  if (p.run && h.pv >= p.run.far) { h.pv = 0; if (!solid(t)) { w.hurt(h, t, h.atk * p.run.m, true); if (p.run.e) E(p.run.e); boom(w, h, t, 1.4, p.run.look); } } if (solid(t)) return;
  if (h.pid !== t.id) { h.pid = t.id; h.pk = 0; } h.pk++; if (p.focus) w.hurt(h, t, h.atk * p.focus.m * Math.min(p.focus.cap, h.pk - 1), true); if (p.frost && h.pk >= p.frost.n) { h.pk = 0; E(p.frost.e); boom(w, h, t, 1.2, p.frost.look, 'freeze'); }
  if (p.combo) { if (h.ph > 0) { h.ph--; h.pk = 0; w.hurt(h, t, h.atk * p.combo.m, true); w.heal(h, h.atk * p.combo.m * p.combo.ls * 2, false); boom(w, h, t, 1.3, 'banana'); } else if (h.pk >= p.combo.n) { h.pk = 0; h.ph = p.combo.hits; } }
  if (p.venom) { const v = t.dots.find(d => d.src === h && d.tag === 'v'), k = (p.venom.v + h.lvl * .9) * (hero ? 1 : 1.2); if (v) { v.n = Math.min(p.venom.cap, (v.n ?? 1) + 1); v.v = k * v.n; v.t = 3; } else if (t.alive) t.dots.push({ v: k, t: 3, src: h, n: 1, tag: 'v' }); }
  if (p.steal && hero) { h.pn = h.pt > 0 ? Math.min(p.steal.cap, h.pn + 1) : 1; h.pt = 5; t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, .1); t.slowT = Math.max(t.slowT, .7); }
}
/** Skill damage landed */
export function skillHit(w: World, h: Hero, t: Unit) {
  const p = h.pa; if (!t.alive || solid(t)) return; if (p.weight && !(h.icd['w' + t.id] > w.t)) { h.icd['w' + t.id] = w.t + .8; w.hurt(h, t, t.kind === 'hero' ? t.hp * p.weight : Math.min(60, t.hp * p.weight), true, false, true); }
  if (p.scald) { const d = t.dots.find(d => d.src === h && d.tag === 's'), v = Math.min(t.kind === 'hero' ? 1e4 : 70, t.max * p.scald) / 3; if (d) d.t = 3; else t.dots.push({ v, t: 3, src: h, tag: 's' }); }
}
/** After a spell goes out */
export function casted(w: World, h: Hero, again: boolean, redo: () => void) {
  const p = h.pa; if (again) return; if (p.spell) { h.pn = h.pt > 0 ? Math.min(p.spell.n, h.pn + 1) : 1; h.pt = p.spell.dur; } if (p.over) h.pt = 5; if (p.mist) { h.pt = p.mist.dur; w.sim.buff(h, { dur: p.mist.dur, ms: .18 }, null, 1); }
  if (p.quake) { for (const o of w.enemies(h, p.quake.r)) if (!solid(o)) { w.hurt(h, o, h.atk * p.quake.m + 12 + h.lvl * 4, true); if (o.kind !== 'boss') w.sim.afflict(h, o, { stun: p.quake.stun }, h.x, h.z, ctx(h, 0, o)); } boom(w, h, h, p.quake.r, p.quake.look, 'ring'); }
  if (p.wet) for (const a of w.heroes) if (a.team === h.team && a.alive && D(a, h) < p.wet.r) w.heal(a, 14 + h.lvl * 3 + a.max * p.wet.heal * .6, a !== h); if (p.twice && w.R() < p.twice) { w.later.push({ at: w.t + .32, f: () => { if (h.alive) { redo(); w.say('GLITCH!', h.team, h.id); } } }); }
}
/** The hero took part in a kill */
export function takedown(w: World, h: Hero) { const p = h.pa; if (p.stack?.on === 'takedown' && h.pn < p.stack.cap) { h.pn++; w.stats(h); } if (p.reset) for (let i = 0; i < 4; i++) h.cds[i] = Math.max(0, h.cds[i] * (1 - p.reset)); }
/** Something died to this hero */
export function lastHit(w: World, h: Hero) { const p = h.pa; if (p.stack?.on === 'last' && h.pn < p.stack.cap) { h.pn++; w.stats(h); } }
/** Any enemy unit fell nearby */
export function feast(w: World, t: Unit) { for (const h of w.heroes) { const p = h.pa.feast; if (!p || h.team === t.team || !h.alive || D(h, t) > p.r) continue; for (const a of w.heroes) if (a.team === h.team && a.alive && D(a, h) < p.r) { w.heal(a, a.max * p.heal, false); w.gain(a, a === h ? p.gold * 1.5 : p.gold, 0); } } }
/** True if the passive stops this death */
export function saved(w: World, h: Hero): boolean { const p = h.pa.reborn; if (!p || h.icd.reborn > w.t) return false; h.icd.reborn = w.t + p.cd; w.rise(h, p.k); return true; }
export function died(w: World, h: Hero) { const p = h.pa; if (p.stack?.lose) { h.pn = Math.floor(h.pn * (1 - p.stack.lose)); w.stats(h); } else if (!p.stack) h.pn = 0; h.pv = 0; h.pt = 0; if (p.boom) { const x = h.x, z = h.z; w.later.push({ at: w.t + .35, f: () => { for (const o of w.enemies(h, p.boom!.r, x, z)) if (!solid(o)) w.hurt(h, o, 70 + h.lvl * 16 + (h.atk * .5 + h.pow * .3) * p.boom!.m, true); boom(w, h, { x, z }, p.boom!.r, 'nuke', 'ring'); } }); } }
/** Every tick */
export function tick(w: World, h: Hero) {
  const p = h.pa; if (p.ambush && h.combat > 0) h.pt = 0; else if (h.pt > -20) h.pt -= TICK; if (h.pt <= 0 && (p.spell || p.steal)) h.pn = 0;
  if (p.run) h.pv = Math.min(p.run.far, h.pv + hyp(h.x - h.lx0, h.z - h.lz0)); if (p.guise) { const still = hyp(h.x - h.lx0, h.z - h.lz0) < .01; h.pv = still ? h.pv + TICK : 0; if (h.combat <= 0 && (h.pv > 1.5 || h.bush >= 0)) { h.stealth = Math.max(h.stealth, .6); if (!(h.icd.guise > w.t)) { h.icd.guise = w.t + 1; w.sim.buff(h, { dur: 1.4, ms: .16 }, null, 1); } } }
  if (p.shell && w.tick % 30 === 0) h.pv *= .72; h.lx0 = h.x; h.lz0 = h.z;
  if (p.trample && h.moving && w.tick % 12 === 0) for (const o of w.enemies(h, 1.1)) if (!solid(o)) w.hurt(h, o, (5 + h.lvl * 1.5 + h.atk * .1) * w.speed(h) / 5, true, false, true);
  if (p.burn && w.tick % 15 === 0) for (const o of w.enemies(h, p.burn.r)) if (!solid(o)) w.hurt(h, o, p.burn.v + h.lvl * 1.4 + h.pow * .03, true, false, true);
  if (p.ally && w.tick % 15 === 0) for (const a of w.heroes) if (a.team === h.team && a.alive && D(a, h) < p.ally.r) { if (p.ally.as) w.sim.buff(a, p.auraMod ??= { dur: .8, as: p.ally.as, def: p.ally.def }, null, 1); if (p.ally.cool) for (let i = 0; i < 4; i++) if (a.cds[i] > 0) a.cds[i] -= p.ally.cool * .5; }
  if (p.foe && w.tick % 15 === 0) for (const o of w.enemies(h, p.foe.r)) if (!solid(o)) { o.slowV = Math.max(o.slowT > 0 ? o.slowV : 0, p.foe.ms); o.slowT = Math.max(o.slowT, .7); o.numbT = Math.max(o.numbT, .7); }
}
/** Attack speed and movement that come and go */
export const haste = (h: Hero) => (h.pa.spell?.as && h.pt > 0 ? h.pa.spell.as * h.pn : 0) + (h.pa.steal && h.pt > 0 ? h.pa.steal.as * h.pn : 0);
export const quick = (h: Hero) => (h.pa.spell?.ms && h.pt > 0 ? h.pa.spell.ms * h.pn : 0) + (h.pa.steal && h.pt > 0 ? .06 * h.pn : 0);
export const passiveOf = (id: string) => PASSIVES[id];
