// Hero sculptor: soft shapes are blended with signed distance fields and meshed in the browser.
// No model files are downloaded. Every hero faces +Z and stands on y = 0.
import * as T from './three.module.min.js';
const mir = p => ({ ...p, mirror: 1 });
export const E = (x, y, z, rx, ry = rx, rz = rx, rot) => ({ t: 'e', x, y, z, rx, ry, rz, rot });
export const C = (ax, ay, az, bx, by, bz, r, q = r) => ({ t: 'c', a: [ax, ay, az], b: [bx, by, bz], r, q });
export const B = (x, y, z, hx, hy, hz, r = .06, rot) => ({ t: 'b', x, y, z, hx, hy, hz, r, rot });
export const M = (...ps) => ps.flatMap(p => [p, mir(p)]);
const inv = r => r && new T.Matrix4().makeRotationFromEuler(new T.Euler(...r)).invert().elements;
function dist(p, x, y, z) {
  if (p.mirror) x = -x;
  if (p.t === 'c') {
    const [ax, ay, az] = p.a, dx = p.b[0] - ax, dy = p.b[1] - ay, dz = p.b[2] - az, h = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz + 1e-9)));
    return Math.hypot(x - ax - dx * h, y - ay - dy * h, z - az - dz * h) - (p.r + (p.q - p.r) * h);
  }
  x -= p.x; y -= p.y; z -= p.z;
  if (p.rot) { const m = p.m || (p.m = inv(p.rot)), a = m[0] * x + m[4] * y + m[8] * z, b = m[1] * x + m[5] * y + m[9] * z; z = m[2] * x + m[6] * y + m[10] * z; x = a; y = b; }
  if (p.t === 'e') { const k0 = Math.hypot(x / p.rx, y / p.ry, z / p.rz), k1 = Math.hypot(x / p.rx ** 2, y / p.ry ** 2, z / p.rz ** 2); return k1 < 1e-6 ? -Math.min(p.rx, p.ry, p.rz) : k0 * (k0 - 1) / k1; }
  const qx = Math.abs(x) - p.hx + p.r, qy = Math.abs(y) - p.hy + p.r, qz = Math.abs(z) - p.hz + p.r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(0, Math.max(qx, qy, qz)) - p.r;
}
function field(ps, k) { return (x, y, z) => { let d = 1e9; for (const p of ps) { const e = dist(p, x, y, z), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } return d; }; }
function bounds(ps) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], add = (c, r) => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], c[i] - r); hi[i] = Math.max(hi[i], c[i] + r); } };
  for (const p of ps) { const s = p.mirror ? -1 : 1; if (p.t === 'c') { add([s * p.a[0], p.a[1], p.a[2]], p.r); add([s * p.b[0], p.b[1], p.b[2]], p.q); } else if (p.rot) add([s * p.x, p.y, p.z], p.t === 'e' ? Math.max(p.rx, p.ry, p.rz) : Math.hypot(p.hx, p.hy, p.hz)); else { const h = p.t === 'e' ? [p.rx, p.ry, p.rz] : [p.hx, p.hy, p.hz]; for (let i = 0; i < 3; i++) { const c = [s * p.x, p.y, p.z][i]; lo[i] = Math.min(lo[i], c - h[i]); hi[i] = Math.max(hi[i], c + h[i]); } } }
  return [lo, hi];
}
// Surface nets: one vertex per crossing cell, normals taken from the field itself so shading stays smooth.
function net(ps, k, cell) {
  const f = field(ps, k), [lo, hi] = bounds(ps), pad = k * .3 + cell * 1.5, n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i] + 2 * pad) / cell) + 1), o = lo.map(v => v - pad);
  const [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz), id = (i, j, l) => i + nx * (j + ny * l);
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, l)] = f(o[0] + i * cell, o[1] + j * cell, o[2] + l * cell);
  const at = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], I = [], c = new Array(8);
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let q = 0; q < 8; q++) { c[q] = V[id(i + (q & 1), j + (q >> 1 & 1), l + (q >> 2))]; if (c[q] < 0) m |= 1 << q; } if (!m || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, w = 0; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { const u = c[a], v = c[a | b]; if (u < 0 !== v < 0) { const t = u / (u - v); sx += (a & 1) + (b === 1 ? t : 0); sy += (a >> 1 & 1) + (b === 2 ? t : 0); sz += (a >> 2) + (b === 4 ? t : 0); w++; } }
    const x = o[0] + (i + sx / w) * cell, y = o[1] + (j + sy / w) * cell, z = o[2] + (l + sz / w) * cell, e = cell * .4; let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e); const g = Math.hypot(gx, gy, gz) || 1;
    at[id(i, j, l)] = P.length / 3; P.push(x, y, z); N.push(gx / g, gy / g, gz / g);
  }
  const quad = (a, b, d, e, flip) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; flip ? I.push(a, d, b, a, e, d) : I.push(a, b, d, a, d, e); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = V[id(i, j, l)] < 0;
    if (s !== V[id(i + 1, j, l)] < 0) quad(at[id(i, j - 1, l - 1)], at[id(i, j, l - 1)], at[id(i, j, l)], at[id(i, j - 1, l)], !s);
    if (s !== V[id(i, j + 1, l)] < 0) quad(at[id(i - 1, j, l - 1)], at[id(i - 1, j, l)], at[id(i, j, l)], at[id(i, j, l - 1)], !s);
    if (s !== V[id(i, j, l + 1)] < 0) quad(at[id(i - 1, j - 1, l)], at[id(i, j - 1, l)], at[id(i, j, l)], at[id(i - 1, j, l)], !s);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
export function lathe(pts, y0 = 0) { return new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y + y0)), 40); }

