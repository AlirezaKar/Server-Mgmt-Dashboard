import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileCode2, Lock, Plus, Search, Terminal } from 'lucide-react';
import { CommandSnippet, SSHServer, VPSServer } from '../types/vault';
import { statusDotClass } from '../utils/ssh';

interface CommandPaletteModalProps {
  open: boolean;
  sshServers: SSHServer[];
  vpsServers: VPSServer[];
  snippets: CommandSnippet[];
  onClose: () => void;
  onInspect: (kind: 'ssh' | 'vps', id: string) => void;
  onOpenTerminal: (kind: 'ssh' | 'vps', id: string) => void;
  onRunSnippet: (snippet: CommandSnippet) => void;
  onAddSsh: () => void;
  onAddVps: () => void;
  onExportSshConfig: () => void;
  onLockVault: () => void;
}

type PaletteEntry =
  | {
      entryType: 'server';
      kind: 'ssh' | 'vps';
      id: string;
      title: string;
      sub: string;
      status: string;
    }
  | {
      entryType: 'snippet';
      snippet: CommandSnippet;
    }
  | {
      entryType: 'action';
      id: string;
      title: string;
      sub: string;
      run: () => void;
      icon: React.FC<{ className?: string }>;
    };

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  sshServers,
  vpsServers,
  snippets,
  onClose,
  onInspect,
  onOpenTerminal,
  onRunSnippet,
  onAddSsh,
  onAddVps,
  onExportSshConfig,
  onLockVault,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const list: PaletteEntry[] = [];

    sshServers.forEach((s) => {
      const hay = `${s.name} ${s.ip} ${s.ipv6 || ''} ${s.user} ${s.env} ${(
        s.tags || []
      ).join(' ')} ssh`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          entryType: 'server',
          kind: 'ssh',
          id: s.id,
          title: s.name,
          sub: `${s.user}@${s.ip}:${s.port} · ${s.env}`,
          status: s.status,
        });
      }
    });

    vpsServers.forEach((v) => {
      const hay = `${v.name} ${v.ip} ${v.ipv6 || ''} ${v.provider} ${v.region} ${(
        v.tags || []
      ).join(' ')} vps`.toLowerCase();
      if (!q || hay.includes(q)) {
        list.push({
          entryType: 'server',
          kind: 'vps',
          id: v.id,
          title: v.name,
          sub: `${v.ip} · ${v.provider} (${v.region})`,
          status: v.status,
        });
      }
    });

    if (q) {
      snippets.forEach((sn) => {
        if (`${sn.title} ${sn.cmd} snippet`.toLowerCase().includes(q)) {
          list.push({ entryType: 'snippet', snippet: sn });
        }
      });
    }

    const quickActions: Array<{
      id: string;
      title: string;
      sub: string;
      keywords: string;
      icon: React.FC<{ className?: string }>;
      run: () => void;
    }> = [
      {
        id: 'act-add-ssh',
        title: 'Add New SSH Server',
        sub: 'Create a new SSH host entry in the vault',
        keywords: 'add new ssh server host',
        icon: Plus,
        run: () => {
          onClose();
          onAddSsh();
        },
      },
      {
        id: 'act-add-vps',
        title: 'Add New VPS Instance',
        sub: 'Track a cloud VPS instance and monthly cost',
        keywords: 'add new vps cloud instance',
        icon: Plus,
        run: () => {
          onClose();
          onAddVps();
        },
      },
      {
        id: 'act-ssh-config',
        title: 'Export ~/.ssh/config',
        sub: 'Generate OpenSSH client config for all hosts',
        keywords: 'export ssh config openssh',
        icon: FileCode2,
        run: () => {
          onClose();
          onExportSshConfig();
        },
      },
      {
        id: 'act-lock',
        title: 'Lock Encrypted Vault',
        sub: 'Clear decrypted memory and return to passphrase screen',
        keywords: 'lock vault logout security',
        icon: Lock,
        run: () => {
          onClose();
          onLockVault();
        },
      },
    ];

    quickActions.forEach((act) => {
      if (!q || act.keywords.includes(q) || act.title.toLowerCase().includes(q)) {
        list.push({
          entryType: 'action',
          id: act.id,
          title: act.title,
          sub: act.sub,
          run: act.run,
          icon: act.icon,
        });
      }
    });

    return list;
  }, [
    query,
    sshServers,
    vpsServers,
    snippets,
    onClose,
    onAddSsh,
    onAddVps,
    onExportSshConfig,
    onLockVault,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const triggerEntry = (entry: PaletteEntry) => {
    if (entry.entryType === 'server') {
      onClose();
      onInspect(entry.kind, entry.id);
    } else if (entry.entryType === 'snippet') {
      onClose();
      onRunSnippet(entry.snippet);
    } else {
      entry.run();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (entries.length ? (prev + 1) % entries.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        entries.length ? (prev - 1 + entries.length) % entries.length : 0
      );
    } else if (e.key === 'Enter' && entries[activeIndex]) {
      e.preventDefault();
      triggerEntry(entries[activeIndex]);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-start justify-center p-4 sm:pt-20"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl glass rounded-2xl shadow-2xl overflow-hidden border border-white/15"
      >
        <div className="px-4 py-3.5 border-b border-white/10 flex items-center gap-3">
          <Search className="w-4 h-4 text-sky-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type server name, IP, tag, provider, snippet, or command..."
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="text-[11px] font-mono px-2 py-1 rounded-lg bg-white/5 text-slate-400 hover:text-white"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
          {entries.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No matching servers or commands found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            entries.map((entry, idx) => {
              const selected = idx === activeIndex;
              if (entry.entryType === 'server') {
                return (
                  <div
                    key={`${entry.kind}-${entry.id}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => triggerEntry(entry)}
                    className={`px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition ${
                      selected ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${statusDotClass(
                          entry.status
                        )}`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {entry.title}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 truncate">
                          {entry.sub}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-slate-400 uppercase">
                        {entry.kind}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onClose();
                          onOpenTerminal(entry.kind, entry.id);
                        }}
                        className="px-2 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 text-[11px] font-medium inline-flex items-center gap-1"
                      >
                        <Terminal className="w-3 h-3" />
                        <span>SSH</span>
                      </button>
                    </div>
                  </div>
                );
              }

              if (entry.entryType === 'snippet') {
                return (
                  <div
                    key={entry.snippet.id}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => triggerEntry(entry)}
                    className={`px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition ${
                      selected ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {entry.snippet.title}
                      </div>
                      <div className="text-[11px] font-mono text-emerald-300 truncate">
                        $ {entry.snippet.cmd}
                      </div>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 uppercase shrink-0">
                      Run Snippet
                    </span>
                  </div>
                );
              }

              const Icon = entry.icon;
              return (
                <div
                  key={entry.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => triggerEntry(entry)}
                  className={`px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition ${
                    selected ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {entry.title}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {entry.sub}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-slate-400 uppercase shrink-0">
                    Action
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
