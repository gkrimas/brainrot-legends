// Renderer, camera rig, day/night light, and post processing (bloom, grade, vignette).
import * as T from 'three';
import { H } from '../map/terrain';
import { M } from '../map/layout';
import { inWall } from '../engine/sight';
import { FN, U, fogData, fogTex } from './shade';
export type Quality = 'low' | 'mid' | 'high';
export const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window && innerWidth < 1100;
const V = T.Vector3, day = { sun: new T.Color('#ffe9c2'), sunI: 2.65, sky: new T.Color('#b9d7ff'), gnd: new T.Color('#6a7a4a'), hemi: 1.05, fog: new T.Color('#8fb7c4'), dir: new V(-.52, 1, .42) }, night = { sun: new T.Color('#7fa4ff'), sunI: 1.45, sky: new T.Color('#4458a8'), gnd: new T.Color('#2a2440'), hemi: 1.0, fog: new T.Color('#141c3c'), dir: new V(.45, 1, .35) };
export class Stage {
  r: T.WebGLRenderer; scene = new T.Scene(); cam = new T.PerspectiveCamera(38, 1, 1, 260); sun = new T.DirectionalLight(); hemi = new T.HemisphereLight(); q: Quality; w = 1; h = 1; dpr = 1;
  focus = new V(-55, 0, 55); look = new V(-55, 0, 55); locked = true; zoom = 1; shakeT = 0; shakeV = 0; night = 0; /** power cut, 0..1 */ dark = 0; pitch = 52 * Math.PI / 180; yaw = 0; reduce = false; /** how much farther than usual the camera stands, see resize */ back = 1; private seen = ''; hurt = 0; dead = 0;
  private post: Post | null = null; private ray = new T.Raycaster(); private envD!: T.Texture;
  constructor(public canvas: HTMLCanvasElement, q: Quality) {
    this.q = q; const gl = this.r = new T.WebGLRenderer({ canvas, antialias: q === 'low', powerPreference: 'high-performance', stencil: false, depth: q === 'low' }); gl.toneMapping = q === 'low' ? T.ACESFilmicToneMapping : T.NoToneMapping; gl.toneMappingExposure = 1; gl.info.autoReset = false;
    const s = this.scene; s.add(this.sun, this.sun.target, this.hemi); s.fog = new T.Fog('#8fb7c4', 60, 150); s.background = new T.Color('#0c1418'); this.envD = this.env(); s.environment = this.envD; this.shadows(q === 'high'); this.resize();
  }
  private shadows(on: boolean) { const l = this.sun; this.r.shadowMap.enabled = on; this.r.shadowMap.type = T.PCFShadowMap; l.castShadow = on; if (on) { l.shadow.mapSize.set(2048, 2048); const c = l.shadow.camera; c.left = -30; c.right = 30; c.top = 26; c.bottom = -26; c.near = 1; c.far = 90; l.shadow.bias = -.0006; l.shadow.normalBias = .05; l.shadow.intensity = .82; } }
  private env() { // small painted sky used only for reflections
    const s = new T.Scene(), g = new T.SphereGeometry(10, 32, 16), m = new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;void main(){vec3 c=mix(vec3(.16,.17,.12),vec3(.62,.74,.9),smoothstep(-.15,.35,p.y));c=mix(c,vec3(.26,.42,.75),smoothstep(.3,1.,p.y));float s=max(0.,dot(p,normalize(vec3(-.5,.75,.45))));c+=vec3(1.,.85,.6)*(pow(s,60.)*9.+pow(s,8.)*.7);float b=max(0.,dot(p,normalize(vec3(.7,.35,-.6))));c+=vec3(.5,.7,1.)*pow(b,14.)*1.4;gl_FragColor=vec4(c,1.);}` }); s.add(new T.Mesh(g, m)); const p = new T.PMREMGenerator(this.r), t = p.fromScene(s, .02).texture; p.dispose(); g.dispose(); m.dispose(); return t;
  }
  /** On a screen much wider than tall (a phone lying down) the same lens would stretch whatever is near the sides, so the lens gets narrower and the camera steps back: the same height of map, without the stretch. Phones also see a little more of it */
  private lens(w: number, h: number) { const tall = w < h, base = Math.tan((tall ? 25 : 19) * Math.PI / 180), most = isTouch ? .5 : .62, t = tall ? base : Math.min(base, most / (w / h)); this.back = base / t * (isTouch && !tall ? 1.14 : 1); this.cam.fov = Math.atan(t) * 360 / Math.PI; const f = this.scene.fog as T.Fog, more = 25.5 * (this.back - 1); f.near = 60 + more; f.far = 150 + more; }
  /** True when the canvas on the page no longer has the size being drawn. Phones may tell of a turn before the page has its new size */
  get stale() { return `${this.canvas.clientWidth}x${this.canvas.clientHeight}` !== this.seen; }
  resize(scale = 1) { this.seen = `${this.canvas.clientWidth}x${this.canvas.clientHeight}`; const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight; this.w = w; this.h = h; const cap = this.q === 'high' ? 2 : this.q === 'mid' ? 1.6 : 1.25; this.dpr = Math.min(devicePixelRatio || 1, 2, cap) * scale; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.lens(w, h); this.cam.updateProjectionMatrix(); if (this.q !== 'low') { this.post ??= new Post(this.r, this.q === 'high' ? 4 : 0); this.post.size(Math.floor(w * this.dpr), Math.floor(h * this.dpr)); } }
  setQuality(q: Quality) { if (q === this.q) return; this.q = q; if (q === 'low') { this.post?.dispose(); this.post = null; } this.r.toneMapping = q === 'low' ? T.ACESFilmicToneMapping : T.NoToneMapping; this.shadows(q === 'high'); this.scene.traverse(o => { const m = (o as T.Mesh).material as T.Material; if (m) m.needsUpdate = true; }); this.resize(); }
  shake(v: number) { if (!this.reduce) this.shakeV = Math.min(1.1, this.shakeV + v); }
  /** Moves the camera and blends the light. `t` is seconds, `dt` the frame time. */
  frame(t: number, dt: number, night01: number) {
    const k = this.night = night01, f = this.focus, l = this.look; l.lerp(f, 1 - Math.exp(-dt * (this.locked ? 11 : 16))); this.shakeV *= Math.exp(-dt * 6); const s = this.shakeV * .5, dist = 25.5 * this.zoom * this.back, y = H(l.x, l.z) * .6; const cx = l.x + Math.sin(t * 47) * s, cz = l.z + Math.cos(t * 39) * s;
    this.cam.position.set(cx + Math.sin(this.yaw) * Math.cos(this.pitch) * dist, y + Math.sin(this.pitch) * dist, cz + Math.cos(this.yaw) * Math.cos(this.pitch) * dist); this.cam.lookAt(cx, y + .6, cz - .6);
    const a = day, b = night, u = this.sun; u.color.lerpColors(a.sun, b.sun, k); const dusk = 4 * k * (1 - k); u.color.lerp(DUSK, dusk * .6); u.intensity = a.sunI + (b.sunI - a.sunI) * k; this.hemi.color.lerpColors(a.sky, b.sky, k); this.hemi.groundColor.lerpColors(a.gnd, b.gnd, k); this.hemi.intensity = a.hemi + (b.hemi - a.hemi) * k; (this.scene.fog as T.Fog).color.lerpColors(a.fog, b.fog, k); (this.scene.background as T.Color).copy((this.scene.fog as T.Fog).color); this.scene.environmentIntensity = .62 - .3 * k; if (this.dark > 0) { const q = 1 - .5 * this.dark; u.intensity *= q; this.hemi.intensity *= q; this.scene.environmentIntensity *= q; } U.uGlow.value = 1.6 * (1 - .8 * this.dark);
    D.copy(a.dir).lerp(b.dir, k).normalize(); const g = 60 / 2048, tx = Math.round(l.x / g) * g, tz = Math.round((l.z - 3) / g) * g; u.target.position.set(tx, 0, tz); u.position.set(tx, 0, tz).addScaledVector(D, 45); U.uTime.value = t; U.uNight.value = k; U.uRimA.value.lerpColors(RD, RN, k);
  }
  render(sc: T.Scene = this.scene, cam: T.Camera = this.cam) { this.r.info.reset(); if (this.post) this.post.render(sc, cam, sc === this.scene ? this.night : .25, this.hurt, this.dead); else this.r.render(sc, cam); }
  get envMap() { return this.envD; }
  /** Ground point under a screen position */
  ground(px: number, py: number, out = new V()) { this.ray.setFromCamera(N2.set(px / this.w * 2 - 1, 1 - py / this.h * 2), this.cam); const o = this.ray.ray.origin, d = this.ray.ray.direction; let y = 0; for (let i = 0; i < 4; i++) { const k = (y - o.y) / d.y; out.set(o.x + d.x * k, y, o.z + d.z * k); y = H(out.x, out.z); } return out; }
  /** World to CSS pixels. z>1 means behind the camera. */
  project(x: number, y: number, z: number, out = P) { out.set(x, y, z).project(this.cam); out.x = (out.x * .5 + .5) * this.w; out.y = (.5 - out.y * .5) * this.h; return out; }
  view(x: number, z: number) { this.focus.set(Math.max(-M + 3, Math.min(M - 3, x)), 0, Math.max(-M + 3, Math.min(M - 1, z))); }
}
const TAU = Math.PI * 2, DUSK = new T.Color('#ff9a58'), D = new V(), RD = new T.Color('#ffe6bd'), RN = new T.Color('#8fb4ff'), N2 = new T.Vector2(), P = new V();
/** Fog of war, painted on a small grid and eased over time. Walls throw a shadow: every eye sends out rays that end on the far side of the first wall, so the wall itself stays lit */
const want = new Float32Array(FN * FN), cur = new Float32Array(FN * FN), RAYS = 200, reach = new Float32Array(RAYS + 1);
export function fogOfWar(eyes: { x: number; z: number; r: number; over: boolean }[], dt: number, all = false) {
  if (all) want.fill(1); else { want.fill(0); for (const e of eyes) {
    const r = e.r + 1, free = e.over || inWall(e.x, e.z), x0 = Math.max(0, Math.floor(e.x + 64 - r)), x1 = Math.min(FN - 1, Math.ceil(e.x + 64 + r)), z0 = Math.max(0, Math.floor(e.z + 64 - r)), z1 = Math.min(FN - 1, Math.ceil(e.z + 64 + r));
    if (!free) { for (let k = 0; k < RAYS; k++) { const s = Math.sin(k / RAYS * TAU), c = Math.cos(k / RAYS * TAU); let d = .4, hit = false; for (; d < r; d += .4) if (inWall(e.x + s * d, e.z + c * d)) hit = true; else if (hit) break; reach[k] = d < r ? d : 99; } reach[RAYS] = reach[0]; }
    for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) { const dx = i + .5 - 64 - e.x, dz = j + .5 - 64 - e.z, d = Math.hypot(dx, dz), k = j * FN + i; let v = Math.max(0, Math.min(1, (e.r + .8 - d) / 2.4)); if (v <= want[k]) continue; if (!free && d > 1.5) { const q = (Math.atan2(dx, dz) / TAU + 1) % 1 * RAYS, n = Math.floor(q), a = Math.max(0, Math.min(1, reach[n] + .7 - d)), b = Math.max(0, Math.min(1, reach[n + 1] + .7 - d)); v *= a + (b - a) * (q - n); } if (v > want[k]) want[k] = v; }
  } }
  const a = 1 - Math.exp(-dt * 5); for (let i = 0; i < cur.length; i++) { cur[i] += (want[i] - cur[i]) * a; fogData[i] = cur[i] * 255; } fogTex.needsUpdate = true;
}
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
class Post {
  a: T.WebGLRenderTarget; mips: T.WebGLRenderTarget[] = []; q = new T.Mesh(new T.PlaneGeometry(2, 2)); c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); s = new T.Scene(); bright: T.ShaderMaterial; down: T.ShaderMaterial; up: T.ShaderMaterial; out: T.ShaderMaterial;
  constructor(public r: T.WebGLRenderer, samples: number) {
    const o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false } as const; this.a = new T.WebGLRenderTarget(4, 4, { ...o, depthBuffer: true, samples }); for (let i = 0; i < 5; i++) this.mips.push(new T.WebGLRenderTarget(4, 4, o)); this.q.frustumCulled = false; this.s.add(this.q);
    const m = (f: string, u: Record<string, T.IUniform>, add = false) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, blending: add ? T.AdditiveBlending : T.NoBlending, transparent: add });
    this.bright = m('varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);c+=min(texture2D(t,v+p*vec2(1.,1.)).rgb,vec3(3.));c+=min(texture2D(t,v+p*vec2(-1.,1.)).rgb,vec3(3.));c+=min(texture2D(t,v+p*vec2(1.,-1.)).rgb,vec3(3.));c+=min(texture2D(t,v+p*vec2(-1.,-1.)).rgb,vec3(3.));c*=.25;float l=max(c.r,max(c.g,c.b));c*=smoothstep(.82,1.9,l);gl_FragColor=vec4(c,1.);}', { t: { value: null }, p: { value: new T.Vector2() } });
    this.down = m('varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+p*vec2(1.,1.)).rgb+texture2D(t,v+p*vec2(-1.,1.)).rgb+texture2D(t,v+p*vec2(1.,-1.)).rgb+texture2D(t,v+p*vec2(-1.,-1.)).rgb;gl_FragColor=vec4(c/8.,1.);}', { t: { value: null }, p: { value: new T.Vector2() } });
    this.up = m('varying vec2 v;uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=texture2D(t,v+p*vec2(2.,0.)).rgb+texture2D(t,v+p*vec2(-2.,0.)).rgb+texture2D(t,v+p*vec2(0.,2.)).rgb+texture2D(t,v+p*vec2(0.,-2.)).rgb+2.*(texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+p*vec2(1.,-1.)).rgb+texture2D(t,v+p*vec2(-1.,1.)).rgb);gl_FragColor=vec4(c/12.*k,1.);}', { t: { value: null }, p: { value: new T.Vector2() }, k: { value: 1 } }, true);
    this.out = m(`varying vec2 v;uniform sampler2D t,b;uniform float n,hurt,dead,asp;uniform vec2 p;
vec3 aces(vec3 x){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*(x/.62);vec3 a=x*(x+.0245786)-.000090537,c=x*(.983729*x+.4329510)+.238081;return clamp(B*(a/c),0.,1.);}
void main(){vec3 c=texture2D(t,v).rgb;vec3 e=(texture2D(t,v+vec2(p.x,0.)).rgb+texture2D(t,v-vec2(p.x,0.)).rgb+texture2D(t,v+vec2(0.,p.y)).rgb+texture2D(t,v-vec2(0.,p.y)).rgb)*.25;c=max(c+(c-min(e,c*3.+.1))*.28,0.);c+=texture2D(b,v).rgb*(.55+.35*n);
c=aces(c*1.04);float l=dot(c,vec3(.3,.59,.11));vec3 sh=mix(vec3(.96,1.,1.07),vec3(.88,.96,1.18),n),hi=mix(vec3(1.05,1.01,.94),vec3(.98,1.,1.06),n);c*=mix(sh,hi,smoothstep(.05,.75,l));c=mix(vec3(l),c,mix(1.04,1.04,n)*(1.-dead*.85));c=mix(c,c*c*(3.-2.*c),.22);
vec2 q=(v-.5)*vec2(min(asp,1.6),1.);float d=dot(q,q);c*=1.-smoothstep(.16,.95,d)*.62;c=mix(c,vec3(.55,.02,.02),hurt*smoothstep(.16,.8,d)*.42);
c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}`, { t: { value: this.a.texture }, b: { value: this.mips[0].texture }, n: { value: 0 }, hurt: { value: 0 }, dead: { value: 0 }, asp: { value: 1 }, p: { value: new T.Vector2() } });
  }
  size(w: number, h: number) { this.a.setSize(w, h); this.out.uniforms.p.value.set(1 / w, 1 / h); this.out.uniforms.asp.value = w / h; let k = 2; for (const m of this.mips) { m.setSize(Math.max(2, Math.ceil(w / k)), Math.max(2, Math.ceil(h / k))); k *= 2; } }
  private pass(m: T.ShaderMaterial, to: T.WebGLRenderTarget | null) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.s, this.c); }
  render(s: T.Scene, c: T.Camera, n: number, hurt: number, dead: number) {
    const r = this.r, M = this.mips; r.setRenderTarget(this.a); r.clear(); r.render(s, c); const ac = r.autoClear; r.autoClear = false; const px = (m: T.ShaderMaterial, t: T.WebGLRenderTarget, k = 1) => { m.uniforms.t.value = t.texture; m.uniforms.p.value.set(k / t.width, k / t.height); }; px(this.bright, this.a); this.pass(this.bright, M[0]); for (let i = 1; i < M.length; i++) { px(this.down, M[i - 1]); this.pass(this.down, M[i]); }
    for (let i = M.length - 1; i > 0; i--) { px(this.up, M[i]); this.up.uniforms.k.value = .85; this.pass(this.up, M[i - 1]); } const u = this.out.uniforms; u.n.value = n; u.hurt.value = hurt; u.dead.value = dead; this.pass(this.out, null); r.autoClear = ac;
  }
  dispose() { this.a.dispose(); this.mips.forEach(m => m.dispose()); }
}
