// Auto-generated Cloudflare Worker bundle — do not edit directly.
// Source: src/synthesizer.mjs + worker/router.mjs

/**
 * BioSynth Radar — Core Literature Synthesis Engine
 * Zero-dependency ES module compatible with Node.js 22+ and Cloudflare Workers.
 */

export const CURATED_TOPICS = [
  {
    id: "carbon-fixation",
    name: "Synthetic CO2 Fixation & Enzymatic Carbon Capture",
    description: "Cell-free, enzymatic, and engineered microbial pathways for direct CO2 capture and valorization.",
    epmcQuery: '("synthetic biology" OR "cell-free" OR "metabolic engineering") AND ("CO2 fixation" OR "carbon capture" OR "formate" OR "Rubisco") AND FIRST_PDATE:[2024-01-01 TO 2026-12-31]',
    arxivQuery: 'all:("synthetic biology" OR "enzymatic") AND all:("carbon capture" OR "CO2 fixation")',
    tags: ["biotech", "climate-tech", "carbon-fixation", "enzymes"],
  },
  {
    id: "electroactive-microbes",
    name: "Electroactive Microbes & Microbial Electrosynthesis",
    description: "Extracellular electron transfer, bio-electrochemical systems, and living electronics for green chemistry.",
    epmcQuery: '("microbial electrosynthesis" OR "electroactive bacteria" OR "extracellular electron transfer") AND FIRST_PDATE:[2024-01-01 TO 2026-12-31]',
    arxivQuery: 'all:("electroactive" OR "bioelectrochemical" OR "microbial fuel cell") AND cat:q-bio*',
    tags: ["biotech", "climate-tech", "electrochemistry", "microbiology"],
  },
  {
    id: "plastic-enzymes",
    name: "Enzymatic Plastic Upcycling & Depolymerization",
    description: "Engineered PETases, hydrolases, and machine-learning-guided biocatalysts for circular polymer recycling.",
    epmcQuery: '("PETase" OR "plastic degradation" OR "enzymatic depolymerization") AND ("protein engineering" OR "machine learning" OR "directed evolution") AND FIRST_PDATE:[2024-01-01 TO 2026-12-31]',
    arxivQuery: 'all:("PETase" OR "plastic degradation") AND all:("enzyme" OR "protein")',
    tags: ["biotech", "climate-tech", "biocatalysis", "polymers"],
  },
  {
    id: "cell-free-biomanufacturing",
    name: "Cell-Free Biomanufacturing & Sustainable Chemicals",
    description: "In vitro metabolic cascades and cell-free protein synthesis for low-footprint chemical and therapeutic production.",
    epmcQuery: '("cell-free" AND ("biomanufacturing" OR "biosynthesis" OR "metabolic pathway")) AND FIRST_PDATE:[2024-01-01 TO 2026-12-31]',
    arxivQuery: 'all:("cell-free") AND all:("synthetic biology" OR "biosynthesis")',
    tags: ["biotech", "cell-free", "biomanufacturing", "green-chemistry"],
  },
  {
    id: "nitrogen-fixation",
    name: "Biological Nitrogen Fixation & Climate-Resilient Crops",
    description: "Engineered diazotrophs, nitrogenase engineering, and plant-microbe symbiosis to cut synthetic fertilizer emissions.",
    epmcQuery: '("nitrogenase" OR "biological nitrogen fixation") AND ("synthetic biology" OR "engineered" OR "CRISPR") AND FIRST_PDATE:[2024-01-01 TO 2026-12-31]',
    arxivQuery: 'all:("nitrogen fixation" OR "nitrogenase") AND all:("biology" OR "crop")',
    tags: ["biotech", "climate-tech", "agriculture", "nitrogen"],
  },
  {
    id: "extremophile-biocatalysis",
    name: "Extremophile Enzymes & Bioremediation",
    description: "Thermophilic, halophilic, and acidophilic biocatalysts for industrial decarbonization and critical mineral bioleaching.",
    epmcQuery: '("extremophile" OR "bioleaching" OR "biomining") AND ("enzyme" OR "metagenomics" OR "synthetic biology") AND FIRST_PDATE:[2024-01-01 TO 2026-12-31]',
    arxivQuery: 'all:("extremophile" OR "bioleaching" OR "bioremediation") AND cat:q-bio*',
    tags: ["biotech", "climate-tech", "extremophiles", "biomining"],
  },
];

