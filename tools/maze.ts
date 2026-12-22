// `npm run maze`: carves the jungle maze and stores it in src/map/maze.ts
import { writeFileSync } from 'node:fs';
import { PITCH, carve } from '../src/map/layout';
const l = carve().map(w => [Math.round((w.x - 1.5) / PITCH), Math.round((w.z - 1.5) / PITCH), w.x === w.x2 ? 1 : 0, w.mask]);
writeFileSync('src/map/maze.ts', '// Written by `npm run maze`: [column, row, 1 = runs along z, phases it stands in]\nexport const MAZE: [number, number, number, number][] = ' + JSON.stringify(l) + ';\n'); console.log(l.length, 'walls per side');
