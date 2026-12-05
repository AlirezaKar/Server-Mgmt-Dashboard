import React, { useState } from 'react';
import { BarChart3, Filter, Plus, Star, Terminal } from 'lucide-react';
import {
  ChartRange,
  DirectoryFilterType,
  SSHServer,
  VPSServer,
} from '../types/vault';
import { statusDotClass } from '../utils/ssh';
import { ServerRow } from './ServerRow';
import { TelemetryChart } from './TelemetryChart';

interface TelemetrySeriesData {
  labels: string[];
  cpu: number[];
  mem: number[];
}

interface OverviewViewProps {
  sshServers: SSHServer[];
  vpsServers: VPSServer[];
  dirFilterType: DirectoryFilterType;
  showTelemetry: boolean;
  chartRange: ChartRange;
  telemetrySeries: Record<ChartRange, TelemetrySeriesData>;
  onChangeDirFilterType: (type: DirectoryFilterType) => void;
  onToggleTelemetry: () => void;
  onChangeChartRange: (range: ChartRange) => void;
  onInspect: (kind: 'ssh' | 'vps', id: string) => void;
  onTogglePin: (kind: 'ssh' | 'vps', id: string) => void;
  onCopyIp: (ip: string) => void;
  onOpenTerminal: (kind: 'ssh' | 'vps', id: string) => void;
  onToggleVpsPower: (id: string) => void;
  onAddSsh: () => void;
  onAddVps: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  sshServers,
  vpsServers,
  dirFilterType,
  showTelemetry,
  chartRange,
  telemetrySeries,
  onChangeDirFilterType,
  onToggleTelemetry,
  onChangeChartRange,
  onInspect,
  onTogglePin,
  onCopyIp,
  onOpenTerminal,
  onToggleVpsPower,
  onAddSsh,
  onAddVps,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const sshOnline = sshServers.filter((s) => s.status === 'online').length;
  const vpsRunning = vpsServers.filter((v) => v.status === 'running').length;
  const totalNodes = sshServers.length + vpsServers.length;
  const healthyNodes = sshOnline + vpsRunning;
  const totalCost = vpsServers.reduce((acc, v) => acc + Number(v.cost || 0), 0);
  const totalVcpu = vpsServers.reduce((acc, v) => acc + Number(v.cpu || 0), 0);

  const kpis = [
    { label: 'Healthy Nodes', val: `${healthyNodes} / ${totalNodes}`, accent: 'text-emerald-400' },
    { label: 'SSH Hosts', val: `${sshServers.length}`, accent: 'text-sky-400' },
    { label: 'VPS Compute', val: `${totalVcpu} vCPU`, accent: 'text-indigo-400' },
    { label: 'Monthly Spend', val: `$${totalCost.toFixed(2)}`, accent: 'text-amber-300' },
  ];

  const pinnedItems: Array<
    | { kind: 'ssh'; item: SSHServer }
    | { kind: 'vps'; item: VPSServer }
  > = [
    ...sshServers.filter((s) => s.pinned).map((item) => ({ kind: 'ssh' as const, item })),
    ...vpsServers.filter((v) => v.pinned).map((item) => ({ kind: 'vps' as const, item })),
  ];

  const q = searchQuery.trim().toLowerCase();

  const filteredSsh =
    dirFilterType === 'all' || dirFilterType === 'ssh'
      ? sshServers.filter((s) => {
          if (!q) return true;
          const hay = `${s.name} ${s.ip} ${s.ipv6 || ''} ${s.user} ${s.env} ${s.os} ${(
            s.tags || []
          ).join(' ')} ${s.notes || ''}`.toLowerCase();
          return hay.includes(q);
        })
      : [];

  const filteredVps =
    dirFilterType === 'all' || dirFilterType === 'vps'
      ? vpsServers.filter((v) => {
          if (!q) return true;
          const hay = `${v.name} ${v.ip} ${v.ipv6 || ''} ${v.provider} ${v.region} ${
            v.os
          } ${(v.tags || []).join(' ')} ${v.notes || ''}`.toLowerCase();
          return hay.includes(q);
        })
      : [];

  const byProvider: Record<string, number> = {};
  vpsServers.forEach((v) => {
    byProvider[v.provider] = (byProvider[v.provider] || 0) + Number(v.cost || 0);
  });
  const sortedProviders = Object.entries(byProvider).sort((a, b) => b[1] - a[1]);

  const activeSeries = telemetrySeries[chartRange] || telemetrySeries['1h'];

