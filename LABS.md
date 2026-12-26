# labs.varunagarwal.com — Front Door

Updated 2026-12-26. Single owner of current Labs showcase state (see `../BUILD.md`).

## 1. Where we are
- **State:** Static showcase site (`noindex` + `robots.txt` Disallow active for now)
- **Branch / Remote:** `main` (`github.com/Dr-VarunAgarwal/labs`)
- **MyNews pages:** `mynews/` is written on branch `mynews-site`, not pushed yet. Search engines may index `/mynews/` only; the rest stays closed
- **Next:** Publish `mynews/` (see `../newsmap/docs/BETA_LAUNCH_RUNBOOK.md`, step 1). Finalize project cards (`Chirurgiae`, `tryp`, `Newsmap`) and remove `noindex` / `robots.txt` Disallow when ready to go public

## 2. Left half-done
Nothing recorded.

## 3. Build & Verify
No build step (static HTML/CSS/JS + self-hosted fonts). Open `index.html` via local HTTP server to preview.

## 4. Key Files
- `ROADMAP.md` — Now / Up Next / Feature Bank
- `README.md` — How `FEATURED`, `PROJECTS`, and `STUDIO` config work
- `index.html` — Main showcase page
- `tryp/index.html` — Embedded `tryp` landing preview
- `mynews/` — MyNews website: overview, publishers, support, privacy, terms, account deletion. Google Play and the app link to these addresses, so do not rename the files. The "not open yet" text sits between the `BETA-STATUS` comments in `mynews/index.html`
- `interactions/index.html` — Interaction lab: 14 microinteraction demos; `mi/mi.js` + `mi/mi.css` implement them (opt in with `data-mi="<pattern>"`), credit to microinteractions.dev (MIT) in the page footer