const BIOTECH_TERMS = [
  "synthetic biology", "crispr", "enzyme", "enzymatic", "cell-free", "protein engineering",
  "directed evolution", "metabolic engineering", "microbial", "metagenomics", "biocatalyst",
  "rubisco", "nitrogenase", "petase", "biosynthesis", "biomanufacturing", "photosynthesis",
];

const CLIMATE_TERMS = [
  "carbon capture", "co2 fixation", "carbon dioxide", "decarbonization", "climate",
  "sustainable", "renewable", "electrochemical", "electrosynthesis", "plastic",
  "depolymerization", "upcycling", "bioleaching", "fertilizer", "bioremediation",
  "green chemistry", "methane", "hydrogen", "biofuel", "circular",
];

const METHOD_TERMS = [
  "machine learning", "deep learning", "foundation model", "alphafold", "generative",
  "high-throughput", "microfluidics", "single-cell", "in vitro", "cell-free",
  "directed evolution", "de novo", "crispr", "systems modeling",
];

export function decodeXmlEntities(str) {
  if (!str) return "";
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

export function cleanWhitespace(str) {
  return (str || "").replace(/\s+/g, " ").trim();
}

export function normalizeTitle(title) {
  return cleanWhitespace(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function normalizeDoi(doi) {
  if (!doi) return null;
  return doi
    .trim()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
    .toLowerCase();
}

/**
 * Parse Europe PMC REST API JSON response into unified Paper records.
 */
export function parseEuropePmcResponse(json) {
  const results = json?.resultList?.result;
  if (!Array.isArray(results)) return [];

  return results
    .filter((r) => r && r.title)
    .map((r) => {
      const doi = normalizeDoi(r.doi);
      const pmid = r.pmid || null;
      const pmcid = r.pmcid || null;
      const year = Number(r.pubYear) || null;
      const authors = r.authorString
        ? r.authorString
            .replace(/\.$/, "")
            .split(/,\s*/)
            .map((a) => a.trim())
            .filter(Boolean)
        : [];
      const url = pmcid
        ? `https://europepmc.org/article/PMC/${pmcid.replace(/^PMC/i, "")}`
        : doi
        ? `https://doi.org/${doi}`
        : pmid
        ? `https://europepmc.org/article/MED/${pmid}`
        : `https://europepmc.org/`;

      return {
        id: doi ? `doi:${doi}` : `epmc:${r.id || pmid || pmcid}`,
        source: "europepmc",
        sources: ["europepmc"],
        title: cleanWhitespace(r.title).replace(/\.$/, ""),
        authors,
        year,
        publishedDate: r.firstPublicationDate || (year ? `${year}` : null),
        venue: r.journalInfo?.journal?.title || r.journalTitle || "Europe PMC",
        doi,
        pmid,
        pmcid,
        arxivId: null,
        citations: typeof r.citedByCount === "number" ? r.citedByCount : 0,
        openAccess: r.isOpenAccess === "Y" || Boolean(pmcid),
        abstract: cleanWhitespace(decodeXmlEntities((r.abstractText || "").replace(/<[^>]+>/g, " "))),
        url,
        pdfUrl: pmcid ? `https://europepmc.org/backend/ptpmcrender.fcgi?accid=${pmcid}&blobtype=pdf` : null,
        categories: Array.isArray(r.pubTypeList?.pubType) ? r.pubTypeList.pubType.slice(0, 4) : [],
      };
    });
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const m = block.match(re);
  return m ? decodeXmlEntities(m[1]) : "";
}

/**
 * Parse arXiv Atom XML feed into unified Paper records.
 */
export function parseArxivAtom(xml) {
  if (!xml || typeof xml !== "string") return [];
  const entries = [];
  const entryRe = /<entry>([\s\S]*?)<\/entry>/gi;
  let match;

  while ((match = entryRe.exec(xml)) !== null) {
    const block = match[1];
    const rawId = cleanWhitespace(extractTag(block, "id"));
    const title = cleanWhitespace(extractTag(block, "title"));
    if (!title) continue;

    const abstract = cleanWhitespace(extractTag(block, "summary"));
    const published = cleanWhitespace(extractTag(block, "published"));
    const year = published ? Number(published.slice(0, 4)) || null : null;
    const arxivId = rawId.replace(/^https?:\/\/arxiv\.org\/abs\//i, "") || null;
    const doi = normalizeDoi(extractTag(block, "arxiv:doi"));

    const authors = [];
    const authorRe = /<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/gi;
    let am;
    while ((am = authorRe.exec(block)) !== null) {
      const name = cleanWhitespace(decodeXmlEntities(am[1]));
      if (name) authors.push(name);
    }

    const categories = [];
    const catRe = /<category[^>]*term="([^"]+)"/gi;
    let cm;
    while ((cm = catRe.exec(block)) !== null) {
      if (!categories.includes(cm[1])) categories.push(cm[1]);
    }

    const url = arxivId ? `https://arxiv.org/abs/${arxivId}` : rawId;
    const pdfUrl = arxivId ? `https://arxiv.org/pdf/${arxivId}` : null;

    entries.push({
      id: doi ? `doi:${doi}` : `arxiv:${arxivId || normalizeTitle(title).slice(0, 24)}`,
      source: "arxiv",
      sources: ["arxiv"],
      title,
      authors,
      year,
      publishedDate: published ? published.slice(0, 10) : null,
      venue: categories[0] ? `arXiv (${categories[0]})` : "arXiv",
      doi,
      pmid: null,
      pmcid: null,
      arxivId,
      citations: 0,
      openAccess: true,
      abstract,
      url,
      pdfUrl,
      categories: categories.slice(0, 4),
    });
  }

  return entries;
}

/**
 * Deduplicate papers across Europe PMC and arXiv by DOI or normalized title.
 */
export function deduplicatePapers(papers) {
  const byKey = new Map();
  const ordered = [];

  for (const paper of papers) {
    const doiKey = paper.doi ? `doi:${paper.doi}` : null;
    const titleKey = `title:${normalizeTitle(paper.title)}`;
    const existing = (doiKey && byKey.get(doiKey)) || byKey.get(titleKey);

    if (!existing) {
      const clone = { ...paper, sources: [...new Set(paper.sources || [paper.source])] };
      if (doiKey) byKey.set(doiKey, clone);
      byKey.set(titleKey, clone);
      ordered.push(clone);
    } else {
      existing.sources = [...new Set([...existing.sources, ...(paper.sources || [paper.source])])];
      existing.citations = Math.max(existing.citations || 0, paper.citations || 0);
      existing.openAccess = Boolean(existing.openAccess || paper.openAccess);
      existing.doi = existing.doi || paper.doi;
      existing.pmid = existing.pmid || paper.pmid;
      existing.pmcid = existing.pmcid || paper.pmcid;
      existing.arxivId = existing.arxivId || paper.arxivId;
      existing.pdfUrl = existing.pdfUrl || paper.pdfUrl;
      if ((paper.abstract || "").length > (existing.abstract || "").length) {
        existing.abstract = paper.abstract;
      }
      if (doiKey) byKey.set(doiKey, existing);
    }
  }

  return ordered;
}

/**
 * Compute interpretable BioSynth Radar score (0-100) and breakthrough signals.
 */
export function scoreBreakthrough(paper, query = "", referenceYear = 2026) {
  const haystack = `${paper.title || ""} ${paper.abstract || ""} ${(paper.categories || []).join(" ")}`.toLowerCase();
  const signals = [];
  let score = 20;

  // 1. Recency
  if (paper.year && paper.year >= referenceYear - 1) {
    score += 22;
    signals.push("recent-frontier");
  } else if (paper.year && paper.year >= referenceYear - 2) {
    score += 14;
    signals.push("recent");
  }

  // 2. Cross-disciplinary bridge (Biotech x Climate)
  const biotechHits = BIOTECH_TERMS.filter((t) => haystack.includes(t));
  const climateHits = CLIMATE_TERMS.filter((t) => haystack.includes(t));
  const methodHits = METHOD_TERMS.filter((t) => haystack.includes(t));

  if (biotechHits.length > 0 && climateHits.length > 0) {
    score += 24;
    signals.push("cross-domain-bridge");
  } else if (biotechHits.length > 0 || climateHits.length > 0) {
    score += 10;
  }

  // 3. Methodological novelty
  if (methodHits.length >= 2) {
    score += 14;
    signals.push("method-frontier");
  } else if (methodHits.length === 1) {
    score += 7;
  }

  // 4. Open-access & overlooked gem vs high-impact
  if (paper.openAccess) {
    score += 8;
    signals.push("open-access");
  }

  if (paper.year && paper.year >= referenceYear - 2 && (paper.citations || 0) <= 15 && biotechHits.length > 0 && climateHits.length > 0) {
    score += 10;
    signals.push("overlooked-gem");
  } else if ((paper.citations || 0) >= 25) {
    score += 8;
    signals.push("high-impact");
  }

  // 5. Query term relevance
  const terms = (query || "")
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter((t) => t.length >= 3);
  if (terms.length > 0) {
    const matched = terms.filter((t) => haystack.includes(t)).length;
    score += Math.round((matched / terms.length) * 12);
  }

  return {
    ...paper,
    radarScore: Math.min(100, score),
    signals,
    matchedDomains: {
      biotech: biotechHits.slice(0, 4),
      climate: climateHits.slice(0, 4),
      methods: methodHits.slice(0, 4),
    },
  };
}

/**
 * Format papers as BibTeX entries.
 */
export function toBibtex(papers) {
  return papers
    .map((p, idx) => {
      const firstAuthor = (p.authors?.[0] || "unknown")
        .split(/\s+/)[0]
        .toLowerCase()
        .replace(/[^a-z]/g, "") || "ref";
      const key = `${firstAuthor}${p.year || "nd"}_${idx + 1}`;
      const entryType = p.source === "arxiv" && !p.doi ? "misc" : "article";
      const fields = [
        `  title = {${(p.title || "").replace(/[{}]/g, "")}}`,
        `  author = {${(p.authors || []).join(" and ")}}`,
        p.year ? `  year = {${p.year}}` : null,
        p.venue ? `  journal = {${p.venue}}` : null,
        p.doi ? `  doi = {${p.doi}}` : null,
        p.url ? `  url = {${p.url}}` : null,
      ].filter(Boolean);
      return `@${entryType}{${key},\n${fields.join(",\n")}\n}`;
    })
    .join("\n\n");
}

/**
 * Format papers as a clean Markdown literature synthesis brief.
 */
export function toMarkdownBrief(papers, heading = "BioSynth Radar Literature Brief") {
  const lines = [
    `# ${heading}`,
    "",
    `_Generated by BioSynth Radar (${papers.length} deduplicated papers from Europe PMC & arXiv)._`,
    "",
  ];
  for (const p of papers) {
    const authors = p.authors?.length
      ? p.authors.slice(0, 3).join(", ") + (p.authors.length > 3 ? " et al." : "")
      : "Unknown authors";
    const badges = [
      p.year || "n.d.",
      p.venue,
      p.openAccess ? "Open Access" : null,
      p.citations ? `${p.citations} citations` : null,
      typeof p.radarScore === "number" ? `Radar ${p.radarScore}/100` : null,
    ]
      .filter(Boolean)
      .join(" · ");
    lines.push(`## [${p.title}](${p.url})`);
    lines.push(`**${authors}** — ${badges}`);
    if (p.signals?.length) {
      lines.push(`Signals: \`${p.signals.join("`, `")}\``);
    }
    if (p.abstract) {
      const snippet = p.abstract.length > 360 ? `${p.abstract.slice(0, 357)}...` : p.abstract;
      lines.push("", snippet);
    }
    lines.push("");
  }
  return lines.join("\n");
}


const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function textResponse(body, contentType, status = 200) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": `${contentType}; charset=utf-8`,
      ...CORS_HEADERS,
    },
  });
}

