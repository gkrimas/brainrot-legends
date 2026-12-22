// Mouse and keyboard work like a PC MOBA (right click to move and attack, Q W E R, A + click), touch works like a phone one
// (stick on the left, attack and skills on the right). Both end up writing the same few fields on the player's hero.
import type { Game } from '../game';
import { ITEMS } from '../data/items';
import { isTouch } from '../scene/setup';
import { H } from '../map/terrain';
import { TALL } from '../entities/heroFactory';
import { crowdHeight } from '../entities/crowd';
import { Hero, type Unit } from '../engine/world';
import { dirOf } from '../engine/orders';
const r2 = (v: number) => Math.round(v * 100) / 100;
/** i: 0-3 skills, 4-5 battle spells, 6 ward, 10+ bag slot */
export interface Aim { i: number; x: number; z: number; dx: number; dz: number; mag: number; cancel: boolean; drag: boolean; sticky: boolean }
const QWER = ['q', 'w', 'e', 'r'], BAG = ['1', '2', '3', '5', '6', '7'];
export class Controls {
  keys = new Set<string>(); aim: Aim | null = null; mode: 'touch' | 'pc'; stick = { on: false, id: -1, x: 0, y: 0, dx: 0, dy: 0 }; mouse = { x: innerWidth / 2, y: innerHeight / 2, l: false, r: false, m: false }; hover: Unit | null = null; panning = false; /** A was pressed: the next left click attack-moves */ atkKey = false; /** Attack button held on touch, and what it prefers */ attackBtn: '' | 'any' | 'minion' | 'tower' = ''; /** clicked enemy, shown in the corner */ sel: Unit | null = null; clickFx: ((x: number, z: number, foe: boolean) => void) | null = null; private rt = 0; private pend: { i: number; u: Unit } | null = null; private mates = -1;
  constructor(public g: Game) {
    this.mode = isTouch ? 'touch' : 'pc'; const c = g.canvas; addEventListener('keydown', e => this.key(e, true)); addEventListener('keyup', e => this.key(e, false)); addEventListener('blur', () => { this.keys.clear(); this.mouse.l = this.mouse.r = false; this.attackBtn = ''; this.stickEnd(); }); c.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('beforeunload', e => { if (g.playing && !g.result) e.preventDefault(); });
    c.addEventListener('pointerdown', e => { g.sfx.unlock(); if (e.pointerType !== 'mouse') { this.mode = 'touch'; this.touchDown(e); return; } if (this.mode === 'touch' && !isTouch) this.mode = 'pc'; this.mouse.x = e.clientX; this.mouse.y = e.clientY; if (e.button === 0) { this.mouse.l = true; this.left(); } if (e.button === 2) { if (this.aim) { this.aim = null; if (!g.prefs.quickCast) return; } this.atkKey = false; this.mouse.r = true; this.right(true); } if (e.button === 1) { this.mouse.m = true; e.preventDefault(); } });
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') { if (this.stick.on && e.pointerId === this.stick.id) this.stickMove(e.clientX, e.clientY); else if (this.panning && g.stage.locked === false) this.pan(e.movementX, e.movementY); return; } if (this.mouse.m) { g.setLock(false); this.pan(e.clientX - this.mouse.x, e.clientY - this.mouse.y); } this.mouse.x = e.clientX; this.mouse.y = e.clientY; }); const up = (e: PointerEvent) => { if (e.pointerId === this.stick.id) this.stickEnd(); this.panning = false; if (e.pointerType === 'mouse') { if (e.button === 0) this.mouse.l = false; if (e.button === 2) this.mouse.r = false; if (e.button === 1) this.mouse.m = false; } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); g.stage.zoom = Math.max(.62, Math.min(1.45, g.stage.zoom * (1 + Math.sign(e.deltaY) * .07))); }, { passive: false });
  }
  private get me() { return this.g.me; }
  private pan(dx: number, dy: number) { const s = this.g.stage, k = 25 * s.zoom / s.h * 1.25; s.view(s.focus.x - dx * k, s.focus.z - dy * k * 1.2); }
  private touchDown(e: PointerEvent) { if (!this.g.live) return; if (e.clientX < innerWidth * .46 && !this.stick.on) { this.stick = { on: true, id: e.pointerId, x: Math.max(70, e.clientX), y: Math.min(innerHeight - 70, e.clientY), dx: 0, dy: 0 }; this.g.canvas.setPointerCapture?.(e.pointerId); this.stickMove(e.clientX, e.clientY); } else this.panning = true; }
  private stickMove(x: number, y: number) { const s = this.stick; let dx = x - s.x, dy = y - s.y; const d = Math.hypot(dx, dy), m = 56; if (d > m) { dx *= m / d; dy *= m / d; } s.dx = dx / m; s.dy = dy / m; if (Math.hypot(s.dx, s.dy) > .25 && !this.g.stage.locked) this.g.setLock(true); }
  private stickEnd() { this.stick = { ...this.stick, on: false, id: -1, dx: 0, dy: 0 }; }
  point() { return this.g.stage.ground(this.mouse.x, this.mouse.y); }
  /** What the cursor is on: the sight line is checked against the whole body, from feet to head, so a click on the chest counts as much as one on the floor. */
  private under(x: number, z: number) {
    const g = this.g, m = this.me; if (!m) return null; const o = g.stage.cam.position, y0 = H(x, z), dx = (x - o.x) / (o.y - y0), dz = (z - o.z) / (o.y - y0); let b: Unit | null = null, v = 1;
    for (const u of g.world!.units) {
      if (!u.alive || u.team === m.team || u.locked || !g.world!.canSee(m.team, u) || Math.abs(u.x - x) > 9 || Math.abs(u.z - z) > 9) continue; const f = H(u.x, u.z), tall = u.kind === 'hero' ? (TALL[(u as Hero).def0.id] ?? 2.3) + .3 : u.kind === 'tower' ? 5 : u.kind === 'core' ? 6 : crowdHeight[u.sub] ?? 1.5; let d = 1e9;
      for (let k = 0; k <= 8; k++) { const y = o.y - f - tall * k / 8; d = Math.min(d, Math.hypot(o.x + dx * y - u.x, o.z + dz * y - u.z)); }
      d = d / (u.r + .7) * (u.kind === 'hero' ? .7 : 1) + (u.kind === 'tower' || u.kind === 'core' ? .35 : 0); if (d < v) { v = d; b = u; }
    }
    return b;
  }
  /** What the hero was last told, so that only changes are sent */
  private said = { dir: -1, dirAt: 0, hold: false, wish: -1, wishAt: 0, x: 1e9, z: 1e9 };
  reset() { this.said = { dir: -1, dirAt: 0, hold: false, wish: -1, wishAt: 0, x: 1e9, z: 1e9 }; this.pend = null; this.stay = this.grab = this.atkKey = false; this.aim = null; this.attackBtn = ''; this.sel = this.hover = null; }
  private calm() { this.stay = this.said.hold = false; this.said.wish = -1; this.said.x = 1e9; }
  private go(x: number, z: number, hunt = false) { this.calm(); this.said.x = x; this.said.z = z; this.g.order(['g', r2(x), r2(z), hunt ? 1 : 0]); }
  private attack(t: Unit) { this.calm(); this.g.order(['a', t.id]); }
  private left() {
    const m = this.me; if (!m || !this.g.live) return; if (this.aim) { this.release(); return; } const p = this.point(), t = this.under(p.x, p.z);
    if (this.atkKey) { this.atkKey = false; if (!m.alive) return; this.pend = null; if (t) this.attack(t); else this.go(p.x, p.z, true); this.clickFx?.(p.x, p.z, true); return; } this.sel = t; this.g.poke();
  }
  /** The held click landed on an enemy: keep attacking it, do not turn into walking */
  private grab = false;
  private right(first: boolean) { const m = this.me; if (!m || !this.g.live || !m.alive || (!first && this.grab)) return; const p = this.point(), t = first ? this.under(p.x, p.z) : null; this.grab = !!t; if (t) { this.pend = null; this.attack(t); this.clickFx?.(t.x, t.z, true); return; } if (first || performance.now() - this.rt > 130 && Math.hypot(p.x - this.said.x, p.z - this.said.z) > .4) { this.rt = performance.now(); this.pend = null; this.go(p.x, p.z); if (first) this.clickFx?.(p.x, p.z, false); } }
  /** Where a tapped skill goes: the best visible enemy, otherwise straight ahead */
  smart(i: number): [number, number] {
    const m = this.me!, w = this.g.world!, k = m.def0.kit[i], r = Math.max((k.far || 0) + k.r * .7, 5) + .8; let b: Unit | null = null, v = 1e9; for (const u of w.units) { if (!w.hostile(m, u) || !w.canSee(m.team, u) || u.kind === 'tower' || u.kind === 'core') continue; const d = Math.hypot(u.x - m.x, u.z - m.z) - u.r; if (d > r) continue; const s = d + (u.kind === 'hero' ? -30 + u.hp / u.max * 6 : u.kind === 'boss' ? -12 : 0); if (s < v) { v = s; b = u; } }
    if (b) { const t = Math.min(.8, k.t || 0) * .8; return [b.x + (b.x - b.px) * 30 * t, b.z + (b.z - b.pz) * 30 * t]; } const d = m.mx || m.mz ? Math.atan2(m.mx, m.mz) : m.dir, l = k.far || 1; return [m.x + Math.sin(d) * l * .8, m.z + Math.cos(d) * l * .8];
  }
  /** What has to be aimed; the rest fires at once */
  private aimed(i: number) { const m = this.me!; return i < 4 ? m.def0.kit[i].aim !== 'self' : i < 6 ? m.spells[i - 4] === 'flicker' : i === 6 || ITEMS[m.items[i - 10]]?.use === 'dash'; }
  private fire(i: number, x: number, z: number) {
    const m = this.me!, g = this.g; this.pend = null; if (i > 9) return g.use(i - 10, x, z); if (i === 6) return g.ward(x, z); if (i > 3) return g.spell(i - 4, x, z); const sk = m.def0.kit[i], w = g.world!;
    if (sk.aim === 'foe' && !w.lock(m, sk.far, x, z)) { const t = this.under(x, z); if (t && t.kind !== 'tower' && t.kind !== 'core') { this.pend = { i, u: t }; return; } g.deny(i, 'Nenhum alvo ao alcance'); return; } g.cast(i, x, z);
  }
  press(i: number, touch: boolean) {
    const m = this.me, g = this.g; if (!m || !g.live || !m.alive) return; const w = g.world!; if (i < 4) { if (!m.ranks[i]) { g.deny(i, w.canUp(m, i) ? 'Aprenda a habilidade antes' : `Abre no nível ${i === 3 ? 5 : 1}`); return; } if (!w.ready(m, i)) { g.deny(i, m.mute > 0 ? 'Silenciado!' : w.out(m) ? 'Controlado!' : ''); return; } } else if (i < 6 && m.spellCds[i - 4] > 0 || i === 6 && m.wards < 1 || i > 9 && (m.useCd[m.items[i - 10]] ?? 0) > 0) { g.deny(i); return; }
    const p = this.point(); if (!this.aimed(i)) { this.fire(i, touch ? m.x : p.x, touch ? m.z : p.z); return; } if (!touch && i > 3) { this.fire(i, p.x, p.z); return; } const [x, z] = touch ? i < 4 ? this.smart(i) : [m.x + Math.sin(m.dir) * 5, m.z + Math.cos(m.dir) * 5] : [p.x, p.z]; this.aim = { i, x, z, dx: 0, dz: 0, mag: 0, cancel: false, drag: false, sticky: !touch && !g.prefs.quickCast };
  }
  drag(dx: number, dy: number, cancel: boolean) { const a = this.aim, m = this.me; if (!a || !m) return; const d = Math.hypot(dx, dy); if (d > 14) a.drag = true; a.dx = dx; a.dz = dy; a.mag = Math.min(1, d / 78); a.cancel = cancel; }
  release() { const a = this.aim, m = this.me; this.aim = null; if (!a || !m || a.cancel) return; this.retarget(a); this.fire(a.i, a.x, a.z); }
  private retarget(a: Aim) { const m = this.me!; if (this.mode === 'pc') { const p = this.point(); a.x = p.x; a.z = p.z; return; } if (a.drag) { const k = a.i < 4 ? m.def0.kit[a.i] : null, r = Math.max(1.5, (k ? k.far || k.r : 5.5) * a.mag), l = Math.hypot(a.dx, a.dz) || 1; a.x = m.x + a.dx / l * r; a.z = m.z + a.dz / l * r; } else if (a.i < 4) [a.x, a.z] = this.smart(a.i); }
  private key(e: KeyboardEvent, down: boolean) {
    const g = this.g, k = e.key.toLowerCase(), tag = (e.target as HTMLElement)?.tagName, m = this.me; if (tag === 'INPUT' || tag === 'TEXTAREA') return; if (g.playing && (k === 'tab' || k === ' ' || k === 'alt' || /^f[1-5]$/.test(k) || (e.ctrlKey && QWER.includes(k)))) e.preventDefault(); if (down && e.repeat) return; if (down) { this.keys.add(k); if (!isTouch) this.mode = 'pc'; g.sfx.unlock(); } else this.keys.delete(k); if (!g.playing) return;
    if (k === 'tab') { g.ui.scores = down; g.poke(); return; } if (/^f[1-5]$/.test(k)) { this.mates = down ? +k[1] - 1 : -1; return; } if (down && k === 'escape') { if (this.aim || this.atkKey) { this.aim = null; this.atkKey = false; } else if (g.ui.shop) { g.ui.shop = false; g.poke(); } else g.toggleMenu(); return; } if (down && k === 'p') { g.ui.shop = !g.ui.shop; g.poke(); return; } if (!g.live || !m) return;
    const s = QWER.indexOf(k); if (s >= 0) { if (down && (e.ctrlKey || e.shiftKey)) { g.up(s); return; } if (down) { this.atkKey = false; this.press(s, false); } else if (this.aim?.i === s && !this.aim.sticky) this.release(); return; } if (!down) return; const b = BAG.indexOf(k); if (b >= 0) { const i = g.bag()[b]; if (i >= 0) this.press(10 + i, false); return; }
    switch (k) { case 'd': this.press(4, false); break; case 'f': this.press(5, false); break; case '4': this.press(6, false); break; case 'b': this.pend = null; this.calm(); g.recall(); break; case 'a': this.aim = null; this.atkKey = true; break; case 's': this.pend = null; this.calm(); g.order(['s']); break; case 'h': this.pend = null; this.calm(); g.order(['p']); this.stay = this.said.hold = true; break; case 'y': g.setLock(!g.stage.locked); break; case 't': g.dance(); break; }
  }
  /** H: attack whatever comes into reach without moving */ private stay = false;
  update(dt: number) {
    const m = this.me, g = this.g, w = g.world; if (!m || !g.live || !w) return; const K = this.keys, s = this.stick, o = this.said, now = performance.now(); let dir = -1; if (s.on && m.alive && Math.hypot(s.dx, s.dy) > .18) { dir = dirOf(s.dx, s.dy); this.pend = null; this.stay = false; }
    if (dir !== o.dir && (dir < 0 || o.dir < 0 || now - o.dirAt > 60)) { o.dir = dir; o.dirAt = now; if (dir >= 0) { o.wish = -1; o.x = 1e9; } g.order(['m', dir]); }
    const hold = m.alive && (this.mode === 'touch' ? this.attackBtn === 'any' : this.stay); if (hold !== o.hold) { o.hold = hold; g.order(['h', hold ? 1 : 0]); }
    if (this.mode === 'touch') { if (this.attackBtn && this.attackBtn !== 'any' && m.alive) { let b: Unit | null = null, v = 1e9; for (const u of w.units) { if (!w.hostile(m, u) || !w.canSee(m.team, u) || !(this.attackBtn === 'tower' ? u.kind === 'tower' || u.kind === 'core' : u.kind === 'minion' || u.kind === 'camp' || u.kind === 'boss')) continue; const d = Math.hypot(u.x - m.x, u.z - m.z) - u.r, q = d > w.reach(m) + 5 ? 1e9 : Math.max(0, d - w.reach(m)) * 40 + u.hp * .1; if (q < v) { v = q; b = u; } } if (b && (b.id !== o.wish || m.wish !== b && now - o.wishAt > 500)) { o.wish = b.id; o.wishAt = now; g.order(['w', b.id]); } } else if (o.wish >= 0 && !this.pend) { o.wish = -1; g.order(['w', -1]); } }
    if (this.mouse.r) this.right(false); if (this.mode === 'pc') { const p = this.point(); this.hover = this.under(p.x, p.z); } else this.hover = null; if (this.sel && (!this.sel.alive || !w.canSee(m.team, this.sel))) this.sel = null; if (this.aim) this.retarget(this.aim);
    const q = this.pend; if (q) { const sk = m.def0.kit[q.i]; if (!m.alive || !q.u.alive || !w.canSee(m.team, q.u) || !w.ready(m, q.i) && !m.wind) this.pend = null; else if (Math.hypot(q.u.x - m.x, q.u.z - m.z) - q.u.r <= sk.far + .4) { this.pend = null; this.calm(); g.order(['k']); g.cast(q.i, q.u.x, q.u.z); } else if (Math.hypot(q.u.x - o.x, q.u.z - o.z) > .7) this.go(q.u.x, q.u.z); }
    const st = g.stage; if (this.mates >= 0) { const l = w.heroes.filter(h => h.team === m.team), h = l[this.mates]; if (h) st.view(h.x, h.z); return; } if (K.has(' ')) { st.view(m.x, m.z); return; }
    if (!st.locked && this.mode === 'pc') { const e = 14, v = 34 * dt; let ax = (K.has('arrowright') ? 1 : 0) - (K.has('arrowleft') ? 1 : 0), az = (K.has('arrowdown') ? 1 : 0) - (K.has('arrowup') ? 1 : 0); if (g.prefs.edge && !this.mouse.m && document.hasFocus()) { if (this.mouse.x < e) ax--; if (this.mouse.x > st.w - e) ax++; if (this.mouse.y < e) az--; if (this.mouse.y > st.h - e) az++; } if (ax || az) st.view(st.focus.x + ax * v, st.focus.z + az * v); }
  }
}
export const isHero = (u: Unit | null): u is Hero => u instanceof Hero;
