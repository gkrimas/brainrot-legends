// Fixed-timestep loop: the match always advances in 1/30 s ticks, drawing interpolates between them.
import { TICK } from './world';
export class Loop {
  acc = 0; last = 0; raf = 0; paused = false; speed = 1; fps = 60; slow = 0;
  /** no slow motion: online, everybody's clock runs the same */ steady = false;
  constructor(private tick: () => boolean, private draw: (alpha: number, dt: number, t: number) => void) { }
  start() { this.last = performance.now(); const f = (n: number) => { this.raf = requestAnimationFrame(f); const real = (n - this.last) / 1000; this.last = n; if (real > 0) this.fps += (1 / real - this.fps) * .05; const dt = Math.min(.1, Math.max(0, real)); if (this.slow > 0) this.slow -= dt; const k = this.speed * (this.slow > 0 && !this.steady ? .35 : 1); if (!this.paused) { this.acc += dt * k; let i = 0; while (this.acc >= TICK && i++ < 6) { if (!this.tick()) { this.acc = TICK; break; } this.acc -= TICK; } if (i > 6) this.acc = 0; } this.draw(this.paused ? 1 : Math.min(1, this.acc / TICK), this.paused ? 0 : dt * k, n / 1000); }; this.raf = requestAnimationFrame(f); }
  stop() { cancelAnimationFrame(this.raf); }
}
