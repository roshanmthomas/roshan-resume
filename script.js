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

/* ================= TYPING ANIMATION ================= */
// Decorative only: screen readers get a static description, and users who
// prefer reduced motion see the first role without animation.
const roles = [
  "Senior IoT Engineer",
  "Data Engineer",
  "Cloud & Streaming Specialist"
];
const typedEl = document.getElementById("typed-text");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typedEl && !reduceMotion) {
  let roleIndex = 0;
  let charIndex = roles[0].length;
  let deleting = true;

  const tick = () => {
    const text = roles[roleIndex];
    charIndex += deleting ? -1 : 1;
    typedEl.textContent = text.slice(0, charIndex);

    let delay = deleting ? 50 : 90;
    if (!deleting && charIndex === text.length) {
      deleting = true;
      delay = 1800;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 300;
    }
    setTimeout(tick, delay);
  };
  setTimeout(tick, 2000);
}

/* ================= FOOTER YEAR ================= */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
