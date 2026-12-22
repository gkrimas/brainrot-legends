// `npm run voice`: records every narrator line (src/data/voice.ts) with the Italian voice of the brainrot videos and writes public/voice/*.mp3.
// Needs ffmpeg, curl and an ElevenLabs key in ELEVENLABS_API_KEY. Finished takes are kept in node_modules/.cache/voice, so only new or changed lines cost credits.
import { execFileSync as run } from 'node:child_process'; import { createHash } from 'node:crypto'; import { existsSync, mkdirSync, writeFileSync, readdirSync, rmSync, statSync, renameSync, readFileSync } from 'node:fs'; import { buildSync } from 'esbuild';
const C = 'node_modules/.cache/voice', OUT = 'public/voice', ADAM = 'pNInz6obpgDQGcFmaJgB', key = process.env.ELEVENLABS_API_KEY ?? 'none'; mkdirSync(C, { recursive: true }); mkdirSync(OUT, { recursive: true });
buildSync({ entryPoints: ['src/data/voice.ts'], bundle: true, platform: 'node', format: 'esm', outfile: C + '/lines.mjs' }); const { VOICE } = await import(process.cwd() + '/' + C + '/lines.mjs'); let used = 0;
for (const [k, text] of Object.entries(VOICE)) {
  const set = { stability: .38, similarity_boost: .8, style: .4, use_speaker_boost: true }, raw = `${C}/${createHash('sha1').update(text + JSON.stringify(set)).digest('hex').slice(0, 16)}.mp3`, out = `${OUT}/${k}.mp3`;
  if (!existsSync(raw)) {
    writeFileSync(C + '/body.json', JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: set })); const code = run('curl', ['-sS', '-m', '90', '-X', 'POST', `https://api.elevenlabs.io/v1/text-to-speech/${ADAM}?output_format=mp3_44100_128`, '-H', 'content-type: application/json', '-H', 'xi-api-key: ' + key, '--data-binary', '@' + C + '/body.json', '-o', C + '/part', '-w', '%{http_code}']).toString();
    if (code !== '200') { console.log('stopped at', k, code, readFileSync(C + '/part', 'utf8').slice(0, 300)); process.exitCode = 1; break; } renameSync(C + '/part', raw); used += text.length; if (existsSync(out)) rmSync(out);
  }
  if (!existsSync(out) || statSync(out).mtimeMs < statSync(raw).mtimeMs) run('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,loudnorm=I=-14:TP=-1:LRA=7', '-ac', '1', '-ar', '44100', '-b:a', '64k', out]);
}
for (const f of readdirSync(OUT)) if (!(f.slice(0, -4) in VOICE)) rmSync(`${OUT}/${f}`);
console.log('characters used now', used, '| clips', readdirSync(OUT).length);
