// © 2026 AHM Browser
const { app, BrowserWindow, dialog, ipcMain, session, shell, safeStorage, net } = require("electron");
const fs = require("node:fs/promises");
const fsSync = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const QRCode = require("qrcode");
const dns = require("node:dns").promises;
const { pathToFileURL } = require("node:url");
const { spawn } = require("node:child_process");
const readline = require("node:readline");

let mainWindow, browserSession, extensionRoot, extensionRegistryPath, pwaRegistryPath, proxySettingsPath, proxyAuthPath, coreProcess;
let proxyAuth = null;
let proxySettings = { mode: "system", type: "http", host: "", port: 8080, bypass: "" };
let coreSequence = 0;
const corePending = new Map();
const installedExtensions = new Map();
const activeDownloads = new Map();
const inspectedDownloadSessions = new WeakSet();
const privateDownloadRecords = [];
let privateSessionGeneration = 0;
const TRACKER_HOSTS = new Set(["google-analytics.com","googletagmanager.com","doubleclick.net","adservice.google.com","connect.facebook.net","pixel.facebook.com","analytics.tiktok.com","analytics.twitter.com","bat.bing.com","clarity.ms","hotjar.com","static.hotjar.com","segment.io","api.segment.io","mixpanel.com","amplitude.com","scorecardresearch.com","quantserve.com","newrelic.com","nr-data.net","branch.io","appsflyer.com","adjust.com","criteo.com","taboola.com","outbrain.com"]);
function isBlockedTrackerRequest(rawUrl) {
  try { const host = new URL(rawUrl).hostname.toLowerCase(); for (const domain of TRACKER_HOSTS) if (host === domain || host.endsWith("." + domain)) return true; return false; }
  catch { return false; }
}
const appPageUrl = pathToFileURL(path.join(__dirname, "index.html")).href;

