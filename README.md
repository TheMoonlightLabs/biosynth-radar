# BioSynth Radar

Cross-disciplinary **Biotech × Climate-Tech** literature synthesizer querying live **Europe PMC** and **arXiv** APIs, with DOI/title deduplication, interpretable breakthrough scoring, BibTeX/Markdown export, a live Cloudflare Worker API, and an interactive GitHub Pages explorer.

## Live Deployments
- **Interactive Explorer (GitHub Pages):** https://TheMoonlightLabs.github.io/biosynth-radar/
- **Live API (Cloudflare Worker):** https://an-priya-biosynth-radar.moonlightlabs.workers.dev

## API Endpoints
- `GET /api/health` — Service health check
- `GET /api/topics` — 6 curated biotech × climate-tech research radar topics
- `GET /api/search?topic=carbon-fixation&limit=10&format=json|bibtex|markdown` — Federated live search over Europe PMC & arXiv
- `GET /api/search?q=PETase+protein+engineering&sources=europepmc,arxiv&limit=10` — Custom query search

## Architecture
- `src/synthesizer.mjs` — Zero-dependency ES module: Europe PMC JSON normalizer, arXiv Atom XML parser, DOI/title deduplicator, interpretable breakthrough scorer (`cross-domain-bridge`, `overlooked-gem`, `method-frontier`, `open-access`, `high-impact`), and BibTeX/Markdown exporters.
- `worker/router.mjs` — HTTP router with CORS, caching, and graceful partial-upstream fallback.
- `scripts/build-worker.mjs` — Bundles `src/synthesizer.mjs` + `worker/router.mjs` into single-file `worker/dist.js`.
- `test/synthesizer.test.mjs` — Unit & router test suite (`node --test`).
- `docs/index.html` — Zero-dependency interactive web explorer.

## Local Development & Testing
```bash
npm test
npm run build:worker
```
