"use strict";

const STATES = new Set(["awaiting-destination", "progress", "completed", "interrupted", "cancelled"]);

function sanitizeDownloadRecord(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const id = typeof input.id === "string" ? input.id : "";
  if (!/^[a-zA-Z0-9-]{8,80}$/.test(id)) return null;

  const filename = typeof input.filename === "string"
    ? input.filename.replace(/[<>:"|?*\/\x00-\x1F]/g, "_").replaceAll("\\", "_").replace(/^\.+/, "").slice(0, 160)
    : "download";
  const state = STATES.has(input.state) ? input.state : "interrupted";
  const number = value => Number.isFinite(value) && value >= 0
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.floor(value))
    : 0;
  const updatedAt = typeof input.updatedAt === "string" && Number.isFinite(Date.parse(input.updatedAt))
    ? new Date(input.updatedAt).toISOString()
    : new Date(0).toISOString();

  return {
    id,
    filename: filename || "download",
    state,
    receivedBytes: number(input.receivedBytes),
    totalBytes: number(input.totalBytes),
    savePath: typeof input.savePath === "string" ? input.savePath.slice(0, 4096) : "",
    updatedAt
  };
}

function normalizeDownloadHistory(input, limit = 100) {
  if (!Array.isArray(input)) return [];
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(500, Math.floor(limit))) : 100;
  const seen = new Set();
  const result = [];
  for (const raw of input) {
    const record = sanitizeDownloadRecord(raw);
    if (!record || seen.has(record.id)) continue;
    seen.add(record.id);
    result.push(record);
    if (result.length >= safeLimit) break;
  }
  return result;
}

function upsertDownloadHistory(history, input, limit = 100) {
  const record = sanitizeDownloadRecord(input);
  if (!record) return normalizeDownloadHistory(history, limit);
  const previous = Array.isArray(history) ? history : [];
  return normalizeDownloadHistory([record, ...previous.filter(item => item && item.id !== record.id)], limit);
}

module.exports = { sanitizeDownloadRecord, normalizeDownloadHistory, upsertDownloadHistory };
