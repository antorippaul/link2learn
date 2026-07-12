"use client";

import { Github } from "lucide-react";

export default function Header() {
  return (
    <header className="w-full px-4 lg:px-8 pt-8 pb-4">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div>
            <div className="text-lg font-bold bg-gradient-to-r from-blue-200 to-purple-200 bg-clip-text text-transparent">
              Link2Learn
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <a
            href="https://github.com/antorippaul/link2learn"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 hover:border-slate-600 transition-colors"
            aria-label="GitHub"
          >
            <Github className="h-3.5 w-3.5" />
            GitHub Repo
          </a>
        </div>
      </div>
    </header>
  );
}