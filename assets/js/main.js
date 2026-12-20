import { LANGUAGES, getLang, initLang, setLang, t } from "./lang.js";
import { initTheme, nextThemeLabel, toggleTheme } from "./theme.js";
import { renderContent } from "./content.js";
import { copyLink, getActiveModule, getSectionEntries, initModules, jumpTo } from "./modules.js";
import { initPalette } from "./palette.js";
import { initPortrait } from "./portrait.js";
import { initCat } from "./cat.js";
import { initAntigravity } from "./antigravity.js";
import { initGame, openGame } from "./game/launch.js";
import { LINKS } from "./data/contact.js";

const GITHUB = LINKS.find((link) => link.id === "github");

function nextLanguage() {
  return LANGUAGES[(LANGUAGES.indexOf(getLang()) + 1) % LANGUAGES.length];
}

function actionEntries() {
  const active = getActiveModule();
  const action = (id, fields) => ({ id, group: "actions", title: t(`action.${id}.title`), ...fields });
  return [
    action("theme", {
      desc: nextThemeLabel(),
      keywords: ["theme", "dark", "light", "mode", "night", "tema", "oscuro", "claro", "modo", "noche"],
      keepOpen: true,
      run: toggleTheme,
    }),
    action("language", {
      desc: t("action.language.desc"),
      keywords: ["language", "english", "spanish", "idioma", "inglés", "español", "lang"],
      keepOpen: true,
      run: () => setLang(nextLanguage()),
    }),
    action("github", {
      desc: GITHUB.display,
      keywords: ["github", "code", "repos", "profile", "código", "repositorios", "perfil"],
      run: () => window.open(GITHUB.url, "_blank", "noopener"),
    }),
    action("playlists", {
      desc: t("action.playlists.desc"),
      keywords: ["music", "playlists", "youtube", "songs", "música", "canciones"],
      run: () => jumpTo("music"),
    }),
    action("play", {
      desc: t("action.play.desc"),
      keywords: ["play", "game", "tour", "cat", "neko", "jugar", "juego", "recorrido", "gato"],
      run: openGame,
    }),
    action("copy-link", {
      desc: t("action.copy-link.desc", { section: active?.title ?? document.title }),
      keywords: ["copy", "link", "share", "url", "copiar", "enlace", "compartir"],
      run: () => copyLink(active?.id),
    }),
  ];
}

function playlistEntries() {
  return [...document.querySelectorAll("#music a[data-playlist]")].map((link, index) => ({
    id: `playlist-${index}`,
    group: "playlists",
    title: link.textContent,
    desc: "YouTube Music",
    keywords: ["music", "música", "playlist"],
    run: () => window.open(link.href, "_blank", "noopener"),
  }));
}

const getEntries = () => [...getSectionEntries(), ...actionEntries(), ...playlistEntries()];

await initLang();
initTheme();
renderContent();
initModules();
initPalette({ getEntries });
initPortrait(document.getElementById("portrait"));
initCat(document.getElementById("perch-button"));
initAntigravity(document.getElementById("antigravity-bg"));
const scenery = document.querySelector(".scenery");
new IntersectionObserver(([entry]) => scenery.toggleAttribute("data-paused", !entry.isIntersecting)).observe(scenery);
initGame();
// Smooth scrolling waits for boot, so a shared link with a #hash lands on its section instead of animating past it.
document.documentElement.dataset.ready = "";
