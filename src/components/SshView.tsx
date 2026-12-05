import React, { useMemo, useState } from 'react';
import { Activity, Plus, Search } from 'lucide-react';
import { PRESET_ENVIRONMENTS, SSHServer } from '../types/vault';
import { ServerRow } from './ServerRow';

interface SshViewProps {
  sshServers: SSHServer[];
  onInspect: (kind: 'ssh', id: string) => void;
  onTogglePin: (kind: 'ssh', id: string) => void;
  onCopyIp: (ip: string) => void;
  onOpenTerminal: (kind: 'ssh', id: string) => void;
  onPingAll: () => void;
  onAddSsh: () => void;
}

export const SshView: React.FC<SshViewProps> = ({
  sshServers,
  onInspect,
  onTogglePin,
  onCopyIp,
  onOpenTerminal,
  onPingAll,
  onAddSsh,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [envFilter, setEnvFilter] = useState('all');

  const envOptions = useMemo(() => {
    const set = new Set<string>(PRESET_ENVIRONMENTS);
    sshServers.forEach((s) => {
      if (s.env) set.add(s.env);
    });
    return Array.from(set);
  }, [sshServers]);

  const q = search.trim().toLowerCase();
  const filtered = sshServers.filter((s) => {
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    if (envFilter !== 'all' && s.env !== envFilter) return false;
    if (
      q &&
      !`${s.name} ${s.ip} ${s.ipv6 || ''} ${s.user} ${s.env} ${s.os} ${(
        s.tags || []
      ).join(' ')} ${s.notes || ''}`
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[180px] max-w-sm">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SSH hosts, IPs, users, tags..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-surface border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-sky-400"
          >
            <option value="all">All Status</option>
            <option value="online">Online</option>
            <option value="degraded">Degraded</option>
            <option value="offline">Offline</option>
          </select>
          <select
            value={envFilter}
            onChange={(e) => setEnvFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-surface border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-sky-400"
          >
            <option value="all">All Envs</option>
            {envOptions.map((env) => (
              <option key={env} value={env}>
                {env}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onPingAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-surface hover:bg-elevated text-slate-200 border border-white/[0.08] transition"
          >
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ping All</span>
          </button>
          <button
            onClick={onAddSsh}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 transition"
          >
            <Plus className="w-4 h-4" />
            <span>New SSH</span>
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="panel rounded-2xl p-8 text-center text-xs text-slate-400">
            No SSH servers match your filter.
          </div>
        ) : (
          filtered.map((s) => (
            <ServerRow
              key={s.id}
              kind="ssh"
              item={s}
              onInspect={onInspect}
              onTogglePin={onTogglePin}
              onCopyIp={onCopyIp}
              onOpenTerminal={onOpenTerminal}
            />
          ))
        )}
      </div>
    </section>
  );
};
