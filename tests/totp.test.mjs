import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encodeBase32, decodeBase32, totpAt, verifyTotp, createTotpSecret } from '../src/utils/totp.ts';

test('RFC 6238 SHA-1 test vectors', async () => {
  const secret = encodeBase32(new TextEncoder().encode('12345678901234567890'));
  for (const [seconds, expected] of [[59, '94287082'], [1111111109, '07081804'], [1111111111, '14050471'], [1234567890, '89005924'], [2000000000, '69279037'], [20000000000, '65353130']]) {
    assert.equal(await totpAt(secret, seconds * 1000, 8), expected);
  }
});
test('6-digit codes, clock skew and invalid inputs', async () => {
  const secret = createTotpSecret();
  assert.equal(decodeBase32(secret).length, 20);
  const now = 1710000000000;
  const code = await totpAt(secret, now);
  assert.equal(await verifyTotp(secret, code, now), true);
  assert.equal(await verifyTotp(secret, code, now + 30000), true);
  assert.equal(await verifyTotp(secret, code, now + 60000), false);
  assert.equal(await verifyTotp(secret, 'abc123', now), false);
});
