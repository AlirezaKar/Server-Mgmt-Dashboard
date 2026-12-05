import React from 'react';
import { Copy, KeyRound, Plus, Sparkles, Trash2 } from 'lucide-react';
import { CommandSnippet, SSHKeyItem } from '../types/vault';

interface KeysSnippetsViewProps {
  sshKeys: SSHKeyItem[];
  snippets: CommandSnippet[];
  onGenerateKey: () => void;
  onOpenImportKey: () => void;
  onCopyPubKey: (key: SSHKeyItem) => void;
  onDeleteKey: (key: SSHKeyItem) => void;
  onOpenAddSnippet: () => void;
  onCopySnippet: (snippet: CommandSnippet) => void;
  onRunSnippet: (snippet: CommandSnippet) => void;
  onDeleteSnippet: (snippet: CommandSnippet) => void;
}

export const KeysSnippetsView: React.FC<KeysSnippetsViewProps> = ({
  sshKeys,
  snippets,
  onGenerateKey,
  onOpenImportKey,
  onCopyPubKey,
  onDeleteKey,
  onOpenAddSnippet,
  onCopySnippet,
  onRunSnippet,
  onDeleteSnippet,
}) => {
  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* SSH Key Vault */}
        <div className="panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">SSH Key Vault</h3>
              <p className="text-xs text-slate-400">Public keys &amp; fingerprints</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenImportKey}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-elevated hover:bg-slate-700 text-slate-200 border border-white/10 transition"
              >
                <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                <span>Import Key</span>
              </button>
              <button
                onClick={onGenerateKey}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate Ed25519</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {sshKeys.length === 0 ? (
              <div className="p-6 rounded-xl bg-canvas/60 border border-white/[0.05] text-center text-xs text-slate-500">
                No SSH keys stored yet. Generate an Ed25519 key or import your public key.
              </div>
            ) : (
              sshKeys.map((k) => (
                <div
                  key={k.id}
                  className="p-3.5 rounded-xl bg-canvas border border-white/[0.06] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold font-mono text-white truncate">
                        {k.name}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300">
                        {k.type}
                      </span>
                      <span className="hidden sm:inline text-[10px] font-mono text-slate-500">
                        {k.created}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                      {k.fingerprint}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onCopyPubKey(k)}
                      className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white"
                      title="Copy Public Key"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteKey(k)}
                      className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-400"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Command Snippets */}
        <div className="panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Command Snippets</h3>
              <p className="text-xs text-slate-400">Copy or run on any active host</p>
            </div>
            <button
              onClick={onOpenAddSnippet}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-elevated hover:bg-slate-700 text-slate-200 border border-white/10 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
          </div>

          <div className="space-y-2">
            {snippets.length === 0 ? (
              <div className="p-6 rounded-xl bg-canvas/60 border border-white/[0.05] text-center text-xs text-slate-500">
                No command snippets saved yet.
              </div>
            ) : (
              snippets.map((sn) => (
                <div
                  key={sn.id}
                  className="p-3 rounded-xl bg-canvas border border-white/[0.06] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-white">{sn.title}</div>
                    <div className="text-[11px] font-mono text-emerald-300 truncate mt-0.5">
                      $ {sn.cmd}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onCopySnippet(sn)}
                      className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white"
                      title="Copy Command"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onRunSnippet(sn)}
                      className="px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 text-xs font-semibold"
                    >
                      Run
                    </button>
                    <button
                      onClick={() => onDeleteSnippet(sn)}
                      className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-500 hover:text-rose-400"
                      title="Delete Snippet"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
