import { getLang, t } from "./lang.js";
import { showToast } from "./toast.js";

const BAND_MARGIN = "-45% 0px -50% 0px";
let activeId = null;

const sections = () => [...document.querySelectorAll("section[data-module]")];
const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function readModule(section, index) {
  const keywords = section.dataset.keywords.split(",").map((word) => word.trim());
  const toolNames = [...section.querySelectorAll("[data-keyword]")].map((element) => element.textContent.trim());
  return {
    id: section.id,
    number: String(index + 1).padStart(2, "0"),
    title: section.querySelector(`[data-i18n="module.${section.id}.title"]`).textContent,
    desc: section.dataset.desc,
    keywords: [...keywords, ...toolNames],
  };
}

const getModules = () => sections().map(readModule);

export const getActiveModule = () => getModules().find((module) => module.id === activeId) ?? null;

export function jumpTo(id) {
  const heading = document.getElementById(`${id}-heading`);
  history.pushState(null, "", `#${id}`);
  heading.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  heading.focus({ preventScroll: true });
}

export async function copyLink(id) {
  const hash = id ? `#${id}` : "";
  const link = `${location.origin}${location.pathname}?lang=${getLang()}${hash}`;
  try {
    await navigator.clipboard.writeText(link);
    showToast(t("toast.copied"));
  } catch {
    if (id) history.pushState(null, "", hash);
    showToast(t("toast.copy-failed"));
  }
}

export function getSectionEntries() {
  return getModules().map((module) => ({
    id: module.id,
    group: "sections",
    title: module.title,
    desc: module.desc,
    meta: module.number,
    keywords: module.keywords,
    run: () => jumpTo(module.id),
    copy: () => copyLink(module.id),
  }));
}

function renderNav() {
  const links = getModules().map((module) => {
    const link = document.createElement("a");
    link.href = `#${module.id}`;
    link.dataset.moduleId = module.id;
    link.textContent = module.title;
    if (module.id === activeId) link.setAttribute("aria-current", "true");
    return link;
  });
  document.getElementById("site-nav").replaceChildren(...links);
}

// Scrolls only the nav strip. scrollIntoView would also cancel a page scroll that is still running.
function revealInNav(link) {
  const nav = link.parentElement.getBoundingClientRect();
  const box = link.getBoundingClientRect();
  if (box.left < nav.left) link.parentElement.scrollLeft -= nav.left - box.left;
  else if (box.right > nav.right) link.parentElement.scrollLeft += box.right - nav.right;
}

function setActive(id) {
  activeId = id;
  for (const link of document.getElementById("site-nav").children) {
    if (link.dataset.moduleId === id) {
      link.setAttribute("aria-current", "true");
      revealInNav(link);
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function trackActiveModule() {
  const observer = new IntersectionObserver(
    (entries) => {
      const left = entries.filter((entry) => !entry.isIntersecting && entry.target.id === activeId);
      if (left.length > 0) setActive(null);
      for (const entry of entries.filter((item) => item.isIntersecting)) setActive(entry.target.id);
    },
    { rootMargin: BAND_MARGIN },
  );
  sections().forEach((section) => observer.observe(section));
}

// The browser scrolls to the URL fragment before content.js fills the lists above it.
function scrollToHash() {
  document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
}

export function initModules() {
  renderNav();
  scrollToHash();
  trackActiveModule();
  document.addEventListener("langchange", renderNav);
}
