"use strict";

const DEFAULT_TRACKERS = new Set([
  "doubleclick.net", "googlesyndication.com", "google-analytics.com",
  "googletagmanager.com", "adservice.google.com", "connect.facebook.net",
  "scorecardresearch.com", "quantserve.com", "hotjar.com", "clarity.ms",
  "segment.io", "segment.com", "mixpanel.com", "amplitude.com",
  "taboola.com", "outbrain.com", "criteo.com", "adsrvr.org", "adnxs.com",
  "bat.bing.com", "analytics.twitter.com", "static.ads-twitter.com",
  "snap.licdn.com", "px.ads.linkedin.com", "s.yimg.com"
]);

const EASYPRIVACY_URL =
  "https://raw.githubusercontent.com/easylist/easylist/master/easyprivacy/easyprivacy_general.txt";

function normalizeHost(host) {
  return String(host || "").toLowerCase().replace(/^\.+|\.+$/g, "");
}

function parseTrackerList(text, maxRules = 100000) {
  if (typeof text !== "string" || text.length > 5 * 1024 * 1024) {
    throw new Error("فهرست ضدردیابی معتبر نیست یا بیش از حد بزرگ است.");
  }
  const domains = new Set();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("!") || line.startsWith("#") || line.startsWith("@@")) continue;
    // Deliberately support only anchored host rules. Cosmetic, regex, and
    // exception rules are ignored instead of being interpreted incorrectly.
    const match = line.match(/^\|\|([a-z0-9.-]+)\^(?:\$[^\s]*)?$/i);
    if (!match) continue;
    const host = normalizeHost(match[1]);
    if (host.length > 253 || host.includes("..") || !host.includes(".")) continue;
    if (host.split(".").some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) continue;
    domains.add(host);
    if (domains.size > maxRules) throw new Error("تعداد قوانین فهرست بیش از حد مجاز است.");
  }
  return domains;
}

function isDomainOrSubdomain(host, rule) {
  return host === rule || host.endsWith("." + rule);
}

const MULTI_LABEL_SUFFIXES = new Set([
  "co.uk", "org.uk", "ac.uk", "com.au", "net.au", "org.au",
  "co.nz", "com.br", "com.cn", "com.sg", "co.jp", "co.in"
]);

function siteKey(host) {
  const labels = normalizeHost(host).split(".");
  if (labels.length < 2) return labels[0] || "";
  const suffix2 = labels.slice(-2).join(".");
  const count = MULTI_LABEL_SUFFIXES.has(suffix2) ? 3 : 2;
  return labels.slice(-count).join(".");
}

function shouldBlockRequest(details, domains) {
  if (!details || !domains || !(domains instanceof Set)) return false;
  if (details.resourceType === "mainFrame") return false;
  let target, source;
  try { target = new URL(details.url); } catch { return false; }
  if (target.protocol !== "https:" && target.protocol !== "http:") return false;
  try {
    source = new URL(details.initiator || details.referrer || "");
  } catch { return false; }
  if (source.protocol !== "https:" && source.protocol !== "http:") return false;
  const host = normalizeHost(target.hostname);
  const initiator = normalizeHost(source.hostname);
  if (!host || !initiator || siteKey(host) === siteKey(initiator)) return false;
  for (const rule of domains) {
    if (isDomainOrSubdomain(host, rule)) return true;
  }
  return false;
}

module.exports = {
  DEFAULT_TRACKERS,
  EASYPRIVACY_URL,
  normalizeHost,
  parseTrackerList,
  shouldBlockRequest
};
