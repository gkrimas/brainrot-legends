// Checks what each skill gains per rank (data/grow.ts): every word must change something, and texts must not promise a number that now moves.
// `npm run grow` reports problems; `npm run grow -- all` prints the whole table.
import { TABLE, grown } from '../src/data/grow'; import { ROSTER } from '../src/data/roster50';
let bad = 0; const v = (f: string, n: number) => f === '%' ? Math.round(n * 100) + '%' : f === 's' ? n.toFixed(2) + 's' : f === 'm' ? n.toFixed(1) + 'm' : String(Math.round(n));
for (const h of ROSTER) h.kit.forEach((s, i) => {
  const l = Array.from({ length: s.ult ? 3 : 4 }, (_, r) => grown(s, r + 1)), rows = l[0].rows.map(([n, f], j) => ({ n, f, x: l.map(q => q.rows[j][2]) })), line = `${h.id}.${i} [${TABLE[h.id][i]}] ${rows.map(r => `${r.n} ${r.x.map(x => v(r.f, x)).join('/')}`).join(' | ')}`;
  for (const r of rows) if (!r.x[0] && !r.x[1] || r.x[0] === r.x.at(-1)) { bad++; console.log('nothing grows:', r.n, line); }
  if (!s.dmg && l[0].curve) { bad++; console.log('no damage to grow:', line); }
  const nums = s.text.match(/\d+(,\d+)?( ?(s|%|m)\b)?|\b(dois|duas|três|quatro|cinco|seis|sete)\b/gi); if (nums && process.argv[2] !== 'all' && rows.length) console.log('look:', nums.join(' '), '|', line, '|', s.text); if (process.argv[2] === 'all') console.log(line);
});
console.log(bad ? bad + ' problems' : 'all ok'); if (bad) process.exitCode = 1;
