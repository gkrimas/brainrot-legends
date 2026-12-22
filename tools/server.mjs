// Runs or deploys the match server with the fingerprint of the current rules: `npm run server` here, `npm run server:deploy` on Cloudflare.
import { spawnSync } from 'node:child_process'; import { sim } from './sim.mjs';
const [cmd = 'dev', ...rest] = process.argv.slice(2); process.exit(spawnSync('npx', ['wrangler', cmd, '--config', 'server/wrangler.jsonc', '--define', `__SIM__:"${sim()}"`, ...rest], { stdio: 'inherit' }).status ?? 1);
