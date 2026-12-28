// `npm run stuck [matches] [first seed]`: counts how long anyone walks into something that does not let them through, and what it is.
import { makeBots, thinkAll } from '../src/ai/laneBots';
import { World, Hero, type Unit } from '../src/engine/world';
import { ROSTER } from '../src/data/roster50';
import { clear } from '../src/engine/nav';
import { PROPS, THICK, WALLS, hyp, phaseAt } from '../src/map/layout';
const roles = ['EXP', 'Mid', 'Gold', 'Selva', 'Roamer'] as const, n = +(process.argv[2] ?? 12), s0 = +(process.argv[3] ?? 1), show = process.argv[4], tot: Record<string, { s: number; n: number; long: number; alive: number; dither: number }> = {}, why: Record<string, number> = {};
/** What is in front of it */
function front(w: World, u: Unit) {
  const x = u.x + Math.sin(u.dir) * .5, z = u.z + Math.cos(u.dir) * .5; if (Math.max(Math.abs(x), Math.abs(z)) > 56.4) return 'border'; if (w.walls.length && w.walls.some((q: any) => hyp((q.x ?? 0) - x, (q.z ?? 0) - z) < 6)) return 'spellwall'; if (PROPS.some(p => hyp(p.x - x, p.z - z) < p.r + .6)) return 'prop'; if (WALLS.some(q => q.mask >> phaseAt(w.t) & 1 && hyp(x - Math.max(Math.min(q.x, q.x2), Math.min(Math.max(q.x, q.x2), x)), z - Math.max(Math.min(q.z, q.z2), Math.min(Math.max(q.z, q.z2), z))) < THICK + .6)) return 'maze';
  const t = w.towers.concat(w.cores).find(b => b.alive && hyp(b.x - x, b.z - z) < b.r + 1.1); if (t) return t.kind; const o = w.units.find(o => o !== u && o.alive && o.kind !== 'tower' && hyp(o.x - x, o.z - z) < o.r + u.r); return o ? 'body ' + o.kind : '?';
}
const run = new Map<Unit, { on: number; x: number[]; z: number[]; di: number }>();
for (let s = 0; s < n; s++) {
  const seed = s0 + s, w = new World([0, 1].flatMap(team => roles.map((role, i) => ({ id: ROSTER[(seed * 7 + team * 5 + i * 3) % 50].id, team, role }))), seed), bots = makeBots(w, null); run.clear();
  while (w.over < 0 && w.t < 1500) {
    thinkAll(bots, w); w.update(); w.ev.length = 0;
    for (const u of w.units) {
      if (!u.alive || u.kind === 'tower' || u.kind === 'core') { run.delete(u); continue; } const k = u.kind === 'camp' || u.kind === 'boss' ? 'beast' : u.kind, q = tot[k] ??= { s: 0, n: 0, long: 0, alive: 0, dither: 0 }; q.alive += 1 / 30; let r = run.get(u); if (!r) run.set(u, r = { on: 0, x: [], z: [], di: 0 });
      if (!u.moving || u.dash || u.pushT > 0 || u.stun > 0 || u.root > 0 || u.fear > 0 || u.charm > 0) { r.on = 0; r.x.length = r.z.length = 0; continue; }
      const f = (u.x - u.px) * Math.sin(u.dir) + (u.z - u.pz) * Math.cos(u.dir), v = w.speed(u) / 30; r.x.push(u.x); r.z.push(u.z); if (r.x.length > 45) { r.x.shift(); r.z.shift(); if (hyp(u.x - r.x[0], u.z - r.z[0]) < v * 45 * .25) q.dither += 1 / 30; }
      if (f > v * .35) { if (r.on > 0) r.on = Math.max(0, r.on - 2); continue; } if (++r.on < 12) continue; q.s += 1 / 30; if (r.on === 60) q.long++; if (r.on > 12) continue; q.n++;
      const c = `${k} by ${front(w, u)}` + (u instanceof Hero ? u.path.length ? clear(u.x, u.z, u.path[u.pi * 2], u.path[u.pi * 2 + 1]) ? ', way looks clear' : u.path.length === 2 ? ', no path found' : ', way point behind it' : ', no path' : u.tgt ? ', after ' + u.tgt.kind : ''); why[c] = (why[c] ?? 0) + 1; if (show && c.includes(show)) console.log(seed, w.t.toFixed(1), u instanceof Hero ? u.name : u.sub, c, '|', u.x.toFixed(1), u.z.toFixed(1), '->', u.path.map(v => v.toFixed(1)).join(' '), '@', u.pi, 'goal', u.gx.toFixed(1), u.gz.toFixed(1));
    }
  }
}
for (const [k, q] of Object.entries(tot)) console.log(k.padEnd(7), 'blocked', (q.s / n).toFixed(1).padStart(6), 's per match,', (q.s / q.alive * 100).toFixed(2) + '% of its life,', q.n, 'times,', q.long, 'over 2 s | back and forth', (q.dither / n).toFixed(1), 's per match');
console.log(Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, v]) => `${String(v).padStart(5)} ${k}`).join('\n'));
