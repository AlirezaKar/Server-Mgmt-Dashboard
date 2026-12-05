import React, { useEffect, useState } from 'react';
import {
  Activity,
  Camera,
  Copy,
  Eye,
  EyeOff,
  Pencil,
  Power,
  RotateCw,
  Star,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { InspectorSelection, SSHServer, VPSServer } from '../types/vault';
import { buildSshCommand, buildVpsSshCommand, statusPillClass } from '../utils/ssh';

interface InspectorDrawerProps {
  selection: InspectorSelection | null;
  sshServers: SSHServer[];
  vpsServers: VPSServer[];
  onClose: () => void;
  onCopyText: (text: string, label: string) => void;
  onTogglePin: (kind: 'ssh' | 'vps', id: string) => void;
  onOpenTerminal: (kind: 'ssh' | 'vps', id: string) => void;
  onPingSsh: (id: string) => void;
  onEditSsh: (server: SSHServer) => void;
  onDeleteSsh: (server: SSHServer) => void;
  onToggleVpsPower: (id: string) => void;
  onRebootVps: (id: string) => void;
  onSnapshotVps: (id: string) => void;
  onEditVps: (vps: VPSServer) => void;
  onDeleteVps: (vps: VPSServer) => void;
}

export const InspectorDrawer: React.FC<InspectorDrawerProps> = ({
  selection,
  sshServers,
  vpsServers,
  onClose,
  onCopyText,
  onTogglePin,
  onOpenTerminal,
  onPingSsh,
  onEditSsh,
  onDeleteSsh,
  onToggleVpsPower,
  onRebootVps,
  onSnapshotVps,
  onEditVps,
  onDeleteVps,
}) => {
  const [revealSecret, setRevealSecret] = useState(false);

  useEffect(() => {
    setRevealSecret(false);
  }, [selection?.id, selection?.kind]);

  const sshItem =
    selection?.kind === 'ssh'
      ? sshServers.find((x) => x.id === selection.id) || null
      : null;
  const vpsItem =
    selection?.kind === 'vps'
      ? vpsServers.find((x) => x.id === selection.id) || null
      : null;

  const isOpen = Boolean(sshItem || vpsItem);

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
        />
      )}

      <aside
        className={`fixed top-0 right-0 z-50 h-full w-full sm:w-[440px] bg-surface border-l border-white/10 shadow-2xl transform transition-transform duration-200 flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {sshItem && (
          <>
            <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                  SSH · {sshItem.env}
                </div>
                <h3 className="text-base font-bold text-white truncate mt-0.5">
                  {sshItem.name}
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onTogglePin('ssh', sshItem.id)}
                  className={`p-2 rounded-xl hover:bg-white/5 transition ${
                    sshItem.pinned
                      ? 'text-amber-400'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title={sshItem.pinned ? 'Unpin' : 'Pin server'}
                >
                  <Star
                    className={`w-4 h-4 ${sshItem.pinned ? 'fill-amber-400' : ''}`}
                  />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
                  aria-label="Close inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize border ${statusPillClass(
                    sshItem.status
                  )}`}
                >
                  {sshItem.status}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {sshItem.status === 'offline'
                    ? 'Unreachable'
                    : `${sshItem.latency} ms · up ${sshItem.uptime}`}
                </span>
              </div>

              {/* Quick Connect Command */}
              <div className="p-3.5 rounded-2xl bg-canvas border border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Quick Connect Command</span>
                  <button
                    onClick={() =>
                      onCopyText(buildSshCommand(sshItem), 'Copied SSH command')
                    }
                    className="text-sky-400 hover:text-sky-300 font-medium inline-flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                </div>
                <div className="font-mono text-xs text-sky-200 break-all">
                  {buildSshCommand(sshItem)}
                </div>
              </div>

              {/* Connection Details Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span>IPv4 : Port</span>
                    <button
                      onClick={() =>
                        onCopyText(sshItem.ip, `Copied ${sshItem.ip}`)
                      }
                      className="text-slate-400 hover:text-white"
                      title="Copy IPv4"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="font-mono text-white mt-0.5 truncate">
                    {sshItem.ip}:{sshItem.port}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="text-slate-500 text-[11px]">Username</div>
                  <div className="font-mono text-white mt-0.5 truncate">
                    {sshItem.user}
                  </div>
                </div>

                {sshItem.ipv6 && (
                  <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06] col-span-2">
                    <div className="flex items-center justify-between text-slate-500 text-[11px]">
                      <span>IPv6 Address</span>
                      <button
                        onClick={() =>
                          onCopyText(sshItem.ipv6!, `Copied ${sshItem.ipv6}`)
                        }
                        className="text-slate-400 hover:text-white"
                        title="Copy IPv6"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="font-mono text-sky-300 mt-0.5 break-all">
                      {sshItem.ipv6}
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="text-slate-500 text-[11px]">Auth Method</div>
                  <div className="text-slate-200 mt-0.5">{sshItem.authMethod}</div>
                </div>

                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="text-slate-500 text-[11px]">OS</div>
                  <div className="text-slate-200 mt-0.5">{sshItem.os}</div>
                </div>

                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06] col-span-2">
                  <div className="text-slate-500 text-[11px]">
                    Identity Key / Jump Host
                  </div>
                  <div className="font-mono text-slate-300 mt-0.5 break-all">
                    {sshItem.keyPath || 'Default'} · Jump:{' '}
                    {sshItem.bastion || 'Direct'}
                  </div>
                </div>
              </div>

              {/* Optional Masked Secret / Sudo Passphrase */}
              {sshItem.secret && (
                <div className="p-3 rounded-xl bg-canvas/90 border border-amber-500/20 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-amber-300/80 font-medium">
                      Encrypted Credential / Secret
                    </div>
                    <div className="font-mono text-xs text-white mt-0.5 truncate">
                      {revealSecret ? sshItem.secret : '••••••••••••••••'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setRevealSecret((v) => !v)}
                      className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white"
                      title={revealSecret ? 'Hide secret' : 'Reveal secret'}
                    >
                      {revealSecret ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() =>
                        onCopyText(sshItem.secret!, 'Copied credential to clipboard')
                      }
                      className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-amber-300"
                      title="Copy secret"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <details className="rounded-xl bg-canvas/80 border border-white/[0.06] p-3">
                <summary className="cursor-pointer text-xs font-semibold text-slate-200">Monitoring <span className="font-normal text-slate-500">· simulated, not live</span></summary>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
                    <span>CPU</span>
                    <span className="font-mono text-white">{sshItem.cpu}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-sky-400 rounded-full transition-all duration-300"
                      style={{ width: `${sshItem.cpu}%` }}
                    />
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
                    <span>Memory</span>
                    <span className="font-mono text-white">{sshItem.mem}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-indigo-400 rounded-full transition-all duration-300"
                      style={{ width: `${sshItem.mem}%` }}
                    />
                  </div>
                </div>
              </div>

              </details>

              {/* Tags */}
              {sshItem.tags && sshItem.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {sshItem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-[11px] font-mono text-sky-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {sshItem.notes && (
                <div className="p-3.5 rounded-xl bg-canvas/60 border border-white/[0.06] text-xs text-slate-300 leading-relaxed">
                  {sshItem.notes}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => onOpenTerminal('ssh', sshItem.id)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <Terminal className="w-4 h-4" />
                  <span>Open Terminal</span>
                </button>
                <button
                  onClick={() => onPingSsh(sshItem.id)}
                  className="py-2.5 px-3.5 rounded-xl bg-elevated hover:bg-slate-700 text-emerald-300 text-xs font-medium flex items-center gap-1.5 border border-white/10 transition"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Ping</span>
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-white/[0.08] bg-canvas/60 flex items-center justify-between gap-2">
              <button
                onClick={() => onEditSsh(sshItem)}
                className="px-3.5 py-2 rounded-xl bg-elevated hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => onDeleteSsh(sshItem)}
                className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-medium flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </>
        )}

        {vpsItem && (
          <>
            <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400">
                  VPS · {vpsItem.provider}
                </div>
                <h3 className="text-base font-bold text-white truncate mt-0.5">
                  {vpsItem.name}
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onTogglePin('vps', vpsItem.id)}
                  className={`p-2 rounded-xl hover:bg-white/5 transition ${
                    vpsItem.pinned
                      ? 'text-amber-400'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title={vpsItem.pinned ? 'Unpin' : 'Pin VPS'}
                >
                  <Star
                    className={`w-4 h-4 ${vpsItem.pinned ? 'fill-amber-400' : ''}`}
                  />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
                  aria-label="Close inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize border ${statusPillClass(
                    vpsItem.status
                  )}`}
                >
                  {vpsItem.status}
                </span>
                <span className="text-sm font-bold font-mono text-white">
                  ${Number(vpsItem.cost).toFixed(2)}
                  <span className="text-xs font-normal text-slate-400">/mo</span>
                </span>
              </div>

              <details className="rounded-xl bg-canvas/80 border border-white/[0.06] p-3">
                <summary className="cursor-pointer text-xs font-semibold text-slate-200">Monitoring <span className="font-normal text-slate-500">· simulated, not live</span></summary>
              {/* 3-Column Specs */}
              <div className="grid grid-cols-3 gap-2.5 text-center mt-3">
                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="text-[10px] text-slate-500">vCPU</div>
                  <div className="text-sm font-mono font-bold text-white mt-0.5">
                    {vpsItem.cpu}
                  </div>
                  <div className="text-[10px] text-sky-400">{vpsItem.cpuUsage}%</div>
                </div>
                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="text-[10px] text-slate-500">RAM</div>
                  <div className="text-sm font-mono font-bold text-white mt-0.5">
                    {vpsItem.ram}GB
                  </div>
                  <div className="text-[10px] text-indigo-400">{vpsItem.ramUsage}%</div>
                </div>
                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="text-[10px] text-slate-500">Disk</div>
                  <div className="text-sm font-mono font-bold text-white mt-0.5">
                    {vpsItem.disk}GB
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {vpsItem.snapshots} snaps
                  </div>
                </div>
              </div>

              </details>

              {/* Quick SSH Command for VPS */}
              <div className="p-3.5 rounded-2xl bg-canvas border border-white/[0.08] space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Direct SSH Access</span>
                  <button
                    onClick={() =>
                      onCopyText(buildVpsSshCommand(vpsItem), 'Copied VPS SSH command')
                    }
                    className="text-indigo-300 hover:text-indigo-200 font-medium inline-flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                </div>
                <div className="font-mono text-xs text-indigo-200 break-all">
                  {buildVpsSshCommand(vpsItem)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span>Public IPv4</span>
                    <button
                      onClick={() =>
                        onCopyText(vpsItem.ip, `Copied ${vpsItem.ip}`)
                      }
                      className="text-slate-400 hover:text-white"
                      title="Copy IPv4"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="font-mono text-sky-300 mt-0.5 truncate">
                    {vpsItem.ip}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="text-slate-500 text-[11px]">Region</div>
                  <div className="text-slate-200 mt-0.5 truncate">{vpsItem.region}</div>
                </div>

                {vpsItem.ipv6 && (
                  <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06] col-span-2">
                    <div className="flex items-center justify-between text-slate-500 text-[11px]">
                      <span>Public IPv6</span>
                      <button
                        onClick={() =>
                          onCopyText(vpsItem.ipv6!, `Copied ${vpsItem.ipv6}`)
                        }
                        className="text-slate-400 hover:text-white"
                        title="Copy IPv6"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="font-mono text-indigo-300 mt-0.5 break-all">
                      {vpsItem.ipv6}
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="text-slate-500 text-[11px]">OS Image</div>
                  <div className="text-slate-200 mt-0.5">{vpsItem.os}</div>
                </div>

                <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                  <div className="text-slate-500 text-[11px]">Renewal Date</div>
                  <div className="font-mono text-slate-200 mt-0.5">
                    {vpsItem.renewal}
                  </div>
                </div>
              </div>

              {/* Optional Masked Root / Console Secret */}
              {vpsItem.secret && (
                <div className="p-3 rounded-xl bg-canvas/90 border border-amber-500/20 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-amber-300/80 font-medium">
                      Root / Console Secret
                    </div>
                    <div className="font-mono text-xs text-white mt-0.5 truncate">
                      {revealSecret ? vpsItem.secret : '••••••••••••••••'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setRevealSecret((v) => !v)}
                      className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white"
                      title={revealSecret ? 'Hide secret' : 'Reveal secret'}
                    >
                      {revealSecret ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() =>
                        onCopyText(vpsItem.secret!, 'Copied VPS secret to clipboard')
                      }
                      className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-amber-300"
                      title="Copy secret"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Bandwidth Bar */}
              <div className="p-3.5 rounded-xl bg-canvas/80 border border-white/[0.06]">
                <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
                  <span>Monthly Bandwidth</span>
                  <span className="font-mono">
                    {vpsItem.bandwidthUsed} / {vpsItem.bandwidthLimit} TB
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-indigo-400 rounded-full transition-all duration-300"
                    style={{
                      width: `${
                        vpsItem.bandwidthLimit > 0
                          ? Math.min(
                              100,
                              Math.round(
                                (vpsItem.bandwidthUsed / vpsItem.bandwidthLimit) * 100
                              )
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              {/* Tags */}
              {vpsItem.tags && vpsItem.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {vpsItem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[11px] font-mono text-indigo-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {vpsItem.notes && (
                <div className="p-3.5 rounded-xl bg-canvas/60 border border-white/[0.06] text-xs text-slate-300 leading-relaxed">
                  {vpsItem.notes}
                </div>
              )}

              {/* Power & Console Actions */}
              <div className="space-y-2 pt-1">
                <button
                  onClick={() => onOpenTerminal('vps', vpsItem.id)}
                  className="w-full py-2.5 px-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <Terminal className="w-4 h-4" />
                  <span>Open SSH Console</span>
                </button>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => onToggleVpsPower(vpsItem.id)}
                    className={`py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      vpsItem.status === 'running'
                        ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                        : 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{vpsItem.status === 'running' ? 'Stop' : 'Start'}</span>
                  </button>
                  <button
                    onClick={() => onRebootVps(vpsItem.id)}
                    className="py-2.5 rounded-xl bg-elevated hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Reboot</span>
                  </button>
                  <button
                    onClick={() => onSnapshotVps(vpsItem.id)}
                    className="py-2.5 rounded-xl bg-elevated hover:bg-slate-700 text-sky-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Snap</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-white/[0.08] bg-canvas/60 flex items-center justify-between gap-2">
              <button
                onClick={() => onEditVps(vpsItem)}
                className="px-3.5 py-2 rounded-xl bg-elevated hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => onDeleteVps(vpsItem)}
                className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-medium flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
};
