export const STEP = 1 / 60;
const MAX_FRAME = 0.1;

// Fixed 60 Hz simulation, drawn every display frame with the leftover fraction for interpolation.
export function createLoop({ tick, draw }) {
  let frame = 0;
  let last = 0;
  let carry = 0;

  function run(now) {
    frame = requestAnimationFrame(run);
    const dt = Math.min(MAX_FRAME, Math.max(0, (now - last) / 1000));
    last = now;
    carry += dt;
    while (carry >= STEP) {
      tick();
      carry -= STEP;
    }
    draw(carry / STEP, dt);
  }

  return {
    start() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(run);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      carry = 0;
    },
  };
}