// Surface finishes. The pattern for each one is drawn by the shader, so no texture files are needed.
export const FIN = { skin: 0, scales: 1, wood: 2, paint: 3, steel: 4, glaze: 5, cloth: 6, leather: 7, wet: 8, fur: 9, eye: 10, glow: 11, foam: 12, planet: 13, rubber: 14, brick: 15, leaf: 16, rock: 17, bone: 18 };
export function merge(list, all) { // list of [geometry, color, finish]
  let v = 0, n = 0; for (const [g] of list) { v += g.attributes.position.count; n += g.index.count; }
  const P = new Float32Array(v * 3), N = new Float32Array(v * 3), K = new Float32Array(v * 3), X = new Float32Array(v * 2), I = new Uint32Array(n); let a = 0, b = 0;
  const f = all && all.length ? (x, y, z) => { let d = 1e9; for (const p of all) { const e = dist(p, x, y, z); if (e < d) d = e; } return d; } : null;
  for (const [g, c, fin] of list) {
    const col = new T.Color(c), k = g.attributes.position.count, id = FIN[fin] || 0; P.set(g.attributes.position.array, a * 3); N.set(g.attributes.normal.array, a * 3);
    for (let i = 0; i < k; i++) {
      const q = (a + i) * 3; K[q] = col.r; K[q + 1] = col.g; K[q + 2] = col.b; let ao = 1;
      if (f && id !== 11) { let o = 0; for (const [d, w] of [[.09, .5], [.24, .32], [.5, .18]]) o += w * Math.max(0, Math.min(1, f(P[q] + N[q] * d, P[q + 1] + N[q + 1] * d, P[q + 2] + N[q + 2] * d) / d)); ao = .32 + .68 * Math.min(1, o * 1.15); }
      X[(a + i) * 2] = id; X[(a + i) * 2 + 1] = ao;
    }
    for (let i = 0; i < g.index.count; i++) I[b + i] = g.index.array[i] + a; a += k; b += g.index.count;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); g.setAttribute('aux', new T.BufferAttribute(X, 2)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
}
export const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 vor(vec3 p){vec3 b=floor(p-.5);float d=9.,e=9.,c=0.;for(int i=0;i<8;i++){vec3 g=b+vec3(i&1,(i>>1)&1,i>>2);float r=h31(g);vec3 o=g+vec3(r,fract(r*17.3),fract(r*43.7))*.8+.1-p;float q=dot(o,o);if(q<d){e=d;d=q;c=r;}else if(q<e)e=q;}return vec3(sqrt(d),sqrt(e),c);}
vec3 bmp(vec3 pos,vec3 n,float h){vec3 a=dFdx(pos),b=dFdy(pos),r1=cross(b,n),r2=cross(n,a);float dt=dot(a,r1);vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(dt)*n-g);}`;
export const surf = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, envMapIntensity: .75 });
surf.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aux;varying vec2 vA;varying vec3 vO;varying vec3 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=aux;vO=position;vU=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vA;varying vec3 vO;varying vec3 vU;\n' + NOISE)
    .replace('#include <color_fragment>', `#include <color_fragment>
    int id=int(vA.x+.5);vec3 p=vO;float hh=0.,rg=.62,mt=0.,fw=length(fwidth(p)),near=1.-smoothstep(.02,.09,fw);vec3 c=diffuseColor.rgb;vec3 em=vec3(0.);
    float big=vn(p*2.3+7.);
    if(id==1){vec3 q=vor(p*vec3(8.5,8.,8.5));float e=smoothstep(.0,.42,q.y-q.x);c*=mix(.74,1.06,mix(.8,e,near))*(.9+.2*q.z)*(.86+.24*big);hh=e*.011;rg=.56;}
    else if(id==2){float n=vn(p*vec3(3.,.45,3.)),g=.5+.5*sin((n*7.+vn(p*vec3(14.,1.1,14.))*1.6)*6.28);float f=vn(p*vec3(38.,2.5,38.));c*=mix(.66,1.1,g)*(.86+.24*f);hh=g*.014+f*.012;rg=.66;}
    else if(id==3){vec2 u=abs(fract(p.xy*1.7+.5)-.5)/1.7;float l=smoothstep(.012,.03,min(u.x,u.y));float s=smoothstep(.62,.72,vn(p*9.)*.6+vn(p*31.)*.4);c=mix(c*(.88+.2*big),vec3(.62,.63,.6),s*.55);c*=mix(.6,1.,l);hh=l*.012;rg=mix(.42,.3,s);mt=mix(.25,.8,s);}
    else if(id==4){c*=.9+.2*vn(p*vec3(4.,60.,4.));rg=.24;mt=.92;}
    else if(id==5){c*=.95+.07*big;float s=step(.86,vn(p*23.));c=mix(c,c*.72,s*.35);rg=.14;}
    else if(id==6){float w=sin(p.x*70.+p.z*50.)*sin(p.y*80.);c*=.86+.2*big+.07*w*near;hh=w*.004*near;rg=.92;}
    else if(id==7){float n=vn(p*17.),m=vn(p*5.);c*=.68+.34*n+.22*m;hh=n*.014;rg=.52;}
    else if(id==8){float n=vn(p*6.);c*=.84+.26*n;c=mix(c,c*1.18,step(.74,vn(p*13.))*.5);hh=vn(p*30.)*.004*near;rg=.3;}
    else if(id==9){float n=vn(p*vec3(30.,7.,30.)+vn(p*4.)*3.);c*=.78+.34*n;hh=n*.018;rg=.85;}
    else if(id==10){rg=.06;}
    else if(id==11){em=c*(1.5+.4*sin(p.y*9.));rg=.3;}
    else if(id==12){vec3 q=vor(p*10.);c*=.88+.16*smoothstep(0.,.5,q.x);hh=-smoothstep(.45,.1,q.x)*.012;rg=.75;}
    else if(id==13){float y=p.y+p.x*.22+vn(p*vec3(3.,5.,3.))*.16;float b=.5+.5*sin(y*13.);float b2=.5+.5*sin(y*31.+2.);c=mix(vec3(.78,.32,.1),vec3(1.,.72,.34),b);c=mix(c,vec3(1.,.9,.68),b2*.35);rg=.55;}
    else if(id==14){float w=vn(p*40.);c*=.93+.12*w;hh=w*.004*near;rg=.48;}
    else if(id==15){float a=atan(p.x,p.z)*3.2,y=p.y*2.1,r=floor(y);vec2 q=abs(fract(vec2(a+mod(r,2.)*.5,y))-.5);float l=smoothstep(.5,.4,max(q.x,q.y));float t=h31(vec3(floor(a+mod(r,2.)*.5),r,3.));c*=mix(.55,1.,l)*(.82+.3*t)*(.85+.25*vn(p*7.));hh=l*.05+vn(p*9.)*.02;rg=.86;}
    else if(id==16){vec3 q=vor(p*5.2);c*=.55+.62*smoothstep(.75,.0,q.x)+.2*q.z;c=mix(c,c*vec3(1.25,1.2,.7),max(0.,vU.y)*.55);hh=-q.x*.12;rg=.8;}
    else if(id==17){float n=vn(p*3.)*.6+vn(p*9.)*.4;c*=.7+.5*n;c=mix(c,vec3(.33,.5,.2),smoothstep(.55,.85,vU.y+n*.4-.2)*.6);hh=n*.05;rg=.88;}
    else if(id==18){c*=.86+.16*vn(p*vec3(12.,5.,12.));rg=.34;}
    else{c*=.88+.2*big;}
    c*=mix(.84,1.08,smoothstep(-1.,1.,vU.y));c*=mix(vec3(.62,.5,.6),vec3(1.),vA.y)*mix(.62,1.,vA.y);diffuseColor.rgb=c;`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rg;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt;')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bmp(-vViewPosition,normal,hh);')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=em;')
    .replace('#include <opaque_fragment>', 'float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.2);outgoingLight+=rim*vA.y*(.10+.5*diffuseColor.rgb)*.55;\n#include <opaque_fragment>');
};
export function sculptor() {
  const main = [], spin = [], all = [];
  const S = {
    main, spin, all,
    g(color, ps, fin = 'skin', k = .16, cell = .062) { ps = ps.flat(); main.push([net(ps, k, cell), color, fin]); if (fin !== 'glow') all.push(...ps); },
    raw(color, geo, fin, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z)); main.push([geo, color, fin]); },
    dot(color, x, y, z, a, b = a, c = a, rot = [0, 0, 0], fin = 'eye') { const g = new T.SphereGeometry(1, 14, 10); g.scale(a, b, c); g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)).setPosition(x, y, z)); main.push([g, color, fin]); },
    eye(x, y, z, r, { yaw = 0, lx = 0, ly = 0, iris = '#d9a21b', pr = .3, lid, tilt = 0, white = '#f7f3e6', open = 1.05, slit } = {}) {
      const w = new T.SphereGeometry(r, 20, 14); S.raw(white, w, 'eye', x, y, z, 0, yaw, 0);
      const at = (u, v, d) => { const px = u * r, py = v * r, pz = Math.sqrt(Math.max(0, 1 - u * u - v * v)) * r * d; return [x + px * Math.cos(yaw) + pz * Math.sin(yaw), y + py, z - px * Math.sin(yaw) + pz * Math.cos(yaw)]; }, R = [0, yaw + lx, 0];
      S.dot(iris, ...at(lx, ly, .9), r * .58, r * .58, r * .16, R); S.dot('#120c14', ...at(lx, ly, .97), r * pr * (slit ? .5 : 1), r * pr * (slit ? 1.5 : 1), r * .14, R); S.dot('#ffffff', ...at(lx + .22, ly + .26, 1.06), r * .13, r * .13, r * .06, R);
      if (lid) S.raw(lid, new T.SphereGeometry(r * 1.13, 20, 10, 0, Math.PI * 2, 0, open), 'skin', x, y, z, .28, yaw, tilt);
    },
    tooth(x, y, z, s = .06, up = 0, h = 2.4) { const g = new T.ConeGeometry(s, s * h, 7); S.raw('#fff6da', g, 'bone', x, y, z, up ? 0 : Math.PI); },
    claw(x, y, z, s = .06, c = '#e9dfc0') { const g = new T.ConeGeometry(s, s * 3, 7); S.raw(c, g, 'bone', x, y, z, 1.9); },
    prop(x, y, z, r) { const p = []; for (let i = 0; i < 3; i++) for (const [a, b, c, f] of [[.1, .78, '#3a3f42', 'steel'], [.78, 1, '#f0b429', 'paint']]) { const g = new T.BoxGeometry(.15, r * (b - a), .035); g.translate(0, r * (a + b) / 2, 0); g.rotateY(.4); g.rotateZ(i * 2.094); p.push([g, c, f]); } spin.push([merge(p), x, y, z]); }
  };
  return S;
}
const shoe = (s, x, z, c, ry = 0) => {
  s.g('#f4f3ee', [B(x, .09, z + .15, .23, .085, .44, .08, [0, ry, 0])], 'rubber', .05, .05); s.g(c, [E(x, .24, z + .36, .19, .14, .24), E(x, .32, z, .2, .22, .24), E(x, .3, z + .18, .18, .17, .2)], 'rubber', .1, .05);
  s.g('#ffffff', [0, 1, 2].map(i => B(x, .37 + i * .045, z + .33 - i * .075, .13, .022, .03, .02, [.5, ry, 0])), 'cloth', .01, .035); s.g('#f4f3ee', [B(x, .5, z - .02, .19, .04, .22, .04)], 'cloth', .05, .05); for (const k of [-1, 1]) s.g('#f4f3ee', [B(x + k * .19, .27, z + .1, .03, .05, .17, .025, [.35, 0, 0])], 'rubber', .02, .045);
};
export const HEROES = {
  bombardino(s) {
    const c = '#5f9136', b = '#c9c27a', o = '#76803f';
    s.g(c, [E(0, 1.42, 0, .54, .5, .44), C(0, 2.25, 0, 0, 2.72, .18, .42, .38), E(0, 2.9, .26, .47, .37, .48), C(0, 2.82, .55, 0, 2.72, 1.5, .33, .24), ...M(E(.13, 2.93, 1.58, .1, .08, .12), E(.25, 3.13, .42, .18, .15, .25), C(.34, 1.25, 0, .5, .78, .18, .33, .25), C(.5, .78, .18, .52, .3, -.02, .23, .17), E(.55, .15, .24, .23, .13, .36), C(.68, 2.1, 0, .98, 1.95, .05, .22, .18)), C(0, 1.2, -.3, 0, .75, -1.05, .36, .25), C(0, .75, -1.05, .25, .62, -1.75, .24, .15), C(.25, .62, -1.75, .7, .95, -2.2, .15, .05)], 'scales', .14, .058);
    s.g(b, [E(0, 1.38, .13, .43, .42, .36), C(0, 2.3, .22, 0, 2.5, .4, .3, .26), C(0, 2.5, .5, 0, 2.46, 1.42, .25, .17)], 'scales', .1, .055); s.g('#8e2f33', [E(0, 2.6, .98, .24, .07, .55)], 'wet', .05, .06);
    for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { s.tooth(k * (.26 - i * .014), 2.6, .72 + i * .15, .042 + (i % 2) * .012); if (i % 2) s.tooth(k * (.235 - i * .012), 2.62, .78 + i * .14, .036, 1); }
    for (const k of [-1, 1]) { s.eye(k * .27, 3.13, .55, .155, { yaw: k * .35, lx: -k * .12, lid: '#46702a', tilt: -k * .35, slit: 1, pr: .32, open: 1.2 }); s.dot('#28361a', k * .12, 2.98, 1.67, .04, .03, .03); for (const x of [-.13, 0, .13]) s.claw(k * .55 + x, .1, .62, .05); }
    for (let i = 0; i < 7; i++) s.g('#3f6526', [E(0, 2.55 - i * .27, -.36 - (i > 3 ? (i - 3) * .24 : i * .03), .05, .13, .1)], 'scales', .02, .05);
    s.g(o, [E(0, 1.98, 0, .72, .52, .5), ...M(E(.62, 2.18, 0, .28, .27, .3))], 'paint', .12); s.g('#f0b429', [B(0, 1.98, .49, .07, .3, .05, .03), ...M(B(.38, 2.02, .41, .05, .22, .06, .03, [0, .4, 0]))], 'paint', .02, .045);
    s.g(o, M(B(1.55, 2.2, -.08, .82, .085, .4, .08, [0, .1, .12]), B(.95, 2.13, -.05, .35, .12, .46, .1, [0, .05, .1])), 'paint', .12); s.g('#f0b429', M(B(2.18, 2.28, -.02, .11, .1, .4, .07, [0, .1, .12])), 'paint', .05, .055); s.g('#c23b2e', M(B(2.36, 2.3, 0, .11, .095, .37, .08, [0, .1, .12])), 'paint', .05, .055);
    s.g('#4b5154', M(C(1.42, 2.08, -.2, 1.42, 2.08, .42, .24, .27)), 'steel', .04); s.g('#f0b429', M(C(1.42, 2.08, .36, 1.42, 2.08, .42, .295)), 'paint', .02, .055); s.g('#24282a', M(E(1.42, 2.08, .6, .2, .2, .14)), 'steel', .02, .055); for (const k of [-1, 1]) { s.dot('#d9dde0', k * 1.42, 2.08, .82, .1, .1, .13, [0, 0, 0], 'steel'); s.prop(k * 1.42, 2.08, .8, .62); }
    s.g('#6b4126', [E(0, 3.06, .02, .5, .36, .42), ...M(E(.47, 2.82, .06, .09, .27, .2))], 'leather', .1); s.g('#3f2616', [C(-.5, 3.2, .1, .5, 3.2, .1, .06)], 'leather', .02, .05); s.g('#c99a3c', M(C(.2, 3.32, .22, .2, 3.35, .32, .165)), 'steel', .03, .045); s.g('#2f9fd0', M(E(.2, 3.37, .46, .135, .135, .06, [-.35, 0, 0])), 'eye', .02, .035);
    s.g('#6b4126', [C(-.5, 1.5, .25, .5, 1.5, .25, .13), C(-.5, 1.5, -.25, .5, 1.5, -.25, .13), ...M(C(.52, 1.5, .25, .52, 1.5, -.25, .11))], 'leather', .08, .055); for (const [x, z] of [[-.38, .48], [0, .56], [.38, .48]]) { s.g('#3b4246', [C(x, 1.26, z, x, 1.5, z, .11, .1)], 'steel', .02, .045); s.g('#c23b2e', [E(x, 1.17, z, .095, .12, .095)], 'paint', .02, .045); }
  },
  tung(s) {
    const c = '#b87a42', d = '#6e411f', l = '#e3b478';
    s.g(c, [C(0, 1.5, 0, 0, 3.05, 0, .5, .55), E(0, 3.1, 0, .57, .3, .57)], 'wood', .1, .055); s.raw(l, lathe([[0, .06], [.4, .06], [.5, .0]], 3.36), 'wood'); s.raw(d, new T.TorusGeometry(.25, .025, 6, 26), 'wood', 0, 3.43, 0, Math.PI / 2); s.raw(d, new T.TorusGeometry(.12, .022, 6, 20), 'wood', 0, 3.43, 0, Math.PI / 2); s.raw(d, new T.TorusGeometry(.5, .06, 8, 34), 'wood', 0, 3.33, 0, Math.PI / 2);
    s.g(d, [C(.42, 2.9, -.25, .72, 3.25, -.35, .09, .07), E(-.5, 1.75, .12, .1, .14, .1)], 'wood', .05, .05);
    s.g(c, [C(-.42, 2.98, .46, -.1, 2.84, .6, .1, .09), C(.42, 2.98, .46, .1, 2.84, .6, .1, .09), C(0, 2.75, .52, 0, 2.5, .68, .1, .13), E(-.1, 2.46, .62, .08, .07, .08), E(.1, 2.46, .62, .08, .07, .08), ...M(E(.3, 2.35, .42, .14, .12, .1))], 'wood', .1, .05); s.g('#4a2812', [C(-.44, 3.05, .5, -.1, 2.88, .66, .05, .06), C(.44, 3.05, .5, .1, 2.88, .66, .05, .06)], 'fur', .03, .045);
    for (const k of [-1, 1]) s.eye(k * .23, 2.68, .43, .185, { yaw: k * .28, lx: -k * .1, iris: '#5a3012', lid: '#96602f', tilt: -k * .25, pr: .34, open: 1.0 });
    s.g('#3a1210', [E(0, 2.12, .44, .27, .17, .13)], 'wet', .03, .05); s.g(c, [C(-.24, 2.28, .47, .24, 2.28, .47, .06), C(-.2, 1.95, .47, .2, 1.95, .47, .07), ...M(C(.26, 2.27, .45, .24, 1.97, .45, .055))], 'wood', .06, .045); for (let i = -2; i <= 2; i++) { s.g('#f2e4c0', [B(i * .085, 2.215, .56 - Math.abs(i) * .012, .038, .045, .025, .015), B(i * .08, 2.03, .56 - Math.abs(i) * .012, .035, .035, .025, .015)], 'bone', .005, .03); }
    s.g(c, [C(-.5, 2.2, 0, -.95, 1.75, .1, .16, .12), C(-.95, 1.75, .1, -1.0, 1.3, .4, .12, .11), E(-1.0, 1.24, .48, .16, .15, .17), C(.5, 2.25, 0, .98, 2.0, .15, .16, .12), C(.98, 2.0, .15, 1.12, 2.3, .55, .12, .11), E(1.12, 2.36, .6, .17, .16, .17), ...M(C(.24, 1.5, 0, .38, .85, .12, .2, .14), C(.38, .85, .12, .42, .25, 0, .14, .12), E(.45, .12, .18, .19, .11, .33))], 'wood', .09, .055); s.g(d, M(E(.38, .85, .2, .13, .13, .08), C(.45, .12, .4, .45, .1, .5, .15, .1)), 'wood', .04, .05);
    s.g('#6b4126', [C(-.42, 1.62, .3, .42, 1.62, .3, .1), C(-.42, 1.62, -.3, .42, 1.62, -.3, .1), ...M(C(.45, 1.62, .3, .45, 1.62, -.3, .1))], 'leather', .08, .05); s.g('#c23b2e', [B(-.36, 1.3, .3, .15, .3, .04, .03, [.1, -.6, 0]), B(0, 1.26, .43, .2, .36, .04, .03, [.08, 0, .04]), B(.36, 1.3, .3, .15, .3, .04, .03, [.1, .6, 0]), B(0, 1.34, -.42, .3, .28, .04, .03)], 'cloth', .12, .055); s.g('#c99a3c', [E(0, 1.62, .45, .15, .13, .07)], 'steel', .02, .045);
    s.g('#d9a15a', [C(1.1, 2.1, .68, 1.18, 4.05, -.1, .1, .25), E(1.185, 4.1, -.12, .25, .22, .25)], 'wood', .05, .055); s.g('#e8dcc0', [C(1.1, 2.12, .67, 1.125, 2.72, .43, .125, .135)], 'cloth', .02, .05); s.g('#6b4126', [E(1.095, 2.02, .71, .16, .1, .16)], 'leather', .02, .05); s.g('#4b5154', [C(1.155, 3.45, .14, 1.16, 3.58, .09, .225, .235)], 'steel', .01, .055); for (let i = 0; i < 6; i++) { const a = i * 1.047; s.dot('#d9dde0', 1.157 + Math.cos(a) * .25, 3.52, .115 + Math.sin(a) * .25, .05, .05, .05, [0, 0, 0], 'steel'); }
  },
  tralalero(s) {
    const c = '#4688b8';
    s.g(c, [C(0, 1.65, -.35, 0, 2.15, .3, .62, .66), C(0, 2.2, .45, 0, 2.42, 1.45, .56, .2), C(0, 2.42, 1.4, 0, 2.42, 1.62, .17, .09), C(0, 1.62, -.5, 0, 1.85, -1.5, .48, .17), C(0, 1.85, -1.45, 0, 2.75, -2.1, .17, .05), C(0, 1.8, -1.45, 0, 1.25, -2.0, .15, .05), C(0, 2.6, -.05, 0, 3.4, -.62, .3, .05), C(0, 2.5, -.4, 0, 3.1, -.72, .2, .05), ...M(C(.55, 1.85, .2, 1.4, 1.35, -.05, .2, .06), C(.55, 1.8, 0, 1.15, 1.4, -.25, .18, .05), E(.33, 2.62, .72, .15, .1, .22)), ...[[-.42, .25], [.42, .25], [0, -.75]].flatMap(([x, z]) => [C(x * .8, 1.4, z, x, .95, z + .08, .27, .18), C(x, .95, z + .08, x, .5, z, .17, .12)])], 'wet', .15, .06);
    s.g('#e6ebe6', [C(0, 1.48, -.2, 0, 1.92, .42, .54, .56), C(0, 2.02, .7, 0, 2.2, 1.2, .38, .18)], 'wet', .1, .058); s.g('#7a1f2b', [E(0, 2.05, .98, .4, .13, .3, [-.3, 0, 0])], 'wet', .04, .05); s.g('#c8606a', [E(0, 1.98, .98, .22, .06, .25, [-.3, 0, 0])], 'wet', .03, .05);
    for (let i = -4; i <= 4; i++) { const z = 1.27 - i * i * .018; s.tooth(i * .088, 2.14, z, .042); s.tooth(i * .084 + .02, 1.96, z - .02, .036, 1); }
    for (const k of [-1, 1]) { s.eye(k * .4, 2.5, .82, .15, { yaw: k * .85, lx: -k * .3, iris: '#1c3247', lid: '#35698f', tilt: k * .2, pr: .36, open: 1.05 }); for (let i = 0; i < 4; i++) s.dot('#24506f', k * (.625 - i * .012), 2.02 - i * .05, .22 - i * .13, .02, .17, .03, [-.25, 0, k * -.1], 'wet'); s.dot('#24394a', k * .09, 2.5, 1.55, .025, .02, .03); }
    for (const [x, z] of [[-.42, .25], [.42, .25], [0, -.75]]) { shoe(s, x, z, '#1e5be0'); s.g('#f4f3ee', [C(x, .52, z, x, .68, z + .02, .15)], 'cloth', .02, .05); s.g('#c23b2e', [C(x, .63, z + .01, x, .65, z + .01, .158)], 'cloth', .01, .05); }
    s.g('#c99a3c', [0, 1, 2, 3, 4, 5, 6].map(i => { const a = -1.2 + i * .4; return E(Math.sin(a) * .62, 1.5 - Math.cos(a) * .08, .28 + Math.cos(a) * .45, .075, .06, .07); }), 'steel', .03, .045);
  },
  cappuccino(s) {
    const w = '#f3ead9', k0 = '#2b2a38', r = '#b32632';
    s.raw(w, lathe([[0, 2.12], [.3, 2.12], [.46, 2.16], [.62, 2.4], [.76, 2.85], [.83, 3.35], [.84, 3.42], [.8, 3.45], [.76, 3.42], [.74, 3.3], [0, 3.3]]), 'glaze'); s.raw(w, new T.TorusGeometry(.3, .08, 10, 24), 'glaze', .93, 2.9, -.05, 0, .1, .15); s.raw('#a5713c', new T.TorusGeometry(.815, .022, 8, 40), 'glaze', 0, 3.4, 0, Math.PI / 2);
    s.g('#8a5228', [E(0, 3.36, 0, .72, .1, .72)], 'foam', .05, .055); s.g('#f1dcb6', [E(0, 3.42, 0, .56, .16, .56), E(-.18, 3.55, .1, .26, .19, .25), E(.2, 3.58, -.05, .28, .22, .27), E(.02, 3.76, 0, .17, .16, .17)], 'foam', .14, .05); s.g('#7a4320', [E(-.12, 3.68, .27, .1, .06, .07, [.6, 0, .4]), E(.25, 3.76, .15, .08, .05, .06, [.6, .6, 0])], 'leather', .02, .04);
    s.raw(k0, lathe([[.63, 2.56], [.72, 2.6], [.82, 2.98], [.8, 3.04], [.76, 3.0]]), 'cloth'); s.g(k0, [E(.15, 2.8, -.8, .14, .11, .1), C(.15, 2.8, -.85, .55, 2.55, -1.25, .08, .04), C(.15, 2.8, -.85, .2, 2.4, -1.3, .08, .04)], 'cloth', .06, .05);
    for (const k of [-1, 1]) { s.eye(k * .25, 2.82, .66, .145, { yaw: k * .32, lx: -k * .1, iris: '#c9871f', lid: k0, tilt: -k * .42, pr: .36, open: 1.12 }); }
    s.g(k0, [E(0, 1.72, 0, .44, .42, .32), E(0, 1.3, 0, .36, .25, .28), C(0, 1.95, 0, 0, 2.2, 0, .2), ...M(E(.46, 1.9, 0, .2, .19, .2), C(.46, 1.9, 0, .85, 1.55, .12, .16, .13), C(.85, 1.55, .12, .98, 1.7, .55, .12, .1), C(.22, 1.2, 0, .38, .75, .16, .2, .15), C(.38, .75, .16, .42, .25, -.04, .14, .11), E(.44, .12, .13, .15, .11, .3))], 'cloth', .11, .055);
    s.g('#51546b', [...M(E(.5, 2.0, 0, .23, .13, .23), B(.92, 1.6, .33, .12, .13, .2, .05, [.35, .3, 0]), B(.42, .45, .08, .14, .2, .12, .06)), E(0, 1.78, .22, .3, .25, .16)], 'leather', .05, .05); s.g('#8a5a38', [...M(E(1.0, 1.73, .64, .13, .12, .14))], 'skin', .05, .05);
    s.g(r, [C(-.32, 2.12, .22, .32, 2.12, .22, .13), ...M(C(.34, 2.12, .2, .34, 2.12, -.2, .13)), C(-.3, 2.12, -.25, .3, 2.12, -.25, .13), C(-.15, 2.08, -.35, -.55, 2.1, -1.0, .13, .1), C(-.55, 2.1, -1.0, -.75, 1.75, -1.6, .1, .04), C(-.1, 2.05, -.35, -.2, 1.8, -1.1, .12, .08), C(-.2, 1.8, -1.1, -.15, 1.4, -1.5, .08, .03), C(-.36, 1.42, .2, .36, 1.42, .2, .09), C(-.36, 1.42, -.2, .36, 1.42, -.2, .09), C(.1, 1.4, .3, .16, .95, .36, .08, .05)], 'cloth', .08, .05);
    for (const k of [-1, 1]) { s.g('#dfe6ea', [C(k * 1.05, 1.92, .72, k * 1.35, 2.7, 1.12, .062, .05), C(k * 1.35, 2.7, 1.12, k * 1.52, 3.45, 1.3, .05, .015)], 'steel', .02, .038); s.g('#c99a3c', [E(k * 1.04, 1.86, .69, .14, .04, .14, [.45, 0, k * -.4])], 'steel', .02, .04); s.g('#7a1822', [C(k * .92, 1.42, .5, k * 1.03, 1.82, .67, .055)], 'cloth', .01, .04); }
  },
  vaca(s) {
    s.raw('#ffb648', new T.SphereGeometry(.86, 40, 28), 'planet', 0, 1.9, -.15);
    const r = (a, b, c, h) => s.raw(c, lathe([[a, -h], [b, -h], [b + .02, 0], [b, h], [a, h], [a - .02, 0], [a, -h]]), 'glaze', 0, 1.88, -.15, .34, 0, -.24); r(1.12, 1.3, '#8f6bb8', .035); r(1.33, 1.55, '#d9c2ea', .045); r(1.58, 1.66, '#6c4a97', .03); r(1.7, 1.78, '#b99ad6', .03);
    s.g('#f0ebe2', [C(0, 2.45, .3, 0, 2.85, .62, .36, .36), E(0, 2.98, .7, .38, .36, .36), C(0, 2.86, .9, 0, 2.7, 1.18, .28, .25), ...M(C(.34, 1.35, .15, .42, .85, .22, .25, .16), C(.42, .85, .22, .42, .3, .12, .15, .12), C(.32, 1.3, -.5, .4, .85, -.62, .22, .15), C(.4, .85, -.62, .4, .3, -.55, .14, .11)), C(0, 2.0, -1.0, .2, 1.6, -1.45, .05, .04)], 'fur', .12, .055);
    s.g('#e8a3a0', [E(0, 2.66, 1.28, .3, .2, .16)], 'wet', .06, .05); for (const k of [-1, 1]) s.dot('#7a3a40', k * .12, 2.7, 1.42, .045, .055, .03, [0, 0, 0], 'wet'); s.g('#8a4a4e', [C(-.14, 2.53, 1.35, .14, 2.53, 1.35, .025)], 'wet', .02, .035);
    s.g('#33272b', [E(.24, 3.14, .74, .2, .2, .29), E(-.36, 2.6, .5, .12, .2, .17), ...M(C(.36, 3.12, .55, .72, 3.05, .45, .12, .06)), E(.2, 1.55, -1.5, .09, .14, .09)], 'fur', .05, .05); s.g('#4a3a2c', [...M(E(.43, .14, .17, .15, .14, .2), E(.4, .14, -.52, .15, .14, .2))], 'bone', .03, .05); s.g('#efe0b8', M(C(.2, 3.28, .55, .42, 3.52, .5, .09, .06), C(.42, 3.52, .5, .4, 3.8, .6, .06, .02)), 'bone', .04, .04);
    for (const k of [-1, 1]) s.eye(k * .24, 3.04, .96, .125, { yaw: k * .45, lx: -k * .1, iris: '#7a4fc0', lid: k > 0 ? '#33272b' : '#d8cfc2', tilt: k * .12, pr: .38, open: 1.0 });
    s.g('#c99a3c', [E(0, 2.33, .85, .13, .15, .12), C(-.3, 2.5, .72, .3, 2.5, .72, .045), ...M(C(.3, 2.5, .72, .34, 2.62, .35, .045))], 'steel', .05, .045); for (const [a, h] of [[.4, .1], [2.2, -.1], [3.9, .15], [5.2, 0]]) s.raw('#ffd76a', new T.SphereGeometry(.12, 5, 3), 'glow', Math.sin(a) * 1.95, 1.95 + Math.cos(a) * -.6 - Math.sin(a) * .45 + h, Math.cos(a) * 1.8 - .15);
  },
  nuclearo(s) {
    const c = '#4a7d4e', b = '#c5c48c', l = '#b4ff2e';
    s.g(c, [E(0, 1.55, -.1, .6, .62, .56), C(0, 1.9, .05, 0, 2.55, .28, .46, .42), E(0, 2.82, .38, .5, .42, .52), C(0, 2.82, .6, 0, 2.72, 1.28, .37, .32), ...M(E(.27, 3.12, .6, .16, .1, .26), E(.15, 2.96, 1.5, .1, .07, .1), C(.42, 1.35, -.1, .58, .85, .2, .4, .28), C(.58, .85, .2, .58, .35, -.08, .24, .17), E(.6, .16, .2, .25, .14, .36), C(.5, 2.0, .3, .78, 1.75, .55, .15, .11), C(.78, 1.75, .55, .72, 1.75, .88, .1, .08)), C(0, 1.4, -.45, 0, 1.0, -1.3, .45, .27), C(0, 1.0, -1.3, -.2, .95, -2.1, .27, .13), C(-.2, .95, -2.1, -.55, 1.25, -2.6, .13, .04)], 'scales', .14, .06);
    s.g(b, [E(0, 1.5, .1, .48, .52, .46), C(0, 2.1, .28, 0, 2.45, .55, .33, .28), C(0, 2.48, .6, 0, 2.44, 1.22, .3, .24)], 'scales', .1, .057); s.g('#7a2328', [E(0, 2.6, .98, .35, .08, .46)], 'wet', .04, .05);
    for (let i = -4; i <= 4; i++) { const z = 1.52 - i * i * .026; s.tooth(i * .085, 2.57, z, .046, 0, 2.8); s.tooth(i * .075 + .03, 2.62, z - .1, .034, 1); } for (const k of [-1, 1]) for (let i = 0; i < 3; i++) s.tooth(k * .35, 2.58, .98 - i * .15, .044);
    for (const k of [-1, 1]) { s.eye(k * .33, 3.05, .8, .125, { yaw: k * .6, lx: -k * .15, iris: l, lid: '#35603a', tilt: -k * .45, slit: 1, pr: .34, open: 1.2 }); for (const x of [-.15, 0, .15]) s.claw(k * .6 + x, .1, .56, .055, '#332c26'); s.claw(k * .68, 1.7, 1.0, .04, '#332c26'); s.claw(k * .78, 1.72, .98, .04, '#332c26'); }
    for (let i = 0; i < 9; i++) s.g(l, [C(0, 3.12 - i * .16 - (i > 5 ? (i - 5) * .04 : 0), -.02 - i * .11 - (i > 5 ? (i - 5) * .2 : 0), 0, 3.42 - i * .17 - (i > 5 ? (i - 5) * .06 : 0), -.2 - i * .13 - (i > 5 ? (i - 5) * .2 : 0), .1, .02)], 'glow', .02, .045);
    s.g('#e0ad25', [...M(C(.45, 1.85, -.72, .45, 2.65, -.78, .27, .27)), B(0, 2.0, -.6, .5, .28, .14, .08)], 'paint', .04, .057); s.g('#33383b', [...M(C(.45, 2.05, -.73, .45, 2.1, -.73, .285), C(.45, 2.45, -.76, .45, 2.5, -.76, .285), C(.45, 2.9, -.8, .45, 2.93, -.8, .16)), C(-.3, 2.95, -.8, .3, 2.95, -.8, .06)], 'steel', .02, .05); s.g(l, M(E(.45, 3.08, -.8, .13, .13, .13), B(.45, 2.27, -.47, .06, .12, .05, .03)), 'glow', .02, .045);
    s.g('#6b4126', [...M(C(.4, 2.42, -.35, .42, 2.1, .32, .075), C(.42, 2.1, .32, .5, 1.6, .3, .075)), C(-.5, 1.35, .28, .5, 1.35, .28, .11), ...M(C(.55, 1.35, .22, .55, 1.35, -.35, .1))], 'leather', .07, .052); s.g('#e0ad25', [E(0, 1.35, .55, .2, .2, .07)], 'paint', .02, .045); for (let i = 0; i < 3; i++) s.g('#241f1c', [E(Math.sin(i * 2.09) * .1, 1.35 + Math.cos(i * 2.09) * .1, .615, .055, .055, .02)], 'rubber', .01, .03);
  },
  bean(s, t = '#2f7fe0') { // lane minion: armoured coffee bean
    s.g('#6d4122', [E(0, .82, 0, .42, .5, .38)], 'leather', .05); s.g('#4a2812', [C(0, 1.1, .33, .03, .5, .34, .04)], 'leather', .03, .05); s.g(t, [E(0, 1.18, -.02, .43, .26, .4), B(0, 1.08, 0, .5, .035, .47, .03), ...M(E(.42, .95, 0, .15, .14, .16))], 'paint', .05); s.g('#c99a3c', [C(0, 1.35, 0, 0, 1.62, -.05, .07, .02)], 'steel', .02, .045);
    s.g('#4a2812', M(C(.4, .85, .05, .5, .65, .3, .08), C(.18, .4, 0, .2, .12, 0, .1), E(.2, .08, .08, .12, .08, .18)), 'leather', .05, .052); for (const k of [-1, 1]) s.eye(k * .14, .93, .3, .09, { yaw: k * .3, iris: '#e8b13a', lid: '#4a2812', tilt: -k * .3, open: 1.1, pr: .4 });
    s.g('#8a5a38', [C(.5, .5, .1, .5, .85, .95, .035)], 'wood', .01, .04); s.g('#dfe6ea', [C(.5, .87, .95, .5, .97, 1.22, .08, .01)], 'steel', .01, .035);
  }
};
const cache = {};
export function build(fn, arg) { const s = sculptor(); fn(s, arg); return { main: merge(s.main, s.all), spin: s.spin }; }
export function makeHero(key, arg) {
  const id = key + (arg || ''), k = cache[id] || (cache[id] = build(HEROES[key], arg)), g = new T.Group();
  const add = (geo, x = 0, y = 0, z = 0, n = '') => { const m = new T.Mesh(geo, surf); m.position.set(x, y, z); m.name = n; m.castShadow = m.receiveShadow = true; g.add(m); };
  add(k.main); for (const [geo, x, y, z] of k.spin) add(geo, x, y, z, 'spin'); return g;
}
export function skyEnv(renderer, top, hor, gnd) { // small painted sky used for reflections and soft light
  const s = new T.Scene(), m = new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: new T.Color(top) }, b: { value: new T.Color(hor) }, c: { value: new T.Color(gnd) } }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform vec3 a,b,c;void main(){vec3 d=normalize(v);vec3 k=d.y>0.?mix(b,a,pow(d.y,.55)):mix(b*.8,c,pow(-d.y,.4));k+=vec3(5.,4.4,3.4)*smoothstep(.965,.99,dot(d,normalize(vec3(-.5,.75,.45))));k+=vec3(1.1)*smoothstep(.9,.98,dot(d,normalize(vec3(.8,.35,.4))));gl_FragColor=vec4(k,1.);}' });
  s.add(new T.Mesh(new T.SphereGeometry(5, 32, 20), m)); const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}
