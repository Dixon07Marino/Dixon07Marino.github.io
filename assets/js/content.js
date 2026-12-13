import { getLang, localize, t, translate } from "./lang.js";
import { GOALS, LEARNING_NOW, USING_TODAY } from "./data/stack.js";
import { LOG } from "./data/learning.js";
import { PROJECTS } from "./data/projects.js";
import { BREWING, PLAYLISTS } from "./data/music.js";
import { JAPAN } from "./data/japan.js";
import { LINKS } from "./data/contact.js";

const byId = (id) => document.getElementById(id);
const slot = (node, name) => node.querySelector(`[data-slot="${name}"]`);
const clone = (templateId) => byId(templateId).content.firstElementChild.cloneNode(true);

function setFlag(element, flag) {
  element.hidden = !flag;
  if (flag) element.textContent = t(`flag.${flag}`);
}

function setOptionalText(element, value) {
  element.hidden = !value;
  if (value) element.textContent = localize(value);
}

function listItem(item) {
  const node = clone("tpl-list-item");
  slot(node, "name").textContent = localize(item.name);
  setOptionalText(slot(node, "note"), item.note);
  setFlag(slot(node, "flag"), item.flag);
  return node;
}

function formatDate(date) {
  if (date === null) return t("date.before");
  if (!date.includes("-")) return date;
  const [year, month] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(getLang(), { month: "short", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, 1)));
}

function logEntry(entry) {
  const node = clone("tpl-log-entry");
  const time = slot(node, "date");
  time.textContent = formatDate(entry.date);
  if (entry.date) time.dateTime = entry.date;
  slot(node, "tag").textContent = localize(entry.tag);
  slot(node, "title").textContent = localize(entry.title);
  slot(node, "note").textContent = localize(entry.note);
  setFlag(slot(node, "flag"), entry.flag);
  return node;
}

function codeLine(stack) {
  const part = (kind, text) => {
    const span = document.createElement("span");
    span.className = `code-line__${kind}`;
    span.textContent = text;
    return span;
  };
  const strings = stack.flatMap((tool, index) => {
    const string = part("string", `"${tool}"`);
    string.dataset.keyword = "";
    return index === 0 ? [string] : [part("punct", ", "), string];
  });
  return [part("keyword", "const"), " stack ", part("punct", "= ["), ...strings, part("punct", "];")];
}

function setLink(element, url) {
  if (url) element.href = url;
  else element.remove();
}

function projectCard(project) {
  const node = clone("tpl-project");
  slot(node, "name").textContent = localize(project.name);
  slot(node, "summary").textContent = localize(project.summary);
  slot(node, "learned").textContent = localize(project.learned);
  slot(node, "stack").replaceChildren(...codeLine(project.stack));
  setLink(slot(node, "code"), project.code);
  setLink(slot(node, "live"), project.live);
  return node;
}

function playlistCard(playlist) {
  const node = clone("tpl-playlist");
  const link = slot(node, "link");
  const trail = slot(node, "trail");
  const title = localize(playlist.title);
  if (playlist.url) {
    link.href = playlist.url;
    link.title = t("music.open");
    link.dataset.playlist = "";
    link.textContent = title;
    trail.textContent = "↗";
  } else {
    link.replaceWith(title);
    trail.textContent = t("music.soon");
  }
  slot(node, "note").textContent = localize(playlist.note);
  setFlag(slot(node, "flag"), playlist.flag);
  return node;
}

function japanGroup(group) {
  const node = clone("tpl-japan-group");
  slot(node, "title").textContent = localize(group.title);
  slot(node, "items").replaceChildren(...group.items.map(listItem));
  return node;
}

function contactLink(link) {
  const node = clone("tpl-link");
  const anchor = slot(node, "link");
  anchor.href = link.url;
  slot(anchor, "label").textContent = link.display;
  return node;
}

function renderProjects() {
  const list = byId("projects-list");
  const empty = byId("projects-empty");
  const cards = PROJECTS.map(projectCard);
  empty.hidden = cards.length > 0;
  list.replaceChildren(empty, ...cards);
  translate(list);
}

function renderAll() {
  byId("goals-list").replaceChildren(...GOALS.map(listItem));
  byId("learning-now-list").replaceChildren(...LEARNING_NOW.map(listItem));
  byId("using-list").replaceChildren(...USING_TODAY.map(listItem));
  byId("log-list").replaceChildren(...LOG.map(logEntry));
  renderProjects();
  byId("brew-value").textContent = localize(BREWING.text);
  setFlag(byId("brew-flag"), BREWING.flag);
  byId("playlists-list").replaceChildren(...PLAYLISTS.map(playlistCard));
  byId("japan-groups").replaceChildren(...JAPAN.map(japanGroup));
  byId("links-list").replaceChildren(...LINKS.map(contactLink));
}

export function renderContent() {
  renderAll();
  document.addEventListener("langchange", renderAll);
}
