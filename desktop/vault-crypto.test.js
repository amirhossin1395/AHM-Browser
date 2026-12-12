"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { deriveVaultKey, encryptVaultPayload, decryptVaultPayload } = require("./vault-crypto");

const sample = [{
  id: "00000000-0000-4000-8000-000000000001",
  origin: "https://example.com",
  username: "test-user",
  password: "never-printed-in-test-output",
  createdAt: "2026-01-01T00:00:00.000Z"
}];

test("encrypts and decrypts vault entries with AES-256-GCM", () => {
  const salt = crypto.randomBytes(16);
  const key = deriveVaultKey("a-very-long-master-passphrase", salt);
  const encrypted = encryptVaultPayload(sample, key, salt);
  assert.match(encrypted, /^AHMV1\n/);
  assert.deepEqual(decryptVaultPayload(encrypted, key), sample);
  assert.equal(encrypted.includes(sample[0].password), false);
});

test("rejects short master passwords and invalid salts", () => {
  assert.throws(() => deriveVaultKey("short", crypto.randomBytes(16)));
  assert.throws(() => deriveVaultKey("a-valid-long-password", Buffer.alloc(8)));
});

test("authenticated encryption rejects a wrong key and tampering", () => {
  const salt = crypto.randomBytes(16);
  const key = deriveVaultKey("correct-master-passphrase", salt);
  const wrongKey = deriveVaultKey("different-master-passphrase", salt);
  const encrypted = encryptVaultPayload(sample, key, salt);
  assert.throws(() => decryptVaultPayload(encrypted, wrongKey));
  const changed = encrypted.replace(/.$/, encrypted.endsWith("A") ? "B" : "A");
  assert.throws(() => decryptVaultPayload(changed, key));
});

test("rejects invalid vault structures", () => {
  const salt = crypto.randomBytes(16);
  const key = deriveVaultKey("a-very-long-master-passphrase", salt);
  assert.throws(() => encryptVaultPayload({}, key, salt));
  assert.throws(() => decryptVaultPayload("not-a-vault", key));
});
