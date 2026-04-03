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
  const id = source.id ?? source.slug;
  const termsUrl = source.termsUrl ?? source.terms;
  const websiteUrl = source.websiteUrl ?? source.website ?? termsUrl;
  const iconFile = typeof source.icon === "string" ? source.icon : source.icon?.file;

  if (!id) fail("Missing app id or slug");
  if (!source.name) fail(`Missing app name for ${id}`);
  if (!termsUrl) fail(`Missing termsUrl or terms for ${id}`);
  if (!iconFile) fail(`Missing icon file for ${id}`);
  if (!Array.isArray(source.facts) || !source.facts.length) fail(`Missing facts for ${id}`);

  return {
    id,
    name: source.name,
    icon: `./${iconFile.replace(/^\.?\//, "")}`,
    sourceUrl: termsUrl,
    websiteUrl,
    facts: source.facts.map((fact, index) => {
      if (!fact.tag || !fact.text) {
        fail(`Invalid fact ${index + 1} in ${id}`);
      }

      const cite = fact.cite ?? "";
      const inferredSourceUrl =
        fact.sourceUrl ??
        (typeof cite === "string" && /^https?:\/\//.test(cite) ? cite : termsUrl);

      return {
        tag: fact.tag,
        highlight: fact.highlight ?? "",
        text: fact.text,
        cite,
        sourceUrl: inferredSourceUrl,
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
