import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { PRESET_PROVIDERS, VPSServer } from '../types/vault';
import { ServerRow } from './ServerRow';

interface VpsViewProps {
  vpsServers: VPSServer[];
  onInspect: (kind: 'vps', id: string) => void;
  onTogglePin: (kind: 'vps', id: string) => void;
  onCopyIp: (ip: string) => void;
  onOpenTerminal: (kind: 'vps', id: string) => void;
  onToggleVpsPower: (id: string) => void;
  onAddVps: () => void;
}

export const VpsView: React.FC<VpsViewProps> = ({
  vpsServers,
  onInspect,
  onTogglePin,
  onCopyIp,
  onOpenTerminal,
  onToggleVpsPower,
  onAddVps,
}) => {
  const [search, setSearch] = useState('');
  const [providerFilter, setProviderFilter] = useState('all');

  const providerOptions = useMemo(() => {
    const set = new Set<string>(PRESET_PROVIDERS);
    vpsServers.forEach((v) => {
      if (v.provider) set.add(v.provider);
    });
    return Array.from(set);
  }, [vpsServers]);

  const totalVcpu = vpsServers.reduce((a, v) => a + Number(v.cpu || 0), 0);
  const totalRam = vpsServers.reduce((a, v) => a + Number(v.ram || 0), 0);
  const totalDisk = vpsServers.reduce((a, v) => a + Number(v.disk || 0), 0);
  const totalCost = vpsServers.reduce((a, v) => a + Number(v.cost || 0), 0);

  const summaryItems = [
    { label: 'vCPU Pool', val: `${totalVcpu} Cores` },
    { label: 'Memory', val: `${totalRam} GB` },
    { label: 'Storage', val: `${totalDisk} GB` },
    { label: 'Monthly', val: `$${totalCost.toFixed(2)}` },
  ];

  const q = search.trim().toLowerCase();
  const filtered = vpsServers.filter((v) => {
    if (providerFilter !== 'all' && v.provider !== providerFilter) return false;
    if (
      q &&
      !`${v.name} ${v.ip} ${v.ipv6 || ''} ${v.provider} ${v.region} ${v.os} ${(
        v.tags || []
      ).join(' ')} ${v.notes || ''}`
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {summaryItems.map((x) => (
          <div key={x.label} className="panel rounded-2xl px-4 py-3">
            <div className="text-[11px] text-slate-400">{x.label}</div>
            <div className="text-base font-bold font-mono text-white mt-0.5">{x.val}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[180px] max-w-sm">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search VPS, IP, region, tags..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400"
            />
          </div>
          <select
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-surface border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-indigo-400"
          >
            <option value="all">All Providers</option>
            {providerOptions.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onAddVps}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-500 hover:bg-indigo-400 text-white transition"
        >
          <Plus className="w-4 h-4" />
          <span>New VPS</span>
        </button>
      </div>

      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="panel rounded-2xl p-8 text-center text-xs text-slate-400">
            No VPS instances match your filter.
          </div>
        ) : (
          filtered.map((v) => (
            <ServerRow
              key={v.id}
              kind="vps"
              item={v}
              onInspect={onInspect}
              onTogglePin={onTogglePin}
              onCopyIp={onCopyIp}
              onOpenTerminal={onOpenTerminal}
              onToggleVpsPower={onToggleVpsPower}
            />
          ))
        )}
      </div>
    </section>
  );
};
