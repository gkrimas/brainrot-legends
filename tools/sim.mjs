// Fingerprint of everything that decides how a match unfolds. The site and the server are built with it and refuse to play together when it differs.
import { createHash } from 'node:crypto'; import { readFileSync, readdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const at = p => fileURLToPath(new URL('../src/' + p, import.meta.url)), list = d => readdirSync(at(d)).filter(f => f.endsWith('.ts') && !/^(loop|voice|best)\./.test(f)).sort().map(f => d + '/' + f);
export const sim = () => { const h = createHash('sha256'); for (const f of [...list('engine'), ...list('ai'), ...list('data'), 'map/layout.ts', 'map/maze.ts', 'net/proto.ts']) h.update(f).update(readFileSync(at(f))); return h.digest('hex').slice(0, 10); };
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(sim());
