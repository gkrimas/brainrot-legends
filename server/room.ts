// One match, from the lobby to the result. It runs the same simulation as the players and is the only one whose result counts: browsers send
// orders, never facts. Nothing here knows about Cloudflare, so tests can drive it by hand.
import { HERO, ROSTER, type Role } from '../src/data/roster50';
import { BUILDS } from '../src/data/items';
import { rng } from '../src/map/layout';
import { PAIR, SPELLS, World, type Hero, type Spell } from '../src/engine/world';
import { digest, isRoute, obey, type Order } from '../src/engine/orders';
import { makeBots, thinkAll, type Bot } from '../src/ai/laneBots';
import { auraDelta } from '../src/net/aura';
import { MAX_MATCH, ROLES5, SIM, TURN, type FromPlayer, type FromServer, type Kind, type Phase, type Pick, type RoomView, type Row, type Seat, type Turn } from '../src/net/proto';
export interface Peer { send(m: string): void; close(): void }
export interface Who { id: string; name: string; aura: number }
export interface Result { id: string; seconds: number; winner: number; rows: { id: string; hero: string; team: number; won: boolean; gone: boolean; mvp: boolean; k: number; d: number; a: number; delta: number }[] }
interface Man extends Who { team: number; host: boolean; look: string; lock: Pick | null; peer: Peer | null; ready: boolean; seat: number; /** when the connection dropped */ lost: number; heard: number; msgs: number; msgAt: number; bot: boolean; botTicks: number; left: boolean }
const DRAFT = 60e3, LOAD = 45e3, GRACE = 8e3, IDLE = 75e3, MS = 1000 * TURN / 30, TURNS = Math.round(MAX_MATCH * 30 / TURN), SKILLS = [.5, .75, 1];
const isRole = (r: unknown): r is Role => ROLES5.includes(r as Role), isSpell = (s: unknown): s is Spell => typeof s === 'string' && Object.hasOwn(SPELLS, s);
export class Room {
  phase: Phase = 'lobby'; men: Man[] = []; level = 1; world: World | null = null; seats: Seat[] = []; seed: number; turn = 0; log: Exclude<Turn, number>[] = []; closed = false; bad = 0;
  private bots: Bot[] = []; private queue: [number, Order][] = []; private until = 0; private t0 = 0; private marks = new Map<number, number>(); private empty = 0; private born: number;
  /** `invited`: ids that may enter a match made by the queue */
  constructor(public code: string, public kind: Kind, private now: () => number, private save: (r: Result) => Promise<Record<string, number> | null>, private invited: Who[] = []) {
    this.born = now(); this.seed = Math.floor(Math.random() * 0xffffff) + 1; if (invited.length) { [...invited].sort((a, b) => b.aura - a.aura).forEach((w, i) => this.add(w, i % 4 === 0 || i % 4 === 3 ? 0 : 1)); this.enter('draft'); }
  }
  private add(w: Who, team: number) { const m: Man = { ...w, team, host: !this.men.length, look: '', lock: null, peer: null, ready: false, seat: -1, lost: this.now(), heard: this.now(), msgs: 0, msgAt: 0, bot: false, botTicks: 0, left: false }; this.men.push(m); return m; }
  private no(p: Peer, why: string, code?: 'gone' | 'twice') { p.send(JSON.stringify({ t: 'no', why, fatal: true, code } satisfies FromServer)); p.close(); }
  /** A player whose identity has been checked. Coming back takes the same seat, also in the middle of the match. */
  join(w: Who, peer: Peer): boolean {
    let m = this.men.find(x => x.id === w.id); if (this.phase === 'end') { this.no(peer, 'Essa partida já acabou', 'gone'); return false; }
    if (!m) { if (this.kind === 'ranked' || this.phase !== 'lobby') { this.no(peer, this.kind === 'ranked' ? 'Essa partida é de outros jogadores' : 'A partida dessa sala já começou', 'gone'); return false; } const n = [0, 1].map(t => this.men.filter(x => x.team === t).length); if (n[0] + n[1] >= 10) { this.no(peer, 'Sala cheia', 'gone'); return false; } m = this.add(w, n[1] < n[0] ? 1 : 0); }
    if (m.peer && m.peer !== peer) this.no(m.peer, 'Você entrou nessa partida em outra aba', 'twice'); m.peer = peer; m.lost = 0; m.left = false; m.heard = this.now(); m.aura = w.aura; if (this.phase === 'play' && m.bot) this.hand(m, false); if (this.phase === 'load' || this.phase === 'play') this.start(m); this.tell(); return true;
  }
  /** The connection fell. In the lobby the place is freed; later it waits for the player. */
  drop(peer: Peer) { const m = this.men.find(x => x.peer === peer); if (!m) return; m.peer = null; m.lost = this.now(); if (this.phase === 'lobby') this.out(m); this.tell(); }
  private out(m: Man) { this.men = this.men.filter(x => x !== m); if (m.host && this.men[0]) this.men[0].host = true; }
  private view(m: Man): RoomView { return { t: 'room', code: this.code, kind: this.kind, phase: this.phase, level: this.level, left: this.until ? Math.max(0, Math.ceil((this.until - this.now()) / 1000)) : 0, you: this.men.indexOf(m), members: this.men.map(x => ({ name: x.name, aura: x.aura, team: x.team, host: x.host, on: !!x.peer, look: x.team === m.team || x.lock ? x.look : '', lock: x.lock })) }; }
  private tell() { for (const m of this.men) this.say(m, this.view(m)); }
  private say(m: Man, x: FromServer) { m.peer?.send(JSON.stringify(x)); }
  private enter(p: Phase) { this.phase = p; this.until = p === 'draft' ? this.now() + DRAFT : p === 'load' ? this.now() + LOAD : 0; }
  message(peer: Peer, x: FromPlayer) {
    const m = this.men.find(q => q.peer === peer), now = this.now(); if (!m || !x || typeof x !== 'object') return; if (now - m.msgAt > 1000) { m.msgAt = now; m.msgs = 0; } if (++m.msgs > 60) return;
    switch (x.t) {
      case 'ping': this.say(m, { t: 'pong', c: Number(x.c) || 0 }); return;
      case 'bye': m.left = true; m.peer = null; m.lost = now - GRACE; if (this.phase === 'lobby') this.out(m); peer.close(); this.tell(); return;
      case 'side': if (this.phase === 'lobby' && this.men.filter(o => o.team !== m.team).length < 5) { m.team = 1 - m.team; this.tell(); } return;
      case 'level': if (this.phase === 'lobby' && m.host && [0, 1, 2].includes(x.v)) { this.level = x.v; this.tell(); } return;
      case 'go': if (this.phase === 'lobby' && m.host) { this.enter('draft'); this.tell(); } return;
      case 'look': if (this.phase === 'draft' && !m.lock && typeof x.id === 'string' && Object.hasOwn(HERO, x.id) && m.look !== x.id) { m.look = x.id; this.tell(); } return;
      case 'lock': if (this.phase === 'draft' && !m.lock) { const why = this.lock(m, x.pick); if (why) this.say(m, { t: 'no', why }); this.tell(); } return;
      case 'ready': m.ready = true; return;
      case 'again': if (this.phase === 'play' || this.phase === 'load') this.start(m); return;
      case 'h': { const d = this.marks.get(Number(x.k)); if (d !== undefined && d !== x.d) { this.bad++; console.log('desync', this.code, m.seat, x.k); this.say(m, { t: 'desync' }); } return; }
      case 'o': if (this.phase !== 'play' || !Array.isArray(x.o)) return; m.heard = now; if (m.bot) this.hand(m, false); for (const o of x.o.slice(0, 12)) if (Array.isArray(o) && o.length <= 7 && o[0] !== 'z' && o.every(v => typeof v === 'number' ? Number.isFinite(v) : typeof v === 'string' && v.length < 24) && this.queue.length < 400) this.queue.push([m.seat, o]); return;
    }
  }
  private lock(m: Man, p: Pick): string {
    if (!p || typeof p.id !== 'string' || !Object.hasOwn(HERO, p.id) || !isRole(p.role)) return 'Escolha inválida'; if (this.men.some(o => o.lock?.id === p.id)) return `${HERO[p.id].name} já foi escolhido`; if (this.men.some(o => o.team === m.team && o.lock?.role === p.role)) return 'Alguém do seu time já pegou essa rota';
    const s = p.spells; m.lock = { id: p.id, role: p.role, spells: Array.isArray(s) && isSpell(s[0]) && isSpell(s[1]) && s[0] !== s[1] ? [s[0], s[1]] : [...PAIR[p.role]], build: isRoute(p.build) ? [...p.build] : [...BUILDS[p.role][0]] }; m.look = p.id; return '';
  }
  /** Whoever did not choose in time gets the hero they were looking at, or any free one; bots fill the rest */
  private seal() {
    const R = rng(this.seed), used = new Set(this.men.flatMap(m => m.lock ? [m.lock.id] : [])), pick = (r: Role) => { const l = ROSTER.filter(h => h.role === r && !used.has(h.id)); return l[Math.floor(R() * l.length)].id; };
    for (const m of this.men) if (!m.lock) { const free = ROLES5.filter(r => !this.men.some(o => o.team === m.team && o.lock?.role === r)), want = m.look && !used.has(m.look) ? m.look : '', role = want && free.includes(HERO[want].role) ? HERO[want].role : free[0], id = want || pick(role); m.lock = { id, role, spells: [...PAIR[role]], build: [...BUILDS[role][0]] }; m.look = id; used.add(id); }
    this.seats = []; for (const team of [0, 1]) for (const role of ROLES5) { const m = this.men.find(o => o.team === team && o.lock!.role === role); if (m) { m.seat = this.seats.length; this.seats.push({ ...m.lock!, team, nick: m.name }); } else { const id = pick(role); used.add(id); this.seats.push({ id, role, team, spells: [...PAIR[role]], build: [...BUILDS[role][Math.floor(R() * 3)]] }); } }
    const skill = this.skill, w = this.world = new World(this.seats, this.seed); w.quiet = true; this.bots = makeBots(w, null, [skill, skill]); for (const m of this.men) w.heroes[m.seat].bot = false; this.enter('load'); for (const m of this.men) this.start(m);
  }
  private get skill() { return this.kind === 'ranked' ? .8 : SKILLS[this.level]; }
  private start(m: Man) { this.say(m, { t: 'start', seats: this.seats, seed: this.seed, skill: this.skill, seat: m.seat, now: this.turn, log: this.log }); }
  private hand(m: Man, bot: boolean) { m.bot = bot; this.queue.push([m.seat, ['z', bot ? 1 : 0]]); }
  /** Moves everything along with the clock; called many times a second during a match and once a second before it */
  step() {
    const now = this.now(); if (this.closed) return; const here = this.men.some(m => m.peer); if (here) this.empty = 0; else if (!this.empty) this.empty = now;
    if (this.phase === 'end' || !here && now - this.empty > (this.phase === 'lobby' ? 20e3 : 60e3) || this.phase === 'lobby' && now - this.born > 30 * 60e3) { if (this.phase === 'end') return; if (this.phase === 'play') { this.finish(-1); return; } this.closed = true; for (const m of this.men) if (m.peer) this.no(m.peer, 'A sala fechou por falta de movimento', 'gone'); return; }
    if (this.phase === 'draft' && (now >= this.until || this.men.every(m => m.lock || m.left))) this.seal(); if (this.phase === 'load' && (now >= this.until || this.men.every(m => m.ready || !m.peer && now - m.lost > GRACE))) { this.phase = 'play'; this.until = 0; this.t0 = now; for (const m of this.men) m.heard = now; this.tell(); }
    if (this.phase !== 'play') return; let due = Math.floor((now - this.t0) / MS); if (due - this.turn > 20) { this.t0 += (due - this.turn - 20) * MS; due = this.turn + 20; } while (this.turn < due && this.phase === 'play') this.play(now);
  }
  private play(now: number) {
    const w = this.world!; w.enter(); for (const m of this.men) { if (!m.bot && (!m.peer && now - m.lost > GRACE || m.peer && now - m.heard > IDLE)) this.hand(m, true); if (m.bot) m.botTicks += TURN; }
    const n = this.turn++, q = this.queue; this.queue = []; for (const [s, o] of q) obey(w, w.heroes[s], o); let msg: Turn = n; if (q.length) { msg = [n, ...q]; this.log.push(msg); } const s = JSON.stringify(msg); for (const m of this.men) m.peer?.send(s);
    for (let i = 0; i < TURN && w.over < 0; i++) { thinkAll(this.bots, w); w.update(); w.ev.length = 0; if (w.tick % 300 === 0) { this.marks.set(w.tick, digest(w)); this.marks.delete(w.tick - 6000); } }
    if (w.over >= 0) this.finish(w.over); else if (n >= TURNS) this.finish(-1);
  }
  /** Out of time, or nobody left: the side with more standing wins */
  private judge() { const w = this.world!, v = (t: number) => w.towers.filter(u => u.team === t && u.alive).length * 1e4 + w.cores[t].hp + w.score[t]; return v(0) >= v(1) ? 0 : 1; }
  private finish(over: number) {
    const w = this.world!, winner = over < 0 ? this.judge() : over, best = mvpOf(w, winner), team = (t: number) => this.men.filter(m => m.team === t); this.phase = 'end';
    const rows = this.men.map(m => { const h = w.heroes[m.seat], foes = team(1 - m.team), won = m.team === winner, gone = m.left || !m.peer && this.now() - m.lost > GRACE || m.botTicks > w.tick * .35, mvp = h === best; return { m, h, won: won && !gone, gone, mvp: mvp && !gone, delta: this.kind === 'ranked' ? auraDelta({ won, gone, mvp, mine: m.aura, foes: foes.reduce((s, f) => s + f.aura, 0) / Math.max(1, foes.length), people: foes.length }) : 0 }; });
    const tell = (auras: Record<string, number> | null) => { const out: Row[] = rows.map(r => ({ name: r.m.name, seat: r.m.seat, won: r.won, gone: r.gone, mvp: r.mvp, delta: r.delta, aura: auras?.[r.m.id] })); for (const m of this.men) this.say(m, { t: 'over', winner, kind: this.kind, saved: !!auras, rows: out }); this.closed = true; };
    if (this.kind !== 'ranked') { tell(null); return; } this.save({ id: crypto.randomUUID(), seconds: Math.round(w.t), winner, rows: rows.map(r => ({ id: r.m.id, hero: r.h.def0.id, team: r.m.team, won: r.won, gone: r.gone, mvp: r.mvp, k: r.h.kills, d: r.h.deaths, a: r.h.assists, delta: r.delta })) }).then(tell, e => { console.log('save failed', String(e)); tell(null); });
  }
}
export function mvpOf(w: World, winner: number): Hero { const s = (h: Hero) => h.kills * 3 + h.assists * 1.4 - h.deaths * 1.5 + h.dmgDone / 5000 + h.turretDmg / 4000 + h.healed / 9000 + h.dmgTaken / 14000; return w.heroes.filter(h => h.team === winner).sort((a, b) => s(b) - s(a))[0]; }

