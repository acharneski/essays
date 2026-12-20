# Interactive Lab Contract (`articles/<slug>/lab.html`)

Every essay micro-simulation MUST satisfy these requirements:

1. **Single-File & Self-Contained:** All HTML, CSS, and JS live inside `articles/<slug>/lab.html`. No external CDN `<script>` or `<link rel="stylesheet">` tags.
2. **Theme Parity:** Read `localStorage.getItem('cognotik:theme')` and `?theme=` on boot; support `dark`, `light`, `warm`, `nordic`, `solarized`, and `highContrast` via CSS variables.
3. **Two-Way Navigation:** Top bar includes `← Back to Essay` (`./`) and `3D Library` (`../../index.html`).
4. **Essay-Grounded Presets:** Provide at least 2 named scenario presets that map directly to regimes discussed in the essay.
5. **Honest Toy Model Disclosure:** Include a visible *"What This Toy Model Leaves Out"* section naming the simplifications, omitted dynamics, and where the toy breaks down.
6. **Accessibility:** `<label>` for every `<input>`, live value readouts, responsive layout down to 390px, and `<title>` / `aria-label` on `<svg>` or `<canvas>`.
