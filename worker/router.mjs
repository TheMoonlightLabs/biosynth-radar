import {
  CURATED_TOPICS,
  parseEuropePmcResponse,
  parseArxivAtom,
  parseOpenAlexResponse,
  deduplicatePapers,
  scoreBreakthrough,
  toBibtex,
  toMarkdownBrief,
} from "../src/synthesizer.mjs";

const VALID_SOURCES = new Set(["europepmc", "arxiv", "openalex"]);
const VALID_FORMATS = new Set(["json", "bibtex", "markdown", "md"]);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
  const cacheHeader = status >= 400 ? { "Cache-Control": "no-store" } : {};
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...cacheHeader,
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

async function fetchOpenAlex(query, limit, fetchImpl) {
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(
    query
  )}&filter=publication_year:2024-2026&per-page=${limit}&sort=cited_by_count:desc`;
  const res = await fetchImpl(url, {
    headers: { Accept: "application/json", "User-Agent": "BioSynthRadar/0.2 (TheMoonlightLabs)" },
  });
  if (!res.ok) {
    throw new Error(`OpenAlex HTTP ${res.status}`);
  }
  const json = await res.json();
  return {
    hitCount: json?.meta?.count || 0,
    papers: parseOpenAlexResponse(json),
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
      version: "0.2.0",
      description: "Live cross-disciplinary biotech & climate-tech literature synthesizer over Europe PMC, arXiv, and OpenAlex.",
      repo: "https://github.com/TheMoonlightLabs/biosynth-radar",
      endpoints: [
        "GET /api/health",
        "GET /api/topics",
        "GET /api/search?topic=carbon-fixation&limit=10&format=json|bibtex|markdown",
        "GET /api/search?q=PETase+protein+engineering&sources=europepmc,arxiv,openalex&limit=10",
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
    const requestedSources = sourcesParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const invalidSources = requestedSources.filter((s) => !VALID_SOURCES.has(s));
    if (requestedSources.length === 0 || invalidSources.length > 0) {
      return jsonResponse(
        {
          ok: false,
          error: `Invalid sources: '${invalidSources.join(",") || sourcesParam}'. Allowed: europepmc, arxiv, openalex.`,
        },
        400
      );
    }

    const format = (url.searchParams.get("format") || "json").toLowerCase();
    if (!VALID_FORMATS.has(format)) {
      return jsonResponse(
        {
          ok: false,
          error: `Invalid format '${format}'. Allowed: json, bibtex, markdown.`,
        },
        400
      );
    }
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

    const wantEpmc = requestedSources.includes("europepmc");
    const wantArxiv = requestedSources.includes("arxiv");
    const wantOpenAlex = requestedSources.includes("openalex");
    const epmcQuery = topic ? topic.epmcQuery : rawQuery;
    const arxivQuery = topic ? topic.arxivQuery : `all:(${rawQuery})`;
    const openAlexQuery = rawQuery || topic?.name || "";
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

    if (wantOpenAlex) {
      tasks.push(
        fetchOpenAlex(openAlexQuery, Math.min(limit, 10), fetchImpl).catch((err) => {
          warnings.push(`openalex: ${err.message}`);
          return { hitCount: 0, papers: [] };
        })
      );
    } else {
      tasks.push(Promise.resolve({ hitCount: 0, papers: [] }));
    }

    const [epmcRes, arxivRes, oaRes] = await Promise.all(tasks);
    const merged = deduplicatePapers([...epmcRes.papers, ...arxivRes.papers, ...oaRes.papers]);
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
          openalexHits: oaRes.hitCount,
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
