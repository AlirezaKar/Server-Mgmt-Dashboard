import { SSHServer, TerminalTarget, VPSServer } from '../types/vault';

export function nowTime(): string {
  return new Date().toTimeString().slice(0, 8);
}

export function statusDotClass(status: string): string {
  if (status === 'online' || status === 'running') return 'bg-emerald-400';
  if (status === 'degraded' || status === 'rebooting') return 'bg-amber-400';
  return 'bg-rose-500';
}

export function statusPillClass(status: string): string {
  if (status === 'online' || status === 'running') {
    return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25';
  }
  if (status === 'degraded' || status === 'rebooting') {
    return 'bg-amber-500/10 text-amber-300 border-amber-500/25';
  }
  return 'bg-rose-500/10 text-rose-300 border-rose-500/25';
}

function formatHostForSsh(host: string): string {
  // Wrap raw IPv6 literals in brackets when building ssh user@[ipv6] if needed,
  // though OpenSSH actually uses user@ipv6 directly (brackets are for scp).
  return host.trim();
}

export function buildSshCommand(s: {
  ip: string;
  port?: number;
  user: string;
  keyPath?: string;
  bastion?: string;
}): string {
  const parts = ['ssh'];
  if (s.keyPath) parts.push(`-i ${s.keyPath}`);
  if (s.bastion) parts.push(`-J ${s.bastion}`);
  if (Number(s.port) && Number(s.port) !== 22) parts.push(`-p ${s.port}`);
  parts.push(`${s.user || 'root'}@${formatHostForSsh(s.ip)}`);
  return parts.join(' ');
}

export function buildVpsSshCommand(v: VPSServer): string {
  const user = v.sshUser || 'root';
  const port = v.sshPort || 22;
  return buildSshCommand({ ip: v.ip, port, user });
}

export function sshServerToTerminalTarget(s: SSHServer): TerminalTarget {
  return {
    id: s.id,
    kind: 'ssh',
    name: s.name,
    ip: s.ip,
    port: s.port || 22,
    user: s.user || 'root',
    authMethod: s.authMethod,
    keyPath: s.keyPath,
    bastion: s.bastion,
    os: s.os || 'Linux',
    online: s.status !== 'offline',
    cpu: s.cpu,
    mem: s.mem,
    ramGb: 8,
    diskGb: 160,
    uptime: s.uptime || '1d 00h',
  };
}

export function vpsServerToTerminalTarget(v: VPSServer): TerminalTarget {
  return {
    id: v.id,
    kind: 'vps',
    name: v.name,
    ip: v.ip,
    port: v.sshPort || 22,
    user: v.sshUser || 'root',
    authMethod: 'SSH Key / VPS Console',
    os: v.os || 'Linux',
    online: v.status === 'running',
    cpu: v.cpuUsage,
    mem: v.ramUsage,
    ramGb: v.ram || 8,
    diskGb: v.disk || 160,
    uptime: v.status === 'running' ? '14d 06h' : '0d 00h',
  };
}

export function generateOpenSshConfig(
  sshServers: SSHServer[],
  vpsServers: VPSServer[] = []
): string {
  const sshBlocks = sshServers.map((s) => {
    const alias = s.name.replace(/\s+/g, '-');
    const lines = [
      `# SSH Server — ${s.env}${s.notes ? ` (${s.notes})` : ''}`,
      `Host ${alias}`,
      `  HostName ${s.ip}`,
      `  User ${s.user}`,
      `  Port ${s.port || 22}`,
    ];
    if (s.keyPath) lines.push(`  IdentityFile ${s.keyPath}`);
    if (s.bastion) lines.push(`  ProxyJump ${s.bastion}`);
    lines.push('  ServerAliveInterval 60');
    return lines.join('\n');
  });

  const vpsBlocks = vpsServers.map((v) => {
    const alias = v.name.replace(/\s+/g, '-');
    const lines = [
      `# VPS (${v.provider} · ${v.region})`,
      `Host ${alias}`,
      `  HostName ${v.ip}`,
      `  User ${v.sshUser || 'root'}`,
      `  Port ${v.sshPort || 22}`,
      '  ServerAliveInterval 60',
    ];
    return lines.join('\n');
  });

  const combined = [...sshBlocks, ...vpsBlocks];
  if (combined.length === 0) {
    return '# No servers configured in NexusOps yet.\n# Add an SSH server or VPS instance to generate ~/.ssh/config entries.';
  }
  return combined.join('\n\n');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function parseTags(raw: string): string[] {
  return raw
    .split(',')
    .map((t) => t.trim())
    .filter((t, idx, arr) => t.length > 0 && arr.indexOf(t) === idx);
}
