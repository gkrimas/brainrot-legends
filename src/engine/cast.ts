// Runs the steps skills are written in (data/ops.ts): shots, blasts, zones, walls, dashes, pets, traps, ties and self buffs.
import type { At, Eff, Mod, Op, Skill } from '../data/ops';
import { hyp } from '../map/layout';
import { collide, openAt } from './nav';
import { skillHit } from './talent';
import { Hero, TICK, Unit, type World } from './world';
export type OpOf<K extends Op['k']> = Extract<Op, { k: K }>;
/** Everything the steps of one cast share */
export interface Ctx { h: Hero; i: number; sk: Skill; dmg: number; ult: boolean; dir: number; /** where the cast began */ ox: number; oz: number; ax: number; az: number; foe: Unit | null; /** overrides "me" */ bx?: number; bz?: number }
export interface Shot { id: number; x: number; z: number; vx: number; vz: number; r: number; far: number; src: Unit; team: number; dmg: number; to: Unit | null; hit: Set<number>; crit: boolean; speed: number; /** skill shots only */ op: OpOf<'shot'> | null; c: Ctx | null; look: string; age: number; far0: number; back: boolean; hop: number; lx: number; lz: number; dir: number; acc: number; r0: number }
export interface Zone { id: number; kind: 'hit' | 'zone'; op: OpOf<'hit'> | OpOf<'zone'>; c: Ctx; src: Hero; x: number; z: number; r: number; len: number; ang: number; dir: number; shape: 'circ' | 'cone' | 'line' | 'ring'; t: number; t0: number; life: number; life0: number; dx: number; dz: number; n: number; look: string; /** push direction for walls across the aim */ kd: number | null; on: boolean }
export interface Wall { id: number; x: number; z: number; x2: number; z2: number; ring: number; r: number; team: number; t: number; t0: number; vx: number; vz: number; guard: boolean; look: string; op: OpOf<'wall'> }
export interface Trap { id: number; x: number; z: number; r: number; t: number; t0: number; arm: number; c: Ctx; op: OpOf<'trap'>; team: number }
export interface Tie { id: number; c: Ctx; to: Unit; t: number; t0: number; acc: number; op: OpOf<'tie'> }
export interface Dash { vx: number; vz: number; t: number; t0: number; op: OpOf<'dash'>; c: Ctx; hit: Set<number>; carry: Unit[]; foe: Unit | null; acc: number; mode: string }
export interface On { m: Mod; t: number; n: number; c: Ctx | null; key: unknown; sh: boolean }
const D = (a: { x: number; z: number }, b: { x: number; z: number }) => hyp(a.x - b.x, a.z - b.z), TAU = 6.28319;
const turn = (a: number, b: number) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return Math.abs(d); };
const solid = (u: Unit) => u.kind === 'tower' || u.kind === 'core';
/** Sum of one buff over everything active on a unit */
export function sum(u: Unit, k: 'ms' | 'as' | 'def' | 'atk' | 'range' | 'steal' | 'regen' | 'reflect'): number { let s = 0; for (const o of u.mods) s += o.m[k] ?? 0; return s; }
export const has = (u: Unit, k: 'inv' | 'undying' | 'free') => u.mods.some(o => o.m[k]);
export class Caster {
  constructor(public w: World) { }
  private at(c: Ctx, a: At = 'me'): [number, number] { if (a === 'aim') return [c.ax, c.az]; if (a === 'foe' && c.foe) return [c.foe.x, c.foe.z]; if (a === 'pad') return [c.h.pad.x, c.h.pad.z]; return [c.bx ?? c.h.x, c.bz ?? c.h.z]; }
  run(ops: Op[], c: Ctx) { for (const o of ops) this.one(o, c); }
  private one(o: Op, c: Ctx) {
    const { w } = this, h = c.h, lv = .55 + h.lvl * .06 + (h.ranks[c.i] ?? 1) * .06;
    switch (o.k) {
      case 'wait': w.later.push({ at: w.t + o.s, f: () => { if (h.alive) this.run(o.ops, { ...c, foe: c.foe?.alive ? c.foe : null }); } }); break;
      case 'shot': { const n = o.n ?? 1; for (let j = 0; j < n; j++) { const f = () => { if (!h.alive) return; const a = c.dir + (j - (n - 1) / 2) * (o.fan ?? .13), [x, z] = this.at(c); this.fly(o, c, x, z, o.gap ? a + (h.dir - c.dir) * (h.bot ? 0 : 1) * 0 : a, o.looks ? o.looks[j % o.looks.length] : o.look); }; if (o.gap && j) w.later.push({ at: w.t + o.gap * j, f }); else f(); } break; }
      case 'hit': {
        if (o.each) { for (const t of w.heroes) if (t.team !== h.team && t.alive && t.seen[h.team] && D(t, h) < o.each) this.blast(o, c, t.x, t.z, 0, 0, o.wait ?? 0, 0); break; }
        const n = o.n ?? 1; let [x, z] = this.at(c, o.at), lx = x, lz = z; const s = Math.sin(c.dir), q = Math.cos(c.dir);
        for (let j = 0; j < n; j++) { let dx = 0, dz = 0; if (o.step || o.start) { const d = (o.start ?? 0) + (o.step ?? 0) * j; dx = s * d; dz = q * d; } if (o.scatter) { const a = w.R() * TAU, d = Math.sqrt(w.R()) * o.scatter; dx += Math.sin(a) * d; dz += Math.cos(a) * d; } lx = x + dx; lz = z + dz; this.blast(o, c, lx, lz, dx, dz, (o.wait ?? 0) + (o.gap ?? 0) * j, j); }
        if (o.step) h.pad = { x: lx, z: lz, t: h.pad.t, look: h.pad.look }; break;
      }
      case 'zone': { const [x, z] = this.at(c, o.at); w.zones.push({ id: w.uid(), kind: 'zone', op: o, c, src: h, x, z, r: o.r, len: o.len ?? 0, ang: o.ang ?? 0, dir: c.dir + (o.turn ?? 0), shape: o.shape ?? 'circ', t: o.wait ?? .1, t0: o.wait ?? .1, life: o.dur + (o.wait ?? 0), life0: o.dur + (o.wait ?? 0), dx: 0, dz: 0, n: 0, look: o.look, kd: null, on: !o.wait }); break; }
      case 'wall': { let [x, z] = this.at(c, o.at); if (o.go) { x += Math.sin(c.dir) * 1.6; z += Math.cos(c.dir) * 1.6; } const l = (o.len ?? 0) / 2, px = Math.cos(c.dir) * l, pz = -Math.sin(c.dir) * l; w.walls.push({ id: w.uid(), x: o.ring ? x : x - px, z: o.ring ? z : z - pz, x2: o.ring ? x : x + px, z2: o.ring ? z : z + pz, ring: o.ring ?? 0, r: .55, team: h.team, t: o.dur, t0: o.dur, vx: o.go ? Math.sin(c.dir) * o.go : 0, vz: o.go ? Math.cos(c.dir) * o.go : 0, guard: !!o.guard, look: o.look, op: o }); break; }
      case 'dash': this.dash(o, c); break;
      case 'self': this.buff(h, o, c, lv); break;
      case 'team': { let l = w.heroes.filter(a => a.team === h.team && a.alive && a !== h && D(a, h) < o.r); if (o.one) l = l.sort((a, b) => a.hp / a.max - b.hp / b.max).slice(0, 1); if (o.me || !l.length) l.push(h); for (const a of l) this.buff(a, o, c, lv); break; }
      case 'pet': { const n = o.n ?? 1, [x, z] = this.at(c, o.at); for (let j = 0; j < n; j++) { const a = c.dir + j / n * TAU + .8, d = n > 1 ? 1.4 : o.ai === 'decoy' ? 0 : .3, p = new Unit('pet', h.team, x + Math.sin(a) * d, z + Math.cos(a) * d); p.owner = h; p.ctx = c; p.pet = o; p.life = p.life0 = o.dur; p.look = o.look; p.max = p.hp = o.hp * (.6 + h.lvl * .09); p.def = 15 + h.lvl * 2; p.atk = c.dmg * o.m; p.as = o.as ?? .9; p.ms = o.ms ?? 0; p.range = o.range ?? 1.5; p.r = .5 * (o.size ?? 1); p.dir = o.ai === 'decoy' ? h.dir : c.dir; p.tgt = c.foe; collide(p, .4); p.px = p.x; p.pz = p.z; w.units.push(p); } break; }
      case 'trap': { const n = o.n ?? 1, drop = (j: number, x: number, z: number) => { const own = w.traps.filter(t => t.c.h === h && t.op === o); if (own.length >= 9) own[0].t = 0; if (o.spread) { const a = c.dir + j / n * TAU; x += Math.sin(a) * o.spread; z += Math.cos(a) * o.spread; } const p = { x, z }; collide(p, .3); w.traps.push({ id: w.uid(), x: p.x, z: p.z, r: o.r ?? 0, t: o.dur, t0: o.dur, arm: o.ally ? .5 : .6, c: { ...c }, op: o, team: h.team }); }; if (o.trail) for (let j = 0; j < n; j++) w.later.push({ at: w.t + .15 + (o.gap ?? .4) * j, f: () => { if (h.alive) drop(0, h.x, h.z); } }); else { const [x, z] = this.at(c, o.at); for (let j = 0; j < n; j++) drop(j, x, z); } break; }
      case 'bolt': { let t = c.foe; if (!t || !t.alive) break; const seen = new Set<Unit>(); let px = h.x, pz = h.z, m = o.m ?? 1; for (let j = 0; j < (o.n ?? 1) && t; j++) { seen.add(t); w.ev.push({ t: 'bolt', id: h.id, x: px, z: pz, x2: t.x, z2: t.z, look: o.look }); px = t.x; pz = t.z; this.strike(h, t, c.dmg * m, o.e, h.x, h.z, c); m *= .88; let b: Unit | null = null, v = o.r ?? 5; for (const q of w.enemies(h, o.r ?? 5, px, pz)) { if (seen.has(q) || solid(q) || q.inv > 0) continue; const d = hyp(q.x - px, q.z - pz) - (q.kind === 'hero' ? 3 : 0); if (d < v) { v = d; b = q; } } t = b; } break; }
      case 'tie': if (c.foe?.alive) w.ties.push({ id: w.uid(), c, to: c.foe, t: o.dur, t0: o.dur, acc: .5, op: o }); break;
      case 'flurry': {
        const f = c.foe; if (!f) break; h.inv = o.n * o.gap + .1; h.castT = o.n * o.gap; let last: Unit | null = null; for (let j = 0; j < o.n; j++) w.later.push({
          at: w.t + j * o.gap, f: () => {
            if (!h.alive) return; const l = w.enemies(h, o.r).filter(u => !solid(u) && w.canSee(h.team, u) && u.inv <= 0); if (!l.length) return; const hs = l.filter(u => u.kind === 'hero'), pool = hs.length ? hs : l, t = pool.length > 1 ? pool.filter(u => u !== last)[Math.floor(w.R() * (pool.length - (last && pool.includes(last) ? 1 : 0)))] : pool[0]; last = t; const a = w.R() * TAU, x = h.x, z = h.z; h.x = t.x + Math.sin(a) * 1.7; h.z = t.z + Math.cos(a) * 1.7; h.dir = Math.atan2(t.x - h.x, t.z - h.z); h.px = h.x; h.pz = h.z; w.ev.push({ t: 'bolt', id: h.id, x, z, x2: h.x, z2: h.z, look: o.look }); this.strike(h, t, c.dmg * o.m, o.e, h.x, h.z, c);
          }
        }); break;
      }
      case 'swap': { const t = c.foe; if (!t || t.kind === 'boss' || t.kind === 'camp') break; const x = h.x, z = h.z; w.ev.push({ t: 'bolt', id: h.id, x, z, x2: t.x, z2: t.z, look: o.look }); h.x = h.px = t.x; h.z = h.pz = t.z; t.x = t.px = x; t.z = t.pz = z; t.dash = null; w.halt(h); break; }
      case 'rewind': { const p = h.hist[0]; if (!p) break; w.ev.push({ t: 'bolt', id: h.id, x: h.x, z: h.z, x2: p.x, z2: p.z, look: 'clock' }); h.x = h.px = p.x; h.z = h.pz = p.z; if (p.hp > h.hp) w.heal(h, p.hp - h.hp); w.halt(h); break; }
      case 'pad': h.pad = { x: h.x, z: h.z, t: o.dur, look: o.look }; break;
      case 'night': w.dark = o.dur; break;
      case 'pop': for (const t of w.traps) if (t.c.h === h && !t.op.r) t.t = 0; break;
    }
  }
  buff(u: Unit, m: Mod, c: Ctx | null, k: number) {
    const h = c?.h, old = u.mods.find(o => o.key === m); if (old) { old.t = m.dur; return; } if (m.inv) u.inv = Math.max(u.inv, m.inv); if (m.stealth) { u.stealth = m.stealth; u.reveal = 0; }
    if (m.shield) { u.shield = Math.max(u.shield, m.shield * k + (h ? h.pow * .3 + (h.max - 1100) * .06 : 0)); u.shT = m.dur; } if (m.heal) this.w.heal(u, m.heal * k + (h?.pow ?? 0) * .35);
    u.mods.push({ m, t: m.dur, n: m.hit?.n ?? 0, c, key: m, sh: !!m.shield });
  }
  private fly(o: OpOf<'shot'>, c: Ctx, x: number, z: number, a: number, look: string) {
    const v = o.v ?? 17, s = Math.sin(a), q = Math.cos(a), side = o.side ?? 0, sx = x + s * .8 + q * side, sz = z + q * .8 - s * side; let to: Unit | null = null;
    if (o.home) { let b = 1e9; for (const t of this.w.enemies(c.h, (o.far ?? 9))) { if (solid(t) || !this.w.canSee(c.h.team, t) || turn(Math.atan2(t.x - x, t.z - z), a) > 1.1) continue; const d = D(t, c.h) - (t.kind === 'hero' ? 20 : 0) + turn(Math.atan2(t.x - x, t.z - z), a) * 6; if (d < b) { b = d; to = t; } } }
    const p: Shot = { id: this.w.uid(), x: sx, z: sz, vx: s * v, vz: q * v, r: o.r ?? .7, far: o.far ?? 9, src: c.h, team: c.h.team, dmg: c.dmg * (o.m ?? 1), to, hit: new Set(), crit: false, speed: v, op: o, c, look, age: 0, far0: o.far ?? 9, back: false, hop: o.hop ?? 0, lx: sx, lz: sz, dir: a, acc: 0, r0: o.r ?? .7 }; this.w.shots.push(p); return p;
  }
  private blast(o: OpOf<'hit'>, c: Ctx, x: number, z: number, dx: number, dz: number, t: number, j: number) {
    let dir = c.dir + (o.turn ?? 0), kd: number | null = null; const len = o.len ?? 0; if (o.shape === 'line' && o.at) { kd = c.dir; dir = c.dir + Math.PI / 2; x -= Math.sin(dir) * len / 2; z -= Math.cos(dir) * len / 2; }
    this.w.zones.push({ id: this.w.uid(), kind: 'hit', op: o, c, src: c.h, x, z, r: o.r, len, ang: o.ang ?? 0, dir, shape: o.shape ?? 'circ', t, t0: t, life: t, life0: t, dx, dz, n: j, look: o.looks ? o.looks[Math.floor(this.w.R() * o.looks.length)] : o.look, kd, on: true });
  }
  private dash(o: OpOf<'dash'>, c: Ctx) {
    const { w } = this, h = c.h; w.halt(h); const mode = o.mode ?? 'run', far = o.far ?? 5; let dir = o.away ? c.dir + Math.PI : c.dir;
    if (mode === 'blink') { const x = h.x, z = h.z; let tx = x + Math.sin(dir) * Math.min(far, Math.max(2, hyp(c.ax - x, c.az - z) || far)), tz = z + Math.cos(dir) * Math.min(far, Math.max(2, hyp(c.ax - x, c.az - z) || far)); if (o.to === 'pad') { if (h.pad.t <= 0) return; tx = h.pad.x; tz = h.pad.z; h.pad = { ...h.pad, t: 0 }; } h.x = tx; h.z = tz; openAt(h); h.px = h.x; h.pz = h.z; w.ev.push({ t: 'bolt', id: h.id, x, z, x2: h.x, z2: h.z, look: 'blink' }); if (o.end) this.run(o.end, { ...c, bx: undefined, bz: undefined }); return; }
    let v = o.v ?? 21, t = far / v, foe: Unit | null = null; if (mode === 'jump') { const d = Math.min(far, hyp(c.ax - h.x, c.az - h.z)); t = .45; v = d / t; } else if (mode === 'dive') { const d = Math.min(far, Math.max(1, hyp(c.ax - h.x, c.az - h.z))); t = d / v; h.inv = Math.max(h.inv, t); } else if (mode === 'behind') { foe = c.foe; if (!foe) return; v = 27; t = .6; dir = Math.atan2(foe.x - h.x, foe.z - h.z); }
    if (o.inv) h.inv = Math.max(h.inv, t); if (!o.away) h.dir = dir; h.dash = { vx: Math.sin(dir) * v, vz: Math.cos(dir) * v, t, t0: t, op: o, c, hit: new Set(), carry: [], foe, acc: 0, mode };
  }
  /** One tick of a hero's own dash */
  move(h: Hero) {
    const { w } = this, d = h.dash!, o = d.op; if (d.foe) { const f = d.foe, dx = f.x - h.x, dz = f.z - h.z, l = hyp(dx, dz) || 1; d.vx = dx / l * 27; d.vz = dz / l * 27; if (l < f.r + 1.3 || !f.alive) d.t = 0; } h.x += d.vx * TICK; h.z += d.vz * TICK; d.t -= TICK; h.moving = true;
    if (d.mode === 'run' && (o.r ?? 1.2) > 0 && (o.m ?? 1) >= 0) for (const e of w.enemies(h, o.r ?? 1.2)) { if (d.hit.has(e.id) || solid(e) || e.inv > 0) continue; d.hit.add(e.id); this.strike(h, e, d.c.dmg * (o.m ?? 1), o.carry ? { ...o.e, stun: undefined } : o.e, h.x, h.z, d.c); if (o.carry && e.kind !== 'boss' && e.alive) d.carry.push(e); if (o.first && e.kind === 'hero') { d.t = 0; break; } }
    for (const e of d.carry) if (e.alive) { const l = hyp(d.vx, d.vz) || 1; e.x = h.x + d.vx / l * 1.5; e.z = h.z + d.vz / l * 1.5; e.stun = Math.max(e.stun, .1); e.dash = null; collide(e, .5); }
    if (o.trail && (d.acc -= TICK) <= 0) { d.acc = o.every ?? .15; this.one(o.trail, { ...d.c, bx: h.x, bz: h.z }); }
    if (d.t > 0) return; h.dash = null; if (o.look === 'hop' || o.look === 'clip') { openAt(h); h.px = h.x; h.pz = h.z; w.ev.push({ t: 'toy', k: 'land', id: h.id, x: h.x, z: h.z }); return; } if (d.mode === 'jump' || d.mode === 'dive') { if (d.mode === 'dive') h.inv = 0; const r = o.r ?? 2; for (const e of w.enemies(h, r)) this.strike(h, e, d.c.dmg * (o.m ?? 1), o.e, h.x, h.z, d.c); w.ev.push({ t: 'boom', x: h.x, z: h.z, r, id: h.id, ult: d.c.ult, look: o.look ?? '', shape: 'circ', dir: h.dir, ang: 0, len: 0, anim: d.mode, size: 1 }); }
    if (d.foe?.alive && D(d.foe, h) < 3.4) { const f = d.foe; h.x = f.x - Math.sin(f.dir) * 1.3; h.z = f.z - Math.cos(f.dir) * 1.3; h.dir = f.dir; this.strike(h, f, d.c.dmg * (o.m ?? 1), o.e, h.x, h.z, d.c); w.ev.push({ t: 'boom', x: f.x, z: f.z, r: 1.4, id: h.id, ult: d.c.ult, look: o.look ?? '', shape: 'circ', dir: h.dir, ang: 0, len: 0, anim: 'behind', size: 1 }); h.wish = f; }
    for (const e of d.carry) if (e.alive && o.e?.stun) e.stun = Math.max(e.stun, o.e.stun); if (d.mode !== 'run' || o.over) openAt(h); if (o.end) this.run(o.end, { ...d.c, bx: undefined, bz: undefined, ox: h.x, oz: h.z });
  }
  /** Damage and effects of one hit on one enemy */
  strike(h: Hero, t: Unit, dmg: number, e: Eff | undefined, ox: number, oz: number, c: Ctx, kd: number | null = null) {
    const { w } = this; if (!t.alive || t.inv > 0 || t.locked || t.team === h.team) return; if (solid(t)) return;
    if (e?.miss) dmg *= 1 + e.miss * (1 - t.hp / t.max); if (e?.combo && (t.slowT > 0 || t.stun > 0 || t.root > 0 || t.dots.length)) dmg *= 1 + e.combo; if (e?.hp && t.kind === 'hero') dmg += t.max * e.hp; const dealt = dmg > 0 ? w.hurt(h, t, dmg, true) : 0; if (e?.steal && dealt) w.heal(h, dealt * e.steal * (t.kind === 'hero' ? 1 : .4)); if (dealt) { w.procs(h, t, c); skillHit(w, h, t); } if (e && t.alive) this.afflict(h, t, e, ox, oz, c, kd);
  }
  afflict(h: Hero, t: Unit, e: Eff, ox: number, oz: number, c: Ctx, kd: number | null = null) {
    const { w } = this, boss = t.kind === 'boss', big = boss || t.kind === 'camp'; if (e.see) t.reveal = Math.max(t.reveal, e.see); if (e.burn) t.dots.push({ v: c.dmg * e.burn[0] / e.burn[1], t: e.burn[1], src: h }); if (e.shred) { t.shred = Math.min(t.shredT > 0 ? t.shred + e.shred[0] * .5 : e.shred[0], e.shred[0] * 2.5); t.shredT = e.shred[1]; } if (e.weak) { t.weak = e.weak[0]; t.weakT = Math.max(t.weakT, e.weak[1]); }
    if (e.mark) { const k = `${h.id}:${c.i}`, m = t.marks.get(k) ?? { n: 0, t: 0 }; m.n = m.t > w.t ? m.n + 1 : 1; m.t = w.t + 5; t.marks.set(k, m); if (m.n >= e.mark[0]) { t.marks.delete(k); w.ev.push({ t: 'mark', id: t.id, n: 0 }); w.hurt(h, t, c.dmg * e.mark[1], true); if (e.mark[2] && t.alive) this.afflict(h, t, e.mark[2], ox, oz, c, kd); } else w.ev.push({ t: 'mark', id: t.id, n: m.n }); }
    if (boss || !t.alive) return; const cc = (s: number) => s * (t instanceof Hero ? 1 - t.ten : 1); if (e.slow) { t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, e.slow[0]); t.slowT = Math.max(t.slowT, e.slow[1]); }
    const hard = Math.max(e.stun ?? 0, e.up ?? 0, e.root ?? 0, e.fear ?? 0, e.charm ?? 0, e.sleep ?? 0, e.hex ?? 0); if (hard && h.rules.has('charm')) { t.hexed = w.t + 4; t.hexBy = h.team; } if (e.stun) t.stun = Math.max(t.stun, cc(e.stun)); if (e.root) t.root = Math.max(t.root, cc(e.root)); if (e.mute) t.mute = Math.max(t.mute, cc(e.mute)); if (e.hex) t.hex = Math.max(t.hex, cc(e.hex)); if (e.sleep) { t.sleep = Math.max(t.sleep, cc(e.sleep)); t.sleepAt = w.t; }
    if (e.up) { t.air = Math.max(t.air, e.up); t.stun = Math.max(t.stun, e.up); t.dash = null; } if (e.fear) { t.fear = Math.max(t.fear, cc(e.fear)); t.ccBy = h; } if (e.charm) { t.charm = Math.max(t.charm, cc(e.charm)); t.ccBy = h; } if (hard && t instanceof Hero) { t.recall = 0; if (!e.root || e.stun) t.dash = null; }
    if (e.knock && !big) { let dx = t.x - ox, dz = t.z - oz; if (kd !== null) { dx = Math.sin(kd); dz = Math.cos(kd); } const d = hyp(dx, dz) || 1, m = e.knock < 0 ? -Math.min(-e.knock, Math.max(0, d - 1)) : e.knock; t.pushT = .24; t.pvx = dx / d * m / .24; t.pvz = dz / d * m / .24; t.dash = null; if (e.slam) { t.slam = e.slam; t.slamD = c.dmg * .3; t.slamBy = h; } }
  }
  private inside(z: Zone, o: Unit): boolean { const dx = o.x - z.x, dz = o.z - z.z; if (z.shape === 'line') { const a = dx * Math.sin(z.dir) + dz * Math.cos(z.dir), b = Math.abs(dx * Math.cos(z.dir) - dz * Math.sin(z.dir)); return a > -.4 && a < z.len + o.r && b < z.r + o.r; } const d = hyp(dx, dz); if (d > z.r + o.r) return false; if (z.shape === 'ring') return d > z.r * .62; if (z.shape === 'cone') return d < o.r + .8 || turn(Math.atan2(dx, dz), z.dir) < z.ang + .12; return true; }
  /** Everything in flight, once per tick */
  update() {
    const { w } = this; for (let i = w.later.length - 1; i >= 0; i--) if (w.later[i].at <= w.t) { const l = w.later.splice(i, 1)[0]; l.f(); }
    for (let i = w.shots.length - 1; i >= 0; i--) if (this.shot(w.shots[i])) { w.shots[i] = w.shots[w.shots.length - 1]; w.shots.pop(); }
    for (let i = w.zones.length - 1; i >= 0; i--) if (this.zone(w.zones[i])) w.zones.splice(i, 1);
    for (let i = w.walls.length - 1; i >= 0; i--) { const q = w.walls[i]; q.t -= TICK; q.x += q.vx * TICK; q.z += q.vz * TICK; q.x2 += q.vx * TICK; q.z2 += q.vz * TICK; if (q.t <= 0) w.walls.splice(i, 1); }
    for (let i = w.traps.length - 1; i >= 0; i--) {
      const q = w.traps[i], h = q.c.h; q.t -= TICK; q.arm -= TICK; let go = false; if (q.op.ally) { if (q.arm <= 0) { const a = w.heroes.find(o => o.alive && o.team === q.team && D(o, q) < q.r + o.r && (o.hp < o.max * .98 || o !== h)); if (a) { this.buff(a, { ...q.op.ally }, q.c, .55 + h.lvl * .06 + h.ranks[q.c.i] * .06); w.traps.splice(i, 1); continue; } } } else if (q.r > 0 && q.arm <= 0) go = w.enemies(h, q.r, q.x, q.z).some(o => !solid(o) && o.inv <= 0);
      if (go || (q.t <= 0 && !q.r)) { w.traps.splice(i, 1); if (q.op.boom) this.run(q.op.boom, { ...q.c, bx: q.x, bz: q.z }); } else if (q.t <= 0) w.traps.splice(i, 1);
    }
    for (let i = w.ties.length - 1; i >= 0; i--) { const q = w.ties[i], h = q.c.h; if (!q.to.alive || !h.alive || D(h, q.to) > q.op.far + 1 || q.to.inv > 0) { w.ties.splice(i, 1); w.ev.push({ t: 'snap', id: q.to.id }); continue; } if (q.op.m && (q.acc -= TICK) <= 0) { q.acc = .5; this.strike(h, q.to, q.c.dmg * q.op.m, q.op.e, h.x, h.z, q.c); } if ((q.t -= TICK) <= 0) { w.ties.splice(i, 1); if (q.op.end && q.to.alive) this.run(q.op.end, { ...q.c, foe: q.to }); } }
  }
  private guarded(s: Shot): boolean { for (const q of this.w.walls) { if (!q.guard || q.team === s.team) continue; if (!q.ring && segD(s.x, s.z, q) < q.r + .35) return true; } return false; }
  private shot(s: Shot): boolean {
    const { w } = this, o = s.op; s.age += TICK; if (s.age > 6) return true; if (!o) { const t = s.to!, dx = t.x - s.x, dz = t.z - s.z, d = hyp(dx, dz), v = s.speed * TICK; if (!t.alive || t.inv > 0) return true; if (this.guarded(s) && s.src.kind !== 'tower' && s.src.kind !== 'core') return true; if (d < v + t.r * .6) { w.land(s.src, t, s.dmg, s.crit); return true; } s.vx = dx / d * s.speed; s.vz = dz / d * s.speed; s.x += dx / d * v; s.z += dz / d * v; return false; }
    const c = s.c!, h = c.h, step = s.speed * TICK; s.far -= step; const p = 1 - Math.max(0, s.far) / s.far0; if (o.grow) s.r = s.r0 * (1 + o.grow * p);
    if (s.back) { const dx = h.x - s.x, dz = h.z - s.z, d = hyp(dx, dz) || 1; if (d < step + .8 || !h.alive) return true; s.vx = dx / d * s.speed; s.vz = dz / d * s.speed; s.x += s.vx * TICK; s.z += s.vz * TICK; }
    else { if (s.to && !s.to.alive) s.to = null; if (s.to) { const a = Math.atan2(s.to.x - s.x, s.to.z - s.z), b = Math.atan2(s.vx, s.vz); let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; const n = b + Math.max(-.2, Math.min(.2, d)); s.vx = Math.sin(n) * s.speed; s.vz = Math.cos(n) * s.speed; } s.lx += s.vx * TICK; s.lz += s.vz * TICK; if (o.wave) { const q = Math.sin(p * Math.PI * 2) * o.wave; s.x = s.lx + Math.cos(s.dir) * q; s.z = s.lz - Math.sin(s.dir) * q; } else { s.x = s.lx; s.z = s.lz; } }
    if (this.guarded(s)) return true; if (o.trail && (s.acc -= step) <= 0) { s.acc = 2.6; this.one(o.trail, { ...c, bx: s.x, bz: s.z }); }
    const base = { ...c, bx: s.x, bz: s.z }; for (const t of w.units) {
      if (t.team === s.team || !t.alive || t.locked || solid(t) || t.inv > 0) continue; const d = hyp(t.x - s.x, t.z - s.z); if (d > s.r + t.r) continue; if (s.hit.has(t.id)) { if (o.drag && t.kind !== 'boss' && t.kind !== 'camp') { t.x += s.vx * TICK; t.z += s.vz * TICK; collide(t, .5); } continue; } if (o.hook && t.kind === 'boss') continue;
      s.hit.add(t.id); this.strike(h, t, s.dmg * (o.pierce && s.hit.size > 1 && !o.wide ? .85 : 1) * (o.grow ? 1 + p * .75 : 1), o.e, s.x - s.vx, s.z - s.vz, c);
      if (o.hook === 'pull' && t.kind !== 'camp') { const dx = h.x - t.x, dz = h.z - t.z, l = hyp(dx, dz) || 1, m = Math.max(0, l - 1.7); t.pushT = .28; t.pvx = dx / l * m / .28; t.pvz = dz / l * m / .28; t.dash = null; w.ev.push({ t: 'bolt', id: h.id, x: h.x, z: h.z, x2: t.x, z2: t.z, look: o.look }); }
      if (o.hook === 'go' && h.alive && !h.dash) { w.ev.push({ t: 'bolt', id: h.id, x: h.x, z: h.z, x2: t.x, z2: t.z, look: o.look }); this.dash({ k: 'dash', mode: 'behind', m: 0, look: o.look }, { ...c, foe: t }); }
      if (o.split) { for (let j = 0; j < o.split; j++) { const f = this.fly({ k: 'shot', r: .5, far: 4.5, v: s.speed, m: 0, look: s.look, size: .8 }, c, s.x, s.z, Math.atan2(s.vx, s.vz) + (j - (o.split - 1) / 2) * .4, s.look); f.dmg = s.dmg * .38; f.hit.add(t.id); } return true; }
      if (s.hop > 0) { let b: Unit | null = null, v = 6.5; for (const q of w.enemies(h, 6.5, s.x, s.z)) { if (s.hit.has(q.id) || solid(q) || q.inv > 0) continue; const l = hyp(q.x - s.x, q.z - s.z) - (q.kind === 'hero' ? 3 : 0); if (l < v) { v = l; b = q; } } if (b) { const a = Math.atan2(b.x - s.x, b.z - s.z); s.vx = Math.sin(a) * s.speed; s.vz = Math.cos(a) * s.speed; s.lx = s.x; s.lz = s.z; s.far = 7; s.to = b; s.hop--; s.dmg *= .85; return false; } if (o.end) this.run(o.end, base); return true; }
      if (!o.pierce) { if (o.end) this.run(o.end, base); return true; }
    }
    if (s.far <= 0 && !s.back) { if (o.back) { s.back = true; s.hit.clear(); return false; } if (o.end) this.run(o.end, base); return true; } return false;
  }
  private zone(z: Zone): boolean {
    const { w } = this, h = z.src, o = z.op, fol = !!o.follow; if (fol) { if (!h.alive) return true; z.x = h.x + z.dx; z.z = h.z + z.dz; if (z.shape !== 'circ' && z.shape !== 'ring') { const want = (h.moving || h.aimT > 0 ? h.dir : z.dir) + (o.turn ?? 0); let d = (want - z.dir) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; z.dir += Math.max(-2.6 * TICK, Math.min(2.6 * TICK, z.kind === 'zone' ? d : 0)); } } z.t -= TICK; z.life -= TICK;
    if (o.k === 'hit') {
      if (z.t > 0) return false; const hits = w.enemies(h, z.shape === 'line' ? z.len + 1 : z.r, z.x, z.z).filter(e => this.inside(z, e)); const cx = z.shape === 'cone' || (z.shape === 'line' && z.kd === null) ? h.x : z.x, cz = z.shape === 'cone' || (z.shape === 'line' && z.kd === null) ? h.z : z.z; for (const e of hits) this.strike(h, e, z.c.dmg * (o.m ?? 1), o.e, cx, cz, z.c, z.kd);
      w.ev.push({ t: 'boom', x: z.x, z: z.z, r: z.r, id: h.id, ult: z.c.ult, look: z.look, shape: z.shape, dir: z.dir, ang: z.ang, len: z.len, anim: o.anim ?? '', size: o.size ?? 1 }); return true;
    }
    if (o.go) { z.x += Math.sin(z.dir) * o.go * TICK; z.z += Math.cos(z.dir) * o.go * TICK; } z.on = z.life < o.dur; if (o.pull && z.on) for (const e of w.enemies(h, z.shape === 'line' ? z.len + 1 : z.r, z.x, z.z)) { if (solid(e) || e.kind === 'boss' || e.kind === 'camp' || e.inv > 0 || !this.inside(z, e)) continue; const sx = z.shape === 'circ' ? z.x : h.x, sz = z.shape === 'circ' ? z.z : h.z, dx = sx - e.x, dz = sz - e.z, d = hyp(dx, dz); if (d < 1.1 && (o.pull > 0 || d < .05)) continue; e.x += dx / d * o.pull * TICK; e.z += dz / d * o.pull * TICK; collide(e, .5); }
    if (z.t <= 0 && z.life > -.01) { z.t = z.t0 = o.every ?? .5; z.n++; const m = (o.m ?? 0) * (1 + (o.ramp ?? 0) * (z.n - 1)); for (const e of w.enemies(h, z.shape === 'line' ? z.len + 1 : z.r, z.x, z.z)) if (this.inside(z, e)) this.strike(h, e, z.c.dmg * m, o.e, z.shape === 'circ' ? z.x : h.x, z.shape === 'circ' ? z.z : h.z, z.c); if (o.ally || o.heal) for (const a of w.heroes) if (a.team === h.team && a.alive && this.inside(z, a)) { if (o.heal) w.heal(a, o.heal * (.55 + h.lvl * .06) + h.pow * .06, true); if (o.ally) { this.buff(a, o.ally, z.c, 1); if (o.ally.stealth) a.stealth = o.ally.stealth; } } }
    if (z.life <= 0) { if (o.end) this.run(o.end, { ...z.c, bx: z.x, bz: z.z, dir: z.dir }); return true; } return false;
  }
  /** Skill walls stop enemies of whoever raised them */
  walls(u: Unit) {
    for (const q of this.w.walls) { if (q.team === u.team || u.inv > 0) continue; if (u instanceof Hero && u.dash && (u.dash.mode === 'jump' || u.dash.op.over)) continue; if (q.ring) { const dx = u.x - q.x, dz = u.z - q.z, d = hyp(dx, dz) || 1, m = q.r + .5; if (Math.abs(d - q.ring) < m) { const k = hyp(u.px - q.x, u.pz - q.z) < q.ring ? q.ring - m : q.ring + m; u.x = q.x + dx / d * k; u.z = q.z + dz / d * k; } continue; } const p = near(u.x, u.z, q), dx = u.x - p[0], dz = u.z - p[1], d = hyp(dx, dz), m = q.r + u.r * .8; if (d < m) { const s = d > .01 ? 1 : 0, lx = u.px - p[0], lz = u.pz - p[1], l = hyp(lx, lz) || 1, same = lx * dx + lz * dz >= 0; const nx = same && s ? dx / d : lx / l, nz = same && s ? dz / d : lz / l; u.x = p[0] + nx * m; u.z = p[1] + nz * m; } }
  }
}
export const near = (x: number, z: number, q: { x: number; z: number; x2: number; z2: number }): [number, number] => { const dx = q.x2 - q.x, dz = q.z2 - q.z, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - q.x) * dx + (z - q.z) * dz) / l)); return [q.x + dx * t, q.z + dz * t]; };
const segD = (x: number, z: number, q: Wall) => { const p = near(x, z, q); return hyp(x - p[0], z - p[1]); };
