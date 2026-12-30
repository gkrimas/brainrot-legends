// The whole match, with no rendering: units, combat, skills, objectives, economy, vision and day/night.
// It runs at a fixed tick, so the same code drives the real game and the headless balance matches.
import { sin, cos, atan2 } from './dmath';
import { HERO, type HeroDef, type Role } from '../data/roster50';
import { grown, type Grown } from '../data/grow';
import { rate } from '../data/scaling';
import type { Op, Skill } from '../data/ops';
import { BUILDS, ITEMS, type Rule } from '../data/items';
import { TUNE } from '../data/balance';
import { ghosts, route, strikeOut, toys, type Ghost } from './toys';
import { CAMPS, CORE, PATHS, PIT, SPAWN, TOWERS, grassAt, inRiver, rng, type CampKind, type P, hyp } from '../map/layout';
import { Caster, has, might, sum, type Ctx, type Dash, type On, type Shot, type Tie, type Trap, type Wall, type Zone } from './cast';
import { clear, collide, findPath, ground, setGround } from './nav';
import { los } from './sight';
import { PASSIVES, type Passive } from '../data/passives';
import * as TL from './talent';
import { beast, parry, watch, type Act, type Move } from './beasts';
export type { Ctx, On, Shot, Zone, Wall, Trap, Tie } from './cast';
export const TICK = 1 / 30;
export type Kind = 'hero' | 'minion' | 'tower' | 'core' | 'camp' | 'boss' | 'pet';
export type Spell = 'flicker' | 'retribution' | 'execute' | 'heal' | 'ghost' | 'barrier' | 'cleanse' | 'exhaust';
/** What the battle spells are worth at a hero's level; the numbers go in the texts below as {0}, {1} */
export const WORTH: Record<Spell, ((l: number) => number)[]> = { flicker: [], cleanse: [], retribution: [l => 480 + l * 75, l => 80 + l * 10], execute: [l => 100 + l * 32], heal: [l => 90 + l * 22], ghost: [l => 32 + l], barrier: [l => 130 + l * 26], exhaust: [l => 35 + l, l => 30 + l] };
/** The text of a spell with its numbers: at one level, or from the first to the last */
export const spellText = (s: Spell, lvl = 0) => SPELLS[s].text.replace(/\{(\d)\}/g, (_, i) => { const f = WORTH[s][+i]; return lvl ? String(f(lvl)) : `${f(1)} a ${f(15)}`; }) + (lvl || !WORTH[s].length ? '' : ' Cresce com o seu nível.');
export const SPELLS: Record<Spell, { name: string; cd: number; text: string }> = {
  flicker: { name: 'Flash', cd: 110, text: 'Teleporta 5,5 metros na direção mirada.' },
  retribution: { name: 'Golpear', cd: 35, text: 'Tira {0} de vida de um monstro ou tropa perto e cura {1} em você.' },
  execute: { name: 'Cooked', cd: 75, text: 'Queima {0} de vida do herói mais ferido por perto em 4 s, sem ligar para a defesa, e corta a cura dele.' },
  heal: { name: 'Curar', cd: 95, text: 'Cura {0} em você e no aliado mais ferido, e acelera os dois.' },
  ghost: { name: 'Correria', cd: 85, text: '+{0}% de velocidade por 6 s.' },
  barrier: { name: 'Barreira', cd: 80, text: 'Escudo de {0} por 2,5 s.' },
  cleanse: { name: 'Purificar', cd: 90, text: 'Tira todo controle e deixa você resistente por 3 s.' },
  exhaust: { name: 'Sono de Aula', cd: 85, text: 'O inimigo mais perto fica {0}% mais lento e bate {1}% mais fraco por 3 s.' }
};
/** The usual pair for each role */
export const PAIR: Record<Role, [Spell, Spell]> = { EXP: ['flicker', 'execute'], Mid: ['flicker', 'execute'], Gold: ['flicker', 'heal'], Selva: ['flicker', 'retribution'], Roamer: ['flicker', 'exhaust'] };
export type Ev =
  | { t: 'toy'; k: 'dark' | 'ready' | 'ambush' | 'hop' | 'clip' | 'land' | 'near' | 'lost' | 'grab' | 'stare'; id: number; x: number; z: number; by?: number }
  | { t: 'hit'; id: number; src: number; x: number; z: number; n: number; crit: boolean; skill: boolean } | { t: 'heal'; id: number; n: number } | { t: 'miss'; id: number }
  | { t: 'atk'; id: number; to: number } | { t: 'cast'; id: number; i: number; x: number; z: number; again: boolean } | { t: 'boom'; x: number; z: number; r: number; id: number; ult: boolean; look: string; shape: string; dir: number; ang: number; len: number; anim: string; size: number }
  | { t: 'bolt'; id: number; x: number; z: number; x2: number; z2: number; look: string } | { t: 'mark'; id: number; n: number } | { t: 'snap'; id: number } | { t: 'slam'; id: number; x: number; z: number } | { t: 'use'; id: number; item: string; x: number; z: number }
  | { t: 'beast'; id: number; k: 'start' | 'fire' | 'parry' | 'early' | 'open'; m: Move; name: string; x: number; z: number; r: number; to: number }
  | { t: 'die'; id: number; by: number } | { t: 'gold'; id: number; n: number } | { t: 'lvl'; id: number } | { t: 'buy'; id: number; item: string }
  | { t: 'call'; text: string; team: number; id: number; big: boolean } | { t: 'feed'; a: number; b: number; text: string } | { t: 'spell'; id: number; s: string; x: number; z: number; x2: number; z2: number } | { t: 'over'; team: number };
