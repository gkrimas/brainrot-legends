// Plays seeded matches and prints a fingerprint every minute. `npm run same` runs it on Chrome's engine and on Safari's and compares.
import { World } from '../src/engine/world'; import { digest, obey } from '../src/engine/orders'; import { makeBots, thinkAll } from '../src/ai/laneBots'; import { ROSTER, type Role } from '../src/data/roster50'; import { rng } from '../src/map/layout'; import { ITEMS } from '../src/data/items';
const roles: Role[] = ['EXP', 'Mid', 'Gold', 'Selva', 'Roamer'], ids = Object.keys(ITEMS), out: string[] = [];
for (let seed = 1; seed <= 6; seed++) {
  const R = rng(seed * 31), used = new Set<string>(), picks = [0, 1].flatMap(team => roles.map(role => { const l = ROSTER.filter(h => h.role === role && !used.has(h.id)), h = l[Math.floor(R() * l.length)]; used.add(h.id); return { id: h.id, team, role }; })), w = new World(picks, seed), bots = makeBots(w, null); w.quiet = true; w.heroes[1].bot = w.heroes[7].bot = false;
  while (w.over < 0 && w.t < 540) { if (w.tick % 4 === 0) for (const i of [1, 7]) { const h = w.heroes[i], x = h.x + (R() - .5) * 24, z = h.z + (R() - .5) * 24, k = R(); obey(w, h, k < .3 ? ['g', x, z, +(R() < .5)] : k < .45 ? ['m', Math.floor(R() * 65) - 1] : k < .75 ? ['c', Math.floor(R() * 4), x, z] : k < .8 ? ['d', Math.floor(R() * 2), x, z] : k < .86 ? ['l', Math.floor(R() * 4)] : k < .92 ? ['y', ids[Math.floor(R() * ids.length)]] : k < .95 ? ['u', Math.floor(R() * 6), x, z] : k < .97 ? ['e', x, z] : k < .985 ? ['h', 1] : ['a', w.units[Math.floor(R() * w.units.length)].id]); } thinkAll(bots, w); w.update(); w.ev.length = 0; if (w.tick % 1800 === 0) out.push(`${seed}:${w.tick}:${digest(w)}`); }
  out.push(`${seed}:end:${digest(w)}:${w.over}`);
}
console.log(out.join('\n'));
