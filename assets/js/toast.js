const TOAST_MS = 2000;
let hideTimer;

export function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.dataset.visible = "";
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => toast.removeAttribute("data-visible"), TOAST_MS);
}
