import React from 'react';
import { Copy, Power, Star, Terminal } from 'lucide-react';
import { SSHServer, VPSServer } from '../types/vault';
import { statusDotClass } from '../utils/ssh';

type ServerRowProps =
  | {
      kind: 'ssh';
      item: SSHServer;
      onInspect: (kind: 'ssh', id: string) => void;
      onTogglePin: (kind: 'ssh', id: string) => void;
      onCopyIp: (ip: string) => void;
      onOpenTerminal: (kind: 'ssh', id: string) => void;
    }
  | {
      kind: 'vps';
      item: VPSServer;
      onInspect: (kind: 'vps', id: string) => void;
      onTogglePin: (kind: 'vps', id: string) => void;
      onCopyIp: (ip: string) => void;
      onOpenTerminal: (kind: 'vps', id: string) => void;
      onToggleVpsPower: (id: string) => void;
    };

export const ServerRow: React.FC<ServerRowProps> = (props) => {
  const { kind, item, onInspect, onTogglePin, onCopyIp, onOpenTerminal } = props;
  const isSsh = kind === 'ssh';

  const subtitle = isSsh
    ? `${item.user}@${item.ip}:${item.port}`
    : `${item.ip} · ${item.provider} · ${item.region}`;

  const specTag = isSsh ? item.env : `${item.cpu}vCPU · ${item.ram}GB`;
  const metaRight = isSsh
    ? item.status === 'offline'
      ? 'Offline'
      : `${item.latency} ms`
    : `$${Number(item.cost).toFixed(2)}/mo`;

  const tags = item.tags || [];

  return (
    <div
      onClick={() =>
        isSsh ? onInspect('ssh', item.id) : onInspect('vps', item.id)
      }
      className="row-card rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${statusDotClass(item.status)}`} />
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-white truncate">{item.name}</span>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                isSsh ? 'bg-sky-500/10 text-sky-300' : 'bg-indigo-500/10 text-indigo-300'
              }`}
            >
              {isSsh ? 'SSH' : 'VPS'}
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.05] text-slate-400">
              {specTag}
            </span>
            {tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="hidden lg:inline-block px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-sky-500/[0.06] text-slate-400 border border-white/[0.05]"
              >
                #{tag}
              </span>
            ))}
          </div>
          <div className="text-xs font-mono text-slate-400 truncate mt-0.5">
            {subtitle}
            {item.ipv6 && (
              <span className="hidden xl:inline text-slate-500"> · {item.ipv6}</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <span className="hidden md:inline-block text-xs font-mono text-slate-400 mr-1">
          {metaRight}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (isSsh) onTogglePin('ssh', item.id);
            else onTogglePin('vps', item.id);
          }}
          className={`p-2 rounded-xl hover:bg-white/5 transition ${
            item.pinned ? 'text-amber-400' : 'text-slate-500 hover:text-slate-300'
          }`}
          title={item.pinned ? 'Unpin' : 'Pin to top'}
        >
          <Star className={`w-3.5 h-3.5 ${item.pinned ? 'fill-amber-400' : ''}`} />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onCopyIp(item.ip);
          }}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition"
          title="Copy IP"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>

        {isSsh ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenTerminal('ssh', item.id);
            }}
            className="px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Connect</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenTerminal('vps', item.id);
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-sky-300 hover:bg-sky-500/10 transition"
              title="Open SSH Terminal to VPS"
            >
              <Terminal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                props.onToggleVpsPower(item.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                item.status === 'running'
                  ? 'bg-white/[0.06] hover:bg-rose-500/20 text-slate-200 hover:text-rose-300'
                  : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {item.status === 'running' ? 'Stop' : 'Start'}
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
