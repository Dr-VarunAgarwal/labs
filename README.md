# labs.varunagarwal.com

Studio homepage and project showcase (working name: Kasturi Studios, undecided).
Static, no build step. Personal placeholder for now: `noindex` meta + `robots.txt` Disallow.

- **Featured project:** edit the `FEATURED` object in the script at the bottom of `index.html` (the big card at the top of Projects).
- **Other projects:** edit the `PROJECTS` array. Each needs a `group` that matches an id in `GROUPS` (`clinical`, `public`, `personal`).
- Status values: `live`, `building`, `prototype`, `concept`. The status counts under the hero update by themselves.
- Studio name lives in one place: `STUDIO` constant at the top of the script (also in the `<title>`/og tags and `og.png`).
- Fonts (Fraunces, Inter; SIL OFL) are self-hosted in `fonts/`, so the page makes no Google Fonts request. No analytics.
- `og.png` is the link-preview image (1200×630) for WhatsApp, Slack and the like.
- `mynews/` is a public product site in its own folder with its own `styles.css` and fonts. `robots.txt` allows it; everything else stays closed.
- Go public later: remove the noindex meta and robots.txt Disallow.
- Deploy: GitHub Pages from this folder's repo + CNAME; Cloudflare DNS CNAME `labs` -> `<user>.github.io`.
