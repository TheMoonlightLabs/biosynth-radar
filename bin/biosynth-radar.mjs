#!/usr/bin/env node
/**
 * BioSynth Radar CLI
 * Query live Europe PMC, arXiv, and OpenAlex biotech x climate-tech literature from the terminal.
 */

import { CURATED_TOPICS } from "../src/synthesizer.mjs";
import { handleRequest } from "../worker/router.mjs";

function parseArgs(argv) {
  const args = { format: "markdown", limit: "6", sources: "europepmc,arxiv" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--list-topics") args.listTopics = true;
    else if (a === "--topic" && argv[i + 1]) args.topic = argv[++i];
    else if ((a === "--query" || a === "-q") && argv[i + 1]) args.q = argv[++i];
    else if (a === "--sources" && argv[i + 1]) args.sources = argv[++i];
    else if (a === "--format" && argv[i + 1]) args.format = argv[++i];
    else if (a === "--limit" && argv[i + 1]) args.limit = argv[++i];
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));

if (args.help || (!args.listTopics && !args.topic && !args.q)) {
  console.log(`BioSynth Radar CLI v0.2.0

Usage:
  node bin/biosynth-radar.mjs --list-topics
  node bin/biosynth-radar.mjs --topic <id> [--sources europepmc,arxiv] [--format markdown|bibtex|json] [--limit 6]
  node bin/biosynth-radar.mjs --query "<terms>" [--sources europepmc,arxiv,openalex] [--format bibtex]
`);
  process.exit(0);
}

if (args.listTopics) {
  for (const t of CURATED_TOPICS) {
    console.log(`${t.id.padEnd(28)} ${t.name}`);
  }
  process.exit(0);
}

const qs = new URLSearchParams();
if (args.topic) qs.set("topic", args.topic);
if (args.q) qs.set("q", args.q);
qs.set("sources", args.sources);
qs.set("format", args.format);
qs.set("limit", args.limit);

const req = new Request(`https://cli.biosynth-radar.local/api/search?${qs.toString()}`);
const res = await handleRequest(req, fetch);
const text = await res.text();
if (!res.ok) {
  console.error(text);
  process.exit(1);
}
console.log(text);
