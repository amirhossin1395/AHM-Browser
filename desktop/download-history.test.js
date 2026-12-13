"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  sanitizeDownloadRecord,
  normalizeDownloadHistory,
  upsertDownloadHistory
} = require("./download-history");

const record = (id, extra = {}) => ({
  id,
  filename: "../private\\report" + String.fromCharCode(0) + ".pdf",
  receivedBytes: 100, totalBytes: 100,
  savePath: "/downloads/report.pdf",
  updatedAt: "2026-12-13T00:00:00.000Z",
  ...extra
});

test("sanitizes records and stores only approved local metadata", () => {
  const clean = sanitizeDownloadRecord(record("download-0001", {
    sourceUrl: "https://private.example/path?token=secret",
    headers: { authorization: "secret" },
    filename: "../private\\\\report\\u0000.pdf",
    receivedBytes: -5
  }));
  assert.equal(clean.receivedBytes, 0);
  assert.equal(clean.filename, "_private_report_.pdf");
  assert.equal("sourceUrl" in clean, false);
  assert.equal("headers" in clean, false);
});

test("rejects malformed identifiers and non-object records", () => {
  assert.equal(sanitizeDownloadRecord({ id: "x" }), null);
  assert.equal(sanitizeDownloadRecord(null), null);
  assert.equal(sanitizeDownloadRecord([]), null);
});

test("normalizes duplicate entries and enforces the history limit", () => {
  const history = normalizeDownloadHistory([
    record("download-0001", { filename: "old.pdf" }),
    record("download-0001", { filename: "new.pdf" }),
    ...Array.from({ length: 10 }, (_, i) => record("download-" + String(i + 2).padStart(4, "0")))
  ], 4);
  assert.equal(history.length, 4);
  assert.equal(history[0].filename, "old.pdf");
});

test("upsert moves an updated record to the front and preserves other entries", () => {
  const old = record("download-0001");
  const other = record("download-0002");
  const updated = record("download-0001", { state: "progress", receivedBytes: 50 });
  const result = upsertDownloadHistory([old, other], updated);
  assert.equal(result.length, 2);
  assert.equal(result[0].state, "progress");
  assert.equal(result[1].id, "download-0002");
});

test("unknown states become interrupted instead of trusted UI states", () => {
  assert.equal(sanitizeDownloadRecord(record("download-0001", { state: "run-shell" })).state, "interrupted");
});
