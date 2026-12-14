# Roshan M Thomas: career website

Static personal site (HTML, CSS, vanilla JS, no build step), served from `index.html`.

- `index.html`: all content. Career facts come from `resume.pdf`; keep them in sync.
- `style.css`: dark/light themes via CSS variables on `[data-theme]`.
- `script.js`: theme toggle, mobile menu, typing animation.
- `profile.jpg` / `profile.webp`: portrait (WebP served first, JPEG fallback and social preview).

If the site moves to a custom domain, update the `canonical`, `og:url`, `og:image` and JSON-LD `url` in `index.html`.