function isWebUrl(value) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
  } catch { return value === "about:blank"; }
}
function assertTrustedUi(event) {
  if (!event.senderFrame || event.senderFrame.url !== appPageUrl) throw new Error("درخواست از رابط اصلی AHM Browser ارسال نشده است.");
}
function configureSecurity() {
  const hardenedSessions = new WeakSet();
  const hardenSession = targetSession => {
    if (hardenedSessions.has(targetSession)) return;
    hardenedSessions.add(targetSession);
    targetSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
    targetSession.setPermissionCheckHandler(() => false);
    registerDownloadInspection(targetSession, targetSession.getStoragePath() === null);
    targetSession.webRequest.onBeforeRequest({ urls: ["*://*/*"] }, (details, callback) => {
      callback(isBlockedTrackerRequest(details.url) ? { cancel: true } : {});
    });
  };
  hardenSession(browserSession);
  app.on("session-created", createdSession => hardenSession(createdSession));
  app.on("certificate-error", (event, webContents, url, error, certificate, callback) => {
    // Never bypass certificate verification. Invalid, expired, self-signed,
    // or hostname-mismatched certificates are rejected.
    event.preventDefault();
    callback(false);
    let host = "unknown";
    try { host = new URL(url).hostname; } catch {}
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("ahm:security:certificate-error", { host, error });
    }
  });

  // Permission handlers are attached to every session, including isolated profiles.
  app.on("web-contents-created", (_event, contents) => {
    contents.setWindowOpenHandler(() => ({ action: "deny" }));
    contents.on("will-navigate", (event, url) => {
      if (!(url === appPageUrl || isWebUrl(url))) event.preventDefault();
    });
  });
}
async function hashFileSha256(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fsSync.createReadStream(filePath);
    stream.on("data", chunk => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(hash.digest("hex")));
  });
}
async function inspectExtensionFolder(folder) {
  const root = await fs.realpath(folder);
  if (!(await fs.stat(root)).isDirectory()) throw new Error("مسیر انتخاب‌شده پوشه نیست.");
  let bytes = 0, count = 0;
  const fileHashes = [];
  async function walk(dir, depth = 0) {
    if (depth > 20) throw new Error("ساختار پوشه بیش از حد عمیق است.");
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      count++;
      if (count > 10000) throw new Error("تعداد فایل‌های افزونه بیش از حد مجاز است.");
      const p = path.join(dir, entry.name), st = await fs.lstat(p);
      if (st.isSymbolicLink()) throw new Error("افزونه دارای پیوند نمادین است؛ نصب نشد.");
      if (st.isDirectory()) await walk(p, depth + 1);
      else if (st.isFile()) {
        bytes += st.size;
        if (bytes > 100 * 1024 * 1024) throw new Error("حجم افزونه بیشتر از ۱۰۰ مگابایت است.");
        fileHashes.push({ path: path.relative(root, p).split(path.sep).join("/"), sha256: await hashFileSha256(p) });
      } else throw new Error("نوع فایل پشتیبانی‌نشده است.");
    }
  }
  await walk(root);
  const mp = path.join(root, "manifest.json"), mst = await fs.stat(mp);
  if (!mst.isFile() || mst.size > 1024 * 1024) throw new Error("manifest.json معتبر نیست.");
  let m;
  try { m = JSON.parse(await fs.readFile(mp, "utf8")); } catch { throw new Error("manifest.json قابل خواندن نیست."); }
  if (m.manifest_version !== 3) throw new Error("فقط افزونه‌های Manifest V3 پذیرفته می‌شوند.");
  if (typeof m.name !== "string" || typeof m.version !== "string") throw new Error("نام یا نسخه افزونه مشخص نشده است.");
  const perms = Array.isArray(m.permissions) ? m.permissions.filter(x => typeof x === "string") : [];
  const optional = Array.isArray(m.optional_permissions) ? m.optional_permissions.filter(x => typeof x === "string") : [];
  const hosts = [
    ...(Array.isArray(m.host_permissions) ? m.host_permissions : []),
    ...(Array.isArray(m.content_scripts) ? m.content_scripts.flatMap(x => Array.isArray(x.matches) ? x.matches : []) : [])
  ].filter(x => typeof x === "string");
  const allPermissions = [...new Set([...perms, ...optional])];
  const highRisk = allPermissions.filter(x => ["debugger", "nativeMessaging", "proxy", "management", "webRequestBlocking"].includes(x));
  const broad = hosts.some(x => ["<all_urls>", "*://*/*", "http://*/*", "https://*/*"].includes(x));
  fileHashes.sort((a, b) => a.path.localeCompare(b.path));
  const packageSha256 = crypto.createHash("sha256").update(fileHashes.map(x => x.path + "\\0" + x.sha256).join("\\n")).digest("hex");
  return { root, name: m.name, version: m.version, permissions: [...new Set([...perms, ...optional])], hosts: [...new Set(hosts)], highRisk, broad, filesScanned: fileHashes.length, packageSha256 };
}
async function saveRegistry() {
  const rows = [...installedExtensions.values()].map(x => ({
    id: x.id, name: x.name, version: x.version, path: x.path,
    permissions: x.permissions, hosts: x.hosts, highRisk: x.highRisk, broad: x.broad
  }));
  await fs.writeFile(extensionRegistryPath, JSON.stringify(rows, null, 2), "utf8");
}
function publicItem(x) {
  return { id: x.id, name: x.name, version: x.version, permissions: x.permissions, hosts: x.hosts, highRisk: x.highRisk, broad: x.broad };
}
async function restoreExtensions() {
  let rows = [];
  try { rows = JSON.parse(await fs.readFile(extensionRegistryPath, "utf8")); } catch { return; }
  if (!Array.isArray(rows)) return;
  for (const row of rows) {
    try {
      const resolved = await fs.realpath(row.path);
      if (!resolved.startsWith(extensionRoot + path.sep)) continue;
      const info = await inspectExtensionFolder(resolved);
      const ext = await browserSession.extensions.loadExtension(resolved, { allowFileAccess: false });
      installedExtensions.set(ext.id, {
        id: ext.id, name: info.name, version: info.version, path: resolved,
        permissions: info.permissions, hosts: info.hosts, highRisk: info.highRisk, broad: info.broad
      });
    } catch (error) { console.warn("Extension restore skipped:", error.message); }
  }
  await saveRegistry();
}

async function startGoCore() {
  const executable = process.platform === "win32" ? "ahm-core.exe" : "ahm-core";
  const candidates = [
    path.join(process.resourcesPath || "", "bin", executable),
    path.join(__dirname, "bin", executable)
  ];
  let binary = null;
  for (const candidate of candidates) {
    try { await fs.access(candidate); binary = candidate; break; } catch {}
  }
  if (!binary) {
    console.warn("AHM Go Core binary is not packaged; browser UI will continue without Go services.");
    return false;
  }
  const dataDir = path.join(app.getPath("userData"), "core");
  await fs.mkdir(dataDir, { recursive: true });
  const child = spawn(binary, ["--data-dir", dataDir], {
    stdio: ["pipe", "pipe", "pipe"], windowsHide: true
  });
  coreProcess = child;
  const lines = readline.createInterface({ input: child.stdout });
  lines.on("line", line => {
    let message;
    try { message = JSON.parse(line); } catch { return; }
    const pending = corePending.get(message.id);
    if (!pending) return;
    corePending.delete(message.id);
    if (message.error) pending.reject(new Error(message.error));
    else pending.resolve(message.result);
  });
  child.stderr.on("data", chunk => console.warn("AHM Go Core:", String(chunk).trim()));
  child.on("error", error => {
    for (const pending of corePending.values()) pending.reject(error);
    corePending.clear();
  });
  child.on("exit", (code, signal) => {
    coreProcess = null;
    const reason = new Error("AHM Go Core stopped (" + (signal || code) + ").");
    for (const pending of corePending.values()) pending.reject(reason);
    corePending.clear();
  });
  await new Promise((resolve, reject) => {
    child.once("spawn", resolve);
    child.once("error", reject);
  });
  return true;
}
function requestGoCore(method, params = {}) {
  if (!coreProcess || coreProcess.killed || !coreProcess.stdin.writable) {
    return Promise.reject(new Error("Go services are not available in this build."));
  }
  const id = ++coreSequence;
  const payload = JSON.stringify({ id, method, params });
  if (Buffer.byteLength(payload, "utf8") > 64 * 1024) {
    return Promise.reject(new Error("درخواست هسته بیش از اندازه بزرگ است."));
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (!corePending.has(id)) return;
      corePending.delete(id);
      reject(new Error("پاسخی از سرویس Go دریافت نشد."));
    }, 15000);
    corePending.set(id, {
      resolve: value => { clearTimeout(timer); resolve(value); },
      reject: error => { clearTimeout(timer); reject(error); }
    });
    coreProcess.stdin.write(payload + "\n", error => {
      if (!error) return;
      corePending.delete(id);
      clearTimeout(timer);
      reject(error);
    });
  });
}


function isSecureCredentialStorageAvailable() {
  try { return safeStorage.isEncryptionAvailable() && safeStorage.getSelectedStorageBackend() !== "basic_text"; }
  catch { return false; }
}
function validateProxySettings(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("تنظیمات پروکسی معتبر نیست.");
  const mode = ["system", "direct", "custom"].includes(input.mode) ? input.mode : "system";
  if (mode !== "custom") return { mode, type: "http", host: "", port: 8080, bypass: "" };
  const type = ["http", "https", "socks4", "socks5"].includes(input.type) ? input.type : "";
  const host = typeof input.host === "string" ? input.host.trim() : "";
  const port = Number(input.port);
  if (!type || !host || host.length > 253 || !Number.isInteger(port) || port < 1 || port > 65535 ||
      /[\s/@?#;]/.test(host) || host.includes("://")) throw new Error("نوع، میزبان یا پورت پروکسی معتبر نیست.");
  let parsed;
  try { parsed = new URL(type + "://" + host + ":" + port); } catch { throw new Error("نشانی میزبان پروکسی معتبر نیست."); }
  if (!parsed.hostname || parsed.pathname !== "/" || parsed.username || parsed.password) throw new Error("میزبان پروکسی معتبر نیست.");
  const bypass = typeof input.bypass === "string" ? input.bypass.trim() : "";
  if (bypass.length > 1024 || /[\r\n]/.test(bypass)) throw new Error("فهرست استثناهای پروکسی بیش از حد یا نامعتبر است.");
  return { mode, type, host, port, bypass };
}
async function persistProxySettings() {
  const temp = proxySettingsPath + ".tmp";
  await fs.writeFile(temp, JSON.stringify(proxySettings, null, 2), { mode: 0o600 });
  await fs.rename(temp, proxySettingsPath);
}
async function persistProxyCredentials(username, password) {
  proxyAuth = username && password ? { username, password } : null;
  if (!proxyAuth) { await fs.rm(proxyAuthPath, { force: true }); return false; }
  if (!isSecureCredentialStorageAvailable()) { await fs.rm(proxyAuthPath, { force: true }); return false; }
  const encrypted = safeStorage.encryptString(JSON.stringify(proxyAuth)).toString("base64");
  const temp = proxyAuthPath + ".tmp";
  await fs.writeFile(temp, encrypted, { mode: 0o600 });
  await fs.rename(temp, proxyAuthPath);
  return true;
}
async function restoreProxyCredentials() {
  try {
    if (!isSecureCredentialStorageAvailable()) return;
    const encrypted = await fs.readFile(proxyAuthPath, "utf8");
    const value = JSON.parse(safeStorage.decryptString(Buffer.from(encrypted, "base64")));
    if (value && typeof value.username === "string" && typeof value.password === "string") proxyAuth = value;
  } catch { proxyAuth = null; }
}
async function applyProxySettings(settings) {
  proxySettings = validateProxySettings(settings);
  if (proxySettings.mode === "custom") {
    await browserSession.setProxy({
      proxyRules: proxySettings.type + "://" + proxySettings.host + ":" + proxySettings.port,
      proxyBypassRules: proxySettings.bypass ? proxySettings.bypass.split(/[;,]/).map(x => x.trim()).filter(Boolean).join(";") : ""
    });
  } else await browserSession.setProxy({ mode: proxySettings.mode });
  // Prevent pooled connections from silently continuing through the previous proxy.
  await browserSession.closeAllConnections();
  return { ...proxySettings, authConfigured: !!proxyAuth };
}
function testProxyConnection() {
  return new Promise((resolve, reject) => {
    const request = net.request({ method: "HEAD", url: "https://example.com/", session: browserSession });
    const timer = setTimeout(() => { request.abort(); reject(new Error("مهلت آزمون اتصال پروکسی تمام شد.")); }, 12000);
    request.on("login", (authInfo, callback) => {
      if (authInfo.isProxy && proxyAuth) callback(proxyAuth.username, proxyAuth.password);
      else callback();
    });
    request.on("response", response => { clearTimeout(timer); response.resume(); resolve({ connected: true, statusCode: response.statusCode }); });
    request.on("error", error => { clearTimeout(timer); reject(new Error("اتصال از مسیر پروکسی ناموفق بود: " + error.message)); });
    request.end();
  });
}

function registerExtensionIpc() {

  ipcMain.handle("ahm:tools:qr", async (event, input) => {
    assertTrustedUi(event);
    if (typeof input !== "string" || !input.trim() || input.length > 2000) throw new Error("متن QR باید بین ۱ تا ۲۰۰۰ نویسه باشد.");
    return QRCode.toDataURL(input.trim(), { errorCorrectionLevel: "H", margin: 2, width: 512, color: { dark: "#071426", light: "#FFFFFF" } });
  });

  ipcMain.handle("ahm:tools:dns", async (event, hostname) => {
    assertTrustedUi(event);
    if (typeof hostname !== "string" || hostname.length > 253) throw new Error("نام دامنه معتبر نیست.");
    const host = hostname.trim().replace(/^https?:\/\//i, "").split("/")[0].split(":")[0];
    if (!host || !/^(?=.{1,253}$)([a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(host)) throw new Error("نام دامنه معتبر نیست.");
    const result = {};
    for (const [label, method] of [["A","resolve4"],["AAAA","resolve6"],["MX","resolveMx"],["TXT","resolveTxt"],["NS","resolveNs"]]) {
      try { result[label] = await dns[method](host); } catch (error) { result[label] = [error.code || "No records"]; }
    }
    return result;
  });
  ipcMain.handle("ahm:tools:ping", async (event, rawUrl, count = 3) => {
    assertTrustedUi(event);
    if (typeof rawUrl !== "string" || rawUrl.length > 2048) throw new Error("نشانی معتبر نیست.");
    let target;
    try { target = new URL(rawUrl.includes("://") ? rawUrl : "https://" + rawUrl); } catch { throw new Error("دامنه یا نشانی معتبر نیست."); }
    if (!["https:", "http:"].includes(target.protocol) || target.username || target.password) throw new Error("فقط نشانی HTTP یا HTTPS بدون اطلاعات ورود مجاز است.");
    if (!Number.isInteger(count) || count < 1 || count > 10) throw new Error("تعداد آزمون باید بین ۱ تا ۱۰ باشد.");
    const samples = [];
    for (let i = 0; i < count; i++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const start = process.hrtime.bigint();
      try {
        const response = await browserSession.fetch(target.href, { method: "HEAD", redirect: "manual", signal: controller.signal });
        const ms = Number(process.hrtime.bigint() - start) / 1e6;
        samples.push({ ok: true, ms, status: response.status });
        try { await response.body?.cancel(); } catch {}
      } catch (error) {
        samples.push({ ok: false, error: error.name === "AbortError" ? "timeout" : String(error.message || error).slice(0, 140) });
      } finally { clearTimeout(timer); }
    }
    const good = samples.filter(s => s.ok);
    const times = good.map(s => s.ms);
    return {
      url: target.origin, samples, statuses: good.map(s => s.status),
      averageMs: times.length ? times.reduce((a,b)=>a+b,0)/times.length : null,
      minMs: times.length ? Math.min(...times) : null,
      maxMs: times.length ? Math.max(...times) : null,
      failureRate: Math.round((samples.length-good.length)/samples.length*100)
    };
  });
  ipcMain.handle("ahm:developer:open-devtools", event => { assertTrustedUi(event); if (!mainWindow || mainWindow.isDestroyed()) throw new Error("پنجره مرورگر در دسترس نیست."); mainWindow.webContents.openDevTools({ mode: "detach" }); return { opened: true }; });
  ipcMain.handle("ahm:developer:info", event => { assertTrustedUi(event); return { appVersion: "1.00", packageVersion: app.getVersion(), electronVersion: process.versions.electron, chromiumVersion: process.versions.chrome, nodeVersion: process.versions.node, platform: process.platform, arch: process.arch, programmer: "امیرحسین حاجی مرادخانی", repository: "https://github.com/amirhossin1395/AHM-Browser" }; });
  ipcMain.handle("ahm:proxy:get", event => { assertTrustedUi(event); return { ...proxySettings, authConfigured: !!proxyAuth }; });
  ipcMain.handle("ahm:proxy:set", async (event, input) => {
    assertTrustedUi(event);
    const next = validateProxySettings(input);
    if (next.mode !== "custom") await persistProxyCredentials("", "");
    else if (input.keepExistingAuth !== true) {
      const username = typeof input.username === "string" ? input.username.trim() : "";
      const password = typeof input.password === "string" ? input.password : "";
      if (!!username !== !!password) throw new Error("برای احراز هویت، نام کاربری و گذرواژه را هر دو وارد کن.");
      await persistProxyCredentials(username, password);
    }
    await applyProxySettings(next);
    await persistProxySettings();
    return { ...proxySettings, authConfigured: !!proxyAuth, authPersisted: !!proxyAuth && isSecureCredentialStorageAvailable() };
  });
  ipcMain.handle("ahm:proxy:test", async event => { assertTrustedUi(event); return testProxyConnection(); });
  ipcMain.handle("ahm:repository:open", async event => {
    assertTrustedUi(event);
    await shell.openExternal("https://github.com/amirhossin1395/AHM-Browser");
    return { opened: true };
  });
  ipcMain.handle("ahm:core:request", (event, method, params) => {
    assertTrustedUi(event);
    if (typeof method !== "string" || !/^(health|settings\.(get|set)|bookmarks\.(list|add|remove)|history\.(add|list|clear)|file\.sha256)$/.test(method)) {
      throw new Error("درخواست هسته معتبر نیست.");
    }
    if (!params || typeof params !== "object" || Array.isArray(params)) throw new Error("پارامترهای درخواست معتبر نیستند.");
    return requestGoCore(method, params);
  });
  ipcMain.handle("ahm:extensions:list", event => {
    assertTrustedUi(event);
    return [...installedExtensions.values()].map(publicItem);
  });
  ipcMain.handle("ahm:extensions:install", async event => {
    assertTrustedUi(event);
    const chosen = await dialog.showOpenDialog(mainWindow, {
      title: "انتخاب پوشه افزونه کروم", properties: ["openDirectory"]
    });
    if (chosen.canceled || !chosen.filePaths[0]) return { cancelled: true };
    const info = await inspectExtensionFolder(chosen.filePaths[0]);
    const details = [
      "نام: " + info.name, "نسخه: " + info.version,
      "مجوزها: " + (info.permissions.join(", ") || "ندارد"),
      "سایت‌ها: " + (info.hosts.slice(0, 12).join(", ") || "ندارد"),
      info.highRisk.length ? "مجوزهای پرخطر: " + info.highRisk.join(", ") : "",
      info.broad ? "هشدار: دسترسی گسترده به سایت‌ها درخواست شده است." : "",
      "فایل‌های بررسی‌شده: " + info.filesScanned,
      "اثر انگشت SHA-256 مجموعه: " + info.packageSha256,
      "افزونه می‌تواند داده‌های سایت‌های مجاز را بخواند یا تغییر دهد. فقط منبع مورد اعتماد را نصب کن."
    ].filter(Boolean).join("\n");
    const consent = await dialog.showMessageBox(mainWindow, {
      type: "warning", title: "بررسی مجوزهای افزونه",
      message: "آیا می‌خواهی این افزونه را نصب کنی؟", detail: details,
      buttons: ["نصب افزونه", "انصراف"], defaultId: 1, cancelId: 1, noLink: true
    });
    if (consent.response !== 0) return { cancelled: true };
    await fs.mkdir(extensionRoot, { recursive: true });
    const destination = path.join(extensionRoot, crypto.randomUUID());
    await fs.cp(info.root, destination, { recursive: true, errorOnExist: true, force: false, dereference: false });
    try {
      const copiedInfo = await inspectExtensionFolder(destination);
      if (copiedInfo.packageSha256 !== info.packageSha256) throw new Error("اثر انگشت فایل‌ها پس از کپی تغییر کرده است؛ نصب متوقف شد.");
      const ext = await browserSession.extensions.loadExtension(destination, { allowFileAccess: false });
      const item = { id: ext.id, name: copiedInfo.name, version: copiedInfo.version, path: destination, permissions: copiedInfo.permissions, hosts: copiedInfo.hosts, highRisk: copiedInfo.highRisk, broad: copiedInfo.broad };
      installedExtensions.set(ext.id, item);
      await saveRegistry();
      return { cancelled: false, extension: publicItem(item) };
    } catch (error) {
      await fs.rm(destination, { recursive: true, force: true });
      throw new Error("نصب افزونه ناموفق بود: " + error.message);
    }
  });
  ipcMain.handle("ahm:extensions:remove", async (event, id) => {
    assertTrustedUi(event);
    if (typeof id !== "string" || !installedExtensions.has(id)) throw new Error("افزونه پیدا نشد.");
    const item = installedExtensions.get(id);
    browserSession.extensions.removeExtension(id);
    installedExtensions.delete(id);
    if (item.path.startsWith(extensionRoot + path.sep)) await fs.rm(item.path, { recursive: true, force: true });
    await saveRegistry();
    return { success: true };
  });
}
function isInsidePwaScope(candidate, scope) {
  try {
    const target = new URL(candidate);
    const base = new URL(scope);
    const prefix = base.pathname.endsWith("/") ? base.pathname : base.pathname + "/";
    return target.protocol === "https:" && target.origin === base.origin &&
      (target.pathname === base.pathname || target.pathname.startsWith(prefix));
  } catch { return false; }
}

async function launchPwaWindow(item) {
  if (!item || !isInsidePwaScope(item.startUrl, item.scope)) throw new Error("اطلاعات وب‌اپ معتبر نیست.");
  const start = new URL(item.startUrl), scope = new URL(item.scope);
  if (start.username || start.password || scope.username || scope.password) throw new Error("نشانی وب‌اپ شامل اطلاعات ورود است.");
  const pwaWindow = new BrowserWindow({
    width: 1120, height: 780, minWidth: 420, minHeight: 560,
    title: item.name + " — AHM Browser 1.00", backgroundColor: "#080d18", autoHideMenuBar: true,
    webPreferences: { partition: "persist:ahm-default", contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true, allowRunningInsecureContent: false, experimentalFeatures: false }
  });
  pwaWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  pwaWindow.webContents.on("will-navigate", (navigationEvent, url) => {
    if (!isInsidePwaScope(url, scope.href)) navigationEvent.preventDefault();
  });
  await pwaWindow.loadURL(start.href);
}

async function registerPwaIpc() {
  ipcMain.handle("ahm:pwa:install", async (event, details) => {
    assertTrustedUi(event);
    if (!details || typeof details !== "object" || Array.isArray(details)) {
      throw new Error("اطلاعات PWA معتبر نیست.");
    }
    const name = typeof details.name === "string" ? details.name.trim().slice(0, 80) : "";
    const startUrl = typeof details.startUrl === "string" ? details.startUrl : "";
    const scope = typeof details.scope === "string" ? details.scope : "";
    const display = typeof details.display === "string" ? details.display : "";
    if (!name || !["standalone", "minimal-ui", "fullscreen"].includes(display) ||
        !isInsidePwaScope(startUrl, scope)) {
      throw new Error("این سایت شرایط لازم برای نصب به‌عنوان PWA را ندارد.");
    }
    const start = new URL(startUrl);
    const scopeUrl = new URL(scope);
    if (start.username || start.password || scopeUrl.username || scopeUrl.password) {
      throw new Error("نشانی PWA نباید شامل اطلاعات ورود باشد.");
    }

    let installed = [];
    try {
      installed = JSON.parse(await fs.readFile(pwaRegistryPath, "utf8"));
      if (!Array.isArray(installed)) installed = [];
    } catch { installed = []; }
    const item = { name, startUrl: start.href, scope: scopeUrl.href, display, installedAt: new Date().toISOString() };
    const index = installed.findIndex(x => x && x.startUrl === item.startUrl);
    if (index >= 0) installed[index] = item;
    else installed.push(item);
    const temp = pwaRegistryPath + ".tmp";
    await fs.writeFile(temp, JSON.stringify(installed, null, 2), { mode: 0o600 });
    await fs.rename(temp, pwaRegistryPath);

    await launchPwaWindow(item);
    return { installed: true, name, startUrl: start.href };
  });
  ipcMain.handle("ahm:pwa:list", async event => {
    assertTrustedUi(event);
    try {
      const items = JSON.parse(await fs.readFile(pwaRegistryPath, "utf8"));
      return Array.isArray(items) ? items.filter(x => x && typeof x.name === "string" && isInsidePwaScope(x.startUrl, x.scope)).slice(0, 100) : [];
    } catch (error) { if (error.code === "ENOENT") return []; throw error; }
  });
  ipcMain.handle("ahm:pwa:open", async (event, startUrl) => {
    assertTrustedUi(event);
    const items = JSON.parse(await fs.readFile(pwaRegistryPath, "utf8").catch(error => error.code === "ENOENT" ? "[]" : Promise.reject(error)));
    const item = Array.isArray(items) ? items.find(x => x && x.startUrl === startUrl) : null;
    if (!item) throw new Error("وب‌اپ نصب‌شده پیدا نشد.");
    await launchPwaWindow(item);
    return { opened: true };
  });
  ipcMain.handle("ahm:pwa:remove", async (event, startUrl) => {
    assertTrustedUi(event);
    const items = JSON.parse(await fs.readFile(pwaRegistryPath, "utf8").catch(error => error.code === "ENOENT" ? "[]" : Promise.reject(error)));
    if (!Array.isArray(items)) throw new Error("فهرست وب‌اپ‌ها معتبر نیست.");
    const remaining = items.filter(x => !x || x.startUrl !== startUrl);
    const temp = pwaRegistryPath + ".tmp";
    await fs.writeFile(temp, JSON.stringify(remaining, null, 2), { mode: 0o600 });
    await fs.rename(temp, pwaRegistryPath);
    return { removed: remaining.length !== items.length, note: "فقط ثبت وب‌اپ حذف شد؛ داده‌های سایت پاک نشده‌اند." };
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: "#080d18", title: "AHM Browser © 2026",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"), contextIsolation: true,
      nodeIntegration: false, sandbox: true, webviewTag: true, webSecurity: true,
      allowRunningInsecureContent: false, experimentalFeatures: false
    }
  });
  mainWindow.webContents.on("will-attach-webview", (event, prefs, params) => {
    if (!isWebUrl(params.src || "about:blank")) { event.preventDefault(); return; }
    delete prefs.preload;
    prefs.nodeIntegration = false;
    prefs.nodeIntegrationInSubFrames = false;
    prefs.contextIsolation = true;
    prefs.sandbox = true;
    prefs.webSecurity = true;
    prefs.allowRunningInsecureContent = false;
    prefs.experimentalFeatures = false;
  });
  mainWindow.loadFile("index.html");
}

const HIGH_RISK_DOWNLOAD_EXTENSIONS = new Set([".exe",".msi",".dll",".scr",".com",".bat",".cmd",".ps1",".vbs",".js",".jar",".apk",".deb",".rpm",".appimage",".dmg",".pkg",".sh",".iso",".zip",".7z",".rar",".tar",".gz",".xz"]);
async function hashDownloadedFile(filePath) {
  const stat = await fs.lstat(filePath);
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error("فایل دانلودشده یک فایل عادی نیست.");
  const digest = await new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fsSync.createReadStream(filePath);
    stream.on("data", chunk => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(hash.digest("hex")));
  });
  const handle = await fs.open(filePath, "r");
  let magic;
  try { const buf = Buffer.alloc(16); const { bytesRead } = await handle.read(buf, 0, 16, 0); magic = buf.subarray(0, bytesRead).toString("hex"); }
  finally { await handle.close(); }
  return { sha256: digest, bytes: stat.size, magic };
}
function publishDownload(record) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("ahm:downloads:updated", { ...record });
  }
}
function registerDownloadInspection(targetSession = browserSession, privateMode = false) {
  if (!targetSession || inspectedDownloadSessions.has(targetSession)) return;
  inspectedDownloadSessions.add(targetSession);
  targetSession.on("will-download", (_event, item) => {
    const id = crypto.randomUUID();
    const sourceUrl = item.getURL();
    const filename = path.basename(item.getFilename() || "download");
    const extension = path.extname(filename).toLowerCase();
    const downloadPrivateGeneration = privateMode ? privateSessionGeneration : null;
    const record = {
      id, time: new Date().toISOString(), filename, sourceUrl,
      sourceProtocol: (() => { try { return new URL(sourceUrl).protocol; } catch { return "unknown:"; } })(),
      filePath: "", bytes: 0, receivedBytes: 0, totalBytes: item.getTotalBytes(),
      sha256: "", status: "in-progress", note: "دانلود در حال انجام است."
    };
    activeDownloads.set(id, { item, record, privateMode });
    publishDownload(record);
    item.on("updated", (_downloadEvent, state) => {
      record.receivedBytes = item.getReceivedBytes();
      record.totalBytes = item.getTotalBytes();
      record.status = state === "interrupted" ? "interrupted" : item.isPaused() ? "paused" : "in-progress";
      record.note = state === "interrupted" ? "دانلود قطع شد." : item.isPaused() ? "دانلود متوقف شده است." : "دانلود در حال انجام است.";
      publishDownload(record);
    });
    item.once("done", async (_downloadEvent, state) => {
      activeDownloads.delete(id);
      record.receivedBytes = item.getReceivedBytes();
      record.totalBytes = item.getTotalBytes();
      if (state !== "completed") {
        record.status = state === "cancelled" ? "cancelled" : "interrupted";
        record.note = state === "cancelled" ? "دانلود لغو شد." : "دانلود کامل نشد.";
        publishDownload(record);
        return;
      }
      try {
        const filePath = item.getSavePath();
        const result = await hashDownloadedFile(filePath);
        const highRisk = HIGH_RISK_DOWNLOAD_EXTENSIONS.has(extension);
        Object.assign(record, {
          filePath, bytes: result.bytes, receivedBytes: result.bytes, sha256: result.sha256,
          status: highRisk ? "manual-review-required" : "completed",
          note: highRisk
            ? "فایل اجرایی/نصب‌شونده است. فقط هش محاسبه شده؛ اسکن ضدبدافزار یا اعتبار امضای ناشر انجام نشده است."
            : "SHA-256 محاسبه شد؛ این نتیجه اسکن ضدبدافزار نیست."
        });
        if (privateMode) {
          record.note += " دانلود در نشست خصوصی انجام شد؛ گزارش دائمی ذخیره نشد.";
          if (downloadPrivateGeneration !== privateSessionGeneration) return;
          privateDownloadRecords.unshift({ ...record });
          privateDownloadRecords.splice(50);
          publishDownload(record);
          return;
        }
        const logPath = path.join(app.getPath("userData"), "download-security-audit.json");
        let records = [];
        try { records = JSON.parse(await fs.readFile(logPath, "utf8")); if (!Array.isArray(records)) records = []; } catch {}
        records.unshift(record); records = records.slice(0, 100);
        const temp = logPath + ".tmp";
        await fs.writeFile(temp, JSON.stringify(records, null, 2), { mode: 0o600 });
        await fs.rename(temp, logPath);
      } catch (error) {
        record.status = "inspection-failed";
        record.note = "دانلود انجام شد اما بررسی یکپارچگی ناموفق بود: " + error.message;
      }
      publishDownload(record);
    });
  });
}


ipcMain.handle("ahm:profile:clear", async (event, profileId) => {
  assertTrustedUi(event);
  if (typeof profileId !== "string" || !/^p-[a-z0-9-]{1,48}$/.test(profileId)) throw new Error("شناسه پروفایل نامعتبر است.");
  const profileSession = session.fromPartition("persist:ahm-profile-" + profileId);
  await profileSession.clearStorageData();
  await profileSession.clearCache();
  await profileSession.flushStorageData();
  return { cleared: true };
});

ipcMain.handle("ahm:private:clear", async event => {
  assertTrustedUi(event);
  privateSessionGeneration++;
  privateDownloadRecords.length = 0;
  for (const [id, entry] of activeDownloads) {
    if (entry.privateMode) { try { entry.item.cancel(); } catch {} activeDownloads.delete(id); }
  }
  const privateSession = session.fromPartition("ahm-private-session");
  await privateSession.clearStorageData();
  await privateSession.clearCache();
  return { cleared: true };
});

ipcMain.handle("ahm:downloads:list", async event => {
  assertTrustedUi(event);
  const logPath = path.join(app.getPath("userData"), "download-security-audit.json");
  let completed = [];
  try { completed = JSON.parse(await fs.readFile(logPath, "utf8")); if (!Array.isArray(completed)) completed = []; }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  const active = [...activeDownloads.values()].map(({ record }) => ({ ...record }));
  return [...active, ...privateDownloadRecords, ...completed].slice(0, 100);
});
ipcMain.handle("ahm:downloads:cancel", async (event, id) => {
  assertTrustedUi(event);
  const entry = activeDownloads.get(id);
  if (!entry) throw new Error("این دانلود دیگر فعال نیست.");
  entry.item.cancel();
  return { cancelled: true };
});
ipcMain.handle("ahm:downloads:reveal", async (event, filePath) => {
  assertTrustedUi(event);
  if (typeof filePath !== "string" || !path.isAbsolute(filePath)) throw new Error("مسیر فایل معتبر نیست.");
  const stat = await fs.lstat(filePath);
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error("فایل عادی پیدا نشد.");
  shell.showItemInFolder(filePath);
  return { revealed: true };
});