async function fetchEuropePmc(query, limit, fetchImpl) {
  const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(
    query
  )}&format=json&resultType=core&pageSize=${limit}&sort=CITED+desc`;
  const res = await fetchImpl(url, {
    headers: { Accept: "application/json", "User-Agent": "BioSynthRadar/0.1 (TheMoonlightLabs)" },
  });
  if (!res.ok) {
    throw new Error(`Europe PMC HTTP ${res.status}`);
  }
  const json = await res.json();
  return {
    hitCount: json?.hitCount || 0,
    papers: parseEuropePmcResponse(json),
  };
}

async function fetchArxiv(query, limit, fetchImpl) {
  const url = `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(
    query
  )}&start=0&max_results=${limit}&sortBy=submittedDate&sortOrder=descending`;
  const res = await fetchImpl(url, {
    headers: { Accept: "application/atom+xml", "User-Agent": "BioSynthRadar/0.1 (TheMoonlightLabs)" },
  });
  if (!res.ok) {
    throw new Error(`arXiv HTTP ${res.status}`);
  }
  const xml = await res.text();
  return {
    papers: parseArxivAtom(xml),
  };
}

export async function handleRequest(request, fetchImpl = fetch) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method !== "GET") {
    return jsonResponse({ ok: false, error: "Method not allowed. Use GET." }, 405);
  }

  if (path === "/" || path === "/api") {
    return jsonResponse({
      name: "BioSynth Radar API",
      version: "0.1.0",
      description: "Live cross-disciplinary biotech & climate-tech literature synthesizer over Europe PMC and arXiv.",
      repo: "https://github.com/TheMoonlightLabs/biosynth-radar",
      endpoints: [
        "GET /api/health",
        "GET /api/topics",
        "GET /api/search?topic=carbon-fixation&limit=10&format=json|bibtex|markdown",
        "GET /api/search?q=PETase+protein+engineering&sources=europepmc,arxiv&limit=10",
      ],
    });
  }

  if (path === "/api/health") {
    return jsonResponse({ ok: true, service: "biosynth-radar", status: "healthy" });
  }

  if (path === "/api/topics") {
    return jsonResponse(
      { ok: true, count: CURATED_TOPICS.length, topics: CURATED_TOPICS },
      200,
      { "Cache-Control": "public, max-age=300" }
    );
  }

  if (path === "/api/search") {
    const topicId = (url.searchParams.get("topic") || "").trim();
    const rawQuery = (url.searchParams.get("q") || "").trim();
    const sourcesParam = (url.searchParams.get("sources") || "europepmc,arxiv").toLowerCase();
    const format = (url.searchParams.get("format") || "json").toLowerCase();
    const limit = Math.max(1, Math.min(20, Number(url.searchParams.get("limit")) || 10));

    const topic = topicId ? CURATED_TOPICS.find((t) => t.id === topicId) : null;
    if (topicId && !topic) {
      return jsonResponse(
        {
          ok: false,
          error: `Unknown topic '${topicId}'. Call /api/topics for valid IDs.`,
        },
        400
      );
    }

    if (!topic && !rawQuery) {
      return jsonResponse(
        {
          ok: false,
          error: "Provide either 'q' (search query) or 'topic' (curated topic ID).",
        },
        400
      );
    }

    const wantEpmc = sourcesParam.includes("europepmc");
    const wantArxiv = sourcesParam.includes("arxiv");
    const epmcQuery = topic ? topic.epmcQuery : rawQuery;
    const arxivQuery = topic ? topic.arxivQuery : `all:(${rawQuery})`;
    const scoreQuery = rawQuery || topic?.name || "";

    const warnings = [];
    const tasks = [];

    if (wantEpmc) {
      tasks.push(
        fetchEuropePmc(epmcQuery, limit, fetchImpl).catch((err) => {
          warnings.push(`europepmc: ${err.message}`);
          return { hitCount: 0, papers: [] };
        })
      );
    } else {
      tasks.push(Promise.resolve({ hitCount: 0, papers: [] }));
    }

    if (wantArxiv) {
      tasks.push(
        fetchArxiv(arxivQuery, Math.min(limit, 10), fetchImpl).catch((err) => {
          warnings.push(`arxiv: ${err.message}`);
          return { papers: [] };
        })
      );
    } else {
      tasks.push(Promise.resolve({ papers: [] }));
    }

    const [epmcRes, arxivRes] = await Promise.all(tasks);
    const merged = deduplicatePapers([...epmcRes.papers, ...arxivRes.papers]);
    const scored = merged
      .map((p) => scoreBreakthrough(p, scoreQuery))
      .sort((a, b) => b.radarScore - a.radarScore || (b.citations || 0) - (a.citations || 0))
      .slice(0, limit);

    if (format === "bibtex") {
      return textResponse(toBibtex(scored), "application/x-bibtex");
    }
    if (format === "markdown" || format === "md") {
      const heading = topic ? topic.name : `BioSynth Radar: ${rawQuery}`;
      return textResponse(toMarkdownBrief(scored, heading), "text/markdown");
    }

    return jsonResponse(
      {
        ok: true,
        query: rawQuery || null,
        topic: topic ? { id: topic.id, name: topic.name } : null,
        counts: {
          returned: scored.length,
          europepmcHits: epmcRes.hitCount,
          arxivFetched: arxivRes.papers.length,
        },
        warnings,
        papers: scored,
      },
      200,
      { "Cache-Control": "public, max-age=180" }
    );
  }

  return jsonResponse({ ok: false, error: `Not found: ${path}` }, 404);
}

export default {
  async fetch(request) {
    return handleRequest(request, fetch);
  },
};
