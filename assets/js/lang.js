const root = document.documentElement;
export const LANGUAGES = root.dataset.langs.split(" ");

let dictionary = {};

export const getLang = () => root.lang;

export function t(key, vars = {}) {
  const text = dictionary[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (match, name) => vars[name] ?? match);
}

export function localize(value) {
  return typeof value === "string" ? value : value[root.lang];
}

export function translate(scope) {
  for (const element of scope.querySelectorAll("[data-i18n]")) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of scope.querySelectorAll("[data-i18n-attr]")) {
    for (const pair of element.dataset.i18nAttr.split(" ")) {
      const [attribute, key] = pair.split(":");
      element.setAttribute(attribute, t(key));
    }
  }
}

function languageName(code) {
  const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function markPressedLanguage() {
  for (const button of document.getElementById("lang-switch").children) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === root.lang));
  }
}

function renderSwitch() {
  const buttons = LANGUAGES.map((code) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.lang = code;
    button.textContent = code.toUpperCase();
    button.setAttribute("aria-label", languageName(code));
    button.addEventListener("click", () => setLang(code));
    return button;
  });
  document.getElementById("lang-switch").replaceChildren(...buttons);
}

async function applyLang(code) {
  dictionary = (await import(`./data/i18n/${code}.js`)).default;
  root.lang = code;
  translate(document);
  markPressedLanguage();
  root.removeAttribute("data-i18n-pending");
}

export async function initLang() {
  renderSwitch();
  await applyLang(root.lang);
}

export async function setLang(code) {
  await applyLang(code);
  localStorage.setItem("lang", code);

  const url = new URL(location.href);
  if (url.searchParams.has("lang")) {
    url.searchParams.set("lang", code);
    history.replaceState(null, "", url);
  }
  document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: code } }));
}
