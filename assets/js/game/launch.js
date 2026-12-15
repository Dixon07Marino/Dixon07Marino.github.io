import { t } from "../lang.js";
import { showToast } from "../toast.js";

// The only game file that loads with the page. The rest loads on the first open.
export async function openGame() {
  const session = await import("./session.js").catch(() => null);
  if (session) session.open();
  else showToast(t("game.load-failed"));
}

export function initGame() {
  const openFromHash = () => location.hash === "#play" && openGame();
  document.getElementById("hero-play").addEventListener("click", openGame);
  addEventListener("hashchange", openFromHash);
  openFromHash();
}
