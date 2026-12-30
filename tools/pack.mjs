// node tools/pack.mjs <src dir> <out dir> <heroes|world> [ids...]: simplify, quantize and shrink baked GLBs for the web.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { dedup, prune, quantize, simplify, weld, textureCompress } from '@gltf-transform/functions'; import { MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'fs';
const [src, out, kind, ...ids] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS); await MeshoptSimplifier.ready; fs.mkdirSync(out, { recursive: true }); let tot = 0;
const list = ids.length ? ids : fs.readdirSync(src).filter(f => f.endsWith('.glb')).map(f => f.slice(0, -4));
for (const id of list) {
  const d = await io.read(`${src}/${id}.glb`), tris = () => d.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + p.getIndices().getCount() / 3, 0), t0 = tris(), big = /tower|core|crab|titan/.test(id), mid = /arch|spring|house|hut/.test(id), tiny = /stone|reed|fern|peb|ring|ball|duck|tuft|star|shroom|fruit|plinth|umb/.test(id), goal = kind === 'heroes' ? 10500 : Math.min(t0, /wall|dead|drock/.test(id) ? 3000 : /tree|rock/.test(id) ? 2500 : /spring|arch/.test(id) ? 4200 : t0);
  await d.transform(weld(), ...(t0 > goal ? [simplify({ simplifier: MeshoptSimplifier, ratio: goal / t0, error: .004 })] : []), dedup(), prune({ keepAttributes: false }));
  if (kind === 'heroes') for (const e of [.012, .03]) if (tris() > goal * 1.25) await d.transform(simplify({ simplifier: MeshoptSimplifier, ratio: goal / tris(), error: e }));
  await d.transform(quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
  const S = kind === 'heroes' ? [1024, 512, 512] : big ? [1024, 512, 512] : mid ? [768, 384, 256] : tiny ? [256, 128, 128] : [512, 256, 256];
  for (const m of d.getRoot().listMaterials()) for (const [t, s, q] of [[m.getBaseColorTexture(), S[0], kind === 'heroes' ? 80 : 76], [m.getNormalTexture(), S[1], kind === 'heroes' ? 82 : 74], [m.getMetallicRoughnessTexture(), S[2], 78]]) if (t) { const b = await sharp(t.getImage()).resize(s, s).webp({ quality: q, effort: 6 }).toBuffer(); t.setImage(new Uint8Array(b)).setMimeType('image/webp'); }
  d.createExtension(ALL_EXTENSIONS.find(e => e.EXTENSION_NAME === 'EXT_texture_webp')).setRequired(true); await io.write(`${out}/${id}.glb`, d); const kb = fs.statSync(`${out}/${id}.glb`).size / 1024 | 0; tot += kb; console.log(id, t0, '->', tris(), kb + 'KB');
}
console.log('total', tot, 'KB');
