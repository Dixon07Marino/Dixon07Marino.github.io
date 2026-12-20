const COLORS = ["#4285f4", "#7b61ff", "#06b6d4", "#ec4899", "#3b82f6"];
const SPACING = 46;
const MAGNET_RADIUS = 190;
const RING_RADIUS = 88;
const SPRING_K = 0.065;
const DAMPING = 0.82;
const IDLE_AFTER = 2.2;
const MAX_STEP = 1 / 30;

function createParticles(width, height) {
  const cols = Math.ceil(width / SPACING) + 1;
  const rows = Math.ceil(height / SPACING) + 1;
  const offsetX = (width - (cols - 1) * SPACING) / 2;
  const offsetY = (height - (rows - 1) * SPACING) / 2;
  const particles = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const homeX = offsetX + col * SPACING + (Math.random() - 0.5) * SPACING * 0.65;
      const homeY = offsetY + row * SPACING + (Math.random() - 0.5) * SPACING * 0.65;
      particles.push({
        homeX, homeY, x: homeX, y: homeY, vx: 0, vy: 0,
        angle: Math.random() * Math.PI * 2, phase: Math.random() * Math.PI * 2,
        length: 5 + Math.random() * 4, radius: 1.2 + Math.random() * 0.7,
        color: COLORS[Math.floor(Math.random() * COLORS.length)], energy: 0,
      });
    }
  }
  return particles;
}

function drawCapsule(ctx, x, y, angle, length, radius, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-length / 2, -radius, length, radius * 2, radius);
  ctx.fill();
  ctx.restore();
}

export function initAntigravity(canvas) {
  if (!canvas) return;
  const host = canvas.parentElement;
  const root = document.documentElement;
  const ctx = canvas.getContext("2d");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0, active: false, movedAt: -Infinity };
  let particles = [], width = 0, height = 0, clock = 0, last = null, frame = 0, inView = true;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = createParticles(width, height);
  }

  function step(dt) {
    const scale = dt * 60;
    const isDark = root.dataset.theme === "dark";
    const baseAlpha = isDark ? 0.24 : 0.18;
    const activeAlpha = isDark ? 0.88 : 0.75;
    const hovering = pointer.active && clock - pointer.movedAt < IDLE_AFTER;

    if (hovering) {
      const follow = 1 - Math.exp(-14 * dt);
      pointer.smoothX += (pointer.x - pointer.smoothX) * follow;
      pointer.smoothY += (pointer.y - pointer.smoothY) * follow;
    }

    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      let targetX = p.homeX + Math.sin(clock * 0.9 + p.phase) * 4;
      let targetY = p.homeY + Math.cos(clock * 0.7 + p.phase * 1.3) * 4;
      let targetAngle = p.phase + Math.sin(clock * 0.6 + p.phase) * 0.4;
      let targetEnergy = 0;

      if (hovering) {
        const dx = p.homeX - pointer.smoothX;
        const dy = p.homeY - pointer.smoothY;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < MAGNET_RADIUS) {
          const influence = 1 - dist / MAGNET_RADIUS;
          const baseAngle = Math.atan2(dy, dx);
          const ringR = RING_RADIUS + Math.sin(clock * 3.2 + baseAngle * 3 + p.phase) * 10;
          targetX += (pointer.smoothX + Math.cos(baseAngle) * ringR - targetX) * influence * 0.85;
          targetY += (pointer.smoothY + Math.sin(baseAngle) * ringR - targetY) * influence * 0.85;
          targetAngle = baseAngle;
          targetEnergy = influence;
        }
      }

      p.vx = (p.vx + (targetX - p.x) * SPRING_K * scale) * Math.pow(DAMPING, scale);
      p.vy = (p.vy + (targetY - p.y) * SPRING_K * scale) * Math.pow(DAMPING, scale);
      p.x += p.vx * scale;
      p.y += p.vy * scale;

      const angleDiff = Math.atan2(Math.sin(targetAngle - p.angle), Math.cos(targetAngle - p.angle));
      p.angle += angleDiff * Math.min(1, 0.14 * scale);
      p.energy += (targetEnergy - p.energy) * Math.min(1, 0.15 * scale);

      const length = p.length * (1 + p.energy * 0.85);
      const radius = p.radius * (1 + p.energy * 0.35);
      drawCapsule(ctx, p.x, p.y, p.angle, length, radius, p.color, baseAlpha + (activeAlpha - baseAlpha) * p.energy);
    }
  }

  function tick(now) {
    frame = 0;
    const dt = last === null ? 1 / 60 : Math.min(MAX_STEP, (now - last) / 1000);
    last = now;
    clock += dt;
    step(dt);
    if (inView && !document.hidden && !reduceMotion) frame = requestAnimationFrame(tick);
  }

  function wake() { if (!frame && inView && !document.hidden && !reduceMotion) frame = requestAnimationFrame(tick); }
  function pause() { cancelAnimationFrame(frame); frame = 0; last = null; }

  resize();
  if (reduceMotion) return step(1 / 60);

  new ResizeObserver(() => { resize(); if (!inView) step(1 / 60); }).observe(canvas);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; inView ? wake() : pause(); }).observe(host);
  host.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    if (!pointer.active) {
      pointer.smoothX = event.clientX - rect.left;
      pointer.smoothY = event.clientY - rect.top;
    }
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
    pointer.movedAt = clock;
  }, { passive: true });
  host.addEventListener("pointerleave", () => { pointer.active = false; });
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : wake()));
  wake();
}
