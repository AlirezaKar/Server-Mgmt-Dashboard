import { EncryptedVaultEnvelope, VaultPayload } from '../types/vault';
import {
  createDemoVaultPayload,
  DEFAULT_DEMO_EMAIL,
  DEFAULT_DEMO_PASSPHRASE,
  STORAGE_KEY,
} from '../data/demoData';

const PBKDF2_ITERATIONS = 120_000;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array,
  iterations: number
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVault(
  payload: VaultPayload,
  passphrase: string,
  meta: {
    email: string;
    require2FA: boolean;
    isDemoPassphrase?: boolean;
  }
): Promise<EncryptedVaultEnvelope> {
  const plaintextBytes = new TextEncoder().encode(JSON.stringify(payload));

  if (window.crypto && window.crypto.subtle) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveAesKey(passphrase, salt, PBKDF2_ITERATIONS);
    const cipherBuf = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      plaintextBytes as BufferSource
    );

    return {
      version: 2,
      encryption: 'AES-256-GCM',
      kdf: 'PBKDF2-SHA256',
      iterations: PBKDF2_ITERATIONS,
      email: meta.email,
      require2FA: meta.require2FA,
      isDemoPassphrase: meta.isDemoPassphrase,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(cipherBuf)),
      updatedAt: new Date().toISOString(),
    };
  }

  throw new Error('Web Crypto is unavailable. Use HTTPS to access the vault.');
}

export async function decryptVault(
  envelope: EncryptedVaultEnvelope,
  passphrase: string
): Promise<VaultPayload> {
  if (envelope.encryption === 'AES-256-GCM' && window.crypto && window.crypto.subtle) {
    const salt = base64ToBytes(envelope.salt);
    const iv = base64ToBytes(envelope.iv);
    const cipherBytes = base64ToBytes(envelope.ciphertext);
    const key = await deriveAesKey(
      passphrase,
      salt,
      envelope.iterations || PBKDF2_ITERATIONS
    );

    try {
      const plainBuf = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv as BufferSource },
        key,
        cipherBytes as BufferSource
      );
      const decoded = new TextDecoder().decode(plainBuf);
      return normalizePayload(JSON.parse(decoded));
    } catch {
      throw new Error('Invalid passphrase — AES-GCM decryption failed.');
    }
  }

  throw new Error('Unsupported encryption or Web Crypto unavailable.');
}

export function normalizePayload(raw: Partial<VaultPayload> | null | undefined): VaultPayload {
  return {
    sshServers: Array.isArray(raw?.sshServers) ? raw.sshServers : [],
    vpsServers: Array.isArray(raw?.vpsServers) ? raw.vpsServers : [],
    sshKeys: Array.isArray(raw?.sshKeys) ? raw.sshKeys : [],
    snippets: Array.isArray(raw?.snippets) ? raw.snippets : [],
    auditLogs: Array.isArray(raw?.auditLogs) ? raw.auditLogs : [],
  };
}

export function loadStoredEnvelope(): EncryptedVaultEnvelope | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EncryptedVaultEnvelope;
    if (parsed && parsed.version === 2 && typeof parsed.ciphertext === 'string') {
      return parsed;
    }
  } catch {
    // Ignore corrupted storage
  }
  return null;
}

export function saveEnvelope(envelope: EncryptedVaultEnvelope): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
}

export async function ensureInitialVaultEnvelope(): Promise<EncryptedVaultEnvelope> {
  const existing = loadStoredEnvelope();
  if (existing) return existing;

  const initialPayload = createDemoVaultPayload();
  const envelope = await encryptVault(initialPayload, DEFAULT_DEMO_PASSPHRASE, {
    email: DEFAULT_DEMO_EMAIL,
    require2FA: false,
    isDemoPassphrase: true,
  });
  saveEnvelope(envelope);
  return envelope;
}
