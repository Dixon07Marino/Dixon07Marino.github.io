import { t } from "./lang.js";
import { rank } from "./search.js";

const GLYPHS = { sections: "#", actions: ">", playlists: "♪" };
const byId = (id) => document.getElementById(id);

function element(tag, className, content = "", role) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...[content].flat());
  if (role) node.setAttribute("role", role);
  return node;
}

const highlight = (title, matches) =>
  title.split("").map((char, index) => (matches.includes(index) ? element("mark", "", char) : char));

function buildOption({ entry, matches }, index, searching) {
  const meta = searching ? t(`palette.group.${entry.group}`) : (entry.meta ?? "");
  const option = element("li", "palette__option", [
    element("span", "palette__glyph", GLYPHS[entry.group]),
    element("span", "palette__text", [
      element("span", "palette__title", highlight(entry.title, matches)),
      element("span", "palette__desc", entry.desc),
    ]),
    element("span", "palette__meta", meta),
  ], "option");
  option.id = `palette-opt-${index}`;
  option.dataset.index = index;
  return option;
}

function buildItems(results, query) {
  if (results.length === 0) {
    return [element("li", "palette__empty", t("palette.empty", { query }), "presentation")];
  }
  return results.flatMap((result, index) => {
    const option = buildOption(result, index, Boolean(query));
    if (query || result.entry.group === results[index - 1]?.entry.group) return [option];
    const heading = element("li", "palette__group", t(`palette.group.${result.entry.group}`), "presentation");
    heading.setAttribute("aria-hidden", "true");
    return [heading, option];
  });
}

export function initPalette({ getEntries }) {
  const dialog = byId("palette");
  const input = byId("palette-input");
  const list = byId("palette-list");
  const status = byId("palette-status");
  let entries = [];
  let results = [];
  let activeIndex = 0;

  function setActive(index) {
    activeIndex = Math.max(0, Math.min(index, results.length - 1));
    const options = [...list.querySelectorAll('[role="option"]')];
    options.forEach((option, position) => option.setAttribute("aria-selected", String(position === activeIndex)));
    const active = options[activeIndex];
    input.removeAttribute("aria-activedescendant");
    if (!active) return;
    input.setAttribute("aria-activedescendant", active.id);
    active.scrollIntoView({ block: "nearest" });
  }

  function render() {
    const query = input.value.trim();
    results = rank(entries, query);
    list.replaceChildren(...buildItems(results, query));
    setActive(activeIndex);
  }

  function refresh() {
    entries = getEntries();
    render();
  }

  function open() {
    input.value = "";
    status.textContent = "";
    activeIndex = 0;
    refresh();
    dialog.showModal();
    input.focus();
  }

  async function runActive({ copy }) {
    const entry = results[activeIndex]?.entry;
    if (!entry) return;
    const action = copy && entry.copy ? entry.copy : entry.run;
    if (!entry.keepOpen) {
      dialog.close();
      return action();
    }
    await action();
    refresh();
  }

  function onKeydown(event) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step !== undefined) setActive((activeIndex + step + results.length) % (results.length || 1));
    else if (event.key === "Enter") runActive({ copy: event.shiftKey });
    else if (event.key !== "Tab") return;
    event.preventDefault();
  }

  function onGlobalKeydown(event) {
    if (event.ctrlKey && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else open();
      return;
    }
    const isTyping = event.target.matches("input, textarea, select") || event.target.isContentEditable;
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || isTyping) return;
    event.preventDefault();
    if (!dialog.open) open();
  }

  const optionIndex = (event) => Number(event.target.closest('[role="option"]')?.dataset.index ?? -1);

  input.addEventListener("input", () => {
    activeIndex = 0;
    render();
    status.textContent = results.length === 1 ? t("palette.count.one") : t("palette.count.other", { n: results.length });
  });
  input.addEventListener("keydown", onKeydown);
  list.addEventListener("mousemove", (event) => {
    const index = optionIndex(event);
    if (index >= 0 && index !== activeIndex) setActive(index);
  });
  list.addEventListener("click", (event) => {
    const index = optionIndex(event);
    if (index < 0) return;
    activeIndex = index;
    runActive({ copy: false });
  });
  dialog.addEventListener("cancel", (event) => {
    if (!input.value) return;
    event.preventDefault();
    input.value = "";
    render();
  });
  dialog.addEventListener("click", (event) => event.target === dialog && dialog.close());
  document.addEventListener("keydown", onGlobalKeydown);
  document.addEventListener("langchange", () => {
    if (dialog.open) refresh();
  });
  for (const id of ["header-search", "hero-search"]) byId(id).addEventListener("click", open);
}
