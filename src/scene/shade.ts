// Shared look: one set of uniforms and one patch that gives every material the same fog of war, rim light, glow map and fade.
import * as T from 'three';
import { HEIGHTS, HN, WORLD } from '../map/terrain';
const half = new Uint16Array(HN * HN); for (let i = 0; i < half.length; i++) half[i] = T.DataUtils.toHalfFloat(HEIGHTS[i]);
export const heightTex = new T.DataTexture(half, HN, HN, T.RedFormat, T.HalfFloatType); heightTex.magFilter = heightTex.minFilter = T.LinearFilter; heightTex.needsUpdate = true;
export const FN = 128, fogData = new Uint8Array(FN * FN).fill(255), fogTex = new T.DataTexture(fogData, FN, FN, T.RedFormat); fogTex.magFilter = fogTex.minFilter = T.LinearFilter; fogTex.needsUpdate = true;
export const U = { uTime: { value: 0 }, uNight: { value: 0 }, uFog: { value: fogTex }, uFogOn: { value: 1 }, uHgt: { value: heightTex }, uHero: { value: new T.Vector4(0, 0, -30, 0) }, uRimA: { value: new T.Color('#ffe2b0') }, uGlow: { value: 1.6 }, uWind: { value: 1 }, uPit: { value: Array.from({ length: 10 }, () => new T.Vector4(0, 0, 0, 0)) } };
export const COMMON = /* glsl */`uniform float uTime,uNight,uFogOn,uGlow; uniform sampler2D uFog; uniform vec4 uHero; uniform vec3 uRimA; varying vec3 vWP;
float fogAt(vec2 p){ return mix(1.,smoothstep(.02,.95,texture2D(uFog,p/128.+.5).r),uFogOn); }
vec3 veil(vec3 c,float f){ float l=dot(c,vec3(.3,.59,.11)); return mix(mix(vec3(l),c,.78)*mix(vec3(.36,.37,.5),vec3(.32,.33,.5),uNight),c,f); }
/** the coast lies in the sun, the forest of the village in blue shade */
vec3 mood(vec3 c,vec2 p){ float s=smoothstep(-1.5,1.5,p.x-p.y); return c*mix(vec3(.86,.84,.8),vec3(.86,.86,.95),s); }
float by2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}float bayer(vec2 p){return by2(.5*p)*.25+by2(p)+.03;}
float hash12(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }`;
export const HGT = /* glsl */`uniform sampler2D uHgt; float hgt(vec2 p){ return texture2D(uHgt,(p+${WORLD.toFixed(1)})/${(WORLD * 2).toFixed(1)}*${((HN - 1) / HN).toFixed(6)}+${(.5 / HN).toFixed(6)}).r; }`;
export interface SkinOpt { /** parts baked as light shine. A number says how much of it by day */ glow?: boolean | number; rim?: number; wind?: number; fade?: boolean; hero?: boolean; fogless?: boolean; sat?: number; parts?: boolean; pit?: boolean; /** vertex colours above 1 glow */ lit?: boolean; /** darker towards the floor, lit from above */ foot?: boolean }
export interface HeroUniforms { uFlash: { value: T.Color }; uFade: { value: number }; uTint: { value: T.Color }; uRimC: { value: T.Color } }
export const heroUniforms = (): HeroUniforms => ({ uFlash: { value: new T.Color(0, 0, 0) }, uFade: { value: 1 }, uTint: { value: new T.Color(1, 1, 1) }, uRimC: { value: new T.Color('#ffffff') } });
/** Patches a standard/lambert material. */
export function skin<M extends T.Material>(m: M, o: SkinOpt = {}, hu?: HeroUniforms): M {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, hu ?? {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP;uniform float uTime,uWind;${o.pit ? 'uniform vec4 uPit[10];' : ''}${o.parts ? PARTS_V : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.parts ? 'partMove(transformed);' : ''}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.parts ? 'partTurn(objectNormal);' : ''}`)
      .replace('#include <project_vertex>', `vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
wq=modelMatrix*wq; ${o.pit ? PIT_V : ''} ${o.wind ? `{ float k=pow(max(0.,transformed.y),1.4)*${o.wind.toFixed(3)}*uWind; wq.x+=sin(uTime*1.3+wq.x*.35+wq.z*.2)*k+sin(uTime*3.7+wq.x*2.+transformed.y*3.)*k*.22; wq.z+=cos(uTime*1.1+wq.z*.3)*k*.7; }` : ''} vWP=wq.xyz; vec4 mvPosition=viewMatrix*wq; gl_Position=projectionMatrix*mvPosition;`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\n${COMMON}${hu ? 'uniform vec3 uFlash,uTint,uRimC; uniform float uFade;' : ''}${o.parts ? 'varying vec4 vFx;' : ''}`);
    if (o.fade) f = f.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n{ vec2 d=(vViewPosition.xy/vViewPosition.z-uHero.xy/uHero.z)*(-uHero.z/26.); float k=(1.-smoothstep(.07,.15,length(d)))*step(vViewPosition.z,-uHero.z-1.2); if(k*.82>bayer(gl_FragCoord.xy)) discard; }`);
    if (hu) f = f.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(uFade<bayer(gl_FragCoord.xy)) discard;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=uTint;');
    if (o.parts) f = f.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vFx.y<bayer(gl_FragCoord.xy)) discard;');
    if (o.glow) f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n#ifdef USE_ROUGHNESSMAP\n{ float g=1.-texture2D(roughnessMap,vRoughnessMapUv).r; g=smoothstep(.12,1.,g); totalEmissiveRadiance+=diffuseColor.rgb*g*uGlow*(${(typeof o.glow === 'number' ? o.glow : 1).toFixed(2)}+uNight*${typeof o.glow === 'number' ? '.4' : '.9'}); }\n#endif`);
    if (o.lit) f = f.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float g=max(vColor.r,max(vColor.g,vColor.b)); totalEmissiveRadiance+=vColor.rgb*step(1.01,g)*.5; }');
    if (o.foot) f = f.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.95+.5*smoothstep(-.2,2.4,vWP.y);');
    const rim = o.rim ?? .35; f = f.replace('#include <opaque_fragment>', `{ float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.); outgoingLight+=fr*${rim.toFixed(2)}*(diffuseColor.rgb*.75+.12)*${hu ? 'mix(uRimA,uRimC,.55)' : 'uRimA'}; ${hu ? 'outgoingLight=mix(outgoingLight,uFlash,saturate(max(uFlash.r,max(uFlash.g,uFlash.b))*.55*(.35+fr)));' : ''} ${o.parts ? 'outgoingLight+=vFx.x*vec3(1.,.85,.7)*.55;' : ''} ${hu || o.parts ? '' : 'outgoingLight=mood(outgoingLight,vWP.xz);'} ${o.fogless ? '' : 'outgoingLight=veil(outgoingLight,fogAt(vWP.xz));'} }\n#include <opaque_fragment>`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => JSON.stringify(o) + !!hu; return m;
}
/** Balls roll away from whoever wades through, heap up around them and bob a little */
const PIT_V = /* glsl */`{ vec3 c=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz,o=vec3(0.); for(int i=0;i<10;i++){ vec4 h=uPit[i]; if(h.w<=0.) continue; vec2 d=c.xz-h.xy; float l=length(d)+.001,r=h.w,k=1.-smoothstep(r*.2,r*2.1,l); o.xz+=d/l*k*r*.72; o.y+=exp(-pow((l-r*1.15)/(r*.55),2.))*(.1+.34*h.z)-k*.22*(1.-smoothstep(0.,r,l)); o.y+=h.z*.12*sin(l*4.-uTime*9.)*exp(-l*.55); } o.y+=sin(uTime*1.1+c.x*1.7+c.z*1.3)*.025; wq.xyz+=o; }`;
/** Rigid parts driven per instance: aPart = bone slot, iAnim = (walk phase, walk amount, strike, spin), iFx = (flash, fade) */
export const PARTS_V = /* glsl */`attribute float aPart; attribute vec4 iAnim; attribute vec2 iFx; uniform vec3 uPiv[10]; varying vec4 vFx;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);} mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 partM(){ int p=int(aPart+.5); float w=iAnim.y,a=sin(iAnim.x),k=iAnim.z; if(p==1)return rx(a*.75*w); if(p==2)return rx(-a*.75*w); if(p==3)return rx(-a*.4*w-1.9*sin(k*3.1416)+.5*k)*ry(-.7*sin(k*3.1416)); if(p==4)return rx(a*.35*w-.25*sin(k*3.1416)); if(p==5)return rx(sin(uTime*2.+iAnim.x)*.05); if(p==6)return ry(iAnim.w); if(p==7)return rx(iAnim.x*1.4); if(p==8)return rx(a*.7*w); if(p==9)return rx(-a*.7*w); return mat3(1.); }
void partMove(inout vec3 v){ int p=int(aPart+.5); vec3 o=uPiv[p]; v=partM()*(v-o)+o; float k=sin(iAnim.z*3.1416); v=rx(.22*k)*v; v.y+=abs(cos(iAnim.x))*.07*iAnim.y; vFx=vec4(iFx,0.,0.); }
void partTurn(inout vec3 n){ n=partM()*n; }`;
