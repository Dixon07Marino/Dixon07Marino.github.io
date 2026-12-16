import { drawFrame } from "./mascot.js";
import { FLAME, HULL, SHIP } from "./data/ship.js";

// The cat sits in the boat. The hull is drawn over its legs, then the engine flame under the hull.
export function drawShip(context, colors, pose, flameFrame) {
  context.clearRect(0, 0, SHIP.width, SHIP.height);
  drawFrame(context, pose, colors, { x: SHIP.catX });
  drawFrame(context, HULL, colors, { y: SHIP.hullY });
  drawFrame(context, FLAME[flameFrame], colors, { y: SHIP.hullY + HULL.length });
}

export function createBoat() {
  const boat = document.createElement("canvas");
  boat.className = "boat";
  boat.width = SHIP.width;
  boat.height = SHIP.height;
  boat.hidden = true;
  boat.setAttribute("aria-hidden", "true");
  document.body.append(boat);
  return boat;
}
