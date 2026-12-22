// Loads models and painted textures, with progress. Every url is relative, so the build runs from any folder.
import * as T from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
const loader = new GLTFLoader(); loader.register(p => { (p as any).textureLoader = new T.TextureLoader((p as any).options.manager); return { name: 'img-textures' } as any; });
const cache = new Map<string, Promise<GLTF>>(), base = './';
export const model = (id: string) => { let p = cache.get(id); if (!p) { p = retry(() => loader.loadAsync(`${base}models/${id}.glb`)); p.catch(() => cache.delete(id)); cache.set(id, p); } return p; };
/** Frees the GPU memory of cached models that `drop` selects */
export function release(drop: (id: string) => boolean) { for (const [id, p] of cache) if (drop(id)) { cache.delete(id); p.then(g => g.scene.traverse(o => { const m = o as T.Mesh; if (!m.isMesh) return; m.geometry.dispose(); const k = m.material as T.MeshStandardMaterial; for (const t of [k.map, k.normalMap, k.roughnessMap, k.metalnessMap, k.aoMap, k.emissiveMap]) t?.dispose(); k.dispose(); }), () => { }); } }
async function retry<A>(f: () => Promise<A>, n = 3): Promise<A> { for (let i = 0; ; i++) try { return await f(); } catch (e) { if (i >= n - 1) throw e; await new Promise(r => setTimeout(r, 400 * (i + 1))); } }
export const image = (url: string) => retry(() => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.crossOrigin = "anonymous"; i.src = base + url; }));
export const portrait = (id: string) => `${base}portraits/${id}.webp`;
export const itemIcon = (id: string) => `${base}items/${id}.webp`;
export const GROUND = ['grass', 'path', 'cobble', 'river', 'dire', 'direpath', 'marble', 'obsidian', 'cliff'];
/** Colour + height of all ground tiles in one array texture */
export async function groundTiles(n: number, aniso: number) {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!; c.width = c.height = n; const d = new Uint8Array(n * n * 4 * GROUND.length);
  await Promise.all(GROUND.map(async (k, i) => { const [a, b] = await Promise.all([image(`tex/${k}.webp`), image(`tex/${k}_h.webp`)]); g.clearRect(0, 0, n, n); g.drawImage(a, 0, 0, n, n); const p = g.getImageData(0, 0, n, n).data; g.drawImage(b, 0, 0, n, n); const h = g.getImageData(0, 0, n, n).data; for (let q = 0; q < p.length; q += 4) p[q + 3] = h[q]; d.set(p, i * n * n * 4); }));
  const t = new T.DataArrayTexture(d, n, n, GROUND.length); t.format = T.RGBAFormat; t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return t;
}
