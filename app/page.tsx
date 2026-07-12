"use client";

import { useMemo, useState } from "react";
import { Network, Calendar } from "lucide-react";

import Header from "@/components/Header";
import ControlPanel from "@/components/ControlPanel";
import ConceptMap from "@/components/ConceptMap";
import Timeline from "@/components/Timeline";
import WasteBin from "@/components/WasteBin";
import EmptyState from "@/components/EmptyState";

import type { ConceptNode, GenerateResponse } from "@/lib/types";

type TabKey = "map" | "timeline";

export default function HomePage() {
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [lastGoal, setLastGoal] = useState<string>("");
  const [activeTab, setActiveTab] = useState<TabKey>("map");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectedNode: ConceptNode | null = useMemo(() => {
    if (!result || !selectedNodeId) return null;
    return result.nodes.find((n) => n.id === selectedNodeId) ?? null;
  }, [result, selectedNodeId]);

  return (
    <main className="min-h-screen pb-16">
      <Header />

      <div className="px-4 lg:px-8">
        <div className="max-w-[1400px] mx-auto">
          {/* Page intro */}
          <section className="mt-6 mb-8 flex flex-col items-center gap-2">
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-50 text-center">
              Turn your messy links into a <span className='text-blue-200 font-[cursive]'><u>clean</u></span> learning plan
            </h1>
          </section>

          {/* Main app grid */}
          <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-5">
            <aside className="lg:sticky lg:top-6 self-start">
              <ControlPanel
                latest={result}
                onResult={(data, meta) => {
                  setResult(data);
                  setLastGoal(meta.goal);
                  setSelectedNodeId(null);
                  if (meta.timeframe >= 6) setActiveTab("timeline");
                  else setActiveTab("map");
                }}
              />
            </aside>

            <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col min-h-[520px]">
              <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-center gap-3">
                <div role="tablist" className="flex items-center gap-1.5 p-1.5 rounded-lg bg-slate-800/40">
                  <TabButton
                    active={activeTab === "map"}
                    onClick={() => setActiveTab("map")}
                    icon={<Network className="h-4 w-4" />}
                    label="Concept Map"
                  />
                  <TabButton
                    active={activeTab === "timeline"}
                    onClick={() => setActiveTab("timeline")}
                    icon={<Calendar className="h-4 w-4" />}
                    label="Timeline"
                  />
                </div>
              </div>

              <div className="flex-1 relative min-h-[400px]">
                {!result ? (
                  <EmptyState />
                ) : activeTab === "map" ? (
                  <ConceptMap
                    nodes={result.nodes}
                    edges={result.edges}
                    onNodeClick={(id) => setSelectedNodeId(id)}
                  />
                ) : (
                  <Timeline entries={result.timeline} goal={lastGoal} />
                )}
              </div>
            </section>
          </div>

          <section className="mt-6">
            <WasteBin items={result?.wasteBin ?? []} />
          </section>
        </div>
      </div>
    </main>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex items-center gap-2 px-3.5 h-9 rounded-md text-sm font-medium transition-all
        ${
          active
            ? "bg-blue-600/25 text-white shadow-sm"
            : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/40"
        }`}
    >
      <span>{icon}</span>
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}