export interface ConceptNode {
  id: string;
  label: string;
  description: string;
  links: string[];
  type: "default" | "input" | "output";
  x: number;
  y: number;
}

export interface ConceptEdge {
  id: string; 
  source: string;
  target: string;
  animated: boolean;
}

export interface TimelineEntry {
  week: string; 
  topic: string;
  link: string;
  why: string; 
}

export interface WasteEntry {
  url: string;
  reason: string;
}

export interface GenerateResponse {
  nodes: ConceptNode[];
  edges: ConceptEdge[];
  timeline: TimelineEntry[];
  wasteBin: WasteEntry[];
}

// Simple type guard for the response
export function isGenerateResponse(x: unknown): x is GenerateResponse {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return (
    Array.isArray(o.nodes) &&
    Array.isArray(o.edges) &&
    Array.isArray(o.timeline) &&
    Array.isArray(o.wasteBin)
  );
}

export interface GenerateRequest {
  goal: string;
  timeframe: 2 | 4 | 6 | 8;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  outputStyle: "Practical" | "Conceptual" | "Fast-Track";
  chaosBundle: string;
}