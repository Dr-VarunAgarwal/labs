# labs.varunagarwal.com — Front Door

Updated 2026-12-17. Single owner of current Labs showcase state (see `../BUILD.md`).

## 1. Where we are
- **State:** Static showcase site (`noindex` + `robots.txt` Disallow active for now)
- **Branch / Remote:** `main` (`github.com/Dr-VarunAgarwal/labs`)
- **Next:** Finalize project cards (`Chirurgiae`, `tryp`, `Newsmap`) and remove `noindex` / `robots.txt` Disallow when ready to go public

## 2. Left half-done
Nothing recorded.

## 3. Build & Verify
No build step (static HTML/CSS/JS + self-hosted fonts). Open `index.html` via local HTTP server to preview.

## 4. Key Files
- `ROADMAP.md` — Now / Up Next / Feature Bank
- `README.md` — How `FEATURED`, `PROJECTS`, and `STUDIO` config work
- `index.html` — Main showcase page
- `tryp/index.html` — Embedded `tryp` landing preview
- `interactions/index.html` — Interaction lab: 14 microinteraction demos; `mi/mi.js` + `mi/mi.css` implement them (opt in with `data-mi="<pattern>"`), credit to microinteractions.dev (MIT) in the page footer
