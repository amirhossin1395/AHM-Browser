"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { DEFAULT_TRACKERS, parseTrackerList, shouldBlockRequest } = require("./tracker-shield");

test("built-in tracker list blocks exact hosts and subdomains", () => {
  assert(DEFAULT_TRACKERS.has("google-analytics.com"));
  assert([...DEFAULT_TRACKERS].some(domain => domain === "doubleclick.net"));
});

test("parses supported EasyList host rules and ignores exceptions/cosmetic rules", () => {
  const rules = parseTrackerList([
    "! comment",
    "||tracker.example^",
    "||ads.example^$third-party",
    "@@||allow.example^",
    "example.com##.ad",
    "/regex/",
    "||invalid..example^"
  ].join("\n"));
  assert(rules.has("tracker.example"));
  assert(rules.has("ads.example"));
  assert.equal(rules.size, 2);
});

test("blocks only third-party subresource requests", () => {
  const rules = new Set(["tracker.example"]);
  assert.equal(shouldBlockRequest({
    url: "https://cdn.tracker.example/pixel.js",
    initiator: "https://news.example.org",
    resourceType: "script"
  }, rules), true);
  assert.equal(shouldBlockRequest({
    url: "https://tracker.example/pixel.js",
    initiator: "https://tracker.example/article",
    resourceType: "script"
  }, rules), false);
  assert.equal(shouldBlockRequest({
    url: "https://tracker.example/pixel.js",
    initiator: "https://example.org",
    resourceType: "mainFrame"
  }, rules), false);
  assert.equal(shouldBlockRequest({
    url: "https://tracker.example/pixel.js",
    initiator: "https://shop.example.co.uk",
    resourceType: "image"
  }, rules), true);
});

test("does not block same-site sibling subdomains", () => {
  assert.equal(shouldBlockRequest({
    url: "https://cdn.example.com/a.js",
    initiator: "https://shop.example.com",
    resourceType: "script"
  }, new Set(["cdn.example.com"])), false);
});
