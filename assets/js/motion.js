export const INTRO = { maxDelay: 0.4, fade: 1.5, travel: 2.5 };
export const INTRO_END = INTRO.maxDelay + INTRO.travel;

const SPRING = { stiffness: 70, damping: 8, push: 3200 };
const REST = 0.05;

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const settle = (progress) => 1 - (1 - progress) ** 3 * Math.cos(progress * Math.PI * 1.5);
const scatter = (spread) => (Math.random() - 0.5) * spread;

export function spawn(samples, spread) {
  return samples.map((sample) => ({
    ...sample,
    dx: 0,
    dy: 0,
    vx: 0,
    vy: 0,
    phase: Math.random() * Math.PI * 2,
    delay: Math.random() * INTRO.maxDelay,
    fromX: scatter(spread),
    fromY: scatter(spread),
  }));
}

export function pose(particle, clock, excite, out) {
  const age = clock - particle.delay;
  const away = 1 - settle(clamp01(age / INTRO.travel));
  const breathe = excite * 1.2 * Math.sin(clock * 2.4 + particle.phase);
  const shimmer = 1 + excite * 0.3 * Math.sin(clock * 9 + particle.phase * 3);
  out.x = particle.x + particle.fromX * away + particle.dx + breathe;
  out.y = particle.y + particle.fromY * away + particle.dy + breathe;
  out.alpha = Math.min(1, particle.alpha * clamp01(age / INTRO.fade) * shimmer);
  return out;
}

export function advance(particles, dt, push) {
  let moving = false;
  for (const p of particles) {
    let ax = -SPRING.stiffness * p.dx - SPRING.damping * p.vx;
    let ay = -SPRING.stiffness * p.dy - SPRING.damping * p.vy;
    if (push) {
      const gapX = p.x + p.dx - push.x;
      const gapY = p.y + p.dy - push.y;
      const distance = Math.hypot(gapX, gapY) || 1;
      if (distance < push.radius) {
        const force = (1 - distance / push.radius) ** 2 * SPRING.push;
        ax += (gapX / distance) * force;
        ay += (gapY / distance) * force;
      }
    }
    p.vx += ax * dt;
    p.vy += ay * dt;
    p.dx += p.vx * dt;
    p.dy += p.vy * dt;
    if (Math.abs(p.dx) + Math.abs(p.dy) + Math.abs(p.vx) + Math.abs(p.vy) > REST) moving = true;
    else p.dx = p.dy = p.vx = p.vy = 0;
  }
  return moving;
}
