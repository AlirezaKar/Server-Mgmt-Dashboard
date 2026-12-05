export type ServerStatus = 'online' | 'degraded' | 'offline';
export type VPSStatus = 'running' | 'stopped' | 'rebooting';

export type AuthMethod =
  | 'SSH Key (Ed25519)'
  | 'SSH Key (RSA-4096)'
  | 'Password + 2FA'
  | 'Hardware FIDO2';

export const PRESET_ENVIRONMENTS = [
  'Production',
  'Staging',
  'Database',
  'Bastion',
  'Development',
] as const;

export const PRESET_PROVIDERS = [
  'Hetzner',
  'DigitalOcean',
  'Vultr',
  'AWS Lightsail',
  'Linode',
  'OVHcloud',
] as const;

export type NavView = 'overview' | 'ssh' | 'vps' | 'keys' | 'security';
export type DirectoryFilterType = 'all' | 'ssh' | 'vps';
export type ChartRange = '1h' | '6h' | '24h';

export interface SSHServer {
  id: string;
  pinned?: boolean;
  name: string;
  ip: string;
  ipv6?: string;
  port: number;
  user: string;
  authMethod: AuthMethod;
  keyPath?: string;
  bastion?: string;
  secret?: string;
  os: string;
  env: string;
  tags?: string[];
  status: ServerStatus;
  latency: number;
  cpu: number;
  mem: number;
  uptime: string;
  notes?: string;
}

export interface VPSServer {
  id: string;
  pinned?: boolean;
  name: string;
  provider: string;
  region: string;
  ip: string;
  ipv6?: string;
  sshUser?: string;
  sshPort?: number;
  secret?: string;
  cpu: number;
  ram: number;
  disk: number;
  cost: number;
  renewal: string;
  os: string;
  tags?: string[];
  status: VPSStatus;
  cpuUsage: number;
  ramUsage: number;
  bandwidthUsed: number;
  bandwidthLimit: number;
  snapshots: number;
  notes?: string;
}

export interface SSHKeyItem {
  id: string;
  name: string;
  type: string;
  fingerprint: string;
  pubKey: string;
  created: string;
}

export interface CommandSnippet {
  id: string;
  title: string;
  cmd: string;
}

export type AuditLogType = 'info' | 'warn' | 'error';

export interface AuditLogEntry {
  id: string;
  time: string;
  type: AuditLogType;
  msg: string;
}

export interface VaultPayload {
  totpSecret?: string;
  sshServers: SSHServer[];
  vpsServers: VPSServer[];
  sshKeys: SSHKeyItem[];
  snippets: CommandSnippet[];
  auditLogs: AuditLogEntry[];
}

export interface EncryptedVaultEnvelope {
  version: 2;
  encryption: 'AES-256-GCM' | 'FALLBACK-XOR';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  email: string;
  require2FA: boolean;
  isDemoPassphrase?: boolean;
  salt: string;
  iv: string;
  ciphertext: string;
  updatedAt: string;
}

export interface InspectorSelection {
  kind: 'ssh' | 'vps';
  id: string;
}

export interface TerminalTarget {
  id: string;
  kind: 'ssh' | 'vps';
  name: string;
  ip: string;
  port: number;
  user: string;
  authMethod: string;
  keyPath?: string;
  bastion?: string;
  os: string;
  online: boolean;
  cpu: number;
  mem: number;
  ramGb?: number;
  diskGb?: number;
  uptime: string;
}

export type ToastType = 'success' | 'error' | 'warn' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

export const TS_INTERFACES_CODE = `// NexusOps Client-Side TypeScript Data Model (Zero-Backend, AES-256-GCM Encrypted)
export type ServerStatus = 'online' | 'degraded' | 'offline';
export type VPSStatus = 'running' | 'stopped' | 'rebooting';

export interface SSHServer {
  id: string;
  pinned?: boolean;
  name: string;
  ip: string;
  ipv6?: string;
  port: number;
  user: string;
  authMethod: 'SSH Key (Ed25519)' | 'SSH Key (RSA-4096)' | 'Password + 2FA' | 'Hardware FIDO2';
  keyPath?: string;
  bastion?: string;
  secret?: string;
  os: string;
  env: string;
  tags?: string[];
  status: ServerStatus;
  latency: number;
  cpu: number;
  mem: number;
  uptime: string;
  notes?: string;
}

export interface VPSServer {
  id: string;
  pinned?: boolean;
  name: string;
  provider: string;
  region: string;
  ip: string;
  ipv6?: string;
  sshUser?: string;
  sshPort?: number;
  secret?: string;
  cpu: number;
  ram: number;
  disk: number;
  cost: number;
  renewal: string;
  os: string;
  tags?: string[];
  status: VPSStatus;
  cpuUsage: number;
  ramUsage: number;
  bandwidthUsed: number;
  bandwidthLimit: number;
  snapshots: number;
  notes?: string;
}

export interface EncryptedVaultEnvelope {
  version: 2;
  encryption: 'AES-256-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  email: string;
  require2FA: boolean;
  salt: string;
  iv: string;
  ciphertext: string;
  updatedAt: string;
}`;
