"use client";

import { useState } from "react";
import { Trash2, ChevronDown, X } from "lucide-react";
import type { WasteEntry } from "@/lib/types";

interface WasteBinProps {
  items: WasteEntry[];
}

export default function WasteBin({ items }: WasteBinProps) {
  const [open, setOpen] = useState(false);

  if (items.length === 0) {
    return (
      <section className="bg-slate-900 border border-slate-800 rounded-2xl px-6 py-5">
        <div className="flex items-center gap-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-800/50 border border-slate-700 shrink-0">
            <Trash2 className="h-5 w-5 text-slate-400" />
          </span>
          <div className="flex-1">
            <div className="text-sm font-semibold text-slate-300">Waste Bin</div>
            <p className="text-sm text-slate-500 mt-0.5">
              Everything looks good!
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Header*/}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3.5 px-6 py-5 hover:bg-slate-800/40 transition-colors text-left"
        aria-expanded={open}
        aria-controls="waste-bin-body"
      >
        <span
          className="grid h-10 w-10 place-items-center rounded-xl bg-rose-500/15 border border-rose-400/25 shrink-0"
        >
          <Trash2 className="h-5 w-5 text-rose-400" />
        </span>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-slate-300">Waste Bin</div>
          <p className="text-sm text-slate-500 mt-0.5">
            {items.length} item{items.length === 1 ? "" : "s"} filtered out.
          </p>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Body*/}
      {open && (
        <div
          id="waste-bin-body"
          className="px-6 pb-6 pt-2 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3"
        >
          {items.map((w, i) => (
            <article
              key={w.url + i}
              className="rounded-xl border border-rose-500/20 bg-gradient-to-br from-rose-500/[0.05] to-rose-500/[0.03] p-4 hover:bg-rose-500/[0.08] transition-all"
            >
              <div className="flex items-start gap-3">
                <span
                  className="grid h-8 w-8 place-items-center rounded-lg bg-rose-500/15 border border-rose-400/25 shrink-0"
                >
                  <X className="h-3.5 w-3.5 text-rose-400" />
                </span>
                <div className="min-w-0 flex-1">
                  <a
                    href={w.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm font-medium text-rose-200 hover:text-rose-100 truncate"
                    title={w.url}
                  >
                    {prettyHost(w.url)}
                  </a>

                  <p className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">
                    {w.reason}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function prettyHost(u: string): string {
  try {
    const parsed = new URL(u);
    const host = parsed.hostname.replace(/^www\./, "");
    const path = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "";
    return `${host}${path}`;
  } catch {
    return u;
  }
}