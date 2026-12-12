"use strict";

const KNOWN_BRANDS = [
  { label: "google", domain: "google.com" },
  { label: "microsoft", domain: "microsoft.com" },
  { label: "apple", domain: "apple.com" },
  { label: "paypal", domain: "paypal.com" },
  { label: "github", domain: "github.com" },
  { label: "openai", domain: "openai.com" }
];

function levenshteinOneOrLess(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  if (i < a.length || j < b.length) edits++;
  return edits <= 1;
}

function inspectUrl(raw) {
  const findings = [];
  let url;
  try { url = new URL(raw); }
  catch { return { safeToOpen: false, risk: "high", findings: ["نشانی وب معتبر نیست."] }; }

  if (!["https:", "http:"].includes(url.protocol)) {
    return { safeToOpen: false, risk: "high", findings: ["طرح نشانی پشتیبانی نمی‌شود."] };
  }
  if (url.username || url.password) findings.push("نشانی شامل اطلاعات ورود پنهان‌شده است.");
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes(":")) {
    findings.push("نشانی مستقیماً از IP استفاده می‌کند، نه نام دامنه.");
  }
  if (host.startsWith("xn--") || host.split(".").some(label => label.startsWith("xn--"))) {
    findings.push("دامنه دارای نویسه‌های بین‌المللی رمزگذاری‌شده (Punycode) است؛ نام نمایشی را با دقت بررسی کن.");
  }
  if (host.length > 64 || host.split(".").length > 5) {
    findings.push("نام دامنه غیرمعمولاً طولانی یا دارای زیردامنه‌های زیاد است.");
  }
  if (url.port && !["80", "443"].includes(url.port)) {
    findings.push("نشانی از درگاه شبکهٔ غیرمعمول استفاده می‌کند.");
  }
  if (url.protocol === "http:") {
    findings.push("اتصال HTTPS نیست؛ داده‌ها ممکن است رمزگذاری نشوند.");
  }

  const labels = host.split(".");
  const firstLabel = labels[0] || "";
  for (const brand of KNOWN_BRANDS) {
    const official = host === brand.domain || host.endsWith("." + brand.domain);
    if (!official && firstLabel.includes(brand.label)) {
      findings.push("نام دامنه شامل نام تجاری " + brand.label + " است، اما دامنهٔ رسمی آن نیست.");
    } else if (!official && levenshteinOneOrLess(firstLabel, brand.label)) {
      findings.push("نام دامنه به نام تجاری " + brand.label + " بسیار شبیه است.");
    }
  }

  const risk = findings.some(x => x.includes("اطلاعات ورود") || x.includes("بسیار شبیه") || x.includes("نام تجاری"))
    ? "high" : findings.length ? "medium" : "low";
  return { safeToOpen: true, risk, hostname: host, findings };
}

module.exports = { inspectUrl };
