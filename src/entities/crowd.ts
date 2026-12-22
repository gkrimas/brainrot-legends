// Minions, camps and small creatures: one instanced draw per kind, with rigid parts moved in the vertex shader.
import * as T from 'three';
import { model } from '../scene/assets';
import { first, flat } from '../map/arena5v5';
import { skin } from '../scene/shade';
import { H } from '../map/terrain';
import type { Unit, World } from '../engine/world';
const SLOT: Record<string, number> = { legL: 1, legR: 2, armR: 3, armL: 4, head: 5, spin0: 6, legL2: 9, legR2: 8 };
interface Life { id: number; phase: number; run: number; atk: number; flash: number; dead: number; yaw: number; x: number; z: number; seen: number; tilt: number; spin: number }
interface Kind { m: T.InstancedMesh; anim: T.InstancedBufferAttribute; fx: T.InstancedBufferAttribute; n: number; s: number; max: number }
export const crowdHeight: Record<string, number> = { melee: 1.55, ranged: 1.55, siege: 1.65, small: 1.4, hyper: 2.7, double: 2.8, turtle: 3, lord: 5.2 };
const O = new T.Object3D(), Q = new T.Quaternion(), E = new T.Euler();
export class Crowd {
  group = new T.Group(); kinds: Record<string, Kind> = {}; life = new Map<number, Life>(); private ghosts: { l: Life; k: string; y: number }[] = [];
  async load(shadow: boolean) { await Promise.all(([['w_minion_b', 40, .86], ['w_minion_r', 40, .86], ['w_caster_b', 20, .92], ['w_caster_r', 20, .92], ['w_siege_b', 10, .95], ['w_siege_r', 10, .95], ['w_small', 6, 1], ['w_hyper', 3, .88], ['w_double', 3, .88], ['w_crab', 2, 1], ['w_titan', 3, .92]] as [string, number, number][]).map(([id, n, s]) => this.add(id, n, s, shadow))); }
  private async add(id: string, max: number, s: number, shadow: boolean) {
    const g = await model(id), src = first(g.scene) as T.SkinnedMesh, geo = flat(src), n = geo.attributes.position.count, part = new Float32Array(n), piv = Array.from({ length: 10 }, () => new T.Vector3());
    if (src.isSkinnedMesh) { const sk = src.skeleton, m = new T.Matrix4(), v = new T.Vector3(); sk.bones.forEach(b => { const k = SLOT[b.name] ?? (/^whl/.test(b.name) ? 7 : 0); if (k) b.getWorldPosition(piv[k]); }); const p = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, nr = geo.attributes.normal; for (let i = 0; i < n; i++) { let b = 0, w = -1; for (let j = 0; j < 4; j++) if (sw.getComponent(i, j) > w) { w = sw.getComponent(i, j); b = si.getComponent(i, j); } const nm = sk.bones[b].name; part[i] = SLOT[nm] ?? (/^whl/.test(nm) ? 7 : 0); m.multiplyMatrices(sk.bones[b].matrixWorld, sk.boneInverses[b]); v.fromBufferAttribute(p, i).applyMatrix4(src.bindMatrix).applyMatrix4(m); p.setXYZ(i, v.x, v.y, v.z); v.fromBufferAttribute(nr, i).transformDirection(m); nr.setXYZ(i, v.x, v.y, v.z); } geo.deleteAttribute('skinIndex'); geo.deleteAttribute('skinWeight'); }
    geo.setAttribute('aPart', new T.BufferAttribute(part, 1)); const anim = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), fx = new T.InstancedBufferAttribute(new Float32Array(max * 2), 2); anim.setUsage(T.DynamicDrawUsage); fx.setUsage(T.DynamicDrawUsage); geo.setAttribute('iAnim', anim); geo.setAttribute('iFx', fx);
    const mat = skin((src.material as T.MeshStandardMaterial).clone(), { glow: true, rim: .6, parts: true }), old = mat.onBeforeCompile; mat.onBeforeCompile = (a, b) => { old.call(mat, a, b); a.uniforms.uPiv = { value: piv }; }; mat.customProgramCacheKey = () => 'crowd' + id; mat.envMapIntensity = .7; const m = new T.InstancedMesh(geo, mat, max); m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = shadow; m.count = 0; this.kinds[id] = { m, anim, fx, n: 0, s, max }; this.group.add(m);
  }
  private key(u: Unit) { const t = u.team ? 'r' : 'b'; return u.sub === 'turtle' ? 'w_crab' : u.sub === 'lord' ? 'w_titan' : u.kind === 'camp' ? `w_${u.sub}` : u.sub === 'ranged' ? `w_caster_${t}` : u.sub === 'siege' ? `w_siege_${t}` : `w_minion_${t}`; }
  attack(id: number) { const l = this.life.get(id); if (l) l.atk = 0; }
  flash(id: number) { const l = this.life.get(id); if (l) l.flash = 1; }
  die(id: number, k: Unit) { const l = this.life.get(id); if (l) { this.life.delete(id); l.dead = 0; this.ghosts.push({ l, k: this.key(k), y: 0 }); } }
  update(w: World, a: number, dt: number, me: number) {
    for (const k in this.kinds) this.kinds[k].n = 0; for (const u of w.units) {
      if (!u.alive || (u.kind !== 'minion' && u.kind !== 'camp' && u.kind !== 'boss')) continue; let l = this.life.get(u.id); if (!l) this.life.set(u.id, l = { id: u.id, phase: u.id * 1.7, run: 0, atk: 9, flash: 0, dead: -1, yaw: u.dir, x: u.x, z: u.z, seen: 0, tilt: 0, spin: 0 }); const vis = u.team === me || u.team === 2 && u.seen[me] || u.seen[me]; l.seen += ((vis ? 1 : 0) - l.seen) * Math.min(1, dt * 9);
      l.x = u.px + (u.x - u.px) * a; l.z = u.pz + (u.z - u.pz) * a; const sp = u.moving && u.stun <= 0 ? u.ms : 0; l.run += ((sp ? 1 : 0) - l.run) * Math.min(1, dt * 10); l.phase += dt * sp * (u.kind === 'boss' ? 1.1 : 2.5); let d = u.dir - l.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); l.yaw += d * Math.min(1, dt * 11); l.atk += dt; l.flash = Math.max(0, l.flash - dt * 6); if (l.seen > .02) this.put(this.key(u), l, 0, l.seen, u.stun > 0 ? Math.sin(w.t * 9) * .12 : u.act && u.act.t < u.act.dur ? Math.sin(w.t * 38) * .035 : 0, u.act && u.act.t < u.act.dur ? u.act.m === 'pounce' ? .86 : 1 + .1 * u.act.t / u.act.dur : 1, u.act?.m === 'pounce' && u.act.t > u.act.dur ? Math.sin(Math.min(1, (u.act.t - u.act.dur) / .22) * 3.14) * 2.4 : 0);
    }
    for (let i = this.ghosts.length - 1; i >= 0; i--) { const g = this.ghosts[i]; g.l.dead += dt; const big = g.k === 'w_titan' || g.k === 'w_crab' ? 2 : 1; if (g.l.dead > .9 * big) { this.ghosts.splice(i, 1); continue; } const k = Math.min(1, g.l.dead / (.35 * big)); if (g.k === 'w_minion_b') { const j = Math.min(1, g.l.dead / .9); if (g.l.seen > .3) this.put(g.k, g.l, 0, 1, 0, j < .22 ? 1 + j * 1.2 : Math.max(.001, 1.26 * (1 - (j - .22) / .78))); continue; } g.l.tilt = -1.45 * k * k; if (g.l.seen > .3) this.put(g.k, g.l, Math.sin(k * 3.14) * .35, 1 - Math.max(0, g.l.dead / big - .45) / .45, 0); }
    for (const k in this.kinds) { const q = this.kinds[k]; q.m.count = q.n; q.m.visible = q.n > 0; if (q.n) { q.m.instanceMatrix.needsUpdate = q.anim.needsUpdate = q.fx.needsUpdate = true; } }
  }
  private put(k: string, l: Life, y: number, fade: number, rz: number, sc = 1, up = 0) { y += up; const q = this.kinds[k]; if (!q || q.n >= q.max) return; const i = q.n++, sv = Math.min(1, l.atk / .5); O.position.set(l.x, H(l.x, l.z) + y, l.z); E.set(l.tilt, l.yaw, rz, 'YXZ'); O.quaternion.copy(Q.setFromEuler(E)); O.scale.setScalar(q.s * (1 + l.flash * .05) * sc); O.updateMatrix(); q.m.setMatrixAt(i, O.matrix); l.spin += .03; q.anim.setXYZW(i, l.phase, l.run, sv < 1 ? sv : 0, l.spin); q.fx.setXY(i, l.flash, fade); }
}
