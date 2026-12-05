import { useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, TerminalSquare, User } from 'lucide-react';

interface AuthScreenProps {
  hasVault: boolean;
  onUnlock: (email: string, passphrase: string, code: string) => Promise<string | null>;
  onRegister: (email: string, passphrase: string, demo: boolean) => Promise<string | null>;
  onHardResetVault: () => Promise<void>;
}

export function AuthScreen({ hasVault, onUnlock, onRegister, onHardResetVault }: AuthScreenProps) {
  const [register, setRegister] = useState(!hasVault);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [code, setCode] = useState('');
  const [demo, setDemo] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (register && password.length < 8) { setError('Choose a passphrase of at least 8 characters.'); return; }
    if (register && password !== confirmation) { setError('Passphrases do not match.'); return; }
    if (register && hasVault && !window.confirm('This browser supports one local vault. Registering replaces the existing vault and all its data. Export a backup first if needed. Continue?')) return;
    setSubmitting(true);
    try {
      const message = register ? await onRegister(email.trim(), password, demo) : await onUnlock(email.trim(), password, code.trim());
      if (message) setError(message);
    } catch {
      setError('Unable to access local storage. Please try again.');
    } finally { setSubmitting(false); }
  }

  const input = 'w-full pl-10 pr-11 py-3 rounded-xl bg-canvas/90 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 transition';
  return <div className="min-h-screen ambient-bg flex items-center justify-center p-4 sm:p-6">
    <div className="w-full max-w-md glass rounded-3xl p-6 sm:p-8 shadow-2xl">
      <div className="flex items-center justify-between gap-3 mb-7"><div className="flex items-center gap-3.5"><div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 via-cyan-500 to-indigo-600 flex items-center justify-center"><TerminalSquare className="w-6 h-6 text-white" /></div><div><h1 className="text-xl font-bold text-white">NexusOps</h1><p className="text-xs text-slate-400">Encrypted Local Server Vault</p></div></div><span className="px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono text-emerald-300">AES-256-GCM</span></div>
      <div className="flex p-1 rounded-xl bg-canvas border border-white/5 mb-6" aria-label="Authentication mode"><button type="button" disabled={!hasVault} onClick={() => {setRegister(false);setError(null)}} className={`flex-1 rounded-lg py-2 text-xs font-semibold ${!register?'bg-white/10 text-white':'text-slate-400 disabled:opacity-40'}`}>Unlock vault</button><button type="button" onClick={() => {setRegister(true);setError(null)}} className={`flex-1 rounded-lg py-2 text-xs font-semibold ${register?'bg-white/10 text-white':'text-slate-400'}`}>Create local vault</button></div>
      <h2 className="text-lg font-semibold text-white">{register ? 'Make this space yours' : 'Welcome back'}</h2>
      <p className="text-xs text-slate-400 mt-1 mb-5 leading-relaxed">{register ? 'Create a local vault on this browser. This is not an online account.' : 'Enter your operator email and passphrase to unlock your local vault.'}</p>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-xs font-medium text-slate-300">Operator email<div className="relative mt-1.5"><User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2"/><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="off" className={input}/></div></label>
        <label className="block text-xs font-medium text-slate-300">Master passphrase<div className="relative mt-1.5"><KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2"/><input type={showPass?'text':'password'} required value={password} onChange={e=>setPassword(e.target.value)} placeholder={register?'At least 8 characters':'Enter your passphrase'} autoComplete={register?'new-password':'current-password'} className={input}/><button type="button" onClick={()=>setShowPass(!showPass)} aria-label={showPass?'Hide passphrase':'Show passphrase'} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400">{showPass?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
        {!register && <label className="block text-xs font-medium text-slate-300">Authenticator code <span className="font-normal text-slate-500">(if enabled)</span><input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value)} placeholder="6-digit code" className="w-full mt-1.5 px-4 py-3 rounded-xl bg-canvas/90 border border-white/10 text-sm text-white focus:outline-none focus:border-sky-400"/></label>}
        {register && <><label className="block text-xs font-medium text-slate-300">Confirm passphrase<input type="password" required autoComplete="new-password" value={confirmation} onChange={e=>setConfirmation(e.target.value)} className="w-full mt-1.5 px-4 py-3 rounded-xl bg-canvas/90 border border-white/10 text-sm text-white focus:outline-none focus:border-sky-400"/></label><label className="flex items-start gap-2 text-xs text-slate-300"><input type="checkbox" checked={demo} onChange={e=>setDemo(e.target.checked)} className="mt-0.5 accent-sky-400"/><span>Start with the demo fleet <span className="block mt-1 text-slate-500">Uncheck for an empty vault.</span></span></label><p className="text-xs text-amber-300/90 leading-relaxed">{hasVault ? 'Creating a vault replaces the existing vault on this browser. ' : ''}Your passphrase cannot be recovered.</p></>}
        {error && <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs">{error}</div>}
        <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2"><ShieldCheck size={16}/>{submitting?'Securing vault…':register?'Create vault':'Unlock vault'}</button>
      </form>
      {!register && <div className="mt-6 pt-5 border-t border-white/10 space-y-3"><div className="text-xs text-slate-400 flex items-center justify-between gap-2"><span>Data stays on this browser.</span>{!confirmReset?<button type="button" onClick={()=>setConfirmReset(true)} className="hover:text-rose-300">Reset vault</button>:<span className="flex gap-3"><button onClick={()=>setConfirmReset(false)}>Cancel</button><button className="text-rose-400" onClick={async()=>{try{await onHardResetVault();setConfirmReset(false);setError(null);setRegister(true);setEmail('');setPassword('');setCode('')}catch{setError('Could not reset vault.')}}}>Erase and reset</button></span>}</div>{confirmReset&&<p className="text-xs text-rose-300">This permanently deletes the local vault.</p>}</div>}
    </div>
  </div>;
}
