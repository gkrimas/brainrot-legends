// Headless bot-vs-bot matches. `npm run balance` reports; `npm run balance -- --tune` also rewrites src/data/balance.ts.
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { TUNE } from '../src/data/balance';
import { ROSTER, type Role } from '../src/data/roster50';
import { rng } from '../src/map/layout';
import { World } from '../src/engine/world';
import { makeBots } from '../src/ai/laneBots';
const ROLES: Role[] = ['EXP', 'Mid', 'Gold', 'Selva', 'Roamer'];
interface Res { win: number; t: number; a: string[]; b: string[]; k: number; towers: number; lvl: number; stat: Record<string, number[]> }
function match(seed: number): Res {
  const R = rng(seed * 7919 + 13), a: string[] = [], b: string[] = []; for (const r of ROLES) { const p = ROSTER.filter(h => h.role === r), i = Math.floor(R() * p.length); let j = Math.floor(R() * (p.length - 1)); if (j >= i) j++; a.push(p[i].id); b.push(p[j].id); }
  const w = new World([...a.map(id => ({ id, team: 0 })), ...b.map(id => ({ id, team: 1 }))], seed), bots = makeBots(w, null); w.quiet = true; while (w.over < 0 && w.t < 1800) { for (const x of bots) x.think(); w.update(); w.ev.length = 0; }
  const stat: Record<string, number[]> = {}; for (const h of w.heroes) stat[h.def0.id + '|' + h.role] = [h.kills, h.deaths, h.assists, h.dmgDone, h.earned / w.t * 60]; const hp = (t: number) => w.towers.filter(o => o.team === t && o.alive).length; return { win: w.over >= 0 ? w.over : hp(0) >= hp(1) ? 0 : 1, t: w.t, a, b, k: w.score[0] + w.score[1], towers: 18 - hp(0) - hp(1), lvl: w.heroes.reduce((s, h) => s + h.lvl, 0) / 10, stat };
}
if (!isMainThread) { Object.assign(TUNE, workerData.tune); const out: Res[] = []; for (const s of workerData.seeds) out.push(match(s)); parentPort!.postMessage(out); }
else {
  const arg = (n: string, d: number) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : +process.argv[i + 1]; }, N = arg('n', 400), rounds = process.argv.includes('--tune') ? arg('rounds', 6) : 1; let base = arg('seed', 1);
  const run = async (n: number) => { const k = Math.max(1, cpus().length), seeds = Array.from({ length: n }, (_, i) => base + i); base += n; return (await Promise.all(Array.from({ length: k }, (_, c) => new Promise<Res[]>((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { tune: { ...TUNE }, seeds: seeds.filter((_, i) => i % k === c) } }); w.on('message', ok); w.on('error', no); })))).flat(); };
  for (let r = 0; r < rounds; r++) {
    const t0 = Date.now(), res = await run(N), g: Record<string, [number, number]> = {}, th: Record<string, number> = {}; for (const h of ROSTER) { g[h.id] = [0, 0]; th[h.id] = 0; } for (const m of res) { for (const id of m.a) { g[id][1]++; if (!m.win) g[id][0]++; } for (const id of m.b) { g[id][1]++; if (m.win) g[id][0]++; } }
    for (let e = 0; e < 300; e++) { const gr: Record<string, number> = {}; for (const m of res) { let s = 0; for (const i of m.a) s += th[i]; for (const i of m.b) s -= th[i]; const p = 1 / (1 + Math.exp(-s)), d = (m.win ? 0 : 1) - p; for (const i of m.a) gr[i] = (gr[i] ?? 0) + d; for (const i of m.b) gr[i] = (gr[i] ?? 0) - d; } for (const i in gr) th[i] += .02 * (gr[i] - th[i] * 3); }
    const wr = ROSTER.map(h => ({ id: h.id, role: h.role, w: g[h.id][0] / Math.max(1, g[h.id][1]), n: g[h.id][1], th: th[h.id] })).sort((a, b) => b.w - a.w), T = res.map(m => m.t / 60).sort((a, b) => a - b), av = (f: (m: Res) => number) => res.reduce((s, m) => s + f(m), 0) / res.length;
    console.log(`round ${r + 1}: ${N} matches in ${((Date.now() - t0) / 1000).toFixed(0)}s | blue ${(100 * (1 - av(m => m.win))).toFixed(1)}% | minutes p10/50/90 ${[.1, .5, .9].map(q => T[Math.floor(q * (T.length - 1))].toFixed(1)).join('/')} | unfinished ${res.filter(m => m.t >= 1800).length} | kills ${av(m => m.k).toFixed(1)} | towers ${av(m => m.towers).toFixed(1)} | level ${av(m => m.lvl).toFixed(1)}`);
    console.log('  win% range', (wr[wr.length - 1].w * 100).toFixed(0), '-', (wr[0].w * 100).toFixed(0), '| spread sd', (Math.sqrt(wr.reduce((s, h) => s + (h.w - .5) ** 2, 0) / wr.length) * 100).toFixed(1), '| sampling sd', (50 / Math.sqrt(N / 5)).toFixed(1), '| top', wr.slice(0, 5).map(h => h.id + ' ' + (h.w * 100).toFixed(0)).join(', '), '| bottom', wr.slice(-5).map(h => h.id + ' ' + (h.w * 100).toFixed(0)).join(', '));
    if (r === rounds - 1) for (const role of ROLES) { const s = [0, 0, 0, 0, 0]; let n = 0; for (const m of res) for (const k in m.stat) if (k.endsWith('|' + role)) { m.stat[k].forEach((v, i) => s[i] += v); n++; } console.log('  ' + role.padEnd(7), 'KDA', s.slice(0, 3).map(v => (v / n).toFixed(1)).join('/'), 'damage', (s[3] / n).toFixed(0), 'gold/min', (s[4] / n).toFixed(0)); }
    if (process.argv.includes('--tune')) { for (const h of ROSTER) TUNE[h.id] = +Math.max(.8, Math.min(1.2, (TUNE[h.id] ?? 1) * Math.exp(-th[h.id] * .13))).toFixed(3); writeFileSync('src/data/balance.ts', '// Per-hero power multipliers, written by `npm run balance -- --tune`. 1 = role baseline.\nexport const TUNE: Record<string, number> = ' + JSON.stringify(TUNE, null, 1).replace(/\n /g, ' ').replace('\n}', ' }') + ';\n'); }
  }
}
