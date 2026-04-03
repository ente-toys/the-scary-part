import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const appsDir = path.join(rootDir, "data", "apps");
const indexPath = path.join(appsDir, "index.json");
const outputPath = path.join(rootDir, "data", "scary-apps.js");

function fail(message) {
  throw new Error(message);
}

function normalizeRuntimeApp(source) {
  if (!source.id) fail("Missing app id");
  if (!source.name) fail(`Missing app name for ${source.id}`);
  if (!source.termsUrl) fail(`Missing termsUrl for ${source.id}`);
  if (!source.icon?.file) fail(`Missing icon.file for ${source.id}`);
  if (!Array.isArray(source.facts) || !source.facts.length) fail(`Missing facts for ${source.id}`);

  return {
    id: source.id,
    name: source.name,
    icon: `./${source.icon.file.replace(/^\.?\//, "")}`,
    sourceUrl: source.termsUrl,
    facts: source.facts.map((fact, index) => {
      if (!fact.tag || !fact.text) {
        fail(`Invalid fact ${index + 1} in ${source.id}`);
      }

      return {
        tag: fact.tag,
        highlight: fact.highlight ?? "",
        text: fact.text,
        cite: fact.cite ?? "",
        sourceUrl: fact.sourceUrl ?? source.termsUrl,
      };
    }),
  };
}

async function main() {
  const appFiles = JSON.parse(await fs.readFile(indexPath, "utf8"));
  if (!Array.isArray(appFiles) || !appFiles.length) {
    fail("data/apps/index.json must contain a non-empty array");
  }

  const apps = [];

  for (const fileName of appFiles) {
    const filePath = path.join(appsDir, fileName);
    const source = JSON.parse(await fs.readFile(filePath, "utf8"));
    apps.push(normalizeRuntimeApp(source));
  }

  const banner = [
    "// GENERATED FILE. Do not edit by hand.",
    "// Source of truth: data/apps/index.json and data/apps/*.json",
    "// Regenerate with: node scripts/build-data.mjs",
    "",
  ].join("\n");

  const output = `${banner}window.SCARY_APPS = ${JSON.stringify(apps, null, 2)};\n`;
  await fs.writeFile(outputPath, output, "utf8");
  console.log(`Wrote ${path.relative(process.cwd(), outputPath)}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
