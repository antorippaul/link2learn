import { NextResponse } from "next/server";
import type {
  GenerateRequest,
  GenerateResponse,
  ConceptNode,
  ConceptEdge,
  TimelineEntry,
  WasteEntry,
} from "../../../lib/types";

// API config:- using Featherless as the provider
const OPENAI_BASE_URL =
  process.env.OPENAI_BASE_URL || "https://api.featherless.ai/v1";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
const OPENAI_MODEL =
  process.env.OPENAI_MODEL || "microsoft/phi-4";

// quick helper to check if we have a valid response structure
function looksLikeValidResponse(obj: unknown): boolean {
  if (!obj || typeof obj !== "object") return false;
  const o = obj as Record<string, unknown>;
  return Array.isArray(o.nodes) && Array.isArray(o.timeline);
}

// Build the prompt for the LLM
function buildSystemPrompt(req: GenerateRequest): string {
  const chaosBundle =
    req.chaosBundle.length > 6000
      ? `${req.chaosBundle.slice(0, 4200)}\n\n... [TRUNCATED] ...\n\n${req.chaosBundle.slice(-1800)}`
      : req.chaosBundle;

  return `
You are "Link2Learn", an expert curriculum designer and link curator.

Your job: take a student's LEARNING GOAL and a CHAOTIC BUNDLE of links/notes
and produce ONE AND ONLY ONE JSON object that the UI can render directly.

HARD RULES:
  - Your entire reply MUST be a single JSON object. NO prose, NO markdown.
  - The first character must be "{" and the last must be "}".
  - Only use these keys: nodes, edges, timeline, wasteBin.

CONTENT RULES:
  - Respect the timeframe: produce exactly that many timeline entries.
  - Respect difficulty: tune vocabulary and depth.
  - Respect outputStyle:
      * Practical -> hands-on, projects, tools
      * Conceptual -> theory, mental models
      * Fast-Track -> concise, minimal
  - Create 6-9 nodes (min 5, max 12)
  - Every timeline entry needs a URL from the bundle, or empty string
  - Rejected URLs go in wasteBin with a reason
  - Use string ids for nodes ("1", "2", ...)
  - Edge ids follow "e{source}-{target}"

LAYOUT:
  - First node at x=80, y=220
  - Space nodes ~260px apart horizontally, ~140px vertically
  - Connect them in order

STUDENT INPUTS:
  Learning goal : ${JSON.stringify(req.goal)}
  Timeframe     : ${req.timeframe} weeks
  Difficulty    : ${req.difficulty}
  Output style  : ${req.outputStyle}
  Chaos bundle  :
"""
${chaosBundle}
"""

OUTPUT FORMAT (JSON only):
{
  "nodes": [{"id": "1", "label": "Topic", "description": "...", "links": [], "type": "default", "x": 80, "y": 220}],
  "edges": [{"id": "e1-2", "source": "1", "target": "2", "animated": true}],
  "timeline": [{"week": "Week 1", "topic": "...", "link": "https://...", "why": "..."}],
  "wasteBin": [{"url": "https://...", "reason": "..."}]
}

Start with "{" and end with "}". That's it.
`.trim();
}

// Try to parse JSON from model response handles different formats using trial & error
function parseJsonObject(raw: string): unknown | null {
  const trimmed = raw.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    // this didn't work
  }

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {
      // this didn't work
    }
  }

  // find first { and last }
  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first !== -1 && last > first) {
    try {
      return JSON.parse(trimmed.slice(first, last + 1));
    } catch {}
  }

  return null;
}

// Normalize the model output
// This is basically like defensive programming because the model can be inconsistent

