// Everything a player can tell a hero to do, as short lists that fit in a message. A match alone runs them at once; an online match sends
// them to the server, which hands them to everybody for the same tick. They come from other people's browsers, so nothing in them is trusted.
import { ITEMS } from '../data/items';
import { cos, sin } from './dmath';
import type { Hero, World } from './world';
/** First entry says what: m stick (dir 0-63 or -1), h hold attack, g go to (attack on the way), a attack unit (parry), w want unit (-1 none), k stand still, s stop, p hold position,
 * c skill, d battle spell, u item, e ward, l rank up, b recall, y buy, v sell, r route of items, n rank up alone, q parry, t dance (only for show), z a bot takes over */
export type Order = (number | string)[];
const num = (v: unknown, d = 0) => typeof v === 'number' && Number.isFinite(v) ? v : d, pos = (v: unknown) => Math.max(-60, Math.min(60, num(v))), int = (v: unknown, a: number, b: number) => { const n = Math.floor(num(v, a)); return n < a ? a : n > b ? b : n; };
export const DIRS = 64, dirX: number[] = [], dirZ: number[] = [];
for (let i = 0; i < DIRS; i++) { dirX.push(sin(i / DIRS * Math.PI * 2)); dirZ.push(cos(i / DIRS * Math.PI * 2)); }
export const dirOf = (x: number, z: number) => ((Math.round(Math.atan2(x, z) / (Math.PI * 2) * DIRS) % DIRS) + DIRS) % DIRS;
const calm = (h: Hero) => { h.recall = 0; h.wish = null; h.atkMove = false; h.stop = false; h.hold = false; };
export const isRoute = (b: unknown): b is string[] => Array.isArray(b) && b.length > 0 && b.length <= 6 && b.every(i => typeof i === 'string' && Object.hasOwn(ITEMS, i));
/** False when the game refuses it */
export function obey(w: World, h: Hero, o: Order): boolean {
  if (w.over >= 0 || !Array.isArray(o)) return false; const unit = (id: unknown) => w.units.find(u => u.id === id && u.alive && u.team !== h.team && w.canSee(h.team, u)) ?? null;
  switch (o[0]) {
    case 't': return true;
    case 'm': { const d = int(o[1], -1, DIRS - 1); h.mx = d < 0 ? 0 : dirX[d]; h.mz = d < 0 ? 0 : dirZ[d]; return true; }
    case 'h': h.hold = !!o[1]; if (o[1]) h.recall = 0; return true;
    case 'g': if (!h.alive) return false; calm(h); h.gx = 1e9; w.moveTo(h, pos(o[1]), pos(o[2])); h.atkMove = !!o[3]; return true;
    case 'a': { if (!h.alive) return false; const t = unit(o[1]); if (!t) return false; if (t.kind === 'camp' || t.kind === 'boss') w.parry(h); calm(h); h.wish = t; h.chase = true; return true; }
    case 'w': { const t = o[1] === -1 ? null : unit(o[1]); h.wish = t; if (t) { h.chase = true; h.recall = 0; } return true; }
    case 'k': calm(h); w.halt(h); return true;
    case 's': calm(h); w.halt(h); h.stop = true; h.wind = 0; return true;
    case 'p': calm(h); w.halt(h); h.hold = true; return true;
    case 'c': return w.cast(h, int(o[1], 0, 3), pos(o[2]), pos(o[3]));
    case 'd': return w.useSpell(h, pos(o[2]), pos(o[3]), int(o[1], 0, 1));
    case 'u': { const i = int(o[1], 0, 5); return typeof o[4] === 'string' && h.items[i] !== o[4] ? false : !!h.items[i] && w.useItem(h, i, pos(o[2]), pos(o[3])); }
    case 'e': return w.ward(h, pos(o[1]), pos(o[2]));
    case 'l': return w.up(h, int(o[1], 0, 3));
    case 'b': calm(h); w.halt(h); return w.startRecall(h);
    case 'y': return typeof o[1] === 'string' && Object.hasOwn(ITEMS, o[1]) && w.buy(h, o[1]);
    case 'v': { const i = int(o[1], 0, 5); return h.items[i] === o[2] && w.sell(h, i); }
    case 'r': { const b = o.slice(1); if (!isRoute(b)) return false; h.build = [...b]; return true; }
    case 'n': h.auto = !!o[1]; return true;
    case 'q': w.parry(h); return true;
    case 'z': h.bot = !!o[1]; h.mx = h.mz = 0; calm(h); w.halt(h); return true;
  }
  return false;
}
/** A number that sums up the match: two copies that agree on it are the same match */
export function digest(w: World): number { let a = 2166136261; const f = (v: number) => { a = Math.imul(a ^ (Math.round(v * 1000) | 0), 16777619); }; f(w.tick); f(w.units.length); for (const h of w.heroes) { f(h.x); f(h.z); f(h.hp); f(h.gold); f(h.xp); f(h.lvl * 8 + h.items.length); } for (const t of w.towers) f(t.hp); return a >>> 0; }
