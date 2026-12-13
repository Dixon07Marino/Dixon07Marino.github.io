import { t } from "./lang.js";

const root = document.documentElement;
const BACKGROUNDS = { light: "#F4EEE4", dark: "#14110F" };
const systemDark = matchMedia("(prefers-color-scheme: dark)");

const hasChosenTheme = () => ["light", "dark"].includes(localStorage.getItem("theme"));
const otherTheme = () => (root.dataset.theme === "dark" ? "light" : "dark");

export const nextThemeLabel = () => t(`theme.to-${otherTheme()}`);

function refreshToggle() {
  const toggle = document.getElementById("theme-toggle");
  toggle.setAttribute("aria-label", nextThemeLabel());
  toggle.title = nextThemeLabel();
}

function setTheme(theme) {
  root.dataset.theme = theme;
  refreshToggle();
}

function chooseTheme(theme) {
  localStorage.setItem("theme", theme);
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.content = BACKGROUNDS[theme];
  }
  setTheme(theme);
}

export async function toggleTheme() {
  const theme = otherTheme();
  const canAnimate = document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canAnimate) return chooseTheme(theme);
  await document.startViewTransition(() => chooseTheme(theme)).updateCallbackDone;
}

export function initTheme() {
  refreshToggle();
  document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
  document.addEventListener("langchange", refreshToggle);
  systemDark.addEventListener("change", (event) => {
    if (!hasChosenTheme()) setTheme(event.matches ? "dark" : "light");
  });
}
