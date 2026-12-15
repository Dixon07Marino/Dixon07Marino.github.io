const KEYS = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  Space: "jump",
  Enter: "act",
  KeyE: "act",
  KeyN: "next",
};

// held: actions down right now. pressed: actions that went down since the last tick.
export function createInput({ canvas, pad, signal }) {
  const held = new Set();
  const pressed = new Set();
  const press = (action) => {
    if (!held.has(action)) pressed.add(action);
    held.add(action);
  };
  const release = (action) => held.delete(action);
  const clear = () => {
    held.clear();
    pressed.clear();
  };

  canvas.addEventListener("keydown", (event) => {
    const action = KEYS[event.code];
    if (!action || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    if (!event.repeat) press(action);
  }, { signal });
  canvas.addEventListener("keyup", (event) => KEYS[event.code] && release(KEYS[event.code]), { signal });

  for (const button of pad.querySelectorAll("[data-action]")) {
    const { action } = button.dataset;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      press(action);
    }, { signal });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(type, () => release(action), { signal });
    }
  }
  addEventListener("blur", clear, { signal });
  document.addEventListener("visibilitychange", clear, { signal });

  return {
    press,
    release,
    clear,
    held: (action) => held.has(action),
    took: (action) => pressed.has(action),
    endTick: () => pressed.clear(),
  };
}
