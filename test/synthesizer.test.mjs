import test from "node:test";
import assert from "node:assert/strict";
import {
  parseEuropePmcResponse,
  parseArxivAtom,
  deduplicatePapers,
  scoreBreakthrough,
  toBibtex,
  toMarkdownBrief,
} from "../src/synthesizer.mjs";
import { handleRequest } from "../worker/router.mjs";

const SAMPLE_EPMC = {
  hitCount: 2,
  resultList: {
    result: [
      {
        id: "38701340",
        pmid: "38701340",
        pmcid: "PMC11449117",
        doi: "10.1093/plcell/koae132",
        title: "Perspectives on improving photosynthesis to increase crop yield.",
        authorString: "Croce R, Carmo-Silva E, Niyogi KK.",
        pubYear: "2024",
        journalInfo: { journal: { title: "The Plant Cell" } },
        citedByCount: 42,
        isOpenAccess: "Y",
        abstractText:
          "Improving photosynthesis and carbon dioxide fixation via synthetic biology and systems modeling.",
        pubTypeList: { pubType: ["Review", "Journal Article"] },
      },
    ],
  },
};

const SAMPLE_ARXIV_XML = `<?xml version='1.0' encoding='UTF-8'?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:arxiv="http://arxiv.org/schemas/atom">
  <entry>
    <id>http://arxiv.org/abs/2503.09979v1</id>
    <title>Cell-free enzymatic CO2 fixation &amp; carbon capture</title>
    <published>2025-03-13T02:33:29Z</published>
    <summary>We engineer a cell-free enzymatic cascade using directed evolution and machine learning for carbon capture.</summary>
    <arxiv:doi>10.1093/plcell/koae132</arxiv:doi>
    <category term="q-bio.BM"/>
    <author><name>Aniruddha Acharya</name></author>
    <author><name>Kaitlin Hopkins</name></author>
  </entry>
  <entry>
    <id>http://arxiv.org/abs/2504.00123v1</id>
    <title>Electroactive microbes for sustainable green chemistry</title>
    <published>2025-04-02T10:00:00Z</published>
    <summary>Microbial electrosynthesis using engineered extracellular electron transfer for decarbonization.</summary>
    <category term="q-bio.CB"/>
    <author><name>Elena Vance</name></author>
  </entry>
</feed>`;

test("parseEuropePmcResponse normalizes Europe PMC records", () => {
  const papers = parseEuropePmcResponse(SAMPLE_EPMC);
  assert.equal(papers.length, 1);
  assert.equal(papers[0].doi, "10.1093/plcell/koae132");
  assert.equal(papers[0].year, 2024);
  assert.equal(papers[0].openAccess, true);
  assert.equal(papers[0].citations, 42);
  assert.deepEqual(papers[0].authors, ["Croce R", "Carmo-Silva E", "Niyogi KK"]);
});

test("parseArxivAtom parses XML entries and decodes entities", () => {
  const papers = parseArxivAtom(SAMPLE_ARXIV_XML);
  assert.equal(papers.length, 2);
  assert.equal(papers[0].title, "Cell-free enzymatic CO2 fixation & carbon capture");
  assert.equal(papers[0].arxivId, "2503.09979v1");
  assert.equal(papers[0].doi, "10.1093/plcell/koae132");
  assert.deepEqual(papers[0].authors, ["Aniruddha Acharya", "Kaitlin Hopkins"]);
  assert.equal(papers[1].venue, "arXiv (q-bio.CB)");
});

test("deduplicatePapers merges records sharing a DOI", () => {
  const epmc = parseEuropePmcResponse(SAMPLE_EPMC);
  const arxiv = parseArxivAtom(SAMPLE_ARXIV_XML);
  const merged = deduplicatePapers([...epmc, ...arxiv]);
  assert.equal(merged.length, 2);
  assert.deepEqual(merged[0].sources.sort(), ["arxiv", "europepmc"]);
  assert.equal(merged[0].citations, 42);
  assert.equal(merged[0].arxivId, "2503.09979v1");
});

test("scoreBreakthrough detects cross-domain bridge and overlooked gems", () => {
  const arxiv = parseArxivAtom(SAMPLE_ARXIV_XML);
  const scored = scoreBreakthrough(arxiv[0], "cell-free carbon capture", 2026);
  assert.ok(scored.radarScore >= 80, `expected >=80, got ${scored.radarScore}`);
  assert.ok(scored.signals.includes("cross-domain-bridge"));
  assert.ok(scored.signals.includes("overlooked-gem"));
  assert.ok(scored.signals.includes("method-frontier"));
});

test("toBibtex and toMarkdownBrief produce valid researcher exports", () => {
  const papers = parseEuropePmcResponse(SAMPLE_EPMC).map((p) => scoreBreakthrough(p, "photosynthesis"));
  const bib = toBibtex(papers);
  assert.match(bib, /@article\{croce2024_1,/);
  assert.match(bib, /doi = \{10\.1093\/plcell\/koae132\}/);

  const md = toMarkdownBrief(papers, "Test Brief");
  assert.match(md, /# Test Brief/);
  assert.match(md, /Perspectives on improving photosynthesis/);
});

test("Worker router handles /api/topics, /api/search, bibtex, and 400 errors", async () => {
  const mockFetch = async (url) => {
    if (url.includes("europepmc.org")) {
      return new Response(JSON.stringify(SAMPLE_EPMC), { status: 200 });
    }
    if (url.includes("arxiv.org")) {
      return new Response(SAMPLE_ARXIV_XML, { status: 200 });
    }
    return new Response("not found", { status: 404 });
  };

  const topicsRes = await handleRequest(new Request("https://radar.test/api/topics"), mockFetch);
  assert.equal(topicsRes.status, 200);
  const topicsJson = await topicsRes.json();
  assert.equal(topicsJson.ok, true);
  assert.ok(topicsJson.topics.length >= 6);

  const searchRes = await handleRequest(
    new Request("https://radar.test/api/search?topic=carbon-fixation&limit=5"),
    mockFetch
  );
  assert.equal(searchRes.status, 200);
  const searchJson = await searchRes.json();
  assert.equal(searchJson.ok, true);
  assert.equal(searchJson.papers.length, 2);

  const bibRes = await handleRequest(
    new Request("https://radar.test/api/search?q=carbon&format=bibtex"),
    mockFetch
  );
  assert.equal(bibRes.status, 200);
  assert.match(bibRes.headers.get("content-type"), /x-bibtex/);

  const badRes = await handleRequest(new Request("https://radar.test/api/search"), mockFetch);
  assert.equal(badRes.status, 400);
});
