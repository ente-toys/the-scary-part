# Contributing

This site accepts app and website T&C submissions through pull requests.

## Add a new app

1. Add the icon file to `assets/app-logos/`.
2. Copy `data/apps/_template.json` to a new file such as `data/apps/notion.json`.
3. Fill in the app name, slug, official terms link, icon path, and four fact rows.
4. Add the new filename to `data/apps/index.json`.
5. Regenerate the runtime bundle:
   - `node scripts/build-data.mjs`
6. Open `index.html` and verify the app appears in the selector and the export card.

## Rules

- Use official privacy policy or terms links whenever possible.
- Keep each scary point short and specific.
- Put the most attention-grabbing phrase in `highlight`.
- Put the official source URL or exact citation in `cite`.
- Keep icon paths relative to the project root, for example `assets/app-logos/notion.png`.
