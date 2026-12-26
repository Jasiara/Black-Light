import test from 'node:test';
import assert from 'node:assert/strict';
import { codeForStep, findMatchingStep, generateSecret } from './totp.js';

// Test key and times from RFC 6238, appendix B (last six digits of each code).
const SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

test('matches the RFC 6238 codes', () => {
  const expected = {
    59: '287082',
    1111111109: '081804',
    1111111111: '050471',
    1234567890: '005924',
    2000000000: '279037',
    20000000000: '353130',
  };
  for (const [seconds, code] of Object.entries(expected)) {
    assert.equal(codeForStep(SECRET, Math.floor(seconds / 30)), code);
  }
});

test('accepts one step either side and nothing further', () => {
  const now = 1111111111 * 1000;
  const step = Math.floor(1111111111 / 30);
  for (const offset of [-1, 0, 1]) {
    assert.equal(findMatchingStep(SECRET, codeForStep(SECRET, step + offset), now), step + offset);
  }
  for (const offset of [-2, 2]) {
    assert.equal(findMatchingStep(SECRET, codeForStep(SECRET, step + offset), now), null);
  }
});

test('rejects anything that is not six digits', () => {
  for (const code of ['', '12345', '1234567', 'abcdef', '12345\n']) {
    assert.equal(findMatchingStep(SECRET, code), null);
  }
});

test('makes a different 32-character secret each time', () => {
  assert.match(generateSecret(), /^[A-Z2-7]{32}$/);
  assert.notEqual(generateSecret(), generateSecret());
});
