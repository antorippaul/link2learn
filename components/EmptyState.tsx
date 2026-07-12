"use client";

import { Network, Calendar, Trash2 } from "lucide-react";

export default function EmptyState() {
  return (
    <div className="h-full grid place-items-center px-5 py-10">
      <div className="max-w-lg text-center">

        <h2 className="text-xl font-bold font-[cursive] text-slate-50">
          Your links become a structured plan
        </h2>
        <p className="mt-3 text-sm text-slate-400 leading-relaxed">
          Stop wasting time surfing on random links, notes and tutorials to find the perfect resource for learning; use automation instead using Link2Learn.
          Paste your links, bookmarks, notes, and half-finished thoughts. 
          AI will organize them into a concept map and timeline, plus show what&apos;s not worth your time.
        </p>

        <div className="mt-8 flex flex-row items-center justify-center gap-12">
          <Feature
            icon={<Network className="h-4 w-4 text-blue-300" />}
            label="Concept Map"
            color="blue"
          />
          <Feature
            icon={<Calendar className="h-4 w-4 text-fuchsia-300" />}
            label="Timeline"
            color="fuchsia"
          />
          <Feature
            icon={<Trash2 className="h-4 w-4 text-rose-300" />}
            label="Waste Bin"
            color="rose"
          />
        </div>

        <p className="mt-8 text-xs text-slate-500">
          Click <span className="text-blue-300 font-medium">Create</span> to get started.
        </p>
      </div>
    </div>
  );
}

function Feature({
  icon,
  label,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  color: "blue" | "fuchsia" | "rose";
}) {
  const bgClass = 
    color === "blue" ? "bg-blue-500/10 border-blue-400/20" :
    color === "fuchsia" ? "bg-fuchsia-500/10 border-fuchsia-400/20" :
    "bg-rose-500/10 border-rose-400/20";
  
  return (
    <div className={`bg-slate-900 border ${bgClass} rounded-xl p-3`}>
      <div className="flex items-center gap-2 mb-1.5">
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-slate-800/60">
          {icon}
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wide text-slate-300">
          {label}
        </span>
      </div>
    </div>
  );
}