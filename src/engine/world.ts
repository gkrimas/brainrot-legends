// The whole match, with no rendering: units, combat, skills, objectives, economy, vision and day/night.
// It runs at a fixed tick, so the same code drives the real game and the headless balance matches.
import { HERO, type HeroDef, type Role, type Skill } from '../data/roster50';
import { BUILDS, ITEMS } from '../data/items';
import { TUNE } from '../data/balance';
import { BUSHES, CAMPS, CORE, PATHS, PIT, SPAWN, TOWERS, inRiver, rng, type CampKind, type P, hyp } from '../map/layout';
import { collide, findPath } from './nav';
export const TICK = 1 / 30;
export type Kind = 'hero' | 'minion' | 'tower' | 'core' | 'camp' | 'boss';
export type Spell = 'flicker' | 'retribution' | 'execute';
export const SPELLS: Record<Spell, { name: string; cd: number; text: string }> = {
  flicker: { name: 'Flicker', cd: 80, text: 'Teleporta 5,5 metros na direção mirada.' },
  retribution: { name: 'Retribution', cd: 35, text: 'Dano alto em monstro ou tropa perto.' },
  execute: { name: 'Execute', cd: 65, text: 'Dano no herói mais ferido por perto. Maior se ele tiver pouca vida.' }
};
export type Ev =
  | { t: 'hit'; id: number; src: number; x: number; z: number; n: number; crit: boolean; skill: boolean } | { t: 'heal'; id: number; n: number }
  | { t: 'atk'; id: number; to: number } | { t: 'cast'; id: number; i: number; x: number; z: number } | { t: 'boom'; x: number; z: number; r: number; id: number; ult: boolean }
  | { t: 'die'; id: number; by: number } | { t: 'gold'; id: number; n: number } | { t: 'lvl'; id: number } | { t: 'buy'; id: number; item: string }
  | { t: 'call'; text: string; team: number; id: number; big: boolean } | { t: 'feed'; a: number; b: number; text: string } | { t: 'spell'; id: number; s: string; x: number; z: number; x2: number; z2: number } | { t: 'over'; team: number };
let uid = 1;
export class Unit {
  beat = 0; id = uid++; dir = 0; px: number; pz: number; hp = 1; max = 1; atk = 50; def = 0; range = 2; as = 1; ms = 0; r = .6; alive = true;
  cd = 0; wind = 0; tgt: Unit | null = null; stun = 0; slowT = 0; slowV = 0; shield = 0; shT = 0; stealth = 0; msT = 0; msV = 0; asT = 0; asV = 0; defT = 0; defV = 0; castT = 0;
  dash: { vx: number; vz: number; t: number; dmg: number; sk: Skill; hit: Set<number>; land: boolean; ult: boolean } | null = null;
  seen: [boolean, boolean] = [true, true]; bush = -1; reveal = 0; combat = 0; aggro = 0; lane = -1; tier = 0; wp = 0; sub = ''; locked = false; home: P = [0, 0]; hitBy = new Map<number, number>(); heat = 0; heatId = 0; pushT = 0; pvx = 0; pvz = 0; moving = false; path: number[] = []; pi = 0; gx = 1e9; gz = 1e9; repath = 0;
  constructor(public kind: Kind, public team: number, public x: number, public z: number) { this.px = x; this.pz = z; }
}
export class Hero extends Unit {
  lvl = 1; xp = 0; gold = 350; earned = 350; aura = 100; kills = 0; deaths = 0; assists = 0; streak = 0; multi = 0; multiT = 0; items: string[] = []; cds = [0, 0, 0]; spellCd = 0; regenCd = 0; regenT = 0; recall = 0; respawn = 0; hyper = 0; double = 0; combo = 0; pow = 0; crit = 0; cdr = 0; ls = 0; pen = 0; hpr = 0; dmgDone = 0; dmgTaken = 0; turretDmg = 0; healed = 0;
  mx = 0; mz = 0; hold = false; wish: Unit | null = null; chase = false; bot = true; name: string; tune: number; lastHero: Hero | null = null;
  constructor(public def0: HeroDef, team: number, public slot: number, public spell: Spell, public role: Role = def0.role) { super('hero', team, 0, 0); this.name = def0.name; this.tune = TUNE[def0.id] ?? 1; this.r = .8; }
  get clan() { return this.def0.clan; }
}
export interface Shot { id: number; x: number; z: number; vx: number; vz: number; r: number; life: number; src: Unit; dmg: number; sk: Skill | null; to: Unit | null; hit: Set<number>; crit: boolean; ult: boolean; speed: number }
export interface Zone { id: number; x: number; z: number; r: number; t: number; t0: number; every: number; hits: number; src: Unit; dmg: number; sk: Skill; shape: 'circ' | 'cone' | 'ray'; dir: number; follow: boolean; ult: boolean }
const BASE: Record<Role, { hp: number; hpl: number; atk: number; atkl: number; def: number; defl: number; as: number; ms: number }> = {
  EXP: { hp: 1300, hpl: 128, atk: 62, atkl: 6.2, def: 24, defl: 2.6, as: .92, ms: 5.05 }, Mid: { hp: 1010, hpl: 94, atk: 52, atkl: 3.6, def: 15, defl: 1.7, as: .82, ms: 4.85 },
  Gold: { hp: 990, hpl: 90, atk: 58, atkl: 6.4, def: 14, defl: 1.6, as: .92, ms: 4.85 }, Selva: { hp: 1130, hpl: 108, atk: 64, atkl: 6.4, def: 19, defl: 2.1, as: .95, ms: 5.25 }, Roamer: { hp: 1480, hpl: 150, atk: 52, atkl: 4.2, def: 30, defl: 3.1, as: .82, ms: 5 }
};
export const need = (l: number) => 95 + l * 62;
const DAY = 150, NIGHT = 120, FADE = 14;
/** 0 = full day, 1 = full night */
export const nightAt = (t: number) => { const p = t % (DAY + NIGHT), s = (v: number) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }; return p < DAY ? (t > DAY ? 1 - s(p / FADE) : 0) : s((p - DAY) / FADE); };
const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => hyp(a.x - b.x, a.z - b.z);
const ang = (a: number, b: number) => { let d = (a - b) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return Math.abs(d); };
export class World {
  t = 0; tick = 0; units: Unit[] = []; heroes: Hero[] = []; towers: Unit[] = []; cores: Unit[] = []; shots: Shot[] = []; zones: Zone[] = []; ev: Ev[] = []; over = -1; score = [0, 0]; R: () => number; wave = 0; nextWave = 8; first = false; boss: Unit | null = null; bossAt = 120; bossKind: 'turtle' | 'lord' = 'turtle'; camps: { kind: CampKind; p: P; at: number; side: number; u: Unit | null }[]; night = 0; quiet = false; private sid = 1; salt = 0; private spawnQ: { at: number; f: () => void }[] = [];
  constructor(picks: { id: string; team: number; role?: Role; spell?: Spell }[], seed = 1) {
    this.R = rng(seed); this.salt = Math.floor(this.R() * 1e6); const n = [0, 0];
    for (const p of picks) { const d = HERO[p.id], h = new Hero(d, p.team, n[p.team]++, p.spell ?? ((p.role ?? d.role) === 'Selva' ? 'retribution' : (p.role ?? d.role) === 'EXP' ? 'execute' : 'flicker'), p.role ?? d.role); this.place(h); this.stats(h); h.hp = h.max; this.heroes.push(h); this.units.push(h); }
    for (const [team, lane, tier, [x, z]] of TOWERS) { const u = new Unit('tower', team, x, z); u.lane = lane; u.tier = tier; u.max = u.hp = [0, 2700, 3200, 3700][tier]; u.atk = [0, 150, 185, 225][tier]; u.def = 25; u.range = 8.4; u.as = .85; u.r = 1.7; u.locked = tier > 1; this.towers.push(u); this.units.push(u); }
    CORE.forEach(([x, z], i) => { const u = new Unit('core', i, x, z); u.max = u.hp = 5500; u.def = 25; u.atk = 240; u.range = 9; u.as = .8; u.r = 3; u.locked = true; this.cores.push(u); this.units.push(u); });
    this.camps = CAMPS.map(([kind, p, side]) => ({ kind, p, side, at: 14, u: null }));
  }
  private place(h: Hero) { const [x, z] = SPAWN[h.team], a = h.slot * 1.257; const p = Math.sin(a) * 2.6, q = Math.cos(a) * 2.6; h.x = h.px = x + (h.team ? q : p); h.z = h.pz = z + (h.team ? p : q); h.dir = h.team ? -.785 : 2.356; }
  /** Recomputes everything that comes from role, level, items and buffs. */
  stats(h: Hero) {
    const b = BASE[h.role], s = h.def0.baseStats, sum = s.power + s.speed + s.defense, p = s.power / sum * 3 - 1, sp = s.speed / sum * 3 - 1, d = s.defense / sum * 3 - 1, l = h.lvl - 1, k = h.tune, old = h.max; let atk = 0, pow = 0, hp = 0, def = 0, as = 0, ms = 0; h.crit = h.clan === 'Banditini' ? .1 : 0; h.cdr = h.clan === 'Drinkellini' ? .1 : 0; h.ls = 0; h.pen = 0; h.hpr = 0;
    for (const i of h.items) { const t = ITEMS[i]; atk += t.atk ?? 0; pow += t.pow ?? 0; hp += t.hp ?? 0; def += t.def ?? 0; as += t.as ?? 0; ms += t.ms ?? 0; h.crit += t.crit ?? 0; h.cdr += t.cdr ?? 0; h.ls += t.ls ?? 0; h.pen += t.pen ?? 0; h.hpr += t.regen ?? 0; }
    if (h.hyper > 0) h.cdr += .12; h.cdr = Math.min(.4, h.cdr); h.max = Math.round((b.hp + b.hpl * l) * (1 + d * .16) * (.5 + k * .5) + hp); h.atk = (b.atk + b.atkl * l) * (1 + p * .16) + atk; h.pow = atk * .75 + pow; h.def = (b.def + b.defl * l) * (1 + d * .2) + def; h.as = b.as * (1 + l * .018 + as); h.ms = b.ms * (1 + sp * .1) + ms; h.range = h.def0.ranged ? 6.6 : 2.5; if (old > 1) h.hp = Math.max(1, h.hp + Math.max(0, h.max - old)); h.hp = Math.min(h.hp, h.max);
  }
  say(text: string, team: number, id = 0, big = false) { if (!this.quiet) this.ev.push({ t: 'call', text, team, id, big }); }
  hostile(a: Unit, b: Unit) { return a.team !== b.team && b.alive && !b.locked; }
  canSee(team: number, u: Unit) { return team > 1 || u.team === team || u.seen[team]; }
  enemies(u: Unit, r: number, x = u.x, z = u.z) { return this.units.filter(o => o.team !== u.team && o.alive && !o.locked && hyp(o.x - x, o.z - z) < r + o.r && !(u.team === 2 && o.team === 2)); }
  speed(u: Unit) { let v = u.ms * (1 + (u.msT > 0 ? u.msV : 0)) * (1 - (u.slowT > 0 ? u.slowV : 0)); if (u instanceof Hero) { if (u.clan === 'Oceanini' && inRiver(u.x, u.z)) v *= 1.18; if (u.clan === 'Banditini' && this.night > .5) v *= 1.08; if (u.combat <= 0) v *= 1.06; } return v; }
  defOf(u: Unit) { return u.def + (u.defT > 0 ? u.defV : 0); }
  heal(u: Unit, n: number, show = true) { if (!u.alive) return; const b = u.hp; u.hp = Math.min(u.max, u.hp + n); if (u instanceof Hero) u.healed += u.hp - b; if (show && u.hp - b > 12) this.ev.push({ t: 'heal', id: u.id, n: Math.round(u.hp - b) }); }
  hurt(src: Unit | null, t: Unit, raw: number, skill = false, crit = false) {
    if (!t.alive || t.locked || this.over >= 0) return; const h = src instanceof Hero ? src : null, building = t.kind === 'tower' || t.kind === 'core'; if (building && skill) return;
    if (h) {
      raw *= (1 + Math.min(.16, Math.max(0, h.aura - 100) / 100 * (h.clan === 'Cosmicini' ? .013 : .01))) * (.4 + h.tune * .6); if (h.clan === 'Animalini') raw *= 1 + Math.min(.09, .03 * this.heroes.filter(a => a !== h && a.team === h.team && a.alive && dist(a, h) < 10).length); if (h.double > 0 && !skill) raw *= 1.12;
      if (building) { if (h.clan === 'Bombardini') raw *= 1.2; if (!this.units.some(m => m.team === h.team && m.alive && (m.kind === 'minion' || m.kind === 'boss') && dist(m, t) < 11)) raw *= .3; } if (t.kind === 'minion') raw *= skill ? .9 : 1.25; if ((t.kind === 'camp' || t.kind === 'boss') && h.role === 'Selva') raw *= 1.3;
    }
    if (src && (src.kind === 'tower' || src.kind === 'core') && t.kind === 'minion') raw = Math.max(raw, t.max * .36);
    const df = this.defOf(t) * (1 - (h?.pen ?? 0)); let n = raw * 100 / (100 + df); const dealt = Math.min(n, t.hp + t.shield); if (t.shield > 0) { const a = Math.min(t.shield, n); t.shield -= a; n -= a; } t.hp -= n;
    if (src) {
      src.combat = 4; src.reveal = 1.4; if (src.stealth > 0) src.stealth = 0; if (h) { if (t.kind === 'hero') { h.dmgDone += dealt; h.aggro = 2.5; t.hitBy.set(h.id, this.t); } else if (building) h.turretDmg += dealt; else t.hitBy.set(h.id, this.t); if (h.ls && !building) this.heal(h, dealt * h.ls * (skill ? .5 : 1), false); }
      this.ev.push({ t: 'hit', id: t.id, src: src.id, x: t.x, z: t.z, n: Math.round(dealt), crit, skill });
    }
    t.combat = 4; if (t instanceof Hero) { t.dmgTaken += dealt; if (t.recall > 0) t.recall = 0; if (t.regenT > 0 && h) t.regenT = 0; } if ((t.kind === 'camp' || (t.kind === 'boss' && t.team === 2)) && src && src.team !== 2) t.tgt = t.tgt?.alive ? t.tgt : src; if (t.hp <= 0) this.die(t, src);
  }
  gain(h: Hero, gold: number, xp: number) { h.gold += gold; h.earned += gold; if (gold >= 20) this.ev.push({ t: 'gold', id: h.id, n: Math.round(gold) }); const avg = this.heroes.reduce((s, o) => s + o.lvl, 0) / this.heroes.length; h.xp += xp * (h.lvl < avg - 1 ? 1.35 : 1); while (h.lvl < 15 && h.xp >= need(h.lvl)) { h.xp -= need(h.lvl); h.lvl++; this.stats(h); this.ev.push({ t: 'lvl', id: h.id }); } }
  private addAura(h: Hero, n: number) { h.aura = Math.max(0, Math.round(h.aura + n * (n > 0 && h.clan === 'Cosmicini' ? 1.3 : 1))); }
  private die(t: Unit, src: Unit | null) {
    t.alive = false; t.hp = 0; t.shield = 0; t.dash = null; let k = src instanceof Hero ? src : null; if (!k && t.kind === 'hero') { let best = -1; for (const [id, at] of t.hitBy) if (this.t - at < 8 && at > best) { best = at; k = this.heroes.find(h => h.id === id) ?? k; } } this.ev.push({ t: 'die', id: t.id, by: (k ?? src)?.id ?? 0 }); const foe = 1 - t.team;
    if (k && k.clan === 'Foodini') this.heal(k, k.max * .04);
    if (t instanceof Hero) {
      t.deaths++; t.multi = 0; t.respawn = Math.min(42, 6 + t.lvl * 1.3 + this.t / 60 * 1.1); const loss = Math.min(60, 20 + t.streak * 10), was = t.streak; this.addAura(t, -loss); t.streak = 0; t.recall = t.regenT = 0; t.wish = null; t.mx = t.mz = 0; this.score[foe]++;
      if (k) {
        k.kills++; k.streak++; k.multi = k.multiT > 0 ? k.multi + 1 : 1; k.multiT = 11; const lead = Math.max(-1, Math.min(1, (t.earned - k.earned) / 3500)), g = 200 + Math.min(5, was) * 55 + lead * 70 + (this.first ? 0 : 100); this.gain(k, g, 55 + t.lvl * 24 * (1 + Math.max(-.4, Math.min(.6, (t.lvl - k.lvl) * .15)))); this.addAura(k, 40 + loss * .5);
        for (const a of this.heroes) if (a !== k && a.team === k.team && ((t.hitBy.has(a.id) && this.t - t.hitBy.get(a.id)! < 8) || (a.alive && dist(a, t) < 11))) { a.assists++; this.gain(a, 85, 30 + t.lvl * 13); this.addAura(a, 14); }
        const m = k.multi, txt = !this.first ? 'PRIMEIRO COOKED!' : m >= 5 ? 'SAVAGE!' : m === 4 ? 'MANIAC!' : m === 3 ? 'TRIPLE RIZZ!' : m === 2 ? 'DOUBLE DELULU!' : was >= 3 ? "RATIO'D!" : k.streak === 5 ? 'SIGMA MODE!' : k.streak >= 8 ? 'AURA INFINITA!' : ''; this.first = true; if (txt) this.say(txt, k.team, k.id, m >= 3); this.ev.push({ t: 'feed', a: k.id, b: t.id, text: '' });
      } else this.ev.push({ t: 'feed', a: src?.id ?? 0, b: t.id, text: 'torre' });
      t.hitBy.clear(); if (this.heroes.every(h => h.team !== t.team || !h.alive)) this.say('TIME TODO COOKED!', foe, 0, true);
    } else if (t.kind === 'minion') {
      const base = t.sub === 'siege' ? 62 : t.sub === 'ranged' ? 40 : 46, near = this.heroes.filter(h => h.team === foe && h.alive && dist(h, t) < 13); if (k && !near.includes(k)) near.push(k); const share = near.length ? (1 + (near.length - 1) * .3) / near.length : 0;
      for (const h of near) this.gain(h, base * (1 + this.t / 1500) * (h === k ? 1 : .62) * (h.role === 'Roamer' && near.length > 1 ? .5 : 1) * (near.length > 2 ? .8 : 1), (t.sub === 'siege' ? 44 : 27) * share);
    } else if (t.kind === 'camp') {
      const c = this.camps.find(c => c.u === t)!; c.u = null; c.at = this.t + (c.kind === 'small' ? 55 : 80); if (k) { const big = c.kind !== 'small'; this.gain(k, (big ? 95 : 68) * (1 + this.t / 1500), (big ? 105 : 78) * (k.role === 'Selva' ? 1.1 : .8)); if (c.kind === 'hyper') k.hyper = 70; if (c.kind === 'double') k.double = 70; if (big) { this.addAura(k, 6); this.stats(k); } }
    } else if (t.kind === 'boss') {
      if (t === this.boss) {
        const w = k?.team ?? (src && src.team < 2 ? src.team : 0); this.boss = null;
        if (this.bossKind === 'turtle') { this.say('SIGMA CRAB ABATIDO!', w, k?.id, true); for (const h of this.heroes) if (h.team === w) { this.gain(h, 110, 70); this.addAura(h, 30); if (h.alive) { h.shield = Math.max(h.shield, 260 + h.lvl * 25); h.shT = 25; } } this.bossAt = this.t + 110; if (this.bossAt > 440) { this.bossAt = Math.max(480, this.t + 60); this.bossKind = 'lord'; } }
        else { this.say('GIGACHAD TITAN DO SEU LADO!', w, k?.id, true); for (const h of this.heroes) if (h.team === w) { this.gain(h, 90, 60); this.addAura(h, 40); } this.bossAt = this.t + 130; this.spawnQ.push({ at: this.t + 4, f: () => this.march(w) }); }
      }
    } else if (t.kind === 'tower') {
      for (const h of this.heroes) if (h.team === foe) { this.gain(h, 110 + t.tier * 15, 30); this.addAura(h, 10); } if (k) this.gain(k, 110, 0); this.say('TORRE COOKED!', foe, k?.id ?? 0); this.ev.push({ t: 'feed', a: k?.id ?? src?.id ?? 0, b: t.id, text: 'torre' });
      const nx = this.towers.find(o => o.team === t.team && o.lane === t.lane && o.tier === t.tier + 1); if (nx) nx.locked = false; else this.cores[t.team].locked = false;
    } else if (t.kind === 'core') { this.over = foe; this.ev.push({ t: 'over', team: foe }); }
  }
  weakest(team: number) { let b = 1, v = 1e9; for (let l = 0; l < 3; l++) { const s = this.towers.filter(o => o.team === team && o.lane === l && o.alive).reduce((s, o) => s + o.hp + 1500, 0) + (l === 1 ? -1 : 0); if (s < v) { v = s; b = l; } } return b; }
  private march(team: number) { const m = this.minion(team, this.weakest(1 - team), 'lord'); m.kind = 'boss'; m.r = 1.7; }
  private minion(team: number, lane: number, sub: string) {
    const p = PATHS[lane], s = team ? p[p.length - 1] : p[0], u = new Unit('minion', team, s[0] + (this.R() - .5) * 3, s[1] + (this.R() - .5) * 3), g = this.t / 60, sup = !this.towers.some(o => o.team !== team && o.lane === lane && o.tier === 3 && o.alive) ? 1.45 : 1; u.lane = lane; u.sub = sub; u.beat = this.tick; u.ms = 3.7; u.r = .5;
    if (sub === 'melee') { u.max = 430 + g * 48; u.atk = 24 + g * 3.2; u.range = 1.5; } else if (sub === 'ranged') { u.max = 300 + g * 34; u.atk = 32 + g * 4; u.range = 6; } else if (sub === 'siege') { u.max = 800 + g * 80; u.atk = 46 + g * 5.5; u.range = 6.6; u.r = .7; } else { u.max = 5200 + g * 260; u.atk = 210 + g * 10; u.range = 4.2; u.ms = 3.4; u.def = 45; }
    u.max *= sup; u.atk *= sup; u.hp = u.max; u.as = .9; this.units.push(u); return u;
  }
  private spawns() {
    if (this.t >= this.nextWave) { this.wave++; this.nextWave += 27; for (let l = 0; l < 3; l++) for (const tm of [0, 1]) (['melee', 'melee', 'melee', 'ranged', ...(this.wave % 3 === 0 ? ['siege'] : [])]).forEach((s, i) => this.spawnQ.push({ at: this.t + i * .55, f: () => this.minion(tm, l, s) })); }
    for (let i = this.spawnQ.length - 1; i >= 0; i--) if (this.spawnQ[i].at <= this.t) { const s = this.spawnQ.splice(i, 1)[0]; s.f(); }
    const g = this.t / 60; for (const c of this.camps) if (!c.u && this.t >= c.at) { const u = new Unit('camp', 2, c.p[0], c.p[1]), big = c.kind !== 'small'; u.sub = c.kind; u.max = u.hp = (big ? 1150 : 780) + g * (big ? 130 : 90); u.atk = (big ? 62 : 46) + g * 6; u.range = 2.4; u.as = .8; u.ms = 5; u.r = big ? 1.1 : .9; u.home = c.p; u.dir = c.side ? 2.4 : -.8; this.units.push(u); c.u = u; }
    if (!this.boss && this.t >= this.bossAt) { const lord = this.bossKind === 'lord', p = lord ? PIT.lord : PIT.turtle, u = new Unit('boss', 2, p[0], p[1]); u.sub = this.bossKind; u.max = u.hp = lord ? 7600 + g * 330 : 3600 + g * 420; u.atk = lord ? 230 : 130 + g * 8; u.range = 4; u.as = .75; u.ms = 4.5; u.r = 2.2; u.def = 30; u.home = p; u.dir = -.785; this.units.push(u); this.boss = u; this.say(lord ? 'GIGACHAD TITAN CHEGOU' : 'SIGMA CRAB NO RIO', 2); }
  }
  private vision() {
    const br = 15 - this.night * 4.5; for (const u of this.units) { if (!u.alive) continue; u.bush = u.kind === 'hero' || u.kind === 'minion' ? BUSHES.findIndex(b => hyp(u.x - b[0], u.z - b[1]) < b[2]) : -1; }
    for (const u of this.units) { if (u.kind === 'tower' || u.kind === 'core' || !u.alive) continue; for (const tm of [0, 1]) { if (u.team === tm) { u.seen[tm] = true; continue; } let s = false; for (const v of this.units) { if (v.team !== tm || !v.alive) continue; const d = dist(u, v), vr = v.kind === 'hero' ? br : v.kind === 'minion' ? br * .6 : 13; if (d > vr) continue; if (u.stealth > 0 && u.reveal <= 0 && !(v.kind === 'tower' && d < 6)) continue; if (u.bush >= 0 && u.reveal <= 0 && v.bush !== u.bush && d > 2.2) continue; s = true; break; } u.seen[tm] = s; } }
  }
  scale(h: Hero, sk: Skill, ult: boolean) { return sk.dmg * (ult ? .5 + h.lvl * .052 : .52 + h.lvl * .055) + (sk.dmg > 0 ? h.pow * (ult ? 1.5 : .72) + (h.atk - 50) * .3 : 0); }
  skillOpen(h: Hero, i: number) { return h.lvl >= [1, 2, 4][i]; }
  ready(h: Hero, i: number) { return h.alive && h.cds[i] <= 0 && this.skillOpen(h, i) && h.stun <= 0 && !h.dash && h.castT <= 0; }
  private boost(u: Unit, h: Hero, sk: Skill) { const k = .55 + h.lvl * .06; if (sk.shield) { u.shield = Math.max(u.shield, sk.shield * k + (h.max - 1000) * .05); u.shT = sk.dur || 3; } if (sk.heal) this.heal(u, sk.heal * k + h.pow * .35); if (sk.ms) { u.msV = sk.ms; u.msT = sk.dur; } if (sk.as) { u.asV = sk.as; u.asT = sk.dur; } if (sk.def) { u.defV = sk.def * k; u.defT = sk.dur; } if (sk.stealth) { u.stealth = sk.stealth; u.reveal = 0; } }
  cast(h: Hero, i: number, tx: number, tz: number): boolean {
    if (!this.ready(h, i) || this.over >= 0) return false; const sk = h.def0.kit[i], ult = i === 2; let dx = tx - h.x, dz = tz - h.z, d = hyp(dx, dz); if (d < .01) { dx = Math.sin(h.dir); dz = Math.cos(h.dir); d = 1; } const ux = dx / d, uz = dz / d, reach = Math.min(d, sk.range), px = h.x + ux * reach, pz = h.z + uz * reach, dir = Math.atan2(ux, uz), dmg = this.scale(h, sk, ult);
    h.cds[i] = sk.cd * (1 - h.cdr) * (ult ? 1 - h.lvl * .012 : 1); h.recall = 0; h.wind = 0; if (sk.type !== 'buff' && sk.type !== 'team') { h.dir = dir; h.reveal = 1.4; h.stealth = 0; } if (sk.type !== 'buff') h.castT = sk.type === 'dash' || sk.type === 'jump' ? 0 : ult ? .28 : .16; this.ev.push({ t: 'cast', id: h.id, i, x: px, z: pz });
    const zone = (o: Partial<Zone>) => this.zones.push({ id: this.sid++, x: h.x, z: h.z, r: sk.radius, t: sk.delay, t0: sk.delay, every: 0, hits: 1, src: h, dmg, sk, shape: 'circ', dir, follow: false, ult, ...o });
    switch (sk.type) {
      case 'line': case 'pull': for (let n = 0; n < sk.count; n++) { const a = dir + (n - (sk.count - 1) / 2) * .13; this.shots.push({ id: this.sid++, x: h.x + Math.sin(a) * .8, z: h.z + Math.cos(a) * .8, vx: Math.sin(a) * sk.speed, vz: Math.cos(a) * sk.speed, r: sk.radius, life: sk.range / sk.speed, src: h, dmg: dmg / sk.count * (sk.count > 1 ? 1.2 : 1), sk, to: null, hit: new Set(), crit: false, ult, speed: sk.speed }); } break;
      case 'circ': zone({ x: px, z: pz }); break;
      case 'rain': zone({ x: px, z: pz, hits: sk.hits, every: sk.dur / sk.hits, dmg: dmg / sk.hits }); break;
      case 'nova': zone({ follow: true }); break;
      case 'cone': zone({ shape: 'cone', r: sk.range, t: .12, t0: .12, follow: true }); break;
      case 'ray': zone({ shape: 'ray' }); break;
      case 'dash': case 'jump': { const v = sk.type === 'jump' ? Math.max(8, reach / .45) : 21, land = sk.type === 'jump'; h.dash = { vx: ux * (land ? reach / .45 : v), vz: uz * (land ? reach / .45 : v), t: land ? .45 : Math.max(.12, (sk.range) / v), dmg, sk, hit: new Set(), land, ult }; break; }
      case 'team': for (const a of this.heroes) if (a.team === h.team && a.alive && dist(a, h) < sk.radius) this.boost(a, h, sk); if (sk.dmg) zone({ follow: true, t: .3, t0: .3 }); else this.ev.push({ t: 'boom', x: h.x, z: h.z, r: sk.radius, id: h.id, ult }); break;
      case 'buff': this.boost(h, h, sk); break;
    }
    if (sk.type !== 'buff' && sk.type !== 'team') this.boost(h, h, sk); return true;
  }
  private strike(src: Unit, t: Unit, dmg: number, sk: Skill, ox: number, oz: number) {
    this.hurt(src, t, dmg, true); if (!t.alive || t.kind === 'tower' || t.kind === 'core') return; const k = t.kind === 'boss' ? 0 : 1; if (sk.stun * k) t.stun = Math.max(t.stun, sk.stun); if (sk.slow * k) { t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, sk.slow); t.slowT = Math.max(t.slowT, sk.slowT); }
    if (k && (sk.knock || sk.type === 'pull')) { const d = hyp(t.x - ox, t.z - oz) || 1, m = sk.type === 'pull' ? -(d - 1.6) : sk.knock; t.pushT = .22; t.pvx = (t.x - ox) / d * m / .22; t.pvz = (t.z - oz) / d * m / .22; t.dash = null; }
    if (t instanceof Hero && (sk.stun || sk.knock)) t.recall = 0;
  }
  useSpell(h: Hero, tx: number, tz: number) {
    if (!h.alive || h.spellCd > 0 || h.stun > 0 || this.over >= 0) return false; const x = h.x, z = h.z; let dx = tx - x, dz = tz - z; const d = hyp(dx, dz) || 1;
    if (h.spell === 'flicker') { const m = Math.min(5.5, Math.max(2, d)); h.x += dx / d * m; h.z += dz / d * m; collide(h, .5); h.px = h.x; h.pz = h.z; h.path = []; h.gx = 1e9; }
    else if (h.spell === 'retribution') { const t = this.units.filter(u => u.alive && u.team !== h.team && (u.kind === 'camp' || u.kind === 'minion' || u.kind === 'boss') && dist(u, h) < 6 + u.r).sort((a, b) => b.max - a.max)[0]; if (!t) return false; dx = t.x; dz = t.z; this.hurt(h, t, (480 + h.lvl * 75) / 1.3, true); }
    else { const t = this.heroes.filter(u => u.alive && u.team !== h.team && u.seen[h.team] && dist(u, h) < 6).sort((a, b) => a.hp - b.hp)[0]; if (!t) return false; dx = t.x; dz = t.z; this.hurt(h, t, 90 + h.lvl * 16 + (t.max - t.hp) * .17, true); }
    h.spellCd = SPELLS[h.spell].cd; h.recall = 0; this.ev.push({ t: 'spell', id: h.id, s: h.spell, x, z, x2: h.spell === 'flicker' ? h.x : dx, z2: h.spell === 'flicker' ? h.z : dz }); return true;
  }
  useRegen(h: Hero) { if (!h.alive || h.regenCd > 0) return false; h.regenCd = 55; h.regenT = 5; this.ev.push({ t: 'spell', id: h.id, s: 'regen', x: h.x, z: h.z, x2: h.x, z2: h.z }); return true; }
  startRecall(h: Hero) { if (!h.alive || h.stun > 0 || h.recall > 0) return false; h.recall = 6; h.wish = null; h.path = []; return true; }
  nextItem(h: Hero) { const b = BUILDS[h.role], own = [...h.items]; for (const i of b) { const k = own.indexOf(i); if (k < 0) return i; own.splice(k, 1); } return null; }
  buy(h: Hero, id: string) { const t = ITEMS[id]; if (!t || h.gold < t.cost || h.items.length >= 6 || (id === 'tenis' && h.items.includes(id))) return false; h.gold -= t.cost; h.items.push(id); this.stats(h); this.ev.push({ t: 'buy', id: h.id, item: id }); return true; }
  sell(h: Hero, slot: number) { const id = h.items[slot]; if (!id) return false; h.items.splice(slot, 1); h.gold += ITEMS[id].cost * .6; this.stats(h); return true; }
  moveTo(u: Unit, x: number, z: number) { if (hyp(u.gx - x, u.gz - z) < 1.2 && u.path.length && u.repath > this.t) return; u.gx = x; u.gz = z; u.path = findPath(u.x, u.z, x, z); u.pi = 0; u.repath = this.t + 1.6; }
  halt(u: Unit) { u.path = []; u.gx = 1e9; }
  /** Best thing to hit from here: heroes first, then nearly dead minions, then whatever is closest. */
  pick(h: Hero, r = h.range + .4): Unit | null { let b: Unit | null = null, v = -1e9; for (const u of this.units) { if (!this.hostile(h, u) || !this.canSee(h.team, u)) continue; const d = dist(h, u) - u.r; if (d > r) continue; const s = (u.kind === 'hero' ? 60 - u.hp / u.max * 30 : u.kind === 'minion' ? 20 - Math.min(18, u.hp / 40) : u.kind === 'core' ? 45 : u.kind === 'tower' ? 26 : 12) - d * 1.5 + (u === h.tgt ? 3 : 0); if (s > v) { v = s; b = u; } } return b; }
  private step(u: Unit, vx: number, vz: number) { const l = hyp(vx, vz); if (l < .001) return; const v = this.speed(u) * TICK; u.x += vx / l * v; u.z += vz / l * v; u.dir = Math.atan2(vx, vz); u.moving = true; }
  private follow(u: Unit) { if (!u.path.length) return; const x = u.path[u.pi * 2], z = u.path[u.pi * 2 + 1], dx = x - u.x, dz = z - u.z; if (hyp(dx, dz) < (u.pi * 2 + 2 >= u.path.length ? .35 : .7)) { if (++u.pi * 2 >= u.path.length) this.halt(u); return; } this.step(u, dx, dz); }
  private inRange(u: Unit, t: Unit, m = 0) { return dist(u, t) - t.r <= u.range + m; }
  private fire(u: Unit, t: Unit) {
    const h = u instanceof Hero ? u : null, crit = !!h && this.R() < h.crit, dmg = u.atk * (crit ? 1.75 : 1); if (u.range > 3.5) { this.shots.push({ id: this.sid++, x: u.x, z: u.z, vx: 0, vz: 0, r: .3, life: 3, src: u, dmg, sk: null, to: t, hit: new Set(), crit, ult: false, speed: u.kind === 'tower' || u.kind === 'core' ? 20 : 19 }); } else this.land(u, t, dmg, crit);
  }
  private land(u: Unit, t: Unit, dmg: number, crit: boolean) {
    if (u.kind === 'tower' || u.kind === 'core') { if (t.kind === 'hero') { if (u.heatId !== t.id) { u.heat = 0; u.heatId = t.id; } dmg *= 1 + u.heat * .3; u.heat = Math.min(5, u.heat + 1); } else u.heat = 0; }
    this.hurt(u, t, dmg, false, crit); if (u instanceof Hero) { if (u.double > 0 && t.alive && t.kind !== 'tower' && t.kind !== 'core' && t.kind !== 'boss') { t.slowV = .15; t.slowT = Math.max(t.slowT, .8); } if (u.clan === 'Musichini' && ++u.combo % 4 === 0) { for (const o of this.enemies(u, 2.6, t.x, t.z)) if (o.kind !== 'tower' && o.kind !== 'core') this.hurt(u, o, u.atk * .5, true); this.ev.push({ t: 'boom', x: t.x, z: t.z, r: 2.6, id: u.id, ult: false }); } }
  }
  private combat(u: Unit, t: Unit | null) {
    if (u.wind > 0) { u.wind -= TICK; if (u.wind <= 0 && u.tgt?.alive && this.inRange(u, u.tgt, 1.6)) this.fire(u, u.tgt); return true; }
    if (!t || !t.alive || t.locked) return false; if (!this.inRange(u, t)) return false; u.dir = u.kind === 'tower' || u.kind === 'core' ? u.dir : Math.atan2(t.x - u.x, t.z - u.z); if (u.cd > 0) return true; u.tgt = t; u.cd = 1 / (u.as * (1 + (u.asT > 0 ? u.asV : 0))); u.wind = Math.min(.16, u.cd * .35); u.reveal = 1.4; if (u.stealth > 0) u.stealth = 0; if (u instanceof Hero) u.recall = 0; this.ev.push({ t: 'atk', id: u.id, to: t.id }); return true;
  }
  private hero(h: Hero) {
    for (let i = 0; i < 3; i++) if (h.cds[i] > 0) h.cds[i] -= TICK; if (h.spellCd > 0) h.spellCd -= TICK; if (h.regenCd > 0) h.regenCd -= TICK; if (h.multiT > 0) h.multiT -= TICK; if (h.hyper > 0 && (h.hyper -= TICK) <= 0) this.stats(h); if (h.double > 0) h.double -= TICK; h.gold += 2.4 * TICK; h.earned += 2.4 * TICK; h.xp += (this.t > 20 ? 1.1 : 0) * TICK; this.gain(h, 0, 0);
    if (!h.alive) { h.respawn -= TICK; if (h.respawn <= 0) { h.alive = true; this.place(h); h.hp = h.max; h.stun = h.slowT = h.castT = h.cd = h.wind = 0; h.path = []; } return; }
    const f = SPAWN[h.team], fd = hyp(h.x - f[0], h.z - f[1]); if (fd < 8.5) h.hp = Math.min(h.max, h.hp + h.max * .16 * TICK); else if (hyp(h.x - SPAWN[1 - h.team][0], h.z - SPAWN[1 - h.team][1]) < 8.5) this.hurt(this.cores[1 - h.team].alive ? this.cores[1 - h.team] : null, h, 900 * TICK, true);
    h.hp = Math.min(h.max, h.hp + ((h.combat > 0 ? .002 : .009) * h.max + h.hpr + (h.hyper > 0 ? 6 : 0) + (h.clan === 'Oceanini' && inRiver(h.x, h.z) ? h.max * .006 : 0) + (h.regenT > 0 ? h.max * .055 : 0)) * TICK); if (h.regenT > 0) h.regenT -= TICK; if (h.clan === 'Robotini' && h.combat <= 0 && h.shield < h.max * .1) { h.shield = h.max * .1; h.shT = 9; }
    if (h.stun > 0 || h.castT > 0) { h.wind = 0; return; } if (h.wind > 0) { this.combat(h, h.tgt); return; }
    if (h.mx || h.mz) { h.recall = 0; this.halt(h); h.wish = null; const t = h.hold ? this.pick(h) : null; if (t && h.cd <= 0) { this.combat(h, t); return; } this.step(h, h.mx, h.mz); return; }
    if (h.recall > 0) { h.recall -= TICK; if (h.recall <= 0) { this.place(h); this.halt(h); this.ev.push({ t: 'spell', id: h.id, s: 'recall', x: h.x, z: h.z, x2: h.x, z2: h.z }); } return; }
    let t = h.wish; if (t && (!t.alive || t.locked || !this.canSee(h.team, t))) t = h.wish = null; if (!t && h.hold) { t = this.pick(h) ?? this.pick(h, h.range + 4); if (t && !this.inRange(h, t)) { this.step(h, t.x - h.x, t.z - h.z); return; } }
    if (t) { if (this.inRange(h, t)) { if (h.cd <= 0 || !h.path.length) { this.combat(h, t); return; } } else if (h.chase) { this.moveTo(h, t.x, t.z); this.follow(h); return; } } this.follow(h);
  }
  private minionAI(u: Unit) {
    if (u.stun > 0) return; if ((this.tick + u.beat) % 8 === 0 || (u.tgt && !u.tgt.alive)) { let b: Unit | null = null, v = 1e9; const rr = Math.max(u.range + 1, 6.5); for (const o of this.units) { if (o.team === u.team || o.team === 2 || !o.alive || o.locked || !this.canSee(u.team, o)) continue; const d = dist(u, o) - o.r; if (d > rr + (o.kind === 'tower' ? 1 : 0)) continue; const s = d + (o.kind === 'hero' ? (o.aggro > 0 ? 1 : 6) : o.kind === 'tower' ? 3 : 0); if (s < v) { v = s; b = o; } } u.tgt = b; }
    if (this.combat(u, u.tgt)) return; if (u.tgt) { this.step(u, u.tgt.x - u.x, u.tgt.z - u.z); return; } const p = u.team ? [...PATHS[u.lane]].reverse() : PATHS[u.lane]; if (u.wp === 0) u.wp = 1; const w = p[Math.min(u.wp, p.length - 1)]; if (hyp(w[0] - u.x, w[1] - u.z) < 3.5 && u.wp < p.length - 1) u.wp++; this.step(u, w[0] - u.x, w[1] - u.z);
  }
  private towerAI(u: Unit) {
    if (u.kind === 'core' && u.locked) return; if (u.tgt && (!u.tgt.alive || dist(u, u.tgt) - u.tgt.r > u.range || !this.canSee(u.team, u.tgt))) u.tgt = null; const diver = this.heroes.find(h => h.team !== u.team && h.alive && h.aggro > 0 && h.seen[u.team] && dist(h, u) - h.r < u.range); if (diver && u.wind <= 0) u.tgt = diver;
    if (!u.tgt) { let v = 1e9; for (const o of this.units) { if (o.team === u.team || o.team === 2 || !o.alive || !this.canSee(u.team, o)) continue; const d = dist(u, o) - o.r; if (d > u.range) continue; const s = d + (o.kind === 'hero' ? 50 : 0); if (s < v) { v = s; u.tgt = o; } } } this.combat(u, u.tgt); u.hp = Math.min(u.max, u.hp + (u.combat <= 0 ? 6 * TICK : 0));
  }
  private beastAI(u: Unit) {
    if (u.stun > 0) return; const hd = hyp(u.x - u.home[0], u.z - u.home[1]); if (u.tgt && (!u.tgt.alive || hd > 9 || dist(u, u.tgt) > 11)) u.tgt = null;
    if (u.sub === 'lord' || u.sub === 'turtle') { if (u.tgt && !this.inRange(u, u.tgt)) { const o = this.heroes.filter(h => h.alive && dist(h, u) < u.range + h.r).sort((a, b) => dist(a, u) - dist(b, u))[0]; if (o) u.tgt = o; } }
    if (u.tgt) { if (!this.combat(u, u.tgt)) this.step(u, u.tgt.x - u.x, u.tgt.z - u.z); } else if (hd > .6) { this.step(u, u.home[0] - u.x, u.home[1] - u.z); u.hp = Math.min(u.max, u.hp + u.max * .12 * TICK); } else if (u.combat <= 0) u.hp = Math.min(u.max, u.hp + u.max * .1 * TICK);
  }
  update() {
    if (this.over >= 0) return; this.tick++; this.t += TICK; this.night = nightAt(this.t); this.spawns(); if (this.tick % 5 === 0) this.vision(); const n = this.units.length, flip = Math.imul(this.tick + this.salt, 0x9E3779B1) >>> 31;
    for (let q = 0; q < n; q++) {
      const u = this.units[flip ? n - 1 - q : q]; u.px = u.x; u.pz = u.z; u.moving = false; if (!u.alive) { if (u instanceof Hero) this.hero(u); continue; }
      if (u.cd > 0) u.cd -= TICK; if (u.combat > 0) u.combat -= TICK; if (u.reveal > 0) u.reveal -= TICK; if (u.aggro > 0) u.aggro -= TICK; if (u.slowT > 0) u.slowT -= TICK; if (u.msT > 0) u.msT -= TICK; if (u.asT > 0) u.asT -= TICK; if (u.defT > 0) u.defT -= TICK; if (u.stealth > 0) u.stealth -= TICK; if (u.castT > 0) u.castT -= TICK; if (u.shT > 0 && (u.shT -= TICK) <= 0) u.shield = 0;
      if (u.pushT > 0) { u.pushT -= TICK; u.x += u.pvx * TICK; u.z += u.pvz * TICK; }
      if (u.dash) { const d = u.dash; u.x += d.vx * TICK; u.z += d.vz * TICK; d.t -= TICK; if (!d.land && d.dmg) for (const o of this.enemies(u, d.sk.radius)) if (!d.hit.has(o.id)) { d.hit.add(o.id); this.strike(u, o, d.dmg, d.sk, u.x, u.z); } if (d.t <= 0) { u.dash = null; if (d.land) { for (const o of this.enemies(u, d.sk.radius)) this.strike(u, o, d.dmg, d.sk, u.x, u.z); this.ev.push({ t: 'boom', x: u.x, z: u.z, r: d.sk.radius, id: u.id, ult: d.ult }); } } }
      else if (u instanceof Hero) this.hero(u); else if (u.kind === 'minion' || (u.kind === 'boss' && u.team < 2)) this.minionAI(u); else if (u.kind === 'tower' || u.kind === 'core') this.towerAI(u); else this.beastAI(u);
      if (u.stun > 0) u.stun -= TICK; if (u.alive && u.kind !== 'tower' && u.kind !== 'core') { collide(u, u.kind === 'hero' ? .55 : .4); for (const b of this.towers) if (b.alive) this.bump(u, b, b.r); this.bump(u, this.cores[0], 3); this.bump(u, this.cores[1], 3); }
    }
    for (let i = 0; i < n; i++) { const a = this.units[i]; if (!a.alive || a.kind === 'tower' || a.kind === 'core') continue; for (let j = i + 1; j < n; j++) { const b = this.units[j]; if (!b.alive || b.kind === 'tower' || b.kind === 'core' || a.dash || b.dash) continue; const dx = b.x - a.x, m = (a.r + b.r) * .85; if (dx > m || dx < -m) continue; const dz = b.z - a.z, d = hyp(dx, dz); if (d < m && d > .001) { const wa = a.kind === 'boss' || a.kind === 'camp' ? 0 : b.kind === 'boss' || b.kind === 'camp' ? 1 : a.kind === b.kind ? .5 : a.kind === 'hero' ? .15 : .85, k = (m - d) / d * .35; a.x -= dx * k * wa; a.z -= dz * k * wa; b.x += dx * k * (1 - wa); b.z += dz * k * (1 - wa); } } }
    this.projectiles(); if (this.tick % 15 === 0) this.units = this.units.filter(u => u.alive || u.kind === 'hero' || u.kind === 'tower' || u.kind === 'core');
  }
  private bump(u: Unit, b: Unit, r: number) { const dx = u.x - b.x, dz = u.z - b.z, m = r + u.r * .7; if (dx > m || dx < -m || dz > m || dz < -m) return; const d = hyp(dx, dz); if (d < m && d > .001) { const k = (m - d) / d, w = b.x > b.z ? k * .25 : -k * .25; u.x += dx * k + dz * w; u.z += dz * k - dx * w; } }
  private projectiles() {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]; s.life -= TICK; let end = s.life <= 0; if (s.to) { const t = s.to, dx = t.x - s.x, dz = t.z - s.z, d = hyp(dx, dz), v = s.speed * TICK; if (!t.alive) end = true; else if (d < v + t.r * .6) { this.land(s.src, t, s.dmg, s.crit); end = true; } else { s.vx = dx / d * s.speed; s.vz = dz / d * s.speed; s.x += dx / d * v; s.z += dz / d * v; } }
      else { s.x += s.vx * TICK; s.z += s.vz * TICK; for (const o of this.units) { if (o.team === s.src.team || !o.alive || o.locked || o.kind === 'tower' || o.kind === 'core' || s.hit.has(o.id) || hyp(o.x - s.x, o.z - s.z) > s.r + o.r) continue; if (s.sk!.type === 'pull' && o.kind === 'boss') continue; s.hit.add(o.id); this.strike(s.src, o, s.dmg * (s.sk!.pierce && s.hit.size > 1 ? .75 : 1), s.sk!, s.src.x, s.src.z); if (!s.sk!.pierce) { end = true; break; } } }
      if (end) { this.shots[i] = this.shots[this.shots.length - 1]; this.shots.pop(); }
    }
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i]; if (z.follow && z.src.alive) { z.x = z.src.x; z.z = z.src.z; } if (z.follow && !z.src.alive) { this.zones.splice(i, 1); continue; } z.t -= TICK; if (z.t > 0) continue;
      for (const o of this.enemies(z.src, z.shape === 'ray' ? z.sk.range : z.r, z.x, z.z)) { const dx = o.x - z.x, dz = o.z - z.z, d = hyp(dx, dz); if (z.shape === 'cone' && d > o.r + .8 && ang(Math.atan2(dx, dz), z.dir) > z.sk.radius + .15) continue; if (z.shape === 'ray') { const a = dx * Math.sin(z.dir) + dz * Math.cos(z.dir), b = Math.abs(dx * Math.cos(z.dir) - dz * Math.sin(z.dir)); if (a < 0 || a > z.sk.range || b > z.sk.radius + o.r) continue; } this.strike(z.src, o, z.dmg, z.sk, z.x, z.z); }
      if (z.shape === 'circ') this.ev.push({ t: 'boom', x: z.x, z: z.z, r: z.r, id: z.src.id, ult: z.ult }); if (--z.hits > 0) z.t = z.t0 = z.every; else this.zones.splice(i, 1);
    }
  }
}
