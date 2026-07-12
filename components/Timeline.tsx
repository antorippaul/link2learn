"use client";

import { Calendar, ExternalLink, Clock } from "lucide-react";
import type { TimelineEntry } from "@/lib/types";

interface TimelineProps {
  entries: TimelineEntry[];
  goal?: string;
}

export default function Timeline({ entries, goal }: TimelineProps) {
  return (
    <div className="px-5 lg:px-8 py-6 max-h-[62vh] overflow-y-auto">
      {/* Top label */}
      <div className="flex items-center gap-2.5 mb-6">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium">
          <Calendar className="h-3.5 w-3.5" />
          Weekly Timeline
        </span>
        {goal && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700 text-xs text-slate-400 max-w-[220px] truncate">
            <span className="truncate">{truncate(goal, 60)}</span>
          </span>
        )}
      </div>

      {/* Timeline items */}
      <ol className="relative pl-7">
        {/* Vertical line */}
        <span
          aria-hidden
          className="absolute left-[11px] top-1 bottom-4 w-px bg-gradient-to-b from-slate-700 via-slate-700 to-transparent"
        />

        {entries.map((entry, i) => (
          <li key={entry.week + i} className="relative pb-7 last:pb-0">
            <article className="bg-slate-900 border border-slate-800 rounded-xl p-4.5 hover:border-slate-700 hover:shadow-lg transition-all group">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-medium text-blue-300">
                    <Clock className="h-3.5 w-3.5" />
                    {entry.week}
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-slate-50">
                    {entry.topic}
                  </h3>
                </div>

                {/* Link */}
                {entry.link && (
                  <a
                    href={entry.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700 text-xs text-slate-300 hover:bg-slate-700/60 hover:border-blue-500/40 transition max-w-[200px] truncate"
                    title={entry.link}
                  >
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span className="truncate">{prettyDomain(entry.link)}</span>
                  </a>
                )}
              </div>

              {/* Why */}
              <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                {entry.why || "Builds on previous week's work."}
              </p>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}

function truncate(s: string, n: number) {
  return s.length > n ? `${s.slice(0, n - 1)}...` : s;
}

function prettyDomain(u: string) {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
}