// Draws the arena: painted ground, river, forest, towers, cores and small props, all lifted by the relief in terrain.ts.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BUSHES, CAMPS, CORE, PATHS, PIT, PROPS, SPAWN, TOWERS, baseD, campD, laneD, riverD, rng } from './layout';
import { H, HN, SN, WATER, WORLD, noise, paint } from './terrain';
import { COMMON, HGT, U, skin } from '../scene/shade';
import { groundTiles, model } from '../scene/assets';
import type { Quality } from '../scene/setup';
import type { World } from '../engine/world';
const O = new T.Object3D(), COL = new T.Color(), side = (x: number, z: number) => (x - z) / 1.414 + (noise(x * .35, z * .35) - .5) * 9;
export class Arena {
  group = new T.Group(); towers: { id: number; g: T.Object3D; spin: T.Object3D[]; fall: number; team: number }[] = []; private spins: { o: T.Object3D; k: number }[] = []; private water!: T.ShaderMaterial; lamps: [number, number, number][] = [];
  async load(q: Quality, step: (n: string) => void) {
    const tiles = await groundTiles(q === 'low' ? 512 : 1024, q === 'low' ? 2 : 8); step('chão'); this.ground(tiles, q); this.river(); await Promise.all([this.forest(q), this.dress(q), this.buildings(), this.bushes(q)]); step('selva');
  }
  private ground(tiles: T.DataArrayTexture, q: Quality) {
    const [a, b] = paint(), tx = (d: Uint8Array) => { const t = new T.DataTexture(d as any, SN, SN); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }; const m = new T.MeshLambertMaterial(), ua = { value: tx(a) }, ub = { value: tx(b) }, ut = { value: tiles };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, { uA: ua, uB: ub, uT: ut }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${COMMON}\nuniform sampler2D uA,uB;uniform mediump sampler2DArray uT;
vec4 tile(vec2 p,float i,vec2 dx,vec2 dy){return textureGrad(uT,vec3(p,i),dx,dy);}
vec4 loose(vec2 p,float i,vec2 dx,vec2 dy,float n){vec4 a=tile(p,i,dx,dy),b=tile(p.yx*.83+vec2(.37,.11),i,dx.yx*.83,dy.yx*.83);return mix(a,b,smoothstep(.35,.65,n));}
void lay(inout vec4 c,vec4 n,float w){float k=smoothstep(0.,.22,w*1.6-.62+(n.a-c.a)*.55*(1.-abs(w*2.-1.)*.8));c=mix(c,n,w>.985?1.:w<.015?0.:k);}`)
        .replace('#include <map_fragment>', `vec2 P=vWP.xz,g=(P+${WORLD}.)/${WORLD * 2}.;vec4 A=texture2D(uA,g),B=texture2D(uB,g);float big=texture2D(uA,g*3.7+.13).a;float ns=fract(sin(dot(floor(P*.12),vec2(12.9,78.2)))*437.);
float mac=texture2D(uB,P/61.+.21).a*.5+texture2D(uA,P.yx/97.+.4).r*.5; float wv=sin(P.x*.21+sin(P.y*.17)*2.)*sin(P.y*.19+sin(P.x*.13)*2.)*.5+.5;
vec2 u=P/7.5,dx=dFdx(u),dy=dFdy(u);vec4 c;
if(A.a<.995){c=loose(u,0.,dx,dy,wv);c.rgb*=mix(vec3(.82,.95,.86),vec3(1.2,1.1,.82),wv);}else c=vec4(0.);
if(A.a>.005){vec4 d=loose(u,4.,dx,dy,wv);d.rgb*=mix(vec3(.85,.85,1.05),vec3(1.35,1.12,.95),wv);if(A.a>.995)c=d;else lay(c,d,A.a);}
if(B.g>.01){vec2 v=vec2(P.x+P.y*.35,vWP.y*1.6+P.y*.5)/6.;vec4 d=tile(v,8.,dx,dy);d.rgb*=mix(vec3(.95),vec3(.55,.46,.5),A.a);lay(c,d,B.g);}
if(A.r>.01){vec4 d;if(A.a<.5)d=loose(u*1.05,1.,dx,dy,1.-wv);else d=loose(u*1.05,5.,dx,dy,1.-wv);d.rgb*=mix(.92,1.12,wv);lay(c,d,A.r);}
if(A.g>.01){vec4 d=tile(u*1.15,2.,dx,dy);d.rgb*=mix(vec3(.95,.93,.86),vec3(.5,.42,.46),smoothstep(.35,.65,A.a));lay(c,d,A.g);}
if(B.r>.01){vec4 d=tile(u*1.2,3.,dx,dy);lay(c,d,B.r);}
if(A.b>.01){vec4 d=A.a<.5?tile(u*.92,6.,dx,dy):tile(u*.92,7.,dx,dy);d.rgb*=A.a<.5?.66:.95;float e=smoothstep(.55,.95,d.r-d.b)*step(.5,A.a);lay(c,d,A.b);totalEmissiveRadiance+=vec3(1.,.32,.06)*e*A.b*(1.2+.5*sin(uTime*1.7+P.x+P.y));}
c.rgb*=1.-B.b*mix(.62,.5,uNight);float dep=clamp((${WATER.toFixed(2)}-vWP.y)*1.3,0.,1.);
if(dep>0.){float t=uTime*.7;vec2 w=P*.9;float k=0.;for(int i=0;i<3;i++){w+=vec2(sin(w.y*1.3+t),cos(w.x*1.2-t*.8))*.55;k+=1./(.12+abs(sin(w.x+w.y+float(i))));}c.rgb=mix(c.rgb,c.rgb*vec3(.5,.86,.95),dep)+vec3(.35,.7,.75)*smoothstep(3.,9.,k)*dep*.22;}
diffuseColor.rgb=c.rgb*1.18;`).replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity );vec3 emi_;').replace('#include <opaque_fragment>', 'outgoingLight=veil(outgoingLight,fogAt(vWP.xz));\n#include <opaque_fragment>');
    };
    const N = 10, n = (HN - 1) / N, st = q === 'low' ? 2 : 1; for (let cz = 0; cz < N; cz++) for (let cx = 0; cx < N; cx++) {
      const k = n / st, pos: number[] = [], nor: number[] = [], idx: number[] = []; for (let j = 0; j <= k; j++) for (let i = 0; i <= k; i++) { const x = (cx * n + i * st) * WORLD * 2 / (HN - 1) - WORLD, z = (cz * n + j * st) * WORLD * 2 / (HN - 1) - WORLD, e = .5; pos.push(x, H(x, z), z); const a = H(x - e, z) - H(x + e, z), b = H(x, z - e) - H(x, z + e), l = Math.hypot(a, 1, b); nor.push(a / l, 1 / l, b / l); if (i < k && j < k) { const o = j * (k + 1) + i; idx.push(o, o + k + 1, o + 1, o + 1, o + k + 1, o + k + 2); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); const o = new T.Mesh(g, m); o.receiveShadow = true; o.matrixAutoUpdate = false; this.group.add(o);
    }
  }
  private river() {
    const g = new T.PlaneGeometry(124, 124, 62, 62).rotateX(-Math.PI / 2), p = g.attributes.position, keep: number[] = [], ix = g.index!.array; const wet = (i: number) => H(p.getX(i), p.getZ(i)) < WATER + .25 && Math.max(Math.abs(p.getX(i)), Math.abs(p.getZ(i))) < 59; for (let i = 0; i < ix.length; i += 3) if (wet(ix[i]) || wet(ix[i + 1]) || wet(ix[i + 2])) keep.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(keep); const pt = g.attributes.position; for (let i = 0; i < pt.count; i++) pt.setY(i, WATER);
    this.water = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U }, vertexShader: 'varying vec3 vWP;varying vec3 vV;void main(){vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `${COMMON}${HGT} varying vec3 vV;
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1.,0.)),f.x),mix(hash12(i+vec2(0.,1.)),hash12(i+1.),f.x),f.y);}
float wv(vec2 p){float t=uTime;vec2 d=vec2(.707,.707);return nz(p*.8-d*t*.55)*.5+nz(p*1.7+vec2(1.,-.6)*t*.35)*.3+nz(p*3.6-d*t*.9)*.2;}
void main(){vec2 p=vWP.xz;float dep=${WATER.toFixed(2)}-hgt(p);if(dep<-.02)discard;float e=.12,a=wv(p),b=wv(p+vec2(e,0.)),c=wv(p+vec2(0.,e));vec3 n=normalize(vec3((a-b)*3.2,1.,(a-c)*3.2)),v=normalize(vV);
float fr=pow(1.-max(0.,dot(n,v)),4.);vec3 deep=mix(vec3(.02,.25,.32),vec3(.015,.07,.2),uNight),sh=mix(vec3(.13,.58,.6),vec3(.06,.22,.45),uNight);vec3 col=mix(sh,deep,smoothstep(0.,.95,dep));col+=(a-.5)*.16*sh;
vec3 L=normalize(mix(vec3(-.52,1.,.42),vec3(.45,1.,.35),uNight)),h=normalize(L+v);float sp=pow(max(0.,dot(n,h)),190.);col+=mix(vec3(1.,.92,.75)*2.6,vec3(.6,.75,1.)*1.5,uNight)*sp;col+=mix(vec3(.55,.75,.9),vec3(.16,.22,.5),uNight)*fr*.8;
float fo=1.-smoothstep(.05,.3,dep+(nz(p*2.2+uTime*.3)-.5)*.26);float ln=smoothstep(.62,.7,sin(dep*17.-uTime*1.6+nz(p*1.4)*4.)*.5+.5)*(1.-smoothstep(.1,.5,dep));float k=max(fo*.85,ln*.4);col=mix(col,mix(vec3(.86,.96,.95),vec3(.34,.46,.75),uNight),k);
float al=clamp(.42+dep*.55+k*.4+fr*.3,0.,.94)*smoothstep(-.02,.06,dep);gl_FragColor=vec4(veil(col,fogAt(p)),al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }); const o = new T.Mesh(g, this.water); o.renderOrder = 2; this.group.add(o);
  }
  private async inst(id: string, list: { x: number; z: number; s: number; r: number; y?: number; sy?: number; tilt?: number; tint?: number }[], opt: Parameters<typeof skin>[1], cast = true, cell = 27) {
    if (!list.length) return; const g = await model(id), src = first(g.scene), geo = flat(src), mat = skin((src.material as T.MeshStandardMaterial).clone(), opt); mat.envMapIntensity = .6; const by = new Map<string, typeof list>(); for (const p of list) { const k = `${Math.floor(p.x / cell)},${Math.floor(p.z / cell)}`; (by.get(k) ?? by.set(k, []).get(k)!).push(p); }
    for (const l of by.values()) { const m = new T.InstancedMesh(geo, mat, l.length); l.forEach((p, i) => { O.position.set(p.x, H(p.x, p.z) + (p.y ?? 0), p.z); O.rotation.set(p.tilt ?? 0, p.r, 0); O.scale.set(p.s, p.s * (p.sy ?? 1), p.s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); const t = p.tint ?? 0; m.setColorAt(i, COL.setRGB(1 + t * .5, 1 + t * .25, 1 - t * .35)); }); m.computeBoundingSphere(); m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; this.group.add(m); }
  }
  private async forest(q: Quality) {
    const R = rng(41), L: Record<string, any[]> = {}, add = (id: string, x: number, z: number, s: number, y = 0, sy = 1) => (L[id] ??= []).push({ x, z, s, r: R() * 6.28, y, sy, tint: R() * .5 - .2 });
    for (const p of PROPS) { const d = side(p.x, p.z) > 0, v = p.v; if (p.kind === 'rock') add(d ? `w_drock${v}` : `w_rock${v}`, p.x, p.z, p.s * .92, -.15); else if (d) add(R() < .55 ? 'w_dead1' : 'w_dead0', p.x, p.z, p.s * .84); else add(R() < .13 ? 'w_tree2' : R() < .5 ? 'w_tree0' : 'w_tree1', p.x, p.z, p.s * .8); }
    const n = q === 'low' ? 170 : 420, put: [number, number][] = []; for (let i = 0; i < 9000 && put.length < n; i++) { const x = (R() - .5) * 154, z = (R() - .5) * 154, e = Math.max(Math.abs(x), Math.abs(z)); if (e < 59.5 || put.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.7)) continue; put.push([x, z]); const d = side(x, z) > 0, k = R(); if (k < .14) add(d ? 'w_drock0' : 'w_rock0', x, z, 1.4 + R() * 1.6, -.4); else add(d ? (R() < .6 ? 'w_dead1' : 'w_dead0') : R() < .1 ? 'w_tree2' : R() < .5 ? 'w_tree0' : 'w_tree1', x, z, .85 + R() * .5, -.2); }
    for (const c of [...CAMPS.map(c => c[1]), PIT.turtle, PIT.lord]) for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = 3.8 + R() * 1.5, x = c[0] + Math.sin(a) * r, z = c[1] + Math.cos(a) * r; if (laneD(x, z) > 6 && PROPS.every(p => Math.hypot(p.x - x, p.z - z) > 1.5)) add(side(x, z) > 0 ? 'w_drock1' : 'w_rock1', x, z, .16 + R() * .22, -.06); }
    for (let i = 0; i < 2600; i++) { const x = (R() - .5) * 108, z = (R() - .5) * 108, r = riverD(x, z); if (r > 4 && r < 6.2 && laneD(x, z) > 5.5 && (L.bank ??= []).every(p => Math.hypot(p.x - x, p.z - z) > 1.5)) { L.bank.push({ x, z }); add(side(x, z) > 0 ? 'w_drock1' : 'w_rock1', x, z, .22 + R() * .34, -.12, .8); } } delete L.bank;
    await Promise.all(Object.entries(L).map(([id, l]) => this.inst(id, l, /rock/.test(id) ? { glow: true, rim: .3, fade: true } : { glow: true, rim: .45, wind: /dead/.test(id) ? .002 : .007, fade: true })));
  }
  private async bushes(q: Quality) {
    const R = rng(9), a: any[] = [], b: any[] = []; for (const [x, z, r] of BUSHES) { const n = Math.round(r * r * (q === 'low' ? 1.8 : 2.6)); for (let i = 0; i < n; i++) { const t = i * 2.4, d = Math.sqrt((i + .4) / n) * (r - .35), p = { x: x + Math.sin(t) * d, z: z + Math.cos(t) * d, s: .72 + R() * .25, r: R() * 6.28, tint: R() * .4 - .2 }; (side(x, z) > 0 ? b : a).push(p); } }
    const o = { glow: true, rim: .15, wind: .06 }; await Promise.all([this.inst('w_bush', a, o, false), this.inst('w_dbush', b, o, false)]);
  }
  private async dress(q: Quality) {
    const R = rng(63), sg: any[] = [], mu: any[] = [], gr: any[] = [], lb: any[] = [], lr: any[] = [], ok = (x: number, z: number) => PROPS.every(p => Math.hypot(p.x - x, p.z - z) > 1.2) && TOWERS.every(t => Math.hypot(t[3][0] - x, t[3][1] - z) > 3); for (let i = 0; i < 900; i++) { const x = (R() - .5) * 104, z = (R() - .5) * 104; if (laneD(x, z) < 5.4 || riverD(x, z) < 6.5 || baseD(x, z) < 15 || campD(x, z) < 4 || !ok(x, z)) continue; if (side(x, z) < 0) { if (mu.length < 70) mu.push({ x, z, s: .55 + R() * .6, r: R() * 6.28 }); } else if (gr.length < 34 && R() < .3) gr.push({ x, z, s: .6 + R() * .25, r: R() * .8 - .4, tilt: R() * .24 - .12 }); }
    for (const p of PATHS) for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l; for (let d = 8; d < l - 4; d += 11) for (const k of [-1, 1]) { const x = ax + ux * d - uz * k * 4.9, z = az + uz * d + ux * k * 4.9; if (baseD(x, z) < 13 || riverD(x, z) < 6 || laneD(x, z) < 4.4 || !ok(x, z) || BUSHES.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + .8)) continue; const o = { x, z, s: .85, r: Math.atan2(ux, uz) }; (side(x, z) > 0 ? lr : lb).push(o); this.lamps.push([x, H(x, z) + 2, z]); } }
    for (const [i, c] of CORE.entries()) for (let k = 0; k < 12; k++) { const a = k * .5236 + .26, x = c[0] + Math.sin(a) * 11.6, z = c[1] + Math.cos(a) * 11.6; if (laneD(x, z) < 3.6) continue; (i ? lr : lb).push({ x, z, s: 1.15, r: a }); this.lamps.push([x, H(x, z) + 2.6, z]); }
    sg.push({ x: -40, z: 40.5, s: 1, r: .6 }, { x: -42.2, z: -9, s: .9, r: 1.2 }, { x: -9.5, z: 3, s: .85, r: .9 }); const o = { glow: true, rim: .3 }; await Promise.all([this.inst('w_mush', mu, o, false), this.inst('w_grave', gr, o), this.inst('w_sign', sg, o), this.inst('w_lamp_b', lb, o), this.inst('w_lamp_r', lr, o)]);
    const n = q === 'low' ? 2200 : 7000, g = mergeGeometries([0, 1, 2].map(i => { const a = i * 1.05, b = new T.BufferGeometry(), w = .05, s = Math.sin(a), c = Math.cos(a), l = .2; b.setAttribute('position', new T.Float32BufferAttribute([-w * c + s * .05, 0, w * s + c * .05, w * c + s * .05, 0, -w * s + c * .05, s * l, .5 - i * .08, c * l], 3)); b.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); b.setAttribute('color', new T.Float32BufferAttribute([.35, .35, .35, .35, .35, .35, 1.25, 1.25, 1.25], 3)); return b; }))!;
    const mat = skin(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), { rim: 0, wind: .22 }), by = new Map<string, number[]>(); let c = 0; for (let i = 0; i < n * 5 && c < n; i++) { const x = (R() - .5) * 116, z = (R() - .5) * 116; if (laneD(x, z) < 3.7 + R() || riverD(x, z) < 5.4 || baseD(x, z) < 14 || campD(x, z) < 3.2 || noise(x * .35, z * .35) < .43) continue; c++; const k = `${Math.floor(x / 24)},${Math.floor(z / 24)}`; (by.get(k) ?? by.set(k, []).get(k)!).push(x, z); }
    for (const l of by.values()) { const m = new T.InstancedMesh(g, mat, l.length / 2); for (let i = 0; i < l.length / 2; i++) { const x = l[i * 2], z = l[i * 2 + 1], d = side(x, z) > 0; O.position.set(x, H(x, z) - .03, z); O.rotation.set(0, R() * 6.28, 0); const s = .7 + R() * .75; O.scale.set(s * 1.3, s, s * 1.3); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, d ? COL.setRGB(.36 + R() * .22, .12 + R() * .07, .06) : COL.setRGB(.14 + R() * .14, .34 + R() * .14, .04 + R() * .04)); } m.computeBoundingSphere(); m.receiveShadow = true; m.matrixAutoUpdate = false; this.group.add(m); }
  }
  private async buildings() {
    const [tb, tr, cb, cr] = await Promise.all(['w_tower_b', 'w_tower_r', 'w_core_b', 'w_core_r'].map(model)); const put = (g: T.Object3D, x: number, z: number, s: number, ry: number) => { const o = cloneSkinned(g); o.traverse(m => { const k = m as T.Mesh; if (k.isMesh) { k.material = skin((k.material as T.Material).clone(), { glow: true, rim: .4, fade: true }); k.castShadow = k.receiveShadow = true; } }); o.position.set(x, H(x, z) - .05, z); o.scale.setScalar(s); o.rotation.y = ry; this.group.add(o); const spin: T.Object3D[] = []; o.traverse(b => { if ((b as T.Bone).isBone && (/^spin/.test(b.name))) spin.push(b); }); spin.forEach((b, i) => this.spins.push({ o: b, k: i % 2 ? -.6 : .8 })); return { g: o, spin }; };
    TOWERS.forEach(([team, , , [x, z]], i) => { const face = team ? Math.PI * 1.75 : Math.PI * .75 * 0 + .4; this.towers.push({ id: i, ...put((team ? tr : tb).scene, x, z, .92, face), fall: 0, team }); }); CORE.forEach(([x, z], i) => this.towers.push({ id: 18 + i, ...put((i ? cr : cb).scene, x, z, 1, .3), fall: 0, team: i })); void SPAWN;
  }
  update(w: World, t: number, dt: number) { for (const s of this.spins) s.o.rotation.y = t * s.k; const all = [...w.towers, ...w.cores]; this.towers.forEach((v, i) => { const u = all[i]; if (!u.alive && v.fall < 1) { v.fall = Math.min(1, v.fall + dt * .8); v.g.position.y = H(u.x, u.z) - v.fall * v.fall * (u.kind === 'core' ? 5.2 : 4.35); v.g.rotation.z = Math.sin(v.fall * 9) * .05 + v.fall * .22; v.g.rotation.x = v.fall * .12; } else if (u.alive && v.fall) { v.fall = 0; v.g.position.y = H(u.x, u.z) - .05; v.g.rotation.x = v.g.rotation.z = 0; } }); }
}
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
export function first(o: T.Object3D): T.Mesh { o.updateMatrixWorld(true); let m: T.Mesh | null = null; o.traverse(c => { if (!m && (c as T.Mesh).isMesh) m = c as T.Mesh; }); return m!; }
/** Geometry in world units with plain float attributes (models are stored quantized) */
export function flat(m: T.Mesh) { const g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) { const a = m.geometry.getAttribute(k); if (!a) continue; const n = a.itemSize, d = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let j = 0; j < n; j++) d[i * n + j] = a.getComponent(i, j); g.setAttribute(k, new T.BufferAttribute(d, n)); } g.setIndex(m.geometry.index); return (m as T.SkinnedMesh).isSkinnedMesh ? g : g.applyMatrix4(m.matrixWorld); }
