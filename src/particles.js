// Canvas particle effects drawn behind the stage content.
//
// Kinds
//   petals  rose petals drifting down and across, tumbling as they fall
//   motes   soft glowing specks rising slowly (the default for a team)
//   sparks  a one-off burst from a point that falls and fades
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
    update(p, t, speed) {
      p.x += (p.vx + Math.sin(t / 900 + p.flip) * 0.6) * speed;
      p.y += p.vy * speed;
      p.angle += p.spin * speed;
      p.flip += p.flipSpeed * speed;
      return p.y < H + 40 && p.x < W + 60;
    },
    draw(ctx, p, t, fade = 1) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.8 + 0.2);
      ctx.globalAlpha = p.alpha * fade;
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
    // Rising motes would take ages to leave, so they fade out instead.
    fadeOnSettle: true,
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
    update(p, t, speed) {
      p.x += (p.vx + Math.sin(t / 1200 + p.phase) * 0.3) * speed;
      p.y += p.vy * speed;
      return p.y > -20;
    },
    draw(ctx, p, t, fade = 1) {
      ctx.globalAlpha = p.alpha * fade * (0.7 + 0.3 * Math.sin(t / 400 + p.phase));
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.size * 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    },
  },

  sparks: {
    spawn(p, colors, anywhere, origin) {
      const angle = rand(0, Math.PI * 2);
      const v = rand(3, 13);
      p.x = origin.x;
      p.y = origin.y;
      p.vx = Math.cos(angle) * v * 1.6;
      p.vy = Math.sin(angle) * v - 3;
      p.size = rand(2, 6);
      p.color = pick(colors);
      p.life = 1;
      p.decay = rand(0.006, 0.014);
    },
    update(p, t, speed) {
      p.vx *= 0.97;
      p.vy = p.vy * 0.97 + 0.12;
      p.x += p.vx * speed;
      p.y += p.vy * speed;
      p.life -= p.decay * speed;
      return p.life > 0;
    },
    draw(ctx, p) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.size * 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + p.life * 0.5), 0, Math.PI * 2);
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
  let options = {};
  let particles = [];
  let sparks = [];
  let spawning = false;
  let fadeFrom = 0;
  let settledAt = 0;
  let frame = null;

  function loop(t) {
    ctx.clearRect(0, 0, W, H);
    if (effect) drawEffect(t);
    // Bursts play on top of whatever effect is running.
    sparks = sparks.filter((p) => KINDS.sparks.update(p, t, 1));
    for (const p of sparks) KINDS.sparks.draw(ctx, p, t);
    ctx.globalAlpha = 1;
    if (particles.length || sparks.length) frame = requestAnimationFrame(loop);
    else stop();
  }

  function drawEffect(t) {
    const kind = KINDS[effect.kind] ?? KINDS.motes;
    // New effects fade in rather than popping onto the screen.
    if (!fadeFrom) fadeFrom = t;
    let fade = Math.min(1, (t - fadeFrom) / (options.fadeIn ?? 1));
    let speed = options.speed ?? 1;
    if (!spawning) {
      // Settling: falling things pick up a little speed on their way out,
      // floating things fade away.
      if (!settledAt) settledAt = t;
      const k = Math.min(1, (t - settledAt) / 1200);
      if (kind.fadeOnSettle) {
        fade *= 1 - k;
        if (k >= 1) particles = [];
      } else {
        speed *= 1 + k * 2;
      }
    }
    particles = particles.filter((p) => {
      if (kind.update(p, t, speed)) return true;
      if (!spawning) return false;
      kind.spawn(p, effect.colors, false);
      return true;
    });
    for (const p of particles) kind.draw(ctx, p, t, fade);
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
    particles = [];
    sparks = [];
    ctx.clearRect(0, 0, W, H);
  }

  function run() {
    if (!frame) frame = requestAnimationFrame(loop);
  }

  function start() {
    particles = [];
    if (!effect || reducedMotion.matches) return;
    const kind = KINDS[effect.kind] ?? KINDS.motes;
    particles = Array.from({ length: options.count ?? COUNT }, () => {
      const p = {};
      kind.spawn(p, effect.colors, true);
      return p;
    });
    fadeFrom = 0;
    run();
  }

  reducedMotion.addEventListener('change', start);

  return {
    // Run an effect continuously. Options: count, speed (1 is normal) and
    // fadeIn (ms). Passing the same effect again keeps it running smoothly.
    set(next, opts = {}) {
      if (spawning && effect && next && effect.kind === next.kind && effect.colors === next.colors) return;
      effect = next;
      options = opts;
      spawning = true;
      start();
    },
    // Stop spawning; whatever is on screen finishes its fall and is gone.
    settle() {
      if (spawning) settledAt = 0;
      spawning = false;
    },
    // A one-off burst from a point on the stage, on top of any effect.
    burst(colors, origin, count = 90) {
      if (reducedMotion.matches) return;
      for (let i = 0; i < count; i++) {
        const p = {};
        KINDS.sparks.spawn(p, colors, false, origin);
        sparks.push(p);
      }
      run();
    },
    stop() {
      effect = null;
      spawning = false;
      stop();
    },
  };
}
