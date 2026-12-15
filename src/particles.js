// Canvas particle effects drawn behind the stage content.
//
// Kinds
//   petals  rose petals drifting down and across, tumbling as they fall
//   motes   soft glowing specks rising slowly (the default for a team)
//
// Add a new kind by adding a { spawn, update, draw } entry to KINDS.

import { STAGE_WIDTH as W, STAGE_HEIGHT as H } from './stage.js';

const COUNT = 70;
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const KINDS = {
  petals: {
    spawn(p, colors, anywhere) {
      p.x = anywhere ? rand(0, W) : rand(-200, W);
      p.y = anywhere ? rand(0, H) : rand(-120, -20);
      p.size = rand(10, 22);
      p.vx = rand(0.6, 1.8);
      p.vy = rand(1.0, 2.4);
      p.angle = rand(0, Math.PI * 2);
      p.spin = rand(-0.04, 0.04);
      p.flip = rand(0, Math.PI * 2);
      p.flipSpeed = rand(0.02, 0.06);
      p.color = pick(colors);
      p.alpha = rand(0.6, 0.95);
    },
    update(p, t) {
      p.x += p.vx + Math.sin(t / 900 + p.flip) * 0.6;
      p.y += p.vy;
      p.angle += p.spin;
      p.flip += p.flipSpeed;
      return p.y < H + 40 && p.x < W + 60;
    },
    draw(ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.8 + 0.2);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      // A rose petal: rounded at the top, notched at the base.
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.5);
      ctx.bezierCurveTo(-s * 0.9, s * 0.1, -s * 0.6, -s * 0.8, 0, -s * 0.5);
      ctx.bezierCurveTo(s * 0.6, -s * 0.8, s * 0.9, s * 0.1, 0, s * 0.5);
      ctx.fill();
      ctx.restore();
    },
  },

  motes: {
    spawn(p, colors, anywhere) {
      p.x = rand(0, W);
      p.y = anywhere ? rand(0, H) : rand(H + 10, H + 80);
      p.size = rand(2, 6);
      p.vx = rand(-0.3, 0.3);
      p.vy = -rand(0.4, 1.3);
      p.phase = rand(0, Math.PI * 2);
      p.color = pick(colors);
      p.alpha = rand(0.35, 0.85);
    },
    update(p, t) {
      p.x += p.vx + Math.sin(t / 1200 + p.phase) * 0.3;
      p.y += p.vy;
      return p.y > -20;
    },
    draw(ctx, p, t) {
      ctx.globalAlpha = p.alpha * (0.7 + 0.3 * Math.sin(t / 400 + p.phase));
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.size * 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    },
  },
};

export function createParticles(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = W;
  canvas.height = H;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let effect = null;
  let particles = [];
  let frame = null;

  function loop(t) {
    ctx.clearRect(0, 0, W, H);
    const kind = KINDS[effect.kind] ?? KINDS.motes;
    for (const p of particles) {
      if (!kind.update(p, t)) kind.spawn(p, effect.colors, false);
      kind.draw(ctx, p, t);
    }
    ctx.globalAlpha = 1;
    frame = requestAnimationFrame(loop);
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
    ctx.clearRect(0, 0, W, H);
  }

  function start() {
    stop();
    if (!effect || reducedMotion.matches) return;
    const kind = KINDS[effect.kind] ?? KINDS.motes;
    particles = Array.from({ length: COUNT }, () => {
      const p = {};
      kind.spawn(p, effect.colors, true);
      return p;
    });
    frame = requestAnimationFrame(loop);
  }

  reducedMotion.addEventListener('change', start);

  return {
    // Switch effects; passing the same effect again keeps it running smoothly.
    set(next) {
      if (effect && next && effect.kind === next.kind && effect.colors === next.colors) return;
      effect = next;
      start();
    },
    stop() {
      effect = null;
      stop();
    },
  };
}
