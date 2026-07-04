# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A static personal portfolio website with no build system or package manager. All content lives in three files: `index.html`, `style.css`, and `script.js`.

## Running Locally

```bash
python3 -m http.server 8080
# then visit http://localhost:8080
```

There is no build, lint, or test step.

## Architecture

### Single-file multi-page pattern
All three "pages" are sibling `<div class="page">` elements inside `index.html`. The `showPage(targetId)` function in `script.js` hides all `.page` divs and reveals the target, simulating navigation without a router or page reload.

- `#main-page` — Hero, About Me, Skills tags, Contact form
- `#resume-page` — Education timeline, Experience, Chart.js radar charts, Languages
- `#projects-page` — 3D carousel with project detail panels

### Key patterns in `script.js`

| Feature | How it works |
|---|---|
| Custom cursor | `mousemove` moves a `position:fixed` ring; `.hover`/`.click` CSS classes handle states |
| 3D carousel | `data-status` attributes (`active`, `prev`, `next`, `inactive`) drive CSS `transform` states |
| Skill charts | Chart.js radar charts rendered on `<canvas>` elements |
| Typing animation | Recursive `setTimeout` loop writes characters to `#typed-text` |

### External dependencies (CDN only)
- **Tailwind CSS** — runtime JIT CDN build (`https://cdn.tailwindcss.com`)
- **Chart.js** — `https://cdn.jsdelivr.net/npm/chart.js`
- **Google Fonts** — Cardo (headings) + Palanquin (body)

### Theme variables (defined in `style.css`)
```css
:root {
  --accent-color: #FBBF24;   /* Amber-400 — the primary accent throughout */
  --bg-color: #000000;
  --text-color: #F3F4F6;
}
```
The custom cursor is gated to pointer devices via `@media (hover: hover) and (pointer: fine)`.

## Known Issues

- **Duplicate cursor listeners** — event handlers are attached at top-level scope *and* again inside `DOMContentLoaded`, causing double-firing.
- **Contact form** — has no `action` attribute or backend; submitting does nothing.
- **Resume download** — links to Google Drive; `a.download` won't force a download cross-origin.
