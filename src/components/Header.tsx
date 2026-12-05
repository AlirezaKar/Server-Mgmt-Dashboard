import React from 'react';
import { Menu, Plus, Search, TerminalSquare } from 'lucide-react';
import { NavView } from '../types/vault';

interface HeaderProps {
  activeView: NavView;
  liveTelemetry: boolean;
  onOpenSidebar: () => void;
  onOpenCommandPalette: () => void;
  onToggleLiveTelemetry: () => void;
  onQuickAdd: () => void;
}

const VIEW_TITLES: Record<NavView, string> = {
  overview: 'Directory',
  ssh: 'SSH Servers',
  vps: 'VPS Fleet',
  keys: 'Keys & Snippets',
  security: 'Security & Audit',
};

export const Header: React.FC<HeaderProps> = ({
  activeView,
  liveTelemetry,
  onOpenSidebar,
  onOpenCommandPalette,
  onToggleLiveTelemetry,
  onQuickAdd,
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-canvas/85 backdrop-blur-xl border-b border-white/[0.06] px-4 sm:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenSidebar}
          className="hidden md:inline-flex lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 md:hidden">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center">
            <TerminalSquare className="w-3.5 h-3.5 text-white" />
          </div>
        </div>
        <h2 className="text-sm sm:text-base font-semibold text-white truncate">
          {VIEW_TITLES[activeView]}
        </h2>
      </div>

      {/* Global Instant Finder Trigger */}
      <button
        onClick={onOpenCommandPalette}
        className="flex-1 max-w-md flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-surface/90 hover:bg-elevated border border-white/[0.08] hover:border-sky-400/35 text-xs text-slate-400 transition group"
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 transition shrink-0" />
          <span className="truncate">Jump to any server, IP, tag, or provider...</span>
        </span>
        <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-mono text-slate-400 shrink-0">
          ⌘K
        </kbd>
      </button>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onToggleLiveTelemetry}
          className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition ${
            liveTelemetry
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/15'
              : 'bg-surface text-slate-400 border-white/10 hover:text-slate-200'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              liveTelemetry ? 'bg-emerald-400 pulse-online' : 'bg-slate-500'
            }`}
          />
          <span>{liveTelemetry ? 'Live' : 'Paused'}</span>
        </button>
        <button
          onClick={onQuickAdd}
          className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 transition shadow-sm shadow-sky-500/20"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">
            {activeView === 'vps' ? 'Add VPS' : 'Add Server'}
          </span>
        </button>
      </div>
    </header>
  );
};
