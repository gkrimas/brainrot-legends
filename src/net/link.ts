// The connection with the match server: queue, rooms, and the stream of turns during the match. Comes back on its own when it falls.
import type { Order } from '../engine/orders';
import type { Account } from './account';
import { NET } from './config';
import { SIM, type FromPlayer, type FromServer, type OverMsg, type Pick, type RoomView, type StartMsg } from './proto';
import { Replica } from './replica';
const KEY = 'bl-room', note = (c: string | null) => { try { if (c) localStorage.setItem(KEY, JSON.stringify([c, Date.now()])); else localStorage.removeItem(KEY); } catch { /* storage blocked */ } };
/** Code of a match left in the middle on this device, if it can still be going on */
export const unfinished = (): string | null => { try { const [c, t] = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return typeof c === 'string' && Date.now() - t < 32 * 60e3 ? c : null; } catch { return null; } };
export interface Ears { changed(): void; start(r: Replica): void; room(v: RoomView): void; over(o: OverMsg): void; ended(why: string, code?: string): void }
export class Link {
  mode: 'idle' | 'queue' | 'room' = 'idle'; busy = false; room: RoomView | null = null; wait = { n: 0, left: 0, at: 0 }; until = 0; rep: Replica | null = null; result: OverMsg | null = null; ping = 0; /** since when the connection is down */ lost = 0; private ws: WebSocket | null = null; private code = ''; private out: Order[] = []; private tries = 0; private beat = 0; private turn = 0;
  constructor(private acc: Account, private ears: Ears) { }
  /** In a match that is loading or being played */
  get live() { return !!this.rep && !this.result; }
  get me() { return this.room?.members[this.room.you] ?? null; }
  queue() { this.reset(); this.mode = 'queue'; void this.open('/queue'); }
  async create() { this.reset(); this.busy = true; this.ears.changed(); try { const t = await this.acc.token(), r = await fetch(NET.server + '/create', { method: 'POST', headers: { authorization: 'Bearer ' + t }, signal: AbortSignal.timeout(12000) }), d = await r.json() as { code?: string; why?: string }; if (!d.code) throw new Error(d.why); this.enter(d.code); } catch (e) { this.end(e instanceof Error && /conta/.test(e.message) ? e.message : 'Não deu para criar a sala. Confira a internet e tente de novo.'); } }
  enter(code: string) { this.reset(); this.mode = 'room'; this.code = code.trim().toUpperCase(); void this.open('/room/' + this.code); }
  private reset() { this.shut(); this.mode = 'idle'; this.busy = false; this.room = null; this.rep = null; this.result = null; this.lost = 0; this.tries = 0; this.out = []; this.wait = { n: 0, left: 0, at: 0 }; this.turn++; }
  private shut() { const w = this.ws; this.ws = null; clearInterval(this.beat); if (w) { w.onclose = w.onmessage = w.onopen = w.onerror = null; try { w.close(); } catch { /* already closed */ } } }
  /** Leaves on purpose */
  leave() { this.send({ t: 'bye' }); note(null); this.reset(); this.ears.changed(); }
  private end(why: string, code?: string) { if (code !== 'twice') note(null); this.reset(); this.ears.ended(why, code); this.ears.changed(); }
  private async open(path: string) {
    const turn = this.turn; this.shut(); this.busy = true; this.ears.changed(); let token: string | null = null; try { token = await this.acc.token(); } catch { if (turn === this.turn) this.fell(path); return; } if (turn !== this.turn) return; if (!token) { this.end('Entre na sua conta para jogar online.', 'auth'); return; }
    const w = this.ws = new WebSocket(NET.server.replace(/^http/, 'ws') + path); w.onopen = () => { this.raw({ t: 'hi', token: token!, sim: SIM }); this.beat = window.setInterval(() => this.send({ t: 'ping', c: Math.round(performance.now()) }), 3000); };
    w.onmessage = e => { let m: FromServer; try { m = JSON.parse(e.data as string); } catch { return; } this.hear(m); }; w.onclose = () => { if (this.ws === w) this.fell(path); };
  }
  /** Lost without meaning to: tries again for a minute and a half */
  private fell(path: string) { this.shut(); if (this.mode === 'idle' || this.result) return; if (!this.lost) this.lost = Date.now(); if (Date.now() - this.lost > (this.rep ? 90e3 : 15e3)) { this.end('A conexão caiu e não voltou. Confira a internet.'); return; } const turn = this.turn; setTimeout(() => { if (turn === this.turn) void this.open(path); }, Math.min(4000, 400 * 2 ** this.tries++)); this.ears.changed(); }
  private raw(m: FromPlayer) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  private send(m: FromPlayer) { this.raw(m); }
  side() { this.send({ t: 'side' }); } level(v: number) { this.send({ t: 'level', v }); } go() { this.send({ t: 'go' }); } look(id: string) { this.send({ t: 'look', id }); } lock(pick: Pick) { this.send({ t: 'lock', pick }); } ready() { this.send({ t: 'ready' }); }
  order(o: Order) { if (this.lost || this.out.length > 30) return false; this.out.push(o); return true; }
  /** Once a tick: what the player did since the last one goes in a single message */
  flush() { if (this.out.length) this.send({ t: 'o', o: this.out.splice(0, 12) }); const c = this.rep?.check(); if (c) this.send({ t: 'h', k: c[0], d: c[1] }); }
  private hear(m: FromServer) {
    if (typeof m === 'number' || Array.isArray(m)) { if (this.rep && !this.rep.push(m)) this.send({ t: 'again' }); return; } this.busy = false;
    switch (m.t) {
      case 'pong': this.ping = this.ping ? Math.round(this.ping * .6 + (performance.now() - m.c) * .4) : Math.round(performance.now() - m.c); return;
      case 'wait': this.lost = this.tries = 0; this.wait = { n: m.n, left: m.left, at: Date.now() }; break;
      case 'match': this.enter(m.code); return;
      case 'room': this.lost = this.tries = 0; this.room = m; this.until = m.left ? Date.now() + m.left * 1000 : 0; if (m.phase !== 'lobby' && m.phase !== 'end') note(this.code); this.ears.room(m); break;
      case 'start': this.lost = this.tries = 0; this.rep = new Replica(m as StartMsg); this.ears.start(this.rep); break;
      case 'desync': console.warn('copy of the match rebuilt'); this.send({ t: 'again' }); return;
      case 'over': note(null); this.result = m; this.ears.over(m); this.shut(); break;
      case 'no': if (m.fatal) this.end(m.why, m.code); else this.ears.ended(m.why, 'soft'); return;
    }
    this.ears.changed();
  }
}
