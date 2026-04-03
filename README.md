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
  Source files for app facts and metadata using the simple `name / slug / icon / terms / facts` format.
- `data/apps/index.json`
  Ordered list of source files.
- `data/scary-apps.js`
  Generated runtime bundle used by the browser.
- `scripts/build-data.mjs`
  Rebuilds the runtime bundle from `data/apps/*.json`.
- `assets/`
  Icons, export helper, and branding assets.
