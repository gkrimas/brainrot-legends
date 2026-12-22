// `npm run dano`: what each hero really does to a standing target in 8 seconds, at levels 1, 6 and 12, split into skills and basic attacks.
import { ITEMS } from '../src/data/items';
import { ROSTER, type Role } from '../src/data/roster50';
import { World } from '../src/engine/world';
const GOLD = { 1: 0, 6: 2300, 12: 6200 } as Record<number, number>, T = 8, dist = 3;
export function dps(id: string, role: Role, lvl: number) {
  const w = new World([{ id, team: 0 }, { id: id === 'patapim' ? 'lirili' : 'patapim', team: 1 }], 3); w.quiet = true; const [h, t] = w.heroes; h.lvl = lvl; h.pts = lvl; h.bot = true; w.autoUp(h); let g = GOLD[lvl]; h.x = -55; h.z = 55; for (; ;) { h.gold = g; const n = w.nextItem(h); if (!n || !w.buy(h, n)) break; g = h.gold; } t.max = 1e6; const def = 26 + lvl * 3.2, out = [0, 0]; h.x = 0; h.z = 0; w.t = 30; w.nextWave = 1e9; w.bossAt = 1e9; for (const c of w.camps) c.at = 1e9; t.bot = false; void ITEMS;
  const start = w.t; while (w.t < start + T) { t.alive = true; t.hp = 5e5; t.def = def; t.x = dist; t.z = 0; t.pushT = 0; t.fear = t.charm = 0; t.dash = null; h.hp = h.max * .7; h.dir = Math.PI / 2; h.wish = t; h.chase = true; if (h.x < -6 || h.x > 9) { h.x = 0; h.z = 0; } t.seen[0] = true; for (const i of [3, 0, 1, 2]) { const k = h.def0.kit[i]; if (!w.ready(h, i)) continue; if (h.re[i] && k.re?.ops?.some(o => o.k === 'dash' && o.to)) continue; if (w.cast(h, i, t.x, t.z)) break; } w.update(); for (const e of w.ev) if (e.t === 'hit' && e.id === t.id) out[e.skill ? 0 : 1] += e.n; w.ev.length = 0; }
  return [out[0] / T, out[1] / T];
}
const rows = ROSTER.map(d => ({ d, r: [1, 6, 12].map(l => dps(d.id, d.role, l)) })), only = process.argv[2]; console.log('dano por segundo (spells + ataques), alvo parado por 8 s\n' + 'boneco'.padEnd(14) + 'papel'.padEnd(8) + ['nível 1', 'nível 6', 'nível 12'].map(s => s.padEnd(16)).join(''));
for (const role of ['EXP', 'Mid', 'Gold', 'Selva', 'Roamer']) { const l = rows.filter(r => r.d.role === role).sort((a, b) => b.r[1][0] + b.r[1][1] - a.r[1][0] - a.r[1][1]); if (only && only !== role) continue; for (const { d, r } of l) console.log(d.id.padEnd(14) + role.padEnd(8) + r.map(([s, a]) => `${Math.round(s + a)} (${Math.round(s)}+${Math.round(a)})`.padEnd(16)).join('')); }
