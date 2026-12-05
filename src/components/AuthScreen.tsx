import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldCheck,
  TerminalSquare,
  User,
} from 'lucide-react';
import { DEFAULT_DEMO_PASSPHRASE } from '../data/demoData';

interface AuthScreenProps {
  defaultEmail: string;
  require2FA: boolean;
  wasLocked: boolean;
  isDemoPassphrase: boolean;
  demoTotp: string;
  onUnlock: (email: string, passphrase: string, totp: string) => Promise<string | null>;
  onHardResetVault: () => Promise<void>;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  defaultEmail,
  require2FA,
  wasLocked,
  isDemoPassphrase,
  demoTotp,
  onUnlock,
  onHardResetVault,
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [totp, setTotp] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const err = await onUnlock(email.trim() || defaultEmail, password, totp.trim());
      if (err) {
        setError(err);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAutoFillDemo = async () => {
    setError(null);
    const fillEmail = email.trim() || defaultEmail;
    const fillPass = DEFAULT_DEMO_PASSPHRASE;
    const fillTotp = require2FA ? demoTotp : '';
    setEmail(fillEmail);
    setPassword(fillPass);
    if (require2FA) setTotp(fillTotp);
    setSubmitting(true);
    try {
      const err = await onUnlock(fillEmail, fillPass, fillTotp);
      if (err) setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md glass rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between gap-3 mb-7">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 via-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
              <TerminalSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">NexusOps</h1>
              <p className="text-xs text-slate-400">Encrypted Local Server Vault</p>
            </div>
          </div>
          <span className="px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono text-emerald-300">
            AES-256-GCM
          </span>
        </div>

        {wasLocked && (
          <div className="mb-5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs flex items-center gap-2.5">
            <Lock className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Vault locked. Enter your passphrase to decrypt and resume.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              Operator
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@nexusops.local"
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-canvas/90 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Master Passphrase
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-password"
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter passphrase to decrypt vault"
                className="w-full pl-10 pr-11 py-3 rounded-2xl bg-canvas/90 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                aria-label="Toggle password visibility"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {require2FA && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="auth-totp"
                  className="block text-xs font-medium text-slate-300"
                >
                  2FA Code
                </label>
                <span className="text-[11px] font-mono text-sky-400">
                  Live: <strong>{demoTotp}</strong>
                </span>
              </div>
              <input
                id="auth-totp"
                type="text"
                maxLength={6}
                inputMode="numeric"
                value={totp}
                onChange={(e) => setTotp(e.target.value)}
                placeholder="000000"
                className="w-full px-4 py-3 rounded-2xl bg-canvas/90 border border-white/10 text-sm font-mono tracking-[0.25em] text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition"
              />
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-sky-500/20 transition flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{submitting ? 'Decrypting Vault...' : 'Unlock Vault'}</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 space-y-3">
          {isDemoPassphrase ? (
            <>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Demo access</span>
                <button
                  type="button"
                  onClick={handleAutoFillDemo}
                  className="text-sky-400 hover:text-sky-300 font-medium"
                >
                  Auto-fill &amp; Sign In &rarr;
                </button>
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-canvas/80 border border-white/5 font-mono text-[11px] text-slate-400 flex flex-wrap justify-between gap-2">
                <span>{defaultEmail}</span>
                <span className="text-slate-200">{DEFAULT_DEMO_PASSPHRASE}</span>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-slate-400">Custom passphrase active</span>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-slate-400 hover:text-rose-300 inline-flex items-center gap-1 transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Forgot? Reset Vault</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setConfirmReset(false);
                      setError(null);
                      await onHardResetVault();
                    }}
                    className="text-rose-400 hover:text-rose-300 font-semibold"
                  >
                    Confirm Reset
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