  return (
    <section className="space-y-6">
      {/* Calm Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <div key={k.label} className="panel rounded-2xl px-4 py-3.5">
            <div className="text-[11px] font-medium text-slate-400">{k.label}</div>
            <div className={`text-xl font-bold font-mono mt-1 ${k.accent}`}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Pinned / Starred Servers */}
      {pinnedItems.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Pinned Quick Access
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">Click any server to inspect</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pinnedItems.map(({ kind, item }) => (
              <div
                key={`${kind}-${item.id}`}
                onClick={() => onInspect(kind, item.id)}
                className="row-card rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${statusDotClass(item.status)}`}
                    />
                    <span className="text-sm font-semibold text-white truncate">
                      {item.name}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-slate-400 truncate mt-1">
                    {item.ip}
                  </div>
                </div>
                {kind === 'ssh' ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenTerminal('ssh', item.id);
                    }}
                    className="p-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 shrink-0"
                    title="Open Terminal"
                  >
                    <Terminal className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] font-mono text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded-lg">
                      {item.provider}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenTerminal('vps', item.id);
                      }}
                      className="p-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300"
                      title="Open VPS SSH Terminal"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unified Fast Server Directory */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-surface border border-white/[0.06] w-fit">
            {(
              [
                { id: 'all', label: 'All Nodes' },
                { id: 'ssh', label: 'SSH' },
                { id: 'vps', label: 'VPS' },
              ] as const
            ).map((tab) => {
              const active = dirFilterType === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onChangeDirFilterType(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    active ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 flex-1 sm:max-w-xs">
            <div className="relative flex-1">
              <Filter className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by name, IP, tag..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-surface border border-white/[0.07] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>
            <button
              onClick={onToggleTelemetry}
              className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 shrink-0 transition ${
                showTelemetry
                  ? 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                  : 'bg-surface hover:bg-elevated border-white/[0.07] text-slate-300'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Telemetry</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {filteredSsh.length === 0 && filteredVps.length === 0 ? (
            totalNodes === 0 ? (
              <div className="panel rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm font-medium text-slate-200">Your server vault is empty</p>
                <p className="text-xs text-slate-400">
                  Add your first SSH host or cloud VPS instance to start managing your fleet.
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    onClick={onAddSsh}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add SSH Server</span>
                  </button>
                  <button
                    onClick={onAddVps}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-500 hover:bg-indigo-400 text-white transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add VPS Instance</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="panel rounded-2xl p-8 text-center text-xs text-slate-400">
                No servers match your filter.
              </div>
            )
          ) : (
            <>
              {filteredSsh.map((s) => (
                <ServerRow
                  key={s.id}
                  kind="ssh"
                  item={s}
                  onInspect={onInspect}
                  onTogglePin={onTogglePin}
                  onCopyIp={onCopyIp}
                  onOpenTerminal={onOpenTerminal}
                />
              ))}
              {filteredVps.map((v) => (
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
              ))}
            </>
          )}
        </div>
      </div>

      {/* Clean Collapsible Telemetry & Cost Panel */}
      {showTelemetry && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
          <div className="lg:col-span-2 panel rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Fleet CPU &amp; Memory</h3>
                <p className="text-xs text-slate-400">
                  Live simulated utilization across active nodes
                </p>
              </div>
              <div className="flex items-center gap-1 bg-canvas p-1 rounded-lg border border-white/[0.06]">
                {(['1h', '6h', '24h'] as const).map((r) => {
                  const active = chartRange === r;
                  return (
                    <button
                      key={r}
                      onClick={() => onChangeChartRange(r)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium uppercase transition ${
                        active
                          ? 'bg-sky-500/20 text-sky-300'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>
            <TelemetryChart
              labels={activeSeries.labels}
              cpuData={activeSeries.cpu}
              memData={activeSeries.mem}
            />
          </div>

          <div className="panel rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white mb-1">Cloud Spend</h3>
              <p className="text-xs text-slate-400 mb-4">Monthly VPS cost by vendor</p>
              <div className="space-y-3">
                {sortedProviders.length === 0 ? (
                  <p className="text-xs text-slate-500">No VPS instances tracked yet.</p>
                ) : (
                  sortedProviders.map(([prov, cost]) => {
                    const pct = totalCost > 0 ? Math.round((cost / totalCost) * 100) : 0;
                    return (
                      <div key={prov}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-200">{prov}</span>
                          <span className="font-mono text-slate-400">${cost.toFixed(2)}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-sky-400 to-indigo-500 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between">
              <span className="text-xs text-slate-400">Monthly Total</span>
              <span className="text-base font-bold font-mono text-white">
                ${totalCost.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
