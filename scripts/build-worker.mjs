import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const synth = readFileSync(resolve(root, "src/synthesizer.mjs"), "utf8");
const router = readFileSync(resolve(root, "worker/router.mjs"), "utf8");

// Strip the relative import from router.mjs and inline synthesizer.mjs
const strippedRouter = router.replace(/import\s*\{[\s\S]*?\}\s*from\s*["']\.\.\/src\/synthesizer\.mjs["'];?\s*/, "");

const bundle = `// Auto-generated Cloudflare Worker bundle — do not edit directly.\n// Source: src/synthesizer.mjs + worker/router.mjs\n\n${synth}\n\n${strippedRouter}`;

const outPath = resolve(root, "worker/dist.js");
writeFileSync(outPath, bundle, "utf8");
console.log(`Built ${outPath} (${bundle.length} bytes)`);