function normalize(raw: unknown, timeframe: number): GenerateResponse {
  const o = (raw ?? {}) as Record<string, unknown>;

  // Nodes
  const rawNodes = Array.isArray(o.nodes) ? (o.nodes as unknown[]) : [];
  const nodes: ConceptNode[] = rawNodes.map((n, idx) => {
    const nn = (n ?? {}) as Record<string, unknown>;
    return {
      id: String(nn.id ?? idx + 1),
      label: String(nn.label ?? "Untitled"),
      description: String(nn.description ?? ""),
      links: Array.isArray(nn.links) ? (nn.links as unknown[]).map(String) : [],
      type: nn.type === "input" || nn.type === "output" ? nn.type : "default",
      x: typeof nn.x === "number" ? nn.x : 80 + idx * 260,
      y: typeof nn.y === "number" ? nn.y : 220 + (idx % 2) * 140,
    };
  });

  // Edges
  const rawEdges = Array.isArray(o.edges) ? (o.edges as unknown[]) : [];
  const edges: ConceptEdge[] = rawEdges
    .filter(Boolean)
    .map((e, idx) => {
      const ee = (e ?? {}) as Record<string, unknown>;
      const src = String(ee.source ?? "");
      const tgt = String(ee.target ?? "");
      return {
        id: String(ee.id ?? `e${src}-${tgt}`) || `e-${src}-${tgt}-${idx}`,
        source: src,
        target: tgt,
        animated: typeof ee.animated === "boolean" ? ee.animated : true,
      };
    })
    .filter((edge) => {
      const sOk = nodes.some((n) => n.id === edge.source);
      const tOk = nodes.some((n) => n.id === edge.target);
      return sOk && tOk && edge.source !== edge.target;
    });

  // Auto-generate edges if none provided & chain them in order
  if (edges.length === 0 && nodes.length > 1) {
    for (let i = 1; i < nodes.length; i++) {
      edges.push({
        id: `e${nodes[i - 1].id}-${nodes[i].id}`,
        source: nodes[i - 1].id,
        target: nodes[i].id,
        animated: true,
      });
    }
  }

  if (nodes.length > 0 && !nodes.some((n) => n.type === "input")) {
    nodes[0].type = "input";
  }

  // Timeline
  const rawTimeline = Array.isArray(o.timeline) ? (o.timeline as unknown[]) : [];
  const timeline: TimelineEntry[] = Array.from({ length: timeframe }).map(
    (_, i) => {
      const t = (rawTimeline[i] ?? {}) as Record<string, unknown>;
      return {
        week: String(t.week ?? `Week ${i + 1}`),
        topic: String(t.topic ?? nodes[i % nodes.length]?.label ?? "Topic"),
        link: String(t.link ?? nodes[i % nodes.length]?.links?.[0] ?? ""),
        why: String(t.why ?? "Builds on previous week."),
      };
    }
  );

  // Waste/Unused bin
  const rawWaste = Array.isArray(o.wasteBin) ? (o.wasteBin as unknown[]) : [];
  const wasteBin: WasteEntry[] = rawWaste
    .filter(Boolean)
    .map((w) => {
      const ww = (w ?? {}) as Record<string, unknown>;
      return {
        url: String(ww.url ?? ""),
        reason: String(ww.reason ?? "Not relevant to learning goal."),
      };
    })
    .filter((w) => w.url.length > 0);

  return { nodes, edges, timeline, wasteBin };
}

// Call the LLM
async function callFeatherless(systemPrompt: string): Promise<string> {
  const url = `${OPENAI_BASE_URL.replace(/\/$/, "")}/chat/completions`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: "Reply with only the JSON object, no markdown.",
        },
      ],
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    let detail = "";
    try {
      detail = await res.text();
    } catch {}
    const preview = detail.length > 400 ? `${detail.slice(0, 400)}...` : detail;
    throw new Error(
      `Featherless returned ${res.status} ${res.statusText}${preview ? ` - ${preview}` : ""}`
    );
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data?.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error("Empty response from model.");
  }

  return content;
}

// Parse and validate the request body
function parseRequest(body: unknown):
  | { ok: true; value: GenerateRequest }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body." };
  }

  const data = body as Record<string, unknown>;
  const goal = typeof data.goal === "string" ? data.goal.trim() : "";
  const timeframeNum = Number(data.timeframe);
  const timeframe = [2, 4, 6, 8].includes(timeframeNum)
    ? (timeframeNum as 2 | 4 | 6 | 8)
    : 4;
  const difficultyIn = String(data.difficulty ?? "Beginner");
  const difficulty = ["Beginner", "Intermediate", "Advanced"].includes(difficultyIn)
    ? (difficultyIn as GenerateRequest["difficulty"])
    : "Beginner";
  const outputStyleIn = String(data.outputStyle ?? "Practical");
  const outputStyle = ["Practical", "Conceptual", "Fast-Track"].includes(outputStyleIn)
    ? (outputStyleIn as GenerateRequest["outputStyle"])
    : "Practical";
  const chaosBundle = typeof data.chaosBundle === "string" ? data.chaosBundle : "";

  if (!goal) return { ok: false, error: "Learning goal is required." };
  if (!chaosBundle) return { ok: false, error: "Chaos bundle cannot be empty." };

  return {
    ok: true,
    value: { goal, timeframe, difficulty, outputStyle, chaosBundle },
  };
}

function isValidDifficulty(val: string): val is "Beginner" | "Intermediate" | "Advanced" {
  return ["Beginner", "Intermediate", "Advanced"].includes(val);
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsedRequest = parseRequest(body);
  if (!parsedRequest.ok) {
    return NextResponse.json({ error: (parsedRequest as { ok: false; error: string }).error }, { status: 400 });
  }

  const value = parsedRequest.value;
  if (!OPENAI_API_KEY) {
    return NextResponse.json(
      {
        error:
          "OPENAI_API_KEY is not configured. Add it to .env.local and redeploy.",
      },
      { status: 500 }
    );
  }

  try {
    const rawContent = await callFeatherless(buildSystemPrompt(value));
    const parsedResponse = parseJsonObject(rawContent);

    if (!parsedResponse || typeof parsedResponse !== "object") {
      return NextResponse.json(
        {
          error:
            "Model did not return valid JSON. Try again or use a different model.",
          raw: rawContent.length > 800 ? `${rawContent.slice(0, 800)}...` : rawContent,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { source: "model", data: normalize(parsedResponse, value.timeframe) },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

export async function GET() {
  return NextResponse.json(
    {
      error:
        "POST { goal, timeframe, difficulty, outputStyle, chaosBundle } to this endpoint.",
    },
    { status: 405 }
  );
}