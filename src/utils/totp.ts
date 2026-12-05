// RFC 6238 TOTP with SHA-1, 30-second periods and six digits (authenticator app defaults).
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function encodeBase32(bytes: Uint8Array): string {
  let bits = 0, value = 0, result = '';
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) { result += ALPHABET[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits) result += ALPHABET[(value << (5 - bits)) & 31];
  return result;
}

export function decodeBase32(secret: string): Uint8Array {
  const clean = secret.replace(/[\s=]/g, '').toUpperCase();
  if (!clean || !/^[A-Z2-7]+$/.test(clean)) throw new Error('Invalid authenticator secret');
  let bits = 0, value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    value = (value << 5) | ALPHABET.indexOf(char);
    bits += 5;
    if (bits >= 8) { bytes.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(bytes);
}

export function createTotpSecret(): string {
  return encodeBase32(crypto.getRandomValues(new Uint8Array(20)));
}

export async function totpAt(secret: string, timeMs = Date.now(), digits = 6): Promise<string> {
  const counter = BigInt(Math.floor(timeMs / 30000));
  const buffer = new ArrayBuffer(8);
  new DataView(buffer).setBigUint64(0, counter, false);
  const key = await crypto.subtle.importKey('raw', decodeBase32(secret) as BufferSource, {name:'HMAC', hash:'SHA-1'}, false, ['sign']);
  const digest = new Uint8Array(await crypto.subtle.sign('HMAC', key, buffer));
  const offset = digest[digest.length - 1] & 15;
  const number = (((digest[offset] & 127) << 24) | (digest[offset+1] << 16) | (digest[offset+2] << 8) | digest[offset+3]) >>> 0;
  return String(number % 10 ** digits).padStart(digits, '0');
}

export async function verifyTotp(secret: string, code: string, timeMs = Date.now()): Promise<boolean> {
  if (!/^\d{6}$/.test(code)) return false;
  const candidates = await Promise.all([-1, 0, 1].map(step => totpAt(secret, timeMs + step * 30000)));
  return candidates.includes(code);
}
