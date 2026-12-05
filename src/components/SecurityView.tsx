import React, { useState } from 'react';
import {
  Braces,
  Download,
  Eraser,
  Lock,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { AuditLogEntry } from '../types/vault';

interface SecurityViewProps {
  require2FA: boolean;
  encryptionMode: string;
  auditLogs: AuditLogEntry[];
  onToggle2FA: () => void;
  onChangePassphrase: (newPass: string) => Promise<void>;
  onExportJson: () => void;
  onExportEncryptedJson: () => void;
  onImportJson: (file: File) => void;
  onOpenTsTypes: () => void;
  onRequestClearVault: () => void;
  onRequestResetDemo: () => void;
  onClearLogs: () => void;
}

const LOG_DOT: Record<string, string> = {
  info: 'bg-sky-400',
  warn: 'bg-amber-400',
  error: 'bg-rose-500',
};

export const SecurityView: React.FC<SecurityViewProps> = ({
  require2FA,
  encryptionMode,
  auditLogs,
  onToggle2FA,
  onChangePassphrase,
  onExportJson,
  onExportEncryptedJson,
  onImportJson,
  onOpenTsTypes,
  onRequestClearVault,
  onRequestResetDemo,
  onClearLogs,
}) => {
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState<string | null>(null);
  const [savingPass, setSavingPass] = useState(false);

  const handlePassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    if (newPass.length < 6) {
      setPassError('Passphrase must be at least 6 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('Passphrases do not match.');
      return;
    }
    setSavingPass(true);
    try {
      await onChangePassphrase(newPass);
      setNewPass('');
      setConfirmPass('');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="panel rounded-2xl p-5 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Vault Security &amp; Portability
              </h3>
              <p className="text-xs text-slate-400">
                Zero-backend local encryption &amp; backups
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono text-emerald-300 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{encryptionMode}</span>
            </span>
          </div>

          <div className="p-3 rounded-xl bg-canvas/70 border border-white/[0.06] text-[11px] text-slate-400 leading-relaxed">
            All SSH servers, VPS records, credentials, and keys are encrypted at rest in{' '}
            <code className="text-sky-300 font-mono">localStorage</code> using Web Crypto{' '}
            <strong className="text-slate-200">PBKDF2-SHA256 (120,000 iterations)</strong> +{' '}
            <strong className="text-slate-200">AES-256-GCM</strong> derived from your Master
            Passphrase.
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-canvas border border-white/[0.06]">
            <div>
              <div className="text-xs font-semibold text-white">Two-factor authentication</div>
              <div className="text-[11px] text-slate-400">Not available in this local-only demo</div>
            </div>
            <button
              type="button"
              onClick={onToggle2FA}
              className={
                require2FA
                  ? 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 transition'
                  : 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-elevated text-slate-300 border border-white/10 transition'
              }
            >
              {require2FA ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <form
            onSubmit={handlePassSubmit}
            className="space-y-3 pt-2 border-t border-white/[0.06]"
          >
            <div className="text-xs font-semibold text-slate-200">
              Change Master Passphrase (Re-encrypts Vault)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="password"
                required
                minLength={6}
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="New passphrase"
                className="px-3 py-2.5 rounded-xl bg-canvas border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
              <input
                type="password"
                required
                minLength={6}
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Confirm passphrase"
                className="px-3 py-2.5 rounded-xl bg-canvas border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>
            {passError && <p className="text-xs text-rose-400">{passError}</p>}
            <button
              type="submit"
              disabled={savingPass}
              className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 text-xs font-semibold transition"
            >
              {savingPass ? 'Re-encrypting...' : 'Save Passphrase'}
            </button>
          </form>

          <div className="pt-3 border-t border-white/[0.06] space-y-2.5">
            <div className="text-xs font-semibold text-slate-300">
              Backup &amp; Developer Tools
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-elevated hover:bg-slate-700 text-slate-200 border border-white/10 transition"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={onExportEncryptedJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-elevated hover:bg-slate-700 text-slate-200 border border-white/10 transition"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Export Encrypted</span>
              </button>
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-elevated hover:bg-slate-700 text-slate-200 border border-white/10 transition cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                <span>Import JSON</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onImportJson(file);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={onOpenTsTypes}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/25 transition"
              >
                <Braces className="w-3.5 h-3.5" />
                <span>TypeScript Types</span>
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.06] space-y-2.5">
            <div className="text-xs font-semibold text-slate-300">Data Reset</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onRequestResetDemo}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-surface hover:bg-elevated text-slate-300 border border-white/10 transition"
              >
                <RotateCcw className="w-3.5 h-3.5 text-sky-400" />
                <span>Reset Demo Fleet</span>
              </button>
              <button
                type="button"
                onClick={onRequestClearVault}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 transition"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Clear Demo Data (Empty Vault)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Audit Log */}
        <div className="panel rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Audit Log</h3>
              <p className="text-xs text-slate-400">Recent vault &amp; server events</p>
            </div>
            <button
              type="button"
              onClick={onClearLogs}
              className="text-xs text-slate-400 hover:text-rose-400 transition"
            >
              Clear
            </button>
          </div>
          <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
            {auditLogs.length === 0 ? (
              <div className="text-xs text-slate-500 py-6 text-center">
                No audit events yet.
              </div>
            ) : (
              auditLogs.map((l) => (
                <div
                  key={l.id}
                  className="p-2.5 rounded-xl bg-canvas border border-white/[0.05] flex items-start gap-2.5 text-xs"
                >
                  <span
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      LOG_DOT[l.type] || LOG_DOT.info
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-slate-200">{l.msg}</div>
                    <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                      {l.time}
                    </div>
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
