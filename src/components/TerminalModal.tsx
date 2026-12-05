import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CommandSnippet, TerminalTarget } from '../types/vault';
import { buildSshCommand, nowTime } from '../utils/ssh';

interface TerminalLine {
  id: string;
  text: string;
  colorClass: string;
}

interface TerminalModalProps {
  target: TerminalTarget | null;
  initialCmd?: string;
  snippets: CommandSnippet[];
  onClose: () => void;
}

export const TerminalModal: React.FC<TerminalModalProps> = ({
  target,
  initialCmd,
  snippets,
  onClose,
}) => {
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const pushLine = (text: string, colorClass = 'text-emerald-300') => {
    setLines((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, text, colorClass },
    ]);
  };

  const executeCommand = (rawCmd: string, currentTarget: TerminalTarget) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;

    setHistory((prev) => [cmd, ...prev.slice(0, 29)]);
    setHistIdx(-1);

    pushLine(`${currentTarget.user}@${currentTarget.name}:~# ${cmd}`, 'text-white');

    if (!currentTarget.online) {
      pushLine('Host is offline or stopped.', 'text-rose-400');
      return;
    }

    const lower = cmd.toLowerCase();
    const ramMb = (currentTarget.ramGb || 8) * 1024;
    const diskGb = currentTarget.diskGb || 160;

    if (lower === 'clear') {
      setLines([]);
      return;
    }
    if (lower === 'exit') {
      onClose();
      return;
    }
    if (lower === 'help') {
      pushLine(
        'Commands: help, whoami, uname -a, uptime, df -h, free -m, ip a, top, docker ps, ps aux, ls, clear, exit',
        'text-sky-300'
      );
      return;
    }
    if (lower === 'whoami') {
      pushLine(currentTarget.user);
      return;
    }
    if (lower.startsWith('uname')) {
      pushLine(`Linux ${currentTarget.name} 6.8.0-45-generic x86_64 GNU/Linux`);
      return;
    }
    if (lower === 'uptime') {
      pushLine(
        ` ${nowTime()} up ${currentTarget.uptime}, 1 user, load average: ${(
          currentTarget.cpu / 25
        ).toFixed(2)}, ${(currentTarget.cpu / 30).toFixed(2)}, ${(
          currentTarget.cpu / 35
        ).toFixed(2)}`
      );
      return;
    }
    if (lower.startsWith('df')) {
      const usedGb = Math.max(8, Math.round(diskGb * 0.39));
      const availGb = Math.max(4, diskGb - usedGb - 6);
      pushLine(
        `Filesystem      Size  Used Avail Use% Mounted on\n/dev/vda1       ${diskGb}G   ${usedGb}G   ${availGb}G  ${Math.round(
          (usedGb / diskGb) * 100
        )}% /`
      );
      return;
    }
    if (lower.startsWith('free')) {
      const used = Math.round((ramMb * currentTarget.mem) / 100);
      pushLine(
        `              total        used        free      shared  buff/cache\nMem:          ${String(
          ramMb
        ).padStart(5)}       ${String(used).padStart(5)}       ${String(
          ramMb - used
        ).padStart(5)}          64         512`
      );
      return;
    }
    if (lower === 'ip a' || lower === 'ip addr') {
      pushLine(`eth0: inet ${currentTarget.ip}/24 scope global dynamic eth0`);
      return;
    }
    if (lower === 'top') {
      pushLine(
        `%Cpu(s): ${currentTarget.cpu}.2 us,  1.4 sy  |  MiB Mem: ${Math.round(
          (ramMb * currentTarget.mem) / 100
        )} used / ${ramMb} total`
      );
      return;
    }
    if (lower === 'docker ps') {
      pushLine(
        'CONTAINER ID   IMAGE                  STATUS          PORTS\n8f3a21c90b12   nginx:1.27-alpine      Up 14 days      0.0.0.0:443->443/tcp\n4d19e08a77c1   redis:7.4-alpine       Up 14 days      127.0.0.1:6379->6379/tcp'
      );
      return;
    }
    if (lower === 'ps aux') {
      pushLine(
        `USER       PID %CPU %MEM COMMAND\nroot         1  0.1  0.4 /sbin/init\n${currentTarget.user.padEnd(
          10
        )} 842  1.8  3.2 /usr/sbin/sshd -D`
      );
      return;
    }
    if (lower.startsWith('ls')) {
      pushLine('docker-compose.yml  .env  nginx/  backups/  deploy.sh');
      return;
    }
    pushLine(`[simulation] Unknown command; nothing was executed: "${cmd}"`, 'text-slate-300');
  };

  useEffect(() => {
    if (!target) return;
    const bootLines: TerminalLine[] = [
      {
        id: 'boot-1',
        text: `SIMULATION ONLY — no network connection. Target: ${target.ip}:${target.port} via ${target.authMethod}...`,
        colorClass: 'text-slate-400',
      },
    ];

    if (!target.online) {
      bootLines.push({
        id: 'boot-offline',
        text: `ssh: connect to host ${target.ip} port ${target.port}: Connection timed out`,
        colorClass: 'text-rose-400',
      });
      setLines(bootLines);
    } else {
      bootLines.push({
        id: 'boot-ok',
        text: `Simulated session for ${target.name} (${target.os}). Type "help" for commands.`,
        colorClass: 'text-sky-300',
      });
      setLines(bootLines);
      if (initialCmd) {
        setTimeout(() => executeCommand(initialCmd, target), 40);
      }
    }

    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, initialCmd]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [lines]);

  if (!target) return null;

  const sshHeaderTitle = buildSshCommand({
    ip: target.ip,
    port: target.port,
    user: target.user,
    keyPath: target.keyPath,
    bastion: target.bastion,
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && history.length > 0) {
      e.preventDefault();
      const next = Math.min(history.length - 1, histIdx + 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-[#04070f] border border-white/15 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
      >
        <div className="px-4 py-3 bg-surface border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <span className="text-xs font-mono text-slate-300 truncate">
              {sshHeaderTitle}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Snippet Runner Bar */}
        {snippets.length > 0 && target.online && (
          <div className="px-4 py-2 bg-canvas/80 border-b border-white/[0.06] flex items-center gap-1.5 overflow-x-auto">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 shrink-0 mr-1">
              Snippets:
            </span>
            {snippets.map((sn) => (
              <button
                key={sn.id}
                type="button"
                onClick={() => executeCommand(sn.cmd, target)}
                className="px-2 py-1 rounded-lg bg-white/[0.05] hover:bg-sky-500/20 text-[11px] font-mono text-slate-300 hover:text-sky-200 shrink-0 transition"
                title={sn.title}
              >
                {sn.cmd}
              </button>
            ))}
          </div>
        )}

        <div
          ref={bodyRef}
          onClick={() => inputRef.current?.focus()}
          className="terminal-output flex-1 p-4 overflow-y-auto text-xs text-emerald-300 space-y-1.5 min-h-[280px]"
        >
          {lines.map((line) => (
            <div key={line.id} className={`whitespace-pre-wrap ${line.colorClass}`}>
              {line.text}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim()) return;
            executeCommand(input, target);
            setInput('');
          }}
          className="px-4 py-3 bg-canvas border-t border-white/10 flex items-center gap-2"
        >
          <span className="text-xs font-mono text-sky-400 shrink-0">
            {target.user}@{target.name}:~#
          </span>
          <input
            ref={inputRef}
            type="text"
            autoComplete="off"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="help, uptime, df -h, free -m, top, docker ps, ip a, clear, exit"
            className="flex-1 bg-transparent text-xs font-mono text-white placeholder-slate-600 focus:outline-none"
          />
        </form>
      </div>
    </div>
  );
};
