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

export function reconstructOpenAlexAbstract(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== "object") return "";
  const words = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      words[pos] = word;
    }
  }
  return cleanWhitespace(words.filter(Boolean).join(" "));
}

export function parseOpenAlexResponse(json) {
  const results = json?.results;
  if (!Array.isArray(results)) return [];

  return results
    .filter((r) => r && (r.title || r.display_name))
    .map((r) => {
      const doi = normalizeDoi(r.doi);
      const oaId = (r.id || "").replace(/^https?:\/\/openalex\.org\//i, "") || null;
      const authors = Array.isArray(r.authorships)
        ? r.authorships.map((a) => a?.author?.display_name).filter(Boolean)
        : [];
      const venue = r.primary_location?.source?.display_name || "OpenAlex";
      const pdfUrl = r.open_access?.oa_url || r.primary_location?.pdf_url || null;
      const url = r.primary_location?.landing_page_url || (doi ? `https://doi.org/${doi}` : r.id);

      return {
        id: doi ? `doi:${doi}` : `openalex:${oaId}`,
        source: "openalex",
        sources: ["openalex"],
        title: cleanWhitespace(r.title || r.display_name).replace(/\.$/, ""),
        authors,
        year: Number(r.publication_year) || null,
        publishedDate: r.publication_date || (r.publication_year ? `${r.publication_year}` : null),
        venue,
        doi,
        pmid: null,
        pmcid: null,
        arxivId: null,
        citations: typeof r.cited_by_count === "number" ? r.cited_by_count : 0,
        openAccess: Boolean(r.open_access?.is_oa),
        abstract: reconstructOpenAlexAbstract(r.abstract_inverted_index),
        url,
        pdfUrl,
        categories: Array.isArray(r.topics) ? r.topics.slice(0, 4).map((t) => t.display_name).filter(Boolean) : [],
      };
    });
}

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

export function scoreBreakthrough(paper, query = "", referenceYear = 2026) {
  const haystack = `${paper.title || ""} ${paper.abstract || ""} ${(paper.categories || []).join(" ")}`.toLowerCase();
  const signals = [];
  let score = 20;

  if (paper.year && paper.year >= referenceYear - 1) {
    score += 22;
    signals.push("recent-frontier");
  } else if (paper.year && paper.year >= referenceYear - 2) {
    score += 14;
    signals.push("recent");
  }

  const biotechHits = BIOTECH_TERMS.filter((t) => haystack.includes(t));
  const climateHits = CLIMATE_TERMS.filter((t) => haystack.includes(t));
  const methodHits = METHOD_TERMS.filter((t) => haystack.includes(t));

  if (biotechHits.length > 0 && climateHits.length > 0) {
    score += 24;
    signals.push("cross-domain-bridge");
  } else if (biotechHits.length > 0 || climateHits.length > 0) {
    score += 10;
  }

  if (methodHits.length >= 2) {
    score += 14;
    signals.push("method-frontier");
  } else if (methodHits.length === 1) {
    score += 7;
  }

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

export function toMarkdownBrief(papers, heading = "BioSynth Radar Literature Brief") {
  const lines = [
    `# ${heading}`,
    "",
    `_Generated by BioSynth Radar (${papers.length} deduplicated papers from Europe PMC, arXiv & OpenAlex)._`,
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