/** Numbers of the units: each match counts its own, so that every copy of it gives the same unit the same number */
let uid = 1;
export class Unit {
  beat = 0; id = uid++; dir = 0; px: number; pz: number; hp = 1; max = 1; atk = 50; mods: On[] = []; inv = 0; root = 0; mute = 0; fear = 0; charm = 0; sleep = 0; sleepAt = 0; hex = 0; air = 0; ccBy: Unit | null = null; weak = 0; weakT = 0; shred = 0; shredT = 0; cutT = 0; numbT = 0; dots: { v: number; t: number; src: Hero; item?: boolean; n?: number; tag?: string; /** takes exactly this much, whatever the defence */ pure?: boolean }[] = []; marks = new Map<string, { n: number; t: number }>(); hexed = 0; hexBy = -1; slam = 0; slamD = 0; slamBy: Hero | null = null; owner: Hero | null = null; ctx: Ctx | null = null; pet: Extract<Op, { k: 'pet' }> | null = null; life = 0; life0 = 1; look = ''; def = 0; range = 2; as = 1; ms = 0; r = .6; alive = true;
  cd = 0; wind = 0; tgt: Unit | null = null; stun = 0; slowT = 0; slowV = 0; shield = 0; shT = 0; stealth = 0; castT = 0;
  dash: Dash | null = null; /** jungle monsters: current move, time to the next, which one, and how long it stays open to extra damage */ act: Act | null = null; actCd = 2.2; actN = 0; openT = 0;
  seen: [boolean, boolean] = [true, true]; bush = -1; reveal = 0; /** struck a hero a moment ago: walls do not hide it */ spot = 0; combat = 0; aggro = 0; lane = -1; tier = 0; wp = 0; sub = ''; locked = false; home: P = [0, 0]; hitBy = new Map<number, number>(); heat = 0; heatId = 0; pushT = 0; pvx = 0; pvz = 0; moving = false; path: number[] = []; pi = 0; gx = 1e9; gz = 1e9; repath = 0;
  /** walking: where the last step began, its direction and tick; how long nothing gives way; ticks left going round, and by which side */ wx = 0; wz = 0; wdx = 0; wdz = 0; wt = -9; jam = 0; round = 0; side = 1;
  constructor(public kind: Kind, public team: number, public x: number, public z: number) { this.px = x; this.pz = z; }
}
export class Hero extends Unit {
  lvl = 1; xp = 0; gold = 500; earned = 500; aura = 100; kills = 0; deaths = 0; assists = 0; streak = 0; multi = 0; multiT = 0; items: string[] = []; cds = [0, 0, 0, 0]; ranks = [0, 0, 0, 0]; pts = 1; re: ({ t: number; n: number; c: Ctx } | null)[] = [null, null, null, null]; spellCds = [0, 0]; useCd: Record<string, number> = {}; rules = new Set<Rule>(); icd: Record<string, number> = {}; regenT = 0; regenV = 0; elixir = 0; wardCd = 0; wards = 2; pad = { x: 0, z: 0, t: 0, look: '' }; hist: { x: number; z: number; hp: number }[] = []; ten = 0; bladeT = 0; zapN = 0; trio = 0; trioId = 0; pactN = 0; aimT = 0; /** the six items it is after, in order */ build: string[] = []; atkMove = false; stop = false; auto = false; recall = 0; respawn = 0; hyper = 0; double = 0; combo = 0; pow = 0; /** power from items and passives alone; `pow` above is what shields, heals and item effects use, where every stat helps a little */ ap = 0; crit = 0; cdr = 0; ls = 0; pen = 0; hpr = 0; dmgDone = 0; skillDmg = 0; dmgTaken = 0; turretDmg = 0; healed = 0;
  /** pause between jumps, belt underfoot (-1 none), trampoline a bot is heading for; time hidden in grass, first strike ready, pause between those */ hopCd = 0; belt = -1; via = -1; ambT = 0; amb = 0; ambCd = 0;
  mx = 0; mz = 0; hold = false; wish: Unit | null = null; chase = false; bot = true; name: string; /** who is playing it online */ nick = ''; tune: number; first: 'near' | 'low' = 'near'; lastHero: Hero | null = null;
  constructor(public def0: HeroDef, team: number, public slot: number, public spells: [Spell, Spell], public role: Role = def0.role) { super('hero', team, 0, 0); this.name = def0.name; this.pa = { ...PASSIVES[def0.id] }; this.tune = TUNE[def0.id] ?? 1; this.r = .8; }
  /** A skill as it is at the rank this hero has */
  kit(i: number): Grown { return grown(this.def0.kit[i], this.ranks[i]); }
  /** passive: rules, stacks, timer, stored value, attack counter, target, hits on it, charged hits */
  pa: Passive; pn = 0; pt = 0; pv = 0; pc = 0; pid = 0; pk = 0; ph = 0; lx0 = 0; lz0 = 0; size = 1;
  get clan() { return this.def0.clan; }
}
const BASE: Record<Role, { hp: number; hpl: number; atk: number; atkl: number; def: number; defl: number; as: number; ms: number }> = {
  EXP: { hp: 1300, hpl: 128, atk: 62, atkl: 6.2, def: 24, defl: 2.6, as: .92, ms: 5.05 }, Mid: { hp: 1010, hpl: 94, atk: 52, atkl: 3.6, def: 15, defl: 1.7, as: .82, ms: 4.85 },
  Gold: { hp: 990, hpl: 90, atk: 58, atkl: 6.4, def: 14, defl: 1.6, as: .92, ms: 4.85 }, Selva: { hp: 1130, hpl: 108, atk: 64, atkl: 6.4, def: 19, defl: 2.1, as: .95, ms: 5.25 }, Roamer: { hp: 1480, hpl: 150, atk: 52, atkl: 4.2, def: 30, defl: 3.1, as: .82, ms: 5 }
};
export const need = (l: number) => 95 + l * 62;
export const MAXR = [4, 4, 4, 3];
/** Level needed for the next rank: the ultimate opens at 5, 9 and 13 */
export const rankAt = (i: number, r: number) => i === 3 ? 5 + r * 4 : 1 + r * 2;
const DAY = 150, NIGHT = 120, FADE = 14;
/** 0 = full day, 1 = full night */
export const nightAt = (t: number) => { const p = t % (DAY + NIGHT), s = (v: number) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }; return p < DAY ? (t > DAY ? 1 - s(p / FADE) : 0) : s((p - DAY) / FADE); };
const SX = new Float64Array(256), SZ = new Float64Array(256), SR = new Float64Array(256), SW = new Uint8Array(256), SL: Unit[] = [];
const dist = (a: Unit, b: Unit) => hyp(a.x - b.x, a.z - b.z);
const ang = (a: number, b: number) => { let d = (a - b) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return Math.abs(d); };
let current: World | null = null;
export class World {
  /** seconds left of the power cut, and when the next one comes */ lights = 0; lightAt = 200; ghosts: Ghost[] = ghosts();
  /** monsters in the middle of a move */ mon: Unit[] = [];
  t = 0; tick = 0; units: Unit[] = []; heroes: Hero[] = []; towers: Unit[] = []; cores: Unit[] = []; shots: Shot[] = []; zones: Zone[] = []; ev: Ev[] = []; over = -1; score = [0, 0]; R: () => number; wave = 0; nextWave = 3; first = false; boss: Unit | null = null; bossAt = 75; bossKind: 'turtle' | 'lord' = 'turtle'; camps: { kind: CampKind; p: P; at: number; side: number; u: Unit | null }[]; night = 0; quiet = false; private sid = 1; salt = 0; dark = 0; walls: Wall[] = []; traps: Trap[] = []; ties: Tie[] = []; later: { at: number; f: () => void }[] = []; sim = new Caster(this); private spawnQ: { at: number; f: () => void }[] = [];
  constructor(picks: { id: string; team: number; role?: Role; spells?: [Spell, Spell]; build?: string[] }[], seed = 1) {
    if (current) current.next = uid; current = this; uid = 1; setGround(this.floor); this.R = rng(seed); this.salt = Math.floor(this.R() * 1e6); const n = [0, 0];
    for (const p of picks) { const d = HERO[p.id], h = new Hero(d, p.team, n[p.team]++, p.spells ?? [...PAIR[p.role ?? d.role]], p.role ?? d.role); this.place(h); this.stats(h); h.hp = h.max; { const n = Math.floor(this.R() * 3); h.build = p.build?.length ? [...p.build] : BUILDS[h.role][n]; } this.heroes.push(h); this.units.push(h); }
    for (const [team, lane, tier, [x, z]] of TOWERS) { const u = new Unit('tower', team, x, z); u.lane = lane; u.tier = tier; u.max = u.hp = [0, 2700, 3200, 3700][tier]; u.atk = [0, 235, 290, 345][tier]; u.def = 28; u.range = 8.4; u.as = .85; u.r = 1.7; u.locked = tier > 1; this.towers.push(u); this.units.push(u); }
    CORE.forEach(([x, z], i) => { const u = new Unit('core', i, x, z); u.max = u.hp = 5500; u.def = 25; u.atk = 380; u.range = 9; u.as = .8; u.r = 3; u.locked = true; this.cores.push(u); this.units.push(u); }); this.lay();
    this.camps = CAMPS.map(([kind, p, side]) => ({ kind, p, side, at: 5, u: null }));
  }
  private place(h: Hero) { const [x, z] = SPAWN[h.team], a = h.slot * 1.257; const p = sin(a) * 2.6, q = cos(a) * 2.6; h.x = h.px = x + (h.team ? q : p); h.z = h.pz = z + (h.team ? p : q); h.dir = h.team ? -.785 : 2.356; }
  uid() { return this.sid++; }
  private next = 0; private floor = ground([]);
  /** Redraws where one can walk: at the start and when a tower falls */
  private lay() { this.floor = ground([...this.towers.filter(t => t.alive), ...this.cores]); setGround(this.floor); }
  /** Several matches can share this program on the server: puts this one's counters and floor in place. Call before anything that changes the match. */
  enter() { if (current !== this) { if (current) { current.next = uid; } current = this; if (this.next) uid = this.next; setGround(this.floor); } }
  /** Recomputes everything that comes from role, level, items and buffs. */
  stats(h: Hero) {
    const b = BASE[h.role], s = h.def0.baseStats, sum = s.power + s.speed + s.defense, p = s.power / sum * 3 - 1, sp = s.speed / sum * 3 - 1, d = s.defense / sum * 3 - 1, l = h.lvl - 1, k = h.tune, old = h.max; let atk = 0, pow = 0, hp = 0, def = 0, as = 0, ms = 0; h.crit = h.clan === 'Banditini' ? .1 : 0; h.cdr = h.clan === 'Drinkellini' ? .1 : 0; h.ls = 0; h.pen = 0; h.hpr = 0; h.rules.clear(); const g = TL.gains(h, this.night); h.size = 1 + g.size; h.r = .8 * (1 + g.size * .5); h.cdr += g.cdr; h.ls += g.ls; as += g.as; ms += g.ms; pow += g.pow; def += g.def; atk += TL.flat(h);
    for (const i of h.items) { const t = ITEMS[i]; atk += t.atk ?? 0; pow += t.pow ?? 0; hp += t.hp ?? 0; def += t.def ?? 0; as += t.as ?? 0; ms += t.ms ?? 0; h.crit += t.crit ?? 0; h.cdr += t.cdr ?? 0; h.ls += t.ls ?? 0; h.pen += t.pen ?? 0; h.hpr += t.regen ?? 0; if (t.rule) h.rules.add(t.rule); }
    if (h.elixir > 0) { atk += 25; pow += 25; hp += 250; } if (h.hyper > 0) h.cdr += .12; h.cdr = Math.min(.45, h.cdr); h.pen = Math.min(.55, h.pen); h.crit = Math.min(1, h.crit); h.max = Math.round((b.hp + b.hpl * l) * (1 + d * .16) * (.5 + k * .5) * (1 + g.hp) + hp); h.atk = (b.atk + b.atkl * l) * (1 + p * .16) * (1 + g.atk) + atk;
    // shields, heals and item effects take a little from every item, so tanks and fighters never end up with empty ones; what a skill's damage grows with is in data/scaling.ts
    const amp = h.rules.has('amp') ? 1.25 : 1; h.ap = pow * amp; h.pow = (atk * .8 + pow + hp * .06 + def * .55) * amp; h.def = (b.def + b.defl * l) * (1 + d * .2) + def; h.as = Math.min(2.6, b.as * (1 + l * .018 + as)); h.ms = b.ms * (1 + sp * .1) + ms; h.range = (h.def0.ranged ? 6.6 : 2.5) + g.range + g.size * .5; if (old > 1) h.hp = Math.max(1, h.hp + Math.max(0, h.max - old)); h.hp = Math.min(h.hp, h.max);
  }
  say(text: string, team: number, id = 0, big = false) { if (!this.quiet) this.ev.push({ t: 'call', text, team, id, big }); }
  hostile(a: Unit, b: Unit) { return a.team !== b.team && b.alive && !b.locked && b.inv <= 0; }
  /** Cannot act at all */
  out(u: Unit) { return u.stun > 0 || u.sleep > 0 || u.fear > 0 || u.charm > 0; }
  canSee(team: number, u: Unit) { return team > 1 || u.team === team || u.seen[team]; }
  enemies(u: Unit, r: number, x = u.x, z = u.z) { return this.units.filter(o => o.team !== u.team && o.alive && !o.locked && hyp(o.x - x, o.z - z) < r + o.r && !(u.team === 2 && o.team === 2)); }
  speed(u: Unit) { let v = u.ms * Math.max(.05, 1 + sum(u, 'ms')) * (1 - (u.slowT > 0 ? u.slowV : 0)) * (u.hex > 0 ? .55 : 1); if (u instanceof Hero) { if (u.clan === 'Oceanini' && inRiver(u.x, u.z)) v *= 1.18; if (u.clan === 'Banditini' && this.night > .5) v *= 1.08; v += TL.quick(u); if (u.combat <= 0) v *= u.rules.has('roam') ? 1.15 : 1.06; } return v; }
  defOf(u: Unit) { return Math.max(0, u.def + sum(u, 'def') - (u.shredT > 0 ? u.shred : 0)); }
  reach(u: Unit) { return u.range + sum(u, 'range'); }
  heal(u: Unit, n: number, show = true) { if (!u.alive) return; if (u.cutT > 0) n *= .6; const b = u.hp; u.hp = Math.min(u.max, u.hp + n); if (u instanceof Hero) u.healed += u.hp - b; if (show && u.hp - b > 12) this.ev.push({ t: 'heal', id: u.id, n: Math.round(u.hp - b) }); }
  hurt(src: Unit | null, t: Unit, raw: number, skill = false, crit = false, quietly = false, pure = false): number {
    const given = raw;
    if (!t.alive || t.locked || this.over >= 0 || t.inv > 0) return 0; const h = src instanceof Hero ? src : src?.owner ?? null, building = t.kind === 'tower' || t.kind === 'core'; if (building && (skill || src?.kind === 'pet')) return 0; if (skill && h && t.act?.m === 'parry' && src === h && t.act.t >= t.act.dur - .55) parry(this, h);
    if (src && src.weakT > 0) raw *= 1 - src.weak; if (h && src === h && h.amb > 0 && !quietly) raw *= strikeOut(this, h, t); if (h) {
      raw *= (1 + Math.min(.16, Math.max(0, h.aura - 100) / 100 * (h.clan === 'Cosmicini' ? .013 : .01))) * h.tune * (1 + h.pactN); if (h.clan === 'Animalini') raw *= 1 + Math.min(.09, .03 * this.heroes.filter(a => a !== h && a.team === h.team && a.alive && dist(a, h) < 10).length); if (h.double > 0 && !skill) raw *= 1.12; raw = TL.deal(this, h, t, raw, skill);
      if (building) { if (h.clan === 'Bombardini') raw *= 1.2; if (!this.units.some(m => m.team === h.team && m.alive && (m.kind === 'minion' || m.kind === 'boss') && dist(m, t) < 11)) raw *= .3; } if (t.kind === 'minion') raw *= skill ? .9 : 1.25; if (t.kind === 'camp' || t.kind === 'boss') raw *= (t.openT > 0 ? 1.35 : 1) * (h.role === 'Selva' ? 1.3 : 1) * (h.rules.has('jungle') ? 1.2 : 1);
      if (h.rules.size && !building) { if (h.rules.has('giant') && t.max > h.max) raw *= 1 + Math.min(.18, (t.max / h.max - 1) * .35); if (h.rules.has('first') && t.hp > t.max * .8) raw *= 1.15; if (h.rules.has('cut')) t.cutT = 3; } if (t.hexed > this.t && t.hexBy === h.team) raw *= 1.1;
    }
    if (src && (src.kind === 'tower' || src.kind === 'core') && (t.kind === 'minion' || t.kind === 'pet')) raw = Math.max(raw, t.max * .36);
    if (t instanceof Hero && src && !quietly) { raw = TL.take(this, src, t, raw, skill); if (raw < 0) { this.ev.push({ t: 'miss', id: t.id }); src.combat = 4; return 0; } }
    let tank = 1; for (const m of t.mods) if (m.m.tank) tank *= 1 - m.m.tank; if (t instanceof Hero && !skill && src && src.kind !== 'tower' && src.kind !== 'core' && t.rules.has('soak')) tank *= .87;
    const df = this.defOf(t) * (1 - (h?.pen ?? 0)); let n = pure ? given : raw * 100 / (100 + df) * Math.max(.25, tank); const dealt = Math.min(n, t.hp + t.shield); if (t.shield > 0) { const a = Math.min(t.shield, n); t.shield -= a; n -= a; } t.hp -= n; if (!quietly && t.sleep > 0 && this.t > t.sleepAt) t.sleep = 0;
    if (h && t.kind === 'hero' && t.alive && t.hp > 0 && t.hp < t.max * .06 && h.rules.has('end')) t.hp = 0;
    if (src) {
      if (!quietly) { src.combat = 4; src.reveal = 1.4; if (t.kind === 'hero') src.spot = 1.4; if (src.stealth > 0) src.stealth = 0; } if (h) { h.combat = 4; if (t.kind === 'hero') { h.dmgDone += dealt; h.aggro = 2.5; t.hitBy.set(h.id, this.t); if (skill) h.skillDmg += dealt; } else if (building) h.turretDmg += dealt; else t.hitBy.set(h.id, this.t); const ls = h.ls + sum(h, 'steal'); if (ls && !building && !quietly) this.heal(h, dealt * ls * (skill ? .4 : 1), false); }
      this.ev.push({ t: 'hit', id: t.id, src: src.id, x: t.x, z: t.z, n: Math.round(dealt), crit, skill });
    }
    if (!quietly && src && src !== t && src.kind !== 'tower' && src.kind !== 'core' && src.alive) { const rf = sum(t, 'reflect'); if (rf) this.hurt(t, src, dealt * rf, true, false, true); if (!skill && t instanceof Hero && t.rules.has('thorns') && src.kind === 'hero') { this.hurt(t, src, 18 + this.defOf(t) * .18, true, false, true); src.cutT = 3; } }
    if (t instanceof Hero && t.hp > 0 && t.hp < t.max * .3 && t.rules.has('save') && !(t.icd.save > this.t)) { t.icd.save = this.t + 60; t.shield = Math.max(t.shield, 250 + t.lvl * 28); t.shT = 4; this.ev.push({ t: 'use', id: t.id, item: 'save', x: t.x, z: t.z }); }
    if (t instanceof Hero && !quietly) TL.hurtBy(this, src, t, dealt, skill); if (t instanceof Hero && t.hp <= 0) { const u = t.mods.find(m => m.m.undying); if (u) { if (u.m.rise) { t.mods.splice(t.mods.indexOf(u), 1); this.rise(t, .5); } else t.hp = 1; } else if (t.rules.has('rise') && !(t.icd.rise > this.t)) { t.icd.rise = this.t + 240; this.rise(t, .45); } else TL.saved(this, t); }
    t.combat = 4; if (t instanceof Hero) { t.dmgTaken += dealt; if (t.recall > 0) t.recall = 0; if (t.regenT > 0 && h) t.regenT = 0; } if ((t.kind === 'camp' || (t.kind === 'boss' && t.team === 2)) && src && src.team !== 2) t.tgt = t.tgt?.alive ? t.tgt : src; if (t.hp <= 0) this.die(t, src?.owner ?? src); return dealt;
  }
  /** Falls, lies there for a moment and gets back up */
  rise(h: Hero, k: number) { h.hp = 1; h.stun = 1.6; h.inv = 1.6; h.dots = []; h.dash = null; this.ev.push({ t: 'use', id: h.id, item: 'rise', x: h.x, z: h.z }); this.later.push({ at: this.t + 1.5, f: () => { if (h.alive) h.hp = Math.max(h.hp, h.max * k); } }); }
  /** Item effects that trigger on skill damage */
  procs(h: Hero, t: Unit, c: Ctx) {
    const r = h.rules; if (!r.size || !t.alive) return; if (r.has('burn') && !t.dots.some(d => d.item && d.src === h && d.t > 1.5)) t.dots.push({ v: Math.min(t.kind === 'hero' ? 1e4 : 70, t.max * .04) / 3, t: 3, src: h, item: true }); if (r.has('chill') && t.kind !== 'boss') { t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, .25); t.slowT = Math.max(t.slowT, 1); }
    if (r.has('mage') && !(h.icd.mage > this.t)) { h.icd.mage = this.t + 8; for (const o of this.enemies(h, 2.4, t.x, t.z)) this.hurt(h, o, 45 + h.pow * .35, true); this.ev.push({ t: 'boom', x: t.x, z: t.z, r: 2.4, id: h.id, ult: false, look: 'magic', shape: 'circ', dir: 0, ang: 0, len: 0, anim: 'ring', size: 1 }); } void c;
  }
  gain(h: Hero, gold: number, xp: number) { h.gold += gold; h.earned += gold; if (gold >= 20) this.ev.push({ t: 'gold', id: h.id, n: Math.round(gold) }); const avg = this.heroes.reduce((s, o) => s + o.lvl, 0) / this.heroes.length; h.xp += xp * (h.lvl < avg - 1 ? 1.35 : 1); while (h.lvl < 15 && h.xp >= need(h.lvl)) { h.xp -= need(h.lvl); h.lvl++; h.pts++; this.stats(h); if (h.bot || h.auto) this.autoUp(h); this.ev.push({ t: 'lvl', id: h.id }); } }
  addAura(h: Hero, n: number) { h.aura = Math.max(0, Math.round(h.aura + n * (n > 0 && h.clan === 'Cosmicini' ? 1.3 : 1))); }
  private die(t: Unit, src: Unit | null) {
    t.alive = false; t.hp = 0; t.shield = 0; t.dash = null; t.mods = []; t.dots = []; t.marks.clear(); t.stun = t.sleep = t.fear = t.charm = t.hex = t.root = t.mute = t.air = t.weakT = t.shredT = 0; let k = src instanceof Hero ? src : null; if (!k && t.kind === 'hero') { let best = -1; for (const [id, at] of t.hitBy) if (this.t - at < 8 && at > best) { best = at; k = this.heroes.find(h => h.id === id) ?? k; } } this.ev.push({ t: 'die', id: t.id, by: (k ?? src)?.id ?? 0 }); const foe = 1 - t.team;
    if (t.kind === 'pet') { if (t.pet?.boom && t.ctx && t.ctx.h.alive) this.sim.run(t.pet.boom, { ...t.ctx, bx: t.x, bz: t.z }); return; }
    if (k && t.kind === 'camp' && k.rules.has('jungle')) this.heal(k, 60 + k.lvl * 8, false);
    TL.feast(this, t); if (k) TL.lastHit(this, k); if (k && k.clan === 'Foodini') this.heal(k, k.max * .04);
    if (t instanceof Hero) {
      TL.died(this, t); t.deaths++; t.multi = 0; t.respawn = Math.min(18, 3 + t.lvl * .6 + this.t / 60 * .5); const loss = Math.min(60, 20 + t.streak * 10), was = t.streak; this.addAura(t, -loss); t.streak = 0; t.recall = t.regenT = 0; t.re = [null, null, null, null]; t.wish = null; t.mx = t.mz = 0; this.score[foe]++;
      if (k) {
        k.kills++; k.streak++; k.multi = k.multiT > 0 ? k.multi + 1 : 1; k.multiT = 11; const lead = Math.max(-1, Math.min(1, (t.earned - k.earned) / 3500)), g = 200 + Math.min(5, was) * 55 + lead * 70 + (this.first ? 0 : 100); TL.takedown(this, k); this.gain(k, g * (1 + (k.pa.bounty ?? 0)), 55 + t.lvl * 24 * (1 + Math.max(-.4, Math.min(.6, (t.lvl - k.lvl) * .15)))); this.addAura(k, 40 + loss * .5);
        for (const a of this.heroes) if (a !== k && a.team === k.team && ((t.hitBy.has(a.id) && this.t - t.hitBy.get(a.id)! < 8) || (a.alive && dist(a, t) < 11))) { a.assists++; TL.takedown(this, a); this.gain(a, 85, 30 + t.lvl * 13); this.addAura(a, 14); }
        const m = k.multi, txt = !this.first ? 'PRIMEIRO COOKED!' : m >= 5 ? 'SAVAGE!' : m === 4 ? 'MANIAC!' : m === 3 ? 'TRIPLE RIZZ!' : m === 2 ? 'DOUBLE DELULU!' : was >= 3 ? "RATIO'D!" : k.streak === 5 ? 'SIGMA MODE!' : k.streak >= 8 ? 'AURA INFINITA!' : ''; this.first = true; if (txt) this.say(txt, k.team, k.id, m >= 3); this.ev.push({ t: 'feed', a: k.id, b: t.id, text: '' });
      } else this.ev.push({ t: 'feed', a: src?.id ?? 0, b: t.id, text: 'torre' });
      t.hitBy.clear(); if (this.heroes.every(h => h.team !== t.team || !h.alive)) this.say('TIME TODO COOKED!', foe, 0, true);
    } else if (t.kind === 'minion') {
      const base = t.sub === 'siege' ? 92 : t.sub === 'ranged' ? 60 : 68, near = this.heroes.filter(h => h.team === foe && h.alive && dist(h, t) < 13); if (k && !near.includes(k)) near.push(k); const share = near.length ? (1 + (near.length - 1) * .3) / near.length : 0;
      for (const h of near) this.gain(h, base * (1 + this.t / 1500) * (h === k ? 1 : .62) * (h.role === 'Roamer' && near.length > 1 ? .5 : 1) * (near.length > 2 ? .8 : 1), (t.sub === 'siege' ? 44 : 27) * share);
    } else if (t.kind === 'camp') {
      const c = this.camps.find(c => c.u === t)!; c.u = null; c.at = this.t + (c.kind === 'small' ? 35 : 50); if (k) { const big = c.kind !== 'small'; this.gain(k, (big ? 95 : 68) * (1 + this.t / 1500), (big ? 105 : 78) * (k.role === 'Selva' ? 1.1 : .8)); if (c.kind === 'hyper') k.hyper = 70; if (c.kind === 'double') k.double = 70; if (big) { this.addAura(k, 6); this.stats(k); } }
    } else if (t.kind === 'boss') {
      if (t === this.boss) {
        const w = k?.team ?? (src && src.team < 2 ? src.team : 0); this.boss = null;
        if (this.bossKind === 'turtle') { this.say('SIGMA CRAB ABATIDO!', w, k?.id, true); for (const h of this.heroes) if (h.team === w) { this.gain(h, 110, 70); this.addAura(h, 30); if (h.alive) { h.shield = Math.max(h.shield, 260 + h.lvl * 25); h.shT = 25; } } this.bossAt = this.t + 70; if (this.bossAt > 290) { this.bossAt = Math.max(320, this.t + 45); this.bossKind = 'lord'; } }
        else { this.say('GIGACHAD TITAN DO SEU LADO!', w, k?.id, true); for (const h of this.heroes) if (h.team === w) { this.gain(h, 90, 60); this.addAura(h, 40); } this.bossAt = this.t + 90; this.spawnQ.push({ at: this.t + 4, f: () => this.march(w) }); }
      }
    } else if (t.kind === 'tower') {
      for (const h of this.heroes) if (h.team === foe) { this.gain(h, 110 + t.tier * 15, 30); this.addAura(h, 10); } if (k) this.gain(k, 110, 0); this.say('TORRE COOKED!', foe, k?.id ?? 0); this.ev.push({ t: 'feed', a: k?.id ?? src?.id ?? 0, b: t.id, text: 'torre' });
      this.lay(); const nx = this.towers.find(o => o.team === t.team && o.lane === t.lane && o.tier === t.tier + 1); if (nx) nx.locked = false; else this.cores[t.team].locked = false;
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
    if (this.t >= this.nextWave) { this.wave++; this.nextWave += 20; for (let l = 0; l < 3; l++) for (const tm of [0, 1]) (['melee', 'melee', 'melee', 'ranged', ...(this.wave % 3 === 0 ? ['siege'] : [])]).forEach((s, i) => this.spawnQ.push({ at: this.t + i * .55, f: () => this.minion(tm, l, s) })); }
    for (let i = this.spawnQ.length - 1; i >= 0; i--) if (this.spawnQ[i].at <= this.t) { const s = this.spawnQ.splice(i, 1)[0]; s.f(); }
    const g = this.t / 60; for (const c of this.camps) if (!c.u && this.t >= c.at) { const u = new Unit('camp', 2, c.p[0], c.p[1]), big = c.kind !== 'small'; u.sub = c.kind; u.max = u.hp = (big ? 1150 : 780) + g * (big ? 130 : 90); u.atk = (big ? 62 : 46) + g * 6; u.range = 2.4; u.as = .8; u.ms = 5; u.r = big ? 1.1 : .9; u.home = c.p; u.dir = c.side ? 2.4 : -.8; this.units.push(u); c.u = u; }
    if (!this.boss && this.t >= this.bossAt) { const lord = this.bossKind === 'lord', p = lord ? PIT.lord : PIT.turtle, u = new Unit('boss', 2, p[0], p[1]); u.sub = this.bossKind; u.max = u.hp = lord ? 7600 + g * 330 : 3600 + g * 420; u.atk = lord ? 230 : 130 + g * 8; u.range = 4; u.as = .75; u.ms = 4.5; u.r = 2.2; u.def = 30; u.home = p; u.dir = -.785; this.units.push(u); this.boss = u; this.say(lord ? 'GIGACHAD TITAN CHEGOU' : 'SIGMA CRAB NO RIO', 2); }
  }
  /** How far a hero sees now */
  sight() { return (15 - this.night * 4.5) * (this.lights > 0 ? .68 : 1); }
  /** How far a unit sees, and whether it looks over the walls: only towers and data centres are tall enough */
  eye(u: Unit, br = this.sight()) { return u.kind === 'hero' ? br : u.kind === 'minion' ? br * .6 : u.kind === 'pet' ? u.sub === 'ward' ? 9 : 6 : 13; }
  tall(u: Unit) { return u.kind === 'tower' || u.kind === 'core'; }
  /** Would a team see something `r` wide at this point? For effects on the ground, which hide nobody */
  view(team: number, x: number, z: number, r = 0) { const br = this.sight(); return this.units.some(u => { if (u.team !== team || !u.alive) return false; const d = hyp(u.x - x, u.z - z); return d < r + 2 || d < this.eye(u, br) + r && (this.tall(u) || los(u.x, u.z, x, z)); }); }
  private vision() {
    const br = this.sight(); for (const u of this.units) { if (!u.alive) continue; u.bush = u.kind === 'hero' || u.kind === 'minion' ? grassAt(u.x, u.z) : -1; }
    for (const u of this.units) { if (u.kind === 'tower' || u.kind === 'core' || !u.alive) continue; for (const tm of [0, 1]) { if (u.team === tm) { u.seen[tm] = true; continue; } let s = false; for (const v of this.units) { if (v.team !== tm || !v.alive) continue; const d = dist(u, v), vr = this.eye(v, br); if (d > vr) continue; if (u.stealth > 0 && u.reveal <= 0 && !(v.kind === 'tower' && d < 6)) continue; if (u.bush >= 0 && u.reveal <= 0 && v.bush !== u.bush && d > 2.2) continue; if (u.spot <= 0 && !this.tall(v) && !los(u.x, u.z, v.x, v.z)) continue; s = true; break; } u.seen[tm] = s; } }
  }
  /** Damage of a skill right now: rank, level, items */
  scale(h: Hero, sk: Skill, rank = 1) { const r = Math.max(1, rank) - 1, c = grown(sk, rank).curve; if (!sk.dmg) return 0; const [ra, rp, rl] = rate(h.def0.id, Math.max(0, h.def0.kit.findIndex(k => k.name === sk.name))), bonus = Math.max(0, h.atk - 50) * ra + h.ap * rp + Math.max(0, h.max - 1100) * rl; return sk.ult ? sk.dmg * ((c === 'd' ? .62 + .24 * r : c === 'h' ? .74 + .12 * r : .86) + h.lvl * .01) + bonus * 1.92 * sk.dmg / 650 : sk.dmg * ((c === 'd' ? .6 + .2 * r : c === 'h' ? .7 + .11 * r : .82) + h.lvl * .014) + bonus * sk.dmg / 260; }
  /** Healing or shield a skill gives in this hero's hands, for the tips; the same sums as in cast.ts */
  amount(h: Hero, shield: boolean, v: number, sk: Skill) { const area = !shield && sk.ops.some(o => o.k === 'zone' && !!o.heal); return shield ? v * might(h) + h.pow * .3 + (h.max - 1100) * .06 : area ? v * might(h) + h.pow * .06 : v * might(h) + h.pow * .35; }
  cool(h: Hero, i: number) { const r = Math.max(1, h.ranks[i]) - 1; const k = h.kit(i); return k.cd * (1 - h.cdr) * (1 - r * k.cut); }
  skillOpen(h: Hero, i: number) { return h.ranks[i] > 0; }
  canUp(h: Hero, i: number) { return h.pts > 0 && h.ranks[i] < MAXR[i] && h.lvl >= rankAt(i, h.ranks[i]); }
  up(h: Hero, i: number) { if (!this.canUp(h, i)) return false; h.ranks[i]++; h.pts--; return true; }
  autoUp(h: Hero) { let g = 0; while (h.pts > 0 && g++ < 20) { if (this.up(h, 3)) continue; const none = [0, 1, 2].find(i => !h.ranks[i] && this.canUp(h, i)); if (none !== undefined) { this.up(h, none); continue; } if (![0, 1, 2].some(i => this.up(h, i))) break; } }
  ready(h: Hero, i: number) { return h.alive && (h.cds[i] <= 0 || !!h.re[i]) && h.ranks[i] > 0 && !this.out(h) && h.mute <= 0 && h.hex <= 0 && !h.dash && h.castT <= 0 && !(h.root > 0 && h.def0.kit[i].ops.some(o => o.k === 'dash')); }
  /** Enemy a locked skill would take: the one nearest the aim that is in reach */
  lock(h: Hero, far: number, x: number, z: number): Unit | null { let b: Unit | null = null, v = 1e9; for (const u of this.units) { if (!this.hostile(h, u) || u.kind === 'tower' || u.kind === 'core' || !this.canSee(h.team, u) || dist(h, u) - u.r > far + .6) continue; const d = hyp(u.x - x, u.z - z) - (u.kind === 'hero' ? 4 : 0); if (d < v) { v = d; b = u; } } return b; }
  cast(h: Hero, i: number, tx: number, tz: number): boolean {
    if (!this.ready(h, i) || this.over >= 0) return false; const sk = h.kit(i), re = h.re[i]; let dx = tx - h.x, dz = tz - h.z, d = hyp(dx, dz); let foe: Unit | null = null; if (sk.aim === 'foe') { foe = this.lock(h, sk.far, tx, tz); if (!foe) return false; dx = foe.x - h.x; dz = foe.z - h.z; d = hyp(dx, dz); } if (d < .01) { dx = sin(h.dir); dz = cos(h.dir); d = 1; }
    const ux = dx / d, uz = dz / d, reach = sk.far ? Math.min(d, sk.far) : 0, dir = atan2(ux, uz), c: Ctx = { h, i, sk, dmg: this.scale(h, sk, h.ranks[i]), ult: sk.ult, dir, ox: h.x, oz: h.z, ax: h.x + ux * reach, az: h.z + uz * reach, foe };
    if (re) { re.n--; if (re.n <= 0) h.re[i] = null; else re.t = sk.re!.win; } else { h.cds[i] = this.cool(h, i); if (sk.re) h.re[i] = { t: sk.re.win, n: sk.re.n, c }; if (i === 3 && h.rules.has('ult')) h.cds[3] *= .8; }
    h.recall = 0; h.wind = 0; if (h.rules.has('blade')) h.bladeT = 6; const quiet = sk.aim === 'self'; if (!quiet) h.dir = dir; if (!sk.ops.some(o => o.k === 'self' && o.stealth)) { h.stealth = 0; if (sk.dmg) h.reveal = 1.4; } const act = sk.ops[0].k; h.castT = act === 'dash' || act === 'self' || sk.pose === 'dash' || sk.pose === 'jump' ? 0 : sk.ult ? .28 : .16;
    this.ev.push({ t: 'cast', id: h.id, i, x: c.ax, z: c.az, again: !!re }); this.sim.run(re && sk.re!.ops ? sk.re!.ops : sk.ops, c); TL.casted(this, h, !!re, () => { if (sk.ops.some(o => o.k === 'dash' && o.mode === 'blink')) return; this.ev.push({ t: 'cast', id: h.id, i, x: c.ax, z: c.az, again: true }); this.sim.run(sk.ops, { ...c, ox: h.x, oz: h.z }); }); return true;
  }
  /** Which slot holds this battle spell, or -1 */
  slotOf(h: Hero, s: Spell) { return h.spells.indexOf(s); }
  useSpell(h: Hero, tx: number, tz: number, slot = 0) {
    const s = h.spells[slot], worth = (i = 0) => WORTH[s][i](h.lvl); if (!h.alive || h.spellCds[slot] > 0 || this.over >= 0 || (this.out(h) && s !== 'cleanse' && s !== 'barrier')) return false; const x = h.x, z = h.z; let dx = tx - x, dz = tz - z; const d = hyp(dx, dz) || 1, foes = () => this.heroes.filter(u => this.hostile(h, u) && u.seen[h.team] && dist(u, h) < 6.5);
    if (s === 'flicker') { if (h.root > 0) return false; const m = Math.min(5.5, Math.max(2, d)); h.x += dx / d * m; h.z += dz / d * m; collide(h, .5); h.px = h.x; h.pz = h.z; h.dash = null; this.halt(h); }
    else if (s === 'retribution') { const t = this.units.filter(u => u.alive && u.team !== h.team && (u.kind === 'camp' || u.kind === 'minion' || u.kind === 'boss') && dist(u, h) < 6 + u.r).sort((a, b) => b.max - a.max)[0]; if (!t) return false; dx = t.x; dz = t.z; this.hurt(h, t, worth(), true, false, false, true); this.heal(h, worth(1)); }
    else if (s === 'execute') { const t = foes().sort((a, b) => a.hp - b.hp)[0]; if (!t) return false; dx = t.x; dz = t.z; t.cutT = 4; t.dots.push({ v: worth() * .2, t: 4, src: h, pure: true }); this.hurt(h, t, worth() * .2, true, false, false, true); }
    else if (s === 'exhaust') { const t = foes().sort((a, b) => dist(a, h) - dist(b, h))[0]; if (!t) return false; dx = t.x; dz = t.z; t.slowV = Math.max(t.slowV, worth() / 100); t.slowT = Math.max(t.slowT, 3); t.weak = worth(1) / 100; t.weakT = 3; }
    else if (s === 'heal') { const a = this.heroes.filter(o => o !== h && o.team === h.team && o.alive && dist(o, h) < 9).sort((p, q) => p.hp / p.max - q.hp / q.max)[0]; for (const o of a ? [h, a] : [h]) { this.heal(o, worth()); this.sim.buff(o, { dur: 1.5, ms: .3 }, null, 1); } }
    else if (s === 'ghost') this.sim.buff(h, { dur: 6, ms: worth() / 100, look: 'speed' }, null, 1); else if (s === 'barrier') { h.shield = Math.max(h.shield, worth()); h.shT = 2.5; } else this.clean(h);
    h.spellCds[slot] = SPELLS[s].cd; h.recall = 0; const self = s === 'heal' || s === 'ghost' || s === 'barrier' || s === 'cleanse', f = s === 'flicker'; this.ev.push({ t: 'spell', id: h.id, s, x, z, x2: f ? h.x : self ? h.x : dx, z2: f ? h.z : self ? h.z : dz }); return true;
  }
  private clean(h: Hero) { h.stun = h.sleep = h.fear = h.charm = h.hex = h.root = h.mute = h.slowT = h.air = 0; h.dots = []; h.ten = .65; this.later.push({ at: this.t + 3, f: () => { h.ten = 0; } }); this.sim.buff(h, { dur: 1.5, ms: .25 }, null, 1); }
  /** Uses the item in a bag slot: potions are spent, the rest go on cooldown */
  useItem(h: Hero, slot: number, tx = h.x, tz = h.z): boolean {
    const id = h.items[slot], it = id && ITEMS[id]; if (!it || !it.use || !h.alive || this.over >= 0 || (h.useCd[id] ?? 0) > 0) return false; if (this.out(h) && it.use !== 'clean') return false; const near = (r: number) => this.heroes.filter(a => a.team === h.team && a.alive && dist(a, h) < r);
    switch (it.use) {
      case 'potion': if (h.regenT > 0 || h.hp >= h.max) return false; h.regenT = 6; h.regenV = (150 + h.max * .08) / 6; h.items.splice(slot, 1); break;
      case 'elixir': h.elixir = 90; h.items.splice(slot, 1); this.stats(h); break;
      case 'stasis': h.inv = 2.5; h.stun = 2.5; h.dots = []; break; case 'clean': this.clean(h); break;
      case 'rush': for (const a of id === 'coroa' ? near(8) : [h]) this.sim.buff(a, { dur: 4, ms: .45, look: 'speed' }, null, 1); break;
      case 'dome': for (const a of near(8)) { a.shield = Math.max(a.shield, 160 + h.lvl * 20); a.shT = 3; } break;
      case 'pray': this.later.push({ at: this.t + 1, f: () => { for (const a of near(8)) this.heal(a, 120 + h.lvl * 16 + h.pow * .3); } }); break;
      case 'dash': { if (h.root > 0 || h.dash) return false; const dx = tx - h.x, dz = tz - h.z, d = hyp(dx, dz) || 1, dir = atan2(dx / d, dz / d); const c: Ctx = { h, i: 0, sk: h.def0.kit[0], dmg: 90 + h.lvl * 8 + h.pow * .35 + h.atk * .3, ult: false, dir, ox: h.x, oz: h.z, ax: tx, az: tz, foe: null }; this.sim.run([{ k: 'dash', far: 4.2, v: 20, r: 0, end: [{ k: 'hit', r: 3, wait: .02, look: 'boom', anim: 'ring' }], look: 'smoke' }], c); break; }
    }
    if (it.cd) h.useCd[id] = it.cd * (1 - h.cdr * .5); this.ev.push({ t: 'use', id: h.id, item: id, x: h.x, z: h.z }); return true;
  }
  ward(h: Hero, tx: number, tz: number) { if (!h.alive || h.wards < 1 || this.out(h)) return false; const dx = tx - h.x, dz = tz - h.z, d = hyp(dx, dz) || 1, m = Math.min(6, d), mine = this.units.filter(u => u.kind === 'pet' && u.sub === 'ward' && u.owner === h && u.alive); if (mine.length > 1) mine[0].life = 0; const u = new Unit('pet', h.team, h.x + dx / d * m, h.z + dz / d * m); collide(u, .3); u.px = u.x; u.pz = u.z; u.sub = 'ward'; u.owner = h; u.look = 'ward'; u.life = u.life0 = 100; u.max = u.hp = 3; u.r = .4; u.stealth = 1e9; this.units.push(u); h.wards--; return true; }
  startRecall(h: Hero) { if (!h.alive || this.out(h) || h.recall > 0) return false; h.recall = 4; h.wish = null; h.path = []; return true; }
  /** Price after discounting the parts already in the bag; `used` are the slots that would be spent */
  price(h: Hero, id: string): { cost: number; used: number[] } { const used: number[] = [], walk = (q: string): number => { const it = ITEMS[q]; let c = it.cost; for (const f of it.from) { const k = h.items.findIndex((o, i) => o === f && !used.includes(i)); if (k >= 0) { used.push(k); c -= ITEMS[f].cost; } else c -= ITEMS[f].cost - walk(f); } return c; }; const cost = walk(id); return { cost, used }; }
  /** Why an item cannot be bought, or '' */
  why(h: Hero, id: string): string { const t = ITEMS[id]; if (!t) return '?'; const p = this.price(h, id); if (t.boots && h.items.some((o, i) => ITEMS[o].boots && !p.used.includes(i))) return 'Já tem um calçado'; if (t.tier === 3 && h.items.includes(id)) return 'Já tem esse'; if (h.items.length - p.used.length >= 6) return 'Mochila cheia'; if (h.gold < p.cost) return 'Falta ouro'; return ''; }
  buy(h: Hero, id: string) { if (this.why(h, id)) return false; const p = this.price(h, id); h.gold -= p.cost; h.items = h.items.filter((_, i) => !p.used.includes(i)); h.items.push(id); this.stats(h); this.ev.push({ t: 'buy', id: h.id, item: id }); return true; }
  sell(h: Hero, slot: number) { const id = h.items[slot]; if (!id) return false; h.items.splice(slot, 1); h.gold += Math.round(ITEMS[id].cost * .7); this.stats(h); return true; }
  /** Next legendary of the recommended route */
  goal(h: Hero): string | null { const b = h.build; for (const i of b) if (!h.items.includes(i)) return i; return null; }
  /** What to buy next: the goal itself, or the best part of it that fits the purse */
  nextItem(h: Hero, gold = h.gold): string | null { const g = this.goal(h); if (!g) return null; if (this.price(h, g).cost <= gold) return g; const miss: string[] = [], own = [...h.items], walk = (q: string) => { for (const f of ITEMS[q].from) { const k = own.indexOf(f); if (k >= 0) own.splice(k, 1); else { miss.push(f); walk(f); } } }; walk(g); const l = miss.filter(m => this.price(h, m).cost <= gold && (h.items.length - this.price(h, m).used.length < 6)).sort((a, b) => ITEMS[b].cost - ITEMS[a].cost); return l[0] ?? null; }
  moveTo(u: Unit, x: number, z: number) { if (u instanceof Hero && u.bot) [x, z] = route(u, x, z); if (hyp(u.gx - x, u.gz - z) < 1.2 && u.path.length && u.repath > this.t) return; u.gx = x; u.gz = z; u.path = findPath(u.x, u.z, x, z); u.pi = 0; u.repath = this.t + 1.6; }
  halt(u: Unit) { u.path = []; u.gx = 1e9; }
  /** Best thing to hit from here: heroes first, then nearly dead minions, then whatever is closest. */
  pick(h: Hero, r = this.reach(h) + .4): Unit | null { let b: Unit | null = null, v = -1e9; for (const u of this.units) { if (!this.hostile(h, u) || !this.canSee(h.team, u)) continue; const d = dist(h, u) - u.r; if (d > r) continue; const s = (u.kind === 'hero' ? 60 - u.hp / u.max * 30 : u.kind === 'minion' ? 20 - Math.min(18, u.hp / 40) : u.kind === 'core' ? 45 : u.kind === 'tower' ? 26 : u.kind === 'pet' ? 16 : 12) - d * 1.5 + (u === h.tgt ? 3 : 0); if (s > v) { v = s; b = u; } } return b; }
  private step(u: Unit, vx: number, vz: number) { if (u.root > 0) return; const l = hyp(vx, vz); if (l < .001) return; const v = this.speed(u) * TICK; u.x += vx / l * v; u.z += vz / l * v; u.dir = atan2(vx, vz); u.moving = true; }
  private follow(u: Unit) { if (!u.path.length) return; const x = u.path[u.pi * 2], z = u.path[u.pi * 2 + 1], dx = x - u.x, dz = z - u.z; if (hyp(dx, dz) < (u.pi * 2 + 2 >= u.path.length ? .35 : .7)) { if (++u.pi * 2 >= u.path.length) this.halt(u); return; } this.walk(u, dx, dz); }
  /** One step on the way somewhere. When something that is not on the map gives no way (a monster, a spell wall, a crowd), goes round it, and by the other side if that fails */
  private walk(u: Unit, dx: number, dz: number) {
    const l = hyp(dx, dz); if (l < .001 || u.root > 0) return; dx /= l; dz /= l; if (u.wt === this.tick - 1) { const f = (u.x - u.wx) * u.wdx + (u.z - u.wz) * u.wdz; u.jam = f < this.speed(u) * TICK * .35 ? u.jam + 1 : Math.max(0, u.jam - 1); } else u.jam = u.round = 0;
    if (u.jam >= 6) { u.jam = 0; const free = (s: number) => clear(u.x, u.z, u.x - dz * s * 1.8, u.z + dx * s * 1.8); if (u.round > 0) u.side = -u.side; else { let b: Unit | null = null, v = 1e9; for (const o of this.units) { if (o === u || !o.alive) continue; const q = dist(o, u) - o.r; if (q < v && q < 1.6 && (o.x - u.x) * dx + (o.z - u.z) * dz > 0) { v = q; b = o; } } u.side = b && (b.x - u.x) * -dz + (b.z - u.z) * dx > 0 ? -1 : b ? 1 : u.id & 1 ? 1 : -1; } if (!free(u.side) && free(-u.side)) u.side = -u.side; u.round = 16; }
    if (u.round > 0) { u.round--; const x = dx * .2 - dz * u.side, z = dz * .2 + dx * u.side, m = hyp(x, z); dx = x / m; dz = z / m; } u.wx = u.x; u.wz = u.z; u.wdx = dx; u.wdz = dz; u.wt = this.tick; this.step(u, dx, dz);
  }
  /** Towards a point that may move, up to `r` from it: straight while nothing is in the way, round walls and towers when there is */
  private toward(u: Unit, x: number, z: number, r = 0) {
    if (u.path.length && u.repath > this.t && hyp(u.gx - x, u.gz - z) < 1.2) { this.follow(u); return; } const dx = x - u.x, dz = z - u.z, d = hyp(dx, dz), far = Math.min(d - r - .9, 9), k = far / (d || 1);
    if (far < .6 || clear(u.x, u.z, u.x + dx * k, u.z + dz * k)) { if (u.path.length) this.halt(u); this.walk(u, dx, dz); return; } u.gx = x; u.gz = z; u.path = findPath(u.x, u.z, u.x + dx * k, u.z + dz * k); u.pi = 0; u.repath = this.t + 1.2; this.follow(u);
  }
  inRange(u: Unit, t: Unit, m = 0) { return dist(u, t) - t.r <= this.reach(u) + m; }
  private fire(u: Unit, t: Unit) {
    const h = u instanceof Hero ? u : null, cx = h ? TL.crit(this, h) : 0, crit = !!cx || !!h && this.R() < h.crit, dmg = u.atk * (1 + sum(u, 'atk')) * (crit ? Math.max(cx, h!.rules.has('crit') ? 2.1 : 1.75) : 1); if (this.reach(u) > 3.7) this.shots.push({ id: this.sid++, x: u.x, z: u.z, vx: 0, vz: 0, r: .3, far: 30, src: u, team: u.team, dmg, to: t, hit: new Set(), crit, speed: u.kind === 'tower' || u.kind === 'core' ? 22 : 19, op: null, c: null, look: u.kind === 'pet' ? u.look : '', age: 0, far0: 30, back: false, hop: 0, lx: 0, lz: 0, dir: 0, acc: 0, r0: .3 }); else this.land(u, t, dmg, crit);
  }
  land(u: Unit, t: Unit, dmg: number, crit: boolean) {
    if (u.kind === 'tower' || u.kind === 'core') { if (t.kind === 'hero') { if (u.heatId !== t.id) { u.heat = 0; u.heatId = t.id; } dmg = (dmg + t.max * .035) * (1 + u.heat * .4); u.heat = Math.min(5, u.heat + 1); } else u.heat = 0; }
    if (u.kind === 'pet') { this.hurt(u, t, dmg, true); if (u.pet?.e && t.alive && u.ctx) this.sim.afflict(u.owner!, t, u.pet.e, u.x, u.z, u.ctx); return; }
    this.hurt(u, t, dmg, false, crit); if (!(u instanceof Hero)) return; const h = u, solid = t.kind === 'tower' || t.kind === 'core'; TL.land(this, h, t, dmg); if (h.double > 0 && t.alive && !solid && t.kind !== 'boss') { t.slowV = Math.max(t.slowT > 0 ? t.slowV : 0, .15); t.slowT = Math.max(t.slowT, .8); }
    if (h.clan === 'Musichini' && ++h.combo % 4 === 0) { for (const o of this.enemies(h, 2.6, t.x, t.z)) if (o.kind !== 'tower' && o.kind !== 'core') this.hurt(h, o, h.atk * .5, true); this.ring(h, t, 2.6, 'note'); }
    for (const m of [...h.mods]) { const q = m.m.hit; if (!q || !m.c || solid) continue; if (q.splash) { for (const o of this.enemies(h, q.splash, t.x, t.z)) this.sim.strike(h, o, m.c.dmg * q.m, q.e, h.x, h.z, m.c); this.ring(h, t, q.splash, q.look ?? ''); } else { this.sim.strike(h, t, m.c.dmg * q.m, q.e, h.x, h.z, m.c); this.ring(h, t, 1.3, q.look ?? ''); } if (q.n && --m.n <= 0) { m.t = 0; } }
    const r = h.rules; if (!r.size || solid) return; if (r.has('curhp')) this.hurt(h, t, t.kind === 'hero' ? t.hp * .04 : Math.min(45, t.hp * .04), true); if (r.has('blade') && h.bladeT > 0) { h.bladeT = 0; this.hurt(h, t, h.atk * .55 + h.pow * .45, true); } if (r.has('splash')) { for (const o of this.enemies(h, 2.6, t.x, t.z)) if (o !== t && o.kind !== 'tower' && o.kind !== 'core') this.hurt(h, o, h.atk * .45, true); }
    if (r.has('third')) { if (h.trioId !== t.id) { h.trioId = t.id; h.trio = 0; } if (++h.trio >= 3) { h.trio = 0; this.hurt(h, t, 50 + h.atk * .45, true); this.ring(h, t, 1.2, 'magic'); } }
    if (r.has('zap') && ++h.zapN >= 4) { h.zapN = 0; let a: Unit = t; const seen = new Set([t]); this.hurt(h, t, 55 + h.lvl * 7, true); for (let i = 0; i < 3; i++) { const b = this.enemies(h, 5, a.x, a.z).filter(o => !seen.has(o) && o.kind !== 'tower' && o.kind !== 'core').sort((p, q) => dist(p, a) - dist(q, a))[0]; if (!b) break; seen.add(b); this.ev.push({ t: 'bolt', id: h.id, x: a.x, z: a.z, x2: b.x, z2: b.z, look: 'zap' }); this.hurt(h, b, 55 + h.lvl * 7, true); a = b; } }
  }
  private ring(h: Hero, t: Unit, r: number, look: string) { this.ev.push({ t: 'boom', x: t.x, z: t.z, r, id: h.id, ult: false, look, shape: 'circ', dir: h.dir, ang: 0, len: 0, anim: 'tap', size: 1 }); }
  private combat(u: Unit, t: Unit | null) {
    if (u.wind > 0) { u.wind -= TICK; if (u.wind <= 0 && u.tgt?.alive && this.inRange(u, u.tgt, 1.6)) this.fire(u, u.tgt); return true; }
    if (!t || !t.alive || t.locked || t.inv > 0 || u.hex > 0) return false; if (!this.inRange(u, t)) return false; u.dir = u.kind === 'tower' || u.kind === 'core' ? u.dir : atan2(t.x - u.x, t.z - u.z); if (u.cd > 0) return true; u.tgt = t; u.cd = 1 / (u.as * (1 + sum(u, 'as') + (u instanceof Hero ? TL.haste(u) : 0)) * (u.numbT > 0 ? .82 : 1)); u.wind = Math.min(.16, u.cd * .35); u.reveal = 1.4; if (u.stealth > 0) u.stealth = 0; if (u instanceof Hero) u.recall = 0; this.ev.push({ t: 'atk', id: u.id, to: t.id }); return true;
  }
  private hero(h: Hero) {
    for (let i = 0; i < 4; i++) { if (h.cds[i] > 0) h.cds[i] -= TICK; const r = h.re[i]; if (r && (r.t -= TICK) <= 0) h.re[i] = null; } for (const i of [0, 1]) if (h.spellCds[i] > 0) h.spellCds[i] -= TICK; for (const k in h.useCd) if (h.useCd[k] > 0) h.useCd[k] -= TICK; if (h.pad.t > 0) h.pad.t -= TICK; if (h.bladeT > 0) h.bladeT -= TICK; if (h.aimT > 0) h.aimT -= TICK; if (h.elixir > 0 && (h.elixir -= TICK) <= 0) this.stats(h); if (h.wards < 2 && (h.wardCd -= TICK) <= 0) { h.wards++; h.wardCd = 75; } if (h.multiT > 0) h.multiT -= TICK; if (h.hyper > 0 && (h.hyper -= TICK) <= 0) this.stats(h); if (h.double > 0) h.double -= TICK;
    if (h.alive) TL.tick(this, h); if (h.pa.night && this.tick % 60 === 0) this.stats(h); const inc = (4 + (h.rules.has('gold') ? 1.2 : 0)) * TICK; h.gold += inc; h.earned += inc; h.xp += (this.t > 20 ? 1.1 : 0) * TICK; this.gain(h, 0, 0); if (h.pts && (h.bot || h.auto)) this.autoUp(h);
    if (!h.alive) { h.respawn -= TICK; if (h.respawn <= 0) { h.alive = true; this.place(h); h.hp = h.max; h.stun = h.slowT = h.castT = h.cd = h.wind = 0; h.hist = []; h.path = []; } return; }
    const f = SPAWN[h.team], fd = hyp(h.x - f[0], h.z - f[1]); if (fd < 8.5) h.hp = Math.min(h.max, h.hp + h.max * .16 * TICK); else if (hyp(h.x - SPAWN[1 - h.team][0], h.z - SPAWN[1 - h.team][1]) < 8.5) this.hurt(this.cores[1 - h.team].alive ? this.cores[1 - h.team] : null, h, 900 * TICK, true);
    h.hp = Math.min(h.max, h.hp + ((h.combat > 0 ? .002 : h.rules.has('warm') ? .045 : .009) * h.max + h.hpr + sum(h, 'regen') + (h.hyper > 0 ? 6 : 0) + (h.clan === 'Oceanini' && inRiver(h.x, h.z) ? h.max * .006 : 0) + (h.regenT > 0 ? h.regenV : 0)) * TICK); if (h.regenT > 0) h.regenT -= TICK; if (h.clan === 'Robotini' && h.combat <= 0 && h.shield < h.max * .1) { h.shield = h.max * .1; h.shT = 9; }
    if (this.tick % 15 === 0) { h.hist.push({ x: h.x, z: h.z, hp: h.hp }); if (h.hist.length > 7) h.hist.shift(); const r = h.rules; if (r.has('aura') && h.combat > 0) for (const o of this.enemies(h, 3.2)) if (o.kind !== 'tower' && o.kind !== 'core') this.hurt(h, o, (16 + h.max * .009) * .5, true, false, true); if (r.has('numb')) for (const o of this.heroes) if (o.team !== h.team && dist(o, h) < 5.5) o.numbT = .7; h.pactN = r.has('pact') ? h.combat > 0 ? Math.min(.16, h.pactN + .012) : 0 : 0; }
    if ((this.out(h) || h.castT > 0) && !has(h, 'free')) { h.wind = 0; return; } if (this.out(h)) { h.wind = 0; return; } if (h.wind > 0) { this.combat(h, h.tgt); return; }
    if (h.mx || h.mz) { h.recall = 0; this.halt(h); h.wish = null; const t = h.hold ? this.pick(h) : null; if (t && h.cd <= 0) { this.combat(h, t); return; } this.step(h, h.mx, h.mz); return; }
    if (h.recall > 0) { h.recall -= TICK; if (h.recall <= 0) { this.place(h); this.halt(h); this.ev.push({ t: 'spell', id: h.id, s: 'recall', x: h.x, z: h.z, x2: h.x, z2: h.z }); } return; }
    let t = h.wish; if (t && h.chase && t.alive && !t.locked && t.inv <= 0 && !this.canSee(h.team, t)) { this.moveTo(h, t.x, t.z); /* gone behind a wall: on to where it was last seen */ t = h.wish = null; } if (t && (!t.alive || t.locked || t.inv > 0 || !this.canSee(h.team, t))) t = h.wish = null; if (!t && h.atkMove) { const q = this.pick(h, this.reach(h) + 2.5); if (q) { if (this.inRange(h, q)) { this.combat(h, q); return; } this.toward(h, q.x, q.z, q.r); return; } if (!h.path.length) h.atkMove = false; } if (!t && h.hold) { t = this.pick(h) ?? this.pick(h, this.reach(h) + 4); if (t && !this.inRange(h, t)) { this.toward(h, t.x, t.z, t.r); return; } }
    if (t) { if (this.inRange(h, t)) { if (h.chase && h.path.length) this.halt(h); if (h.cd <= 0 || !h.path.length) { this.combat(h, t); return; } } else if (h.chase) { this.moveTo(h, t.x, t.z); this.follow(h); return; } } this.follow(h);
  }
  private petAI(u: Unit) {
    if ((u.life -= TICK) <= 0 || !u.owner!.alive && u.sub !== 'ward') { u.alive = false; if (u.pet?.boom && u.pet.ai === 'decoy' && u.owner!.alive) this.sim.run(u.pet.boom, { ...u.ctx!, bx: u.x, bz: u.z }); this.ev.push({ t: 'die', id: u.id, by: 0 }); return; } if (u.sub === 'ward') { u.stealth = 9; u.reveal = 0; return; } const ai = u.pet!.ai, h = u.owner!; if (ai === 'decoy') { u.x += sin(u.dir) * 2.2 * TICK; u.z += cos(u.dir) * 2.2 * TICK; u.moving = true; return; }
    if ((this.tick + u.beat) % 6 === 0 || (u.tgt && (!u.tgt.alive || u.tgt.inv > 0))) { let b: Unit | null = null, v = 1e9; const far = ai === 'turret' ? this.reach(u) : 10; for (const o of this.units) { if (!this.hostile(u, o) || o.kind === 'tower' || o.kind === 'core' || !this.canSee(u.team, o)) continue; const d = dist(u, o) - o.r; if (d > far) continue; const s = d - (o.kind === 'hero' ? 4 : 0) - (o === h.tgt ? 5 : 0) - (o === u.ctx?.foe ? 5 : 0); if (s < v) { v = s; b = o; } } u.tgt = b; }
    const t = u.tgt; if (ai === 'bomb') { if (t) { if (dist(u, t) < t.r + 1) { u.alive = false; this.ev.push({ t: 'die', id: u.id, by: 0 }); this.sim.run(u.pet!.boom ?? [], { ...u.ctx!, bx: u.x, bz: u.z }); } else this.toward(u, t.x, t.z, t.r); } return; } if (this.combat(u, t) || ai === 'turret') return; if (t) this.toward(u, t.x, t.z, t.r); else if (dist(u, h) > 3) this.toward(u, h.x, h.z, 1);
  }
  private minionAI(u: Unit) {
    if ((this.tick + u.beat) % 8 === 0 || (u.tgt && !u.tgt.alive)) { let b: Unit | null = null, v = 1e9; const rr = Math.max(u.range + 1, 6.5); for (const o of this.units) { if (o.team === u.team || o.team === 2 || !o.alive || o.locked || o.inv > 0 || o.sub === 'ward' || !this.canSee(u.team, o)) continue; const d = dist(u, o) - o.r; if (d > rr + (o.kind === 'tower' ? 1 : 0)) continue; const s = d + (o.kind === 'hero' ? (o.aggro > 0 ? 1 : 6) : o.kind === 'tower' ? 3 : 0); if (s < v) { v = s; b = o; } } u.tgt = b; }
    if (this.combat(u, u.tgt)) return; if (u.tgt) { this.toward(u, u.tgt.x, u.tgt.z, u.tgt.r); return; } const p = u.team ? [...PATHS[u.lane]].reverse() : PATHS[u.lane]; if (u.wp === 0) u.wp = 1; const w = p[Math.min(u.wp, p.length - 1)]; if (hyp(w[0] - u.x, w[1] - u.z) < 3.5 && u.wp < p.length - 1) u.wp++; this.toward(u, w[0], w[1]);
  }
  private towerAI(u: Unit) {
    if (u.kind === 'core' && u.locked) return; if (u.tgt && (!u.tgt.alive || u.tgt.inv > 0 || dist(u, u.tgt) - u.tgt.r > u.range || !this.canSee(u.team, u.tgt))) u.tgt = null; const diver = this.heroes.find(h => h.team !== u.team && h.alive && h.inv <= 0 && h.aggro > 0 && h.seen[u.team] && dist(h, u) - h.r < u.range); if (diver && u.wind <= 0) u.tgt = diver;
    if (!u.tgt && (this.tick + u.beat) % 3 === 0) { let v = 1e9; for (const o of this.units) { if (o.team === u.team || o.team === 2 || !o.alive || o.inv > 0 || o.sub === 'ward' || !this.canSee(u.team, o)) continue; const d = dist(u, o) - o.r; if (d > u.range) continue; const s = d + (o.kind === 'hero' ? 50 : 0); if (s < v) { v = s; u.tgt = o; } } } this.combat(u, u.tgt); u.hp = Math.min(u.max, u.hp + (u.combat <= 0 ? 6 * TICK : 0));
  }
  private beastAI(u: Unit) {
    const hd = hyp(u.x - u.home[0], u.z - u.home[1]); if (u.tgt && (!u.tgt.alive || hd > (u.act ? 14 : 9) || dist(u, u.tgt) > 11)) u.tgt = null;
    if (u.sub === 'lord' || u.sub === 'turtle') { if (u.tgt && !this.inRange(u, u.tgt)) { const o = this.heroes.filter(h => h.alive && dist(h, u) < u.range + h.r && h.inv <= 0).sort((a, b) => dist(a, u) - dist(b, u))[0]; if (o) u.tgt = o; } }
    if ((u.tgt || u.act) && beast(this, u)) return; if (u.tgt) { if (!this.combat(u, u.tgt)) this.toward(u, u.tgt.x, u.tgt.z, u.tgt.r); } else if (hd > .6) { this.toward(u, u.home[0], u.home[1]); u.hp = Math.min(u.max, u.hp + u.max * .12 * TICK); } else if (u.combat <= 0) u.hp = Math.min(u.max, u.hp + u.max * .1 * TICK);
  }
  update() {
    if (this.over >= 0) return; this.enter(); this.tick++; this.t += TICK; this.night = Math.max(nightAt(this.t), this.dark > 0 ? Math.min(1, this.dark) : 0); if (this.dark > 0) this.dark -= TICK; this.spawns(); if (this.tick % 5 === 0) this.vision(); const n = this.units.length, flip = Math.imul(this.tick + this.salt, 0x9E3779B1) >>> 31;
    for (let q = 0; q < n; q++) {
      const u = this.units[flip ? n - 1 - q : q]; u.px = u.x; u.pz = u.z; u.moving = false; if (!u.alive) { if (u instanceof Hero) { this.hero(u); for (const o of u.mods) o.t -= TICK; } continue; }
      this.timers(u); if (!u.alive) continue; let sx = 0, sz = 0; if (u.pushT > 0) { u.pushT -= TICK; u.x += u.pvx * TICK; u.z += u.pvz * TICK; sx = u.x; sz = u.z; }
      if (u.dash) this.sim.move(u as Hero); else if (u.kind === 'tower' || u.kind === 'core') this.towerAI(u);
      else if ((u.fear > 0 || u.charm > 0) && u.stun <= 0 && u.sleep <= 0 && u.ccBy) { const s = u.fear > 0 ? -1 : 1, dx = u.ccBy.x - u.x, dz = u.ccBy.z - u.z; if (s < 0 || hyp(dx, dz) > 1.6) { const q = u.x, z = u.z; this.step(u, dx * s, dz * s); u.x = q + (u.x - q) * .62; u.z = z + (u.z - z) * .62; } u.wind = 0; if (u instanceof Hero) this.hero(u); }
      else if (u instanceof Hero) this.hero(u); else if (u.stun > 0 || u.sleep > 0) { u.wind = 0; u.act = null; } else if (u.kind === 'pet') this.petAI(u); else if (u.kind === 'minion' || (u.kind === 'boss' && u.team < 2)) this.minionAI(u); else this.beastAI(u);
      if (u.alive && u.kind !== 'tower' && u.kind !== 'core' && !(u.dash && (u.dash.op.over || u.dash.mode === 'jump' || u.dash.mode === 'dive' || u.dash.mode === 'behind'))) { collide(u, u.kind === 'hero' ? .55 : .4); if (this.walls.length) this.sim.walls(u); for (const b of this.towers) if (b.alive && u.x - b.x < 4 && b.x - u.x < 4) this.bump(u, b, b.r); this.bump(u, this.cores[0], 3); this.bump(u, this.cores[1], 3); }
      if (u.slam) { if (sx || sz) { const wall = hyp(u.x - sx, u.z - sz) > .06; let o: Unit | undefined; if (wall || (o = this.units.find(q => q !== u && q.team === u.team && q.alive && q.kind !== 'tower' && q.kind !== 'core' && dist(q, u) < q.r + u.r + .15 && u.pushT < .17))) { const s = u.slam, h = u.slamBy, d = u.slamD; u.slam = 0; u.pushT = 0; for (const q of o ? [u, o] : [u]) { q.stun = Math.max(q.stun, s * (q instanceof Hero ? 1 - q.ten : 1)); if (h) this.hurt(h, q, d, true); } this.ev.push({ t: 'slam', id: u.id, x: u.x, z: u.z }); } } if (u.pushT <= 0) u.slam = 0; }
    }
    toys(this); watch(this); this.spread();
    this.sim.update(); if (this.tick % 15 === 0) this.units = this.units.filter(u => u.alive || u.kind === 'hero' || u.kind === 'tower' || u.kind === 'core');
  }
  /** Attack pressed on a monster: a parry if it comes at the flash */
  parry(h: Hero) { return parry(this, h); }
  /** Bodies push each other apart. Works on flat arrays because this is the hottest loop of the game. */
  private spread() {
    const l = SL; l.length = 0; let c = 0; for (const u of this.units) { if (!u.alive || u.dash || u.kind === 'tower' || u.kind === 'core') continue; if (c >= SX.length) break; l.push(u); SX[c] = u.x; SZ[c] = u.z; SR[c] = u.r * .85; SW[c++] = u.kind === 'boss' || u.kind === 'camp' ? 3 : u.kind === 'hero' ? 2 : 1; }
    for (let i = 0; i < c; i++) for (let j = i + 1; j < c; j++) { const dx = SX[j] - SX[i], m = SR[i] + SR[j]; if (dx > m || dx < -m) continue; const dz = SZ[j] - SZ[i]; if (dz > m || dz < -m) continue; const d = hyp(dx, dz); if (d >= m || d <= .001) continue; const p = SW[i], q = SW[j], wa = p === 3 ? 0 : q === 3 ? 1 : p === q ? .5 : p === 2 ? .15 : .85, k = (m - d) / d * .35; SX[i] -= dx * k * wa; SZ[i] -= dz * k * wa; SX[j] += dx * k * (1 - wa); SZ[j] += dz * k * (1 - wa); }
    for (let i = 0; i < c; i++) { l[i].x = SX[i]; l[i].z = SZ[i]; }
  }
  private timers(u: Unit) {
    if (u.cd > 0) u.cd -= TICK; if (u.openT > 0) u.openT -= TICK; if (u.combat > 0) u.combat -= TICK; if (u.reveal > 0) u.reveal -= TICK; if (u.spot > 0) u.spot -= TICK; if (u.aggro > 0) u.aggro -= TICK; if (u.slowT > 0) u.slowT -= TICK; if (u.stealth > 0) u.stealth -= TICK; if (u.castT > 0) u.castT -= TICK; if (u.inv > 0) u.inv -= TICK; if (u.stun > 0) u.stun -= TICK; if (u.air > 0) u.air -= TICK; if (u.root > 0) u.root -= TICK; if (u.mute > 0) u.mute -= TICK; if (u.fear > 0) u.fear -= TICK; if (u.charm > 0) u.charm -= TICK; if (u.sleep > 0) u.sleep -= TICK; if (u.hex > 0) u.hex -= TICK; if (u.weakT > 0) u.weakT -= TICK; if (u.shredT > 0) u.shredT -= TICK; if (u.cutT > 0) u.cutT -= TICK; if (u.numbT > 0) u.numbT -= TICK; if (u.shT > 0 && (u.shT -= TICK) <= 0) u.shield = 0;
    for (let i = u.mods.length - 1; i >= 0; i--) { const o = u.mods[i]; o.t -= TICK; if (o.t <= 0 || (o.m.end && o.sh && u.shield <= 0)) { u.mods.splice(i, 1); if (o.m.end && o.c) this.sim.run(o.m.end, { ...o.c, bx: undefined, bz: undefined, h: u as Hero }); } }
    if (u.dots.length) { for (const d of u.dots) d.t -= TICK; if ((this.tick + u.id) % 15 === 0) { for (const d of [...u.dots]) if (u.alive) this.hurt(d.src, u, d.v * .5, true, false, true, d.pure); } u.dots = u.dots.filter(d => d.t > 0); }
  }
  private bump(u: Unit, b: Unit, r: number) { const dx = u.x - b.x, dz = u.z - b.z, m = r + u.r * .7; if (dx > m || dx < -m || dz > m || dz < -m) return; const d = hyp(dx, dz); if (d < m && d > .001) { const k = (m - d) / d, w = b.x > b.z ? k * .25 : -k * .25; u.x += dx * k + dz * w; u.z += dz * k - dx * w; } }
}
