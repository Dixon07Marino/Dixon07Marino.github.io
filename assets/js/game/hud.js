import { t } from "../lang.js";

const byId = (id) => document.getElementById(id);

// The DOM half of the game: prompt line, stamp row, and the room card.
export function createHud({ onGo, onStay, onShare }) {
  const dialog = byId("game");
  const prompt = byId("game-prompt");
  const stamps = byId("game-stamps");
  const card = byId("game-card");
  let place = null;

  byId("game-go").addEventListener("click", () => onGo(place));
  byId("game-stay").addEventListener("click", onStay);
  byId("game-share").addEventListener("click", onShare);

  function stamp(item, visited) {
    const li = document.createElement("li");
    const label = document.createElement("span");
    li.append(item.meta, label);
    label.className = "visually-hidden";
    label.textContent = visited.has(item.id) ? t("game.stamp.on", { title: item.title }) : t("game.stamp.off", { title: item.title });
    li.toggleAttribute("data-visited", visited.has(item.id));
    return li;
  }

  // data-* on the dialog changes only on transitions. CSS and the tests read it.
  function mark(name, value) {
    if (value === null) dialog.removeAttribute(`data-${name}`);
    else if (dialog.getAttribute(`data-${name}`) !== value) dialog.setAttribute(`data-${name}`, value);
  }

  function say(text) {
    if (prompt.textContent !== text) prompt.textContent = text;
  }

  return {
    mark,
    say,
    report({ zone, floor, air, notice }) {
      mark("zone", zone ? (zone.place?.id ?? zone.kind) : null);
      mark("floor", String(floor));
      mark("air", air ? "" : null);
      if (notice) say(t("game.secret"));
      else say(zone ? t(`game.prompt.${zone.kind}`, { title: zone.place?.title }) : "");
    },
    stamps(places, visited) {
      stamps.replaceChildren(...places.map((item) => stamp(item, visited)));
    },
    showCard(target, count, total) {
      place = target;
      byId("game-card-stamp").textContent = t("game.card.stamp", { n: count, total });
      byId("game-card-title").textContent = target.title;
      byId("game-card-desc").textContent = target.desc;
      byId("game-done").hidden = count < total;
      card.hidden = false;
      byId("game-go").focus();
    },
    hideCard() {
      card.hidden = true;
      place = null;
    },
  };
}
