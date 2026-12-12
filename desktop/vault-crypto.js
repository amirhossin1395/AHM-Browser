"use strict";
const crypto = require("node:crypto");

function deriveVaultKey(passphrase, salt) {
  if (typeof passphrase !== "string" || passphrase.length < 12 || passphrase.length > 1024) {
    throw new Error("گذرواژهٔ اصلی باید دست‌کم ۱۲ نویسه داشته باشد.");
  }
  if (!Buffer.isBuffer(salt) || salt.length !== 16) throw new Error("نمک رمزنگاری معتبر نیست.");
  return crypto.scryptSync(passphrase, salt, 32, {
    N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024
  });
}

function encryptVaultPayload(entries, key, salt) {
  if (!Array.isArray(entries) || entries.length > 500) throw new Error("ساختار اطلاعات خزانه معتبر نیست.");
  if (!Buffer.isBuffer(key) || key.length !== 32 || !Buffer.isBuffer(salt) || salt.length !== 16) {
    throw new Error("کلید رمزنگاری خزانه معتبر نیست.");
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(entries), "utf8"), cipher.final()]);
  return "AHMV1\n" + JSON.stringify({
    salt: salt.toString("base64"),
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    data: encrypted.toString("base64")
  });
}

function decryptVaultPayload(raw, key) {
  if (typeof raw !== "string" || !raw.startsWith("AHMV1\n")) throw new Error("قالب خزانه معتبر نیست.");
  if (!Buffer.isBuffer(key) || key.length !== 32) throw new Error("کلید رمزنگاری خزانه معتبر نیست.");
  const envelope = JSON.parse(raw.slice(6));
  const iv = Buffer.from(envelope.iv || "", "base64");
  const tag = Buffer.from(envelope.tag || "", "base64");
  const data = Buffer.from(envelope.data || "", "base64");
  if (iv.length !== 12 || tag.length !== 16 || data.length > 8 * 1024 * 1024) {
    throw new Error("ساختار رمزگذاری خزانه معتبر نیست.");
  }
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  const entries = JSON.parse(plaintext);
  if (!Array.isArray(entries) || entries.length > 500 ||
      entries.some(x => !x || typeof x !== "object" || typeof x.id !== "string" ||
        typeof x.origin !== "string" || typeof x.username !== "string" ||
        typeof x.password !== "string" || typeof x.createdAt !== "string")) {
    throw new Error("ساختار اطلاعات خزانه معتبر نیست.");
  }
  return entries;
}

module.exports = { deriveVaultKey, encryptVaultPayload, decryptVaultPayload };
