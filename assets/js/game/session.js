import { copyLink, getSectionEntries } from "../modules.js";
import { buildWorld, floorOf, goalAt, steer, stepCup, zoneAt } from "./world.js";
import { centerX, createPlayer, stepPlayer } from "./player.js";
import { createInput } from "./input.js";
import { STEP, createLoop } from "./loop.js";
import { createRenderer } from "./render.js";
import { createHud } from "./hud.js";

const SIT_AFTER = 2;
const SIT_NEAR = 0.6;
const NOTICE = 4;
const MANUAL = ["left", "right", "jump", "up", "down"];
const byId = (id) => document.getElementById(id);
const dialog = byId("game");
const canvas = byId("game-canvas");
const renderer = createRenderer(canvas);
const hud = createHud({ onGo: go, onStay: stay, onShare: () => copyLink("play") });
const loop = createLoop({ tick, draw });

// Kept between openings, so a second visit continues where the first one stopped.
const visited = new Set();
let player = null;
let lastIndex = -1;
let clock = 0;
let noticeUntil = -1;
let world, input, controller, unobserve, zone, goal, calm;

const state = () => dialog.dataset.state;
const floorNow = () => floorOf(world, player.y + player.h);
const syncLoop = () => (dialog.open && !document.hidden ? loop.start() : loop.stop());

function openCard(place) {
  visited.add(place.id);
  lastIndex = place.index;
  goal = null;
  input.clear();
  hud.mark("state", "reading");
  hud.stamps(world.places, visited);
  hud.showCard(place, visited.size, world.places.length);
}

function stay() {
  hud.hideCard();
  hud.mark("state", "playing");
  canvas.focus();
}

// Closing first hands focus back to the opener. jumpTo then moves it to the section heading.
function go(place) {
  dialog.close();
  place.run();
}

function readIntent(floor) {
  if (input.took("next")) {
    const next = world.places[(lastIndex + 1) % world.places.length];
    goal = { floor: next.floor, x: next.x, then: "act" };
  }
  if (MANUAL.some((action) => input.held(action) || input.took(action))) goal = null;
  const intent = {
    dir: (input.held("right") ? 1 : 0) - (input.held("left") ? 1 : 0),
    jump: input.took("jump"),
    jumpHeld: input.held("jump") || input.held("up"),
    up: input.took("up"),
    down: input.took("down"),
    act: input.took("act"),
  };
  if (!goal || player.stair) return intent;
  const step = steer(world, centerX(player), floor, goal);
  if (step.done) goal = null;
  return { ...intent, dir: step.dir, ...(step.then && { [step.then]: true }) };
}

function tick() {
  clock += STEP;
  if (state() !== "playing") return input.endTick();
  const floor = floorNow();
  const intent = readIntent(floor);
  zone = player.stair || !player.grounded ? null : zoneAt(world, centerX(player), floor);
  input.endTick();
  if (intent.act && zone?.kind === "place") return openCard(zone.place);
  stepPlayer(player, world, intent, zone, STEP);
  if (stepCup(world, player, STEP)) noticeUntil = clock + NOTICE;
  hud.report({ zone, floor: floorNow(), air: !player.grounded && !player.stair, notice: clock < noticeUntil });
}

function draw(alpha, dt) {
  const sitting = state() === "reading" || player.idle > SIT_AFTER || (zone?.kind === "place" && player.idle > SIT_NEAR);
  renderer.draw({ world, player, alpha, dt, calm, visited, zone, sitting, clock });
}

// A tap on a room or a stair sets a goal. A tap anywhere else is a jump, held as long as the finger stays down.
function onPointer(event) {
  if (state() !== "playing") return;
  const point = renderer.toWorld(event.clientX, event.clientY);
  goal = goalAt(world, point.x, point.y, floorNow());
  if (goal) return;
  canvas.setPointerCapture(event.pointerId);
  input.press("jump");
  canvas.addEventListener("lostpointercapture", () => input.release("jump"), { once: true, signal: controller.signal });
}

function shutdown() {
  controller.abort();
  unobserve();
  loop.stop();
  hud.hideCard();
  hud.mark("state", "closed");
  if (location.hash === "#play") history.replaceState(null, "", location.pathname + location.search);
}

// These listeners sit on the dialog's own elements, so they cannot fire while it is closed.
dialog.addEventListener("keydown", (event) => event.stopPropagation());
dialog.addEventListener("cancel", (event) => {
  if (state() !== "reading") return;
  event.preventDefault();
  stay();
});
dialog.addEventListener("close", shutdown);
canvas.addEventListener("pointerdown", onPointer);
byId("game-skip").addEventListener("click", () => dialog.close());
byId("game-next").addEventListener("click", () => {
  input.press("next");
  input.release("next");
});

export function open() {
  if (dialog.open) return;
  world = buildWorld(getSectionEntries());
  player ??= createPlayer(world.spawn);
  goal = null;
  calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  controller = new AbortController();
  input = createInput({ canvas, pad: byId("game-pad"), signal: controller.signal });
  document.addEventListener("visibilitychange", syncLoop, { signal: controller.signal });
  renderer.theme();
  hud.stamps(world.places, visited);
  hud.say("");
  hud.mark("state", "playing");
  dialog.showModal();
  unobserve = renderer.observe();
  canvas.focus();
  syncLoop();
}
