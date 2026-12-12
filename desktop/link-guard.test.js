"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { inspectUrl } = require("./link-guard");

test("accepts a normal HTTPS URL without findings", () => {
  const result = inspectUrl("https://www.google.com/search?q=ahm");
  assert.equal(result.safeToOpen, true);
  assert.equal(result.risk, "low");
  assert.deepEqual(result.findings, []);
});

test("warns for a lookalike brand hostname", () => {
  const result = inspectUrl("https://google.example.net/login");
  assert.equal(result.safeToOpen, true);
  assert.equal(result.risk, "high");
  assert.ok(result.findings.some(x => x.includes("دامنه")));
});

test("warns for plain HTTP", () => {
  const result = inspectUrl("http://example.org");
  assert.equal(result.safeToOpen, true);
  assert.equal(result.risk, "medium");
});

test("rejects unsupported schemes", () => {
  const result = inspectUrl("javascript:alert(1)");
  assert.equal(result.safeToOpen, false);
  assert.equal(result.risk, "high");
});

test("warns when URL embeds credentials", () => {
  const result = inspectUrl("https://user:pass@example.org");
  assert.equal(result.safeToOpen, true);
  assert.equal(result.risk, "high");
});
