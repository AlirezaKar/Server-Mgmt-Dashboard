import { useState } from 'react';
import { createTotpSecret, verifyTotp } from '../utils/totp';

export function TotpSettings({ enabled, onSave }: { enabled: boolean; onSave: (secret: string | undefined) => Promise<void> }) {
  const [secret, setSecret] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [disabling, setDisabling] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      if (!enabled && !await verifyTotp(secret, code)) { setError('Incorrect code. Check the secret and your device clock.'); return; }
      // The parent verifies the current secret before disabling.
      await onSave(enabled ? code : secret);
      setSecret(''); setCode(''); setDisabling(false);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save authenticator settings.'); }
    finally { setBusy(false); }
  }
  return <div className="p-3.5 rounded-xl bg-canvas border border-white/[0.06] space-y-3">
    <div className="flex items-center justify-between gap-3"><div><div className="text-xs font-semibold text-white">Authenticator unlock check</div><div className="text-[11px] text-slate-400">{enabled?'Enabled for this local vault':'Not configured'}</div></div>{!secret&&!disabling&&<button type="button" className="px-3 py-1.5 rounded-lg bg-elevated text-sky-300 text-xs font-semibold" onClick={()=>{setError('');if(enabled)setDisabling(true);else setSecret(createTotpSecret())}}>{enabled?'Disable':'Set up'}</button>}</div>
    <p className="text-[11px] text-amber-200/80 leading-relaxed">Local-only convenience check, not strong two-factor security: anyone who knows the passphrase and can access the vault file can bypass this check. It does not protect SSH or an online account.</p>
    {(secret||disabling)&&<form onSubmit={submit} className="space-y-3 pt-2 border-t border-white/10">
      {secret&&<><p className="text-xs text-slate-300">In your authenticator app, add an account manually: time-based, SHA-1, 6 digits, 30 seconds. Enter this secret:</p><div className="select-all break-all p-3 rounded-lg bg-slate-900 text-sky-200 font-mono text-sm tracking-wider">{secret}</div><p className="text-[11px] text-slate-400">Store your authenticator recovery information securely. The secret is encrypted with your vault; anyone with the passphrase can extract it.</p></>}
      <label className="block text-xs text-slate-300">{enabled?'Enter a current code to disable':'Enter the current code to verify setup'}<input required pattern="[0-9]{6}" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value)} placeholder="000000" className="block w-full mt-1.5 px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-sm text-white"/></label>
      {error&&<p role="alert" className="text-xs text-rose-300">{error}</p>}
      <div className="flex gap-2"><button disabled={busy} className="px-3 py-2 bg-sky-500 text-slate-950 rounded-lg text-xs font-semibold disabled:opacity-50">{busy?'Saving…':enabled?'Disable check':'Verify and enable'}</button><button type="button" disabled={busy} onClick={()=>{setSecret('');setCode('');setDisabling(false);setError('')}} className="px-3 py-2 text-slate-400 text-xs">Cancel</button></div>
    </form>}
  </div>;
}
