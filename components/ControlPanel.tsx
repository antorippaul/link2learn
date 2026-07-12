"use client";

import { useState } from "react";
import { Wand2, Download, Loader2 } from "lucide-react";
import type { GenerateRequest, GenerateResponse } from "@/lib/types";

interface ControlPanelProps {
  latest?: GenerateResponse | null;
  onResult: (
    result: GenerateResponse,
    meta: { goal: string; timeframe: number }
  ) => void;
}

// helper to validate the chaos bundle
function hasValidLinks(text: string): boolean {
  const urlRegex = /https?:\/\/[^\s]+/i;
  return urlRegex.test(text);
}

export default function ControlPanel({
  latest,
  onResult,
}: ControlPanelProps) {
  // Default values of the setting 
  const [goal, setGoal] = useState("Learn data science");
  const [timeframe, setTimeframe] = useState<GenerateRequest["timeframe"]>(4);
  const [difficulty, setDifficulty] =
    useState<GenerateRequest["difficulty"]>("Beginner");
  const [outputStyle, setOutputStyle] =
    useState<GenerateRequest["outputStyle"]>("Practical");
  const [chaosBundle, setChaosBundle] = useState(
`https://www.kaggle.com/learn/intro-to-machine-learning
https://scikit-learn.org/stable/tutorial/index.html
https://www.youtube.com/watch?v=aircAruvnKk
Reddit threads on stats books
Notes: start with pandas then matplotlib then scikit-learn
Some old dropshipping article from 2019
https://www.coursera.org/learn/machine-learning
https://github.com/trekhleb/homemade-machine-learning
Random slack channel
Should I learn SQL or Python first?
https://en.wikipedia.org/wiki/Cross-validation_(statistics)
Harvard Business Review article (paywalled)`
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [submitCount, setSubmitCount] = useState(0);

  async function handleSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (loading) return;
    if (!hasValidLinks(chaosBundle)) {
      setError("Add at least one valid URL to your links/notes");
      return;
    }

    setError(null);
    setLoading(true);
    setSubmitCount(c => c + 1);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          timeframe,
          difficulty,
          outputStyle,
          chaosBundle,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || `Request failed (${res.status})`);
      }
      const data = json?.data as GenerateResponse | undefined;
      if (!data) throw new Error("Empty response from server.");

      onResult(data, { goal, timeframe });
    } catch (err) {
      const raw = err instanceof Error ? err.message : "Unknown error.";
      setError(raw);
    } finally {
      setLoading(false);
    }
  }


  function handleDownload() {
    if (!latest) return;
    const blob = new Blob([JSON.stringify(latest, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `link2learn-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-5 h-full"
      >
        {/* Heading */}
        <div className="pb-1 border-b border-slate-800/50">
          <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
            Settings
          </h2>
        </div>

        {/* Learning goal */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5" htmlFor="goal">
            Learning goal
          </label>
          <input
            id="goal"
            className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 transition-all"
            placeholder="e.g. Become a backend engineer"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            required
            maxLength={200}
          />
        </div>

        {/* Timeframe + output result style */}
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5" htmlFor="timeframe">
              Timeframe
            </label>
            <select
              id="timeframe"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer focus:border-blue-500/30 transition-all"
              value={timeframe}
              onChange={(e) =>
                setTimeframe(Number(e.target.value) as GenerateRequest["timeframe"])
              }
            >
              <option value={2}>2 weeks</option>
              <option value={4}>4 weeks</option>
              <option value={6}>6 weeks</option>
              <option value={8}>8 weeks</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5" htmlFor="outputStyle">
              Style
            </label>
            <select
              id="outputStyle"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer focus:border-blue-500/30 transition-all"
              value={outputStyle}
              onChange={(e) =>
                setOutputStyle(e.target.value as GenerateRequest["outputStyle"])
              }
            >
              <option value="Practical">Practical</option>
              <option value="Conceptual">Conceptual</option>
              <option value="Fast-Track">Fast-Track</option>
            </select>
          </div>
        </div>

        {/* Difficulty pills */}
        <div>
          <div className="block text-xs font-medium text-slate-400 mb-2">Difficulty</div>
          <div className="flex flex-wrap gap-2.5">
            {(
              ["Beginner", "Intermediate", "Advanced"] as GenerateRequest["difficulty"][]
            ).map((d) => {
              const active = difficulty === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition-all
                    ${
                      active
                        ? "bg-blue-600/25 border-blue-500/50 text-white shadow-sm"
                        : "bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-700/60 hover:border-slate-600"
                    }`
                }
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>
      {/*Links and Notes & tutorials*/}
      <div className="flex-1 flex flex-col">
        <label
          className="block text-xs font-medium text-slate-400 mb-2 flex items-center justify-between"
          htmlFor="chaos"
        >
          <span>Your links and notes</span>
          {submitCount > 0 && (
            <span className="text-[10px] text-slate-500">{submitCount} generated</span>
          )}
        </label>
        <textarea
          id="chaos"
          className="flex-1 min-h-[200px] resize-none p-3.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 font-mono text-xs leading-relaxed transition-all"
          placeholder={`Paste links (one per line works best) and any notes you have. Example:
https://docs.python.org/3/tutorial/
Your saved bookmarks, tweets, slack threads, half-finished thoughts all welcome here.`}
          value={chaosBundle}
          onChange={(e) => setChaosBundle(e.target.value)}
          required
          maxLength={20000}
        />
      </div>

      {/* Error */}
      {error && (
        <div
          className="rounded-lg border border-rose-500/35 bg-rose-500/12 text-rose-200 px-3.5 py-2.5 text-sm shadow-sm"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          aria-busy={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating...</span>
            </>
          ) : (
            <>
              <Wand2 className="h-4 w-4" />
              <span>Create</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDownload}
          disabled={!latest}
          className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg font-medium text-slate-200 bg-slate-800 border border-slate-700 hover:bg-slate-700 hover:border-slate-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          title={latest ? "Download the current plan" : "Generate a plan first"}
        >
          <Download className="h-4 w-4" />
          <span>Download</span>
        </button>
      </div>
    </form>
  );
}