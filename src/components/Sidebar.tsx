import React from 'react';
import {
  Compass,
  FileCode2,
  KeyRound,
  Lock,
  Server,
  Shield,
  Terminal,
  TerminalSquare,
  X,
} from 'lucide-react';
import { NavView } from '../types/vault';

interface SidebarProps {
  activeView: NavView;
  sshCount: number;
  vpsCount: number;
  operatorEmail: string;
  sidebarOpen: boolean;
  onSelectView: (view: NavView) => void;
  onCloseSidebar: () => void;
  onExportSshConfig: () => void;
  onLockVault: () => void;
}

const NAV_ITEMS: Array<{
  id: NavView;
  label: string;
  mobileLabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Directory', mobileLabel: 'Home', icon: Compass },
  { id: 'ssh', label: 'SSH Servers', mobileLabel: 'SSH', icon: Terminal },
  { id: 'vps', label: 'VPS Fleet', mobileLabel: 'VPS', icon: Server },
  { id: 'keys', label: 'Keys & Snippets', mobileLabel: 'Vault', icon: KeyRound },
  { id: 'security', label: 'Security', mobileLabel: 'Security', icon: Shield },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  sshCount,
  vpsCount,
  operatorEmail,
  sidebarOpen,
  onSelectView,
  onCloseSidebar,
  onExportSshConfig,
  onLockVault,
}) => {
  return (
    <>
      {/* Tablet/Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={onCloseSidebar}
          className="fixed inset-0 bg-black/65 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Desktop & Slide-Out Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-60 bg-surface/95 backdrop-blur-xl border-r border-white/[0.06] flex flex-col transform transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-4 border-b border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center shadow-md shadow-sky-500/20">
              <TerminalSquare className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight text-white">NexusOps</span>
          </div>
          <button
            onClick={onCloseSidebar}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                onClick={() => onSelectView(id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-sky-500/[0.12] text-sky-300'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </span>
                {id === 'ssh' && (
                  <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-md bg-white/5 text-slate-400">
                    {sshCount}
                  </span>
                )}
                {id === 'vps' && (
                  <span className="text-[11px] font-mono px-1.5 py-0.5 rounded-md bg-white/5 text-slate-400">
                    {vpsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/[0.06] space-y-2">
          <button
            onClick={onExportSshConfig}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition"
          >
            <FileCode2 className="w-4 h-4 text-sky-400" />
            <span>Export ~/.ssh/config</span>
          </button>
          <div className="p-2.5 rounded-xl bg-canvas/80 border border-white/[0.06] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-200 truncate">{operatorEmail}</div>
              <div className="text-[10px] text-emerald-400 flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-online" />
                <span>Vault Active · AES-256</span>
              </div>
            </div>
            <button
              onClick={onLockVault}
              title="Lock Vault"
              className="p-2 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 transition"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (Phones only) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 glass border-t border-white/10 px-2 pt-1.5 pb-safe flex items-center justify-around"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map(({ id, mobileLabel, icon: Icon }) => {
          const active = activeView === id;
          return (
            <button
              key={id}
              onClick={() => onSelectView(id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-medium transition ${
                active ? 'text-sky-400' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