app.whenReady().then(async () => {
  browserSession = session.fromPartition("persist:ahm-default");
  extensionRoot = path.join(app.getPath("userData"), "extensions");
  extensionRegistryPath = path.join(app.getPath("userData"), "extensions.json");
  pwaRegistryPath = path.join(app.getPath("userData"), "installed-pwas.json");
  proxySettingsPath = path.join(app.getPath("userData"), "proxy-settings.json");
  proxyAuthPath = path.join(app.getPath("userData"), "proxy-auth.enc");
  try { proxySettings = validateProxySettings(JSON.parse(await fs.readFile(proxySettingsPath, "utf8"))); } catch { proxySettings = { mode: "system", type: "http", host: "", port: 8080, bypass: "" }; }
  await restoreProxyCredentials();
  configureSecurity();
  app.on("login", (event, _webContents, details, _authInfo, callback) => {
    if (!details || !details.isProxy || !proxyAuth) return;
    event.preventDefault();
    callback(proxyAuth.username, proxyAuth.password);
  });
  try { await startGoCore(); } catch (error) { console.warn("AHM Go Core could not start:", error.message); }
  await applyProxySettings(proxySettings); registerExtensionIpc(); await registerPwaIpc(); await restoreExtensions(); createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });

app.on("before-quit", () => { if (coreProcess && !coreProcess.killed) coreProcess.kill(); });
