/* THEME TOGGLE */
const toggle = document.getElementById("themeToggle");
const root = document.documentElement;

toggle.addEventListener("click", () => {
  const isLight = root.getAttribute("data-theme") === "light";
  root.setAttribute("data-theme", isLight ? "dark" : "light");
  localStorage.setItem("theme", isLight ? "dark" : "light");
});

const savedTheme = localStorage.getItem("theme");
if (savedTheme) root.setAttribute("data-theme", savedTheme);

/* TYPING ANIMATION */
const roles = [
  "Senior IoT Analyst",
  "Data Engineer",
  "Cloud & Streaming Specialist"
];

let i = 0, j = 0, deleting = false;
const el = document.getElementById("typed-text");

function type() {
  const text = roles[i];
  el.textContent = deleting
    ? text.substring(0, j--)
    : text.substring(0, j++);

  if (!deleting && j === text.length) {
    setTimeout(() => deleting = true, 1200);
  }

  if (deleting && j === 0) {
    deleting = false;
    i = (i + 1) % roles.length;
  }

  setTimeout(type, deleting ? 60 : 100);
}
type();

/* CONTACT SUCCESS MESSAGE */
function showSuccessMessage() {
  document.getElementById("successMsg").style.display = "block";
}

/* SMOOTH SCROLL */
document.querySelectorAll('nav a').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    document.querySelector(link.getAttribute('href'))
      .scrollIntoView({ behavior: 'smooth' });
  });
});