/** The open queue: ten people make a match at once; otherwise, whoever has waited long enough plays with bots in the empty places */
export class Queue {
  private line: { who: Who; peer: Peer; at: number }[] = []; private told = 0;
  constructor(private now: () => number, private open: (who: Who[]) => Promise<string>, private patience = 25e3) { }
  get size() { return this.line.length; }
  join(who: Who, peer: Peer) { const o = this.line.find(x => x.who.id === who.id); if (o) { this.line = this.line.filter(x => x !== o); o.peer.send(JSON.stringify({ t: 'no', why: 'Você entrou na fila em outra aba', fatal: true, code: 'twice' })); o.peer.close(); } this.line.push({ who, peer, at: this.now() }); this.tell(true); }
  drop(peer: Peer) { this.line = this.line.filter(x => x.peer !== peer); }
  private tell(force = false) { const now = this.now(); if (!force && now - this.told < 1000) return; this.told = now; const left = this.line[0] ? Math.max(0, Math.ceil((this.line[0].at + this.patience - now) / 1000)) : 0; for (const x of this.line) x.peer.send(JSON.stringify({ t: 'wait', n: this.line.length, left })); }
  async step() {
    while (this.line.length >= 10 || this.line[0] && this.now() - this.line[0].at >= this.patience) { const g = this.line.splice(0, 10); try { const code = await this.open(g.map(x => x.who)); for (const x of g) x.peer.send(JSON.stringify({ t: 'match', code })); } catch (e) { console.log('open failed', String(e)); for (const x of g) x.peer.send(JSON.stringify({ t: 'no', why: 'Não deu para criar a partida. Tente de novo.', fatal: true })); } for (const x of g) x.peer.close(); }
    this.tell();
  }
}
export { SIM };
