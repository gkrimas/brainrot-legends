// A player's copy of an online match. It only moves when the server says what everybody did, so all copies stay equal.
import { World } from '../engine/world';
import { digest, obey } from '../engine/orders';
import { makeBots, thinkAll, type Bot } from '../ai/laneBots';
import { TURN, type StartMsg, type Turn } from './proto';
export class Replica {
  world: World; bots: Bot[]; private acts = new Map<number, Exclude<Turn, number>>(); /** turns received, turns begun */ have: number; turn = 0; private sub = 0; private nap = 0;
  constructor(public start: StartMsg) { const w = this.world = new World(start.seats, start.seed); this.bots = makeBots(w, null, [start.skill, start.skill]); start.seats.forEach((s, i) => { w.heroes[i].bot = !s.nick; w.heroes[i].nick = s.nick ?? ''; }); this.have = start.now; for (const t of start.log) this.acts.set(t[0], t); }
  push(t: Turn) { const n = typeof t === 'number' ? t : t[0]; if (n < this.have) return true; if (n > this.have) return false; if (typeof t !== 'number') this.acts.set(n, t); this.have++; return true; }
  /** How many turns are waiting to be played */
  get behind() { return this.have - this.turn; }
  /** One tick. False when the next turn has not arrived. */
  tick(seen?: (seat: number, o: (number | string)[]) => void): boolean {
    const w = this.world; if (w.over >= 0) return false; if (!this.sub) { if (this.turn >= this.have) return false; w.enter(); const a = this.acts.get(this.turn); if (a) { this.acts.delete(this.turn); for (const [s, o] of a.slice(1) as [number, (number | string)[]][]) { obey(w, w.heroes[s], o); seen?.(s, o); } } this.turn++; this.sub = TURN; } this.sub--; thinkAll(this.bots, w); w.update(); return true;
  }
  /** Every ten seconds of match: what to compare with the server */
  check(): [number, number] | null { const k = this.world.tick; if (k % 300 || k === this.nap) return null; this.nap = k; return [k, digest(this.world)]; }
}
