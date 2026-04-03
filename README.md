# The Scary Part

Static site for surfacing the most attention-grabbing parts of big-tech terms and privacy policies.

## Structure

- `index.html`
  Main page.
- `styles.css`
  App styles.
- `app.js`
  App state, rendering, share, and download logic.
- `data/apps/*.json`
  Source files for app facts and metadata.
- `data/apps/index.json`
  Ordered list of source files.
- `data/scary-apps.js`
  Generated runtime bundle used by the browser.
- `scripts/build-data.mjs`
  Rebuilds the runtime bundle from `data/apps/*.json`.
- `assets/`
  Icons, export helper, and branding assets.

## Local usage

Open `index.html` directly in a browser.

## Update app data

1. Edit or add files in `data/apps/`.
2. Run:
   - `node codex/scripts/build-data.mjs`
3. Open `index.html` and verify the UI and export card.

## GitHub Pages

- Keep `.nojekyll` in the repo root.
- Push the contents of this folder as the published site.

## Contributions

See [CONTRIBUTING.md](./CONTRIBUTING.md).
