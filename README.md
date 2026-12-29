# Elvion Lighting

Single-page, interactive architectural lighting specification catalogue and B2B project enquiry website built with semantic HTML5, modular CSS custom properties, and vanilla JavaScript.

## Features

- **Strict Neutral Monochrome Palette** — Pure white, cool silver, brushed aluminum, slate, charcoal, and near-black.
- **Persistent Dark & Light Mode** — Toggle in the header backed by `localStorage` with `prefers-color-scheme` fallback.
- **Six Core Product Lines (12 Featured Series)**
  1. COB Spotlights (7W / 12W / 20W · Recessed, surface-mounted, adjustable · 15° / 24° / 36°)
  2. Track Lighting (12W / 20W / 30W · Track spotlights & rails · Black, white)
  3. Indoor Wall Lights (Up-down, linear, minimalist · Black, white, metallic)
  4. Outdoor Wall Lights (Up-down, single-direction, linear · Aluminium · IP confirmed per product)
  5. Surface-Mounted LED Lights (Round, square, cylindrical · 12W / 18W / 24W · White, black)
  6. Recessed LED Downlights (9W / 12W / 18W · Slim, deep anti-glare, adjustable)
- **Interactive Beam & Mood Preview** — Switch Light/Dark room backdrops, wattage, type/shape/style, finish, and beam angle (`15°` / `24°` / `36°`) inside each fixture modal.
- **Comparison Matrix & Enquiry Shortlist** — Compare up to 4 fixtures side by side, shortlist fixtures with estimated quantities, and review via the slide-over drawer or sticky bottom tray.
- **Project Enquiry Form** — Validated enquiry form with auto-populated shortlisted fixtures, loading state, and copyable confirmation summary card.

## Structure

```text
.
├── index.html
├── css/
│   ├── tokens.css
│   └── styles.css
└── js/
    ├── data.js
    ├── illustrations.js
    └── app.js
```

> **Note:** Specifications, beam angles, lumen outputs, and exterior IP ratings are indicative and subject to model confirmation. Replace placeholder contact details in `index.html` and connect the form in `js/app.js` to a form backend (e.g., Formspree, Web3Forms, or Netlify Forms) for live email delivery.
