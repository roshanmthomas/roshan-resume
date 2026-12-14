/* ================= THEME TOGGLE ================= */
// The initial theme is set by an inline script in <head> to avoid a flash.
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

function syncThemeButton() {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  themeToggle.setAttribute("aria-label", `Switch to ${next} theme`);
}

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
  syncThemeButton();
});
syncThemeButton();

/* ================= MOBILE MENU ================= */
const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");

function setMenu(open) {
  siteNav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});
siteNav.addEventListener("click", (e) => {
  if (e.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && siteNav.classList.contains("open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

/* ================= FOOTER YEAR ================= */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ================= TRACE END POINT ================= */
// Pin the "now" pulse to the last point of the trace at any width.
const tracePath = document.querySelector(".trace-line");
const tracePulse = document.querySelector(".trace-pulse");
function placePulse() {
  if (!tracePath || !tracePulse) return;
  const svg = tracePath.ownerSVGElement;
  const end = tracePath.getPointAtLength(tracePath.getTotalLength());
  const box = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  tracePulse.style.top = `${(end.y / vb.height) * box.height - 6}px`;
}
placePulse();
window.addEventListener("resize", placePulse);
