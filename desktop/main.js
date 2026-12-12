const { app, BrowserWindow, dialog, ipcMain, session, safeStorage } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { pathToFileURL } = require("node:url");
const { spawn } = require("node:child_process");
const readline = require("node:readline");
const { inspectUrl } = require("./link-guard");
const { DEFAULT_TRACKERS, EASYPRIVACY_URL, parseTrackerList, shouldBlockRequest } = require("./tracker-shield");

let mainWindow, browserSession, extensionRoot, extensionRegistryPath, vaultPath, shieldPath, coreProcess;
let vaultKey = null, vaultSalt = null;
let shieldState = { enabled: true, domains: new Set(DEFAULT_TRACKERS), source: "built-in", updatedAt: null };
const configuredSessions = new WeakSet();
let coreSequence = 0;
const corePending = new Map();
const installedExtensions = new Map();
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
function configureSessionSecurity(targetSession) {
  if (configuredSessions.has(targetSession)) return;
  configuredSessions.add(targetSession);
  targetSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  targetSession.setPermissionCheckHandler(() => false);
  targetSession.webRequest.onBeforeRequest(
    { urls: ["http://*/*", "https://*/*"] },
    (details, callback) => {
      const cancel = shieldState.enabled && shouldBlockRequest(details, shieldState.domains);
      callback({ cancel });
    }
  );
}

function configureSecurity() {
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

  configureSessionSecurity(browserSession);
  app.on("web-contents-created", (_event, contents) => {
    contents.setWindowOpenHandler(() => ({ action: "deny" }));
    contents.on("will-navigate", (event, url) => {
      if (!(url === appPageUrl || isWebUrl(url))) event.preventDefault();
    });
  });
}
async function inspectExtensionFolder(folder) {
  const root = await fs.realpath(folder);
  if (!(await fs.stat(root)).isDirectory()) throw new Error("مسیر انتخاب‌شده پوشه نیست.");
  let bytes = 0, count = 0;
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
  return { root, name: m.name, version: m.version, permissions: [...new Set([...perms, ...optional])], hosts: [...new Set(hosts)], highRisk, broad };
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

function deriveVaultKey(passphrase, salt) {
  if (typeof passphrase !== "string" || passphrase.length < 12 || passphrase.length > 1024) {
    throw new Error("گذرواژهٔ اصلی باید دست‌کم ۱۲ نویسه داشته باشد.");
  }
  return crypto.scryptSync(passphrase, salt, 32, {
    N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024
  });
}

function encryptVaultPayload(entries, key, salt) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(entries), "utf8"), cipher.final()]);
  return "AHMV1\\n" + JSON.stringify({
    salt: salt.toString("base64"),
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    data: encrypted.toString("base64")
  });
}

function decryptVaultPayload(raw, key) {
  if (!raw.startsWith("AHMV1\\n")) throw new Error("قالب خزانه معتبر نیست.");
  const envelope = JSON.parse(raw.slice(6));
  const iv = Buffer.from(envelope.iv, "base64");
  const tag = Buffer.from(envelope.tag, "base64");
  const data = Buffer.from(envelope.data, "base64");
  if (iv.length !== 12 || tag.length !== 16 || data.length > 8 * 1024 * 1024) {
    throw new Error("ساختار رمزگذاری خزانه معتبر نیست.");
  }
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  const entries = JSON.parse(plaintext);
  if (!Array.isArray(entries) || entries.length > 500) throw new Error("ساختار اطلاعات خزانه معتبر نیست.");
  return entries;
}

async function writeVault(entries) {
  if (!vaultKey || !vaultSalt) throw new Error("ابتدا AHM Vault را با گذرواژهٔ اصلی باز کن.");
  const encoded = encryptVaultPayload(entries, vaultKey, vaultSalt);
  const temporary = vaultPath + ".tmp";
  await fs.writeFile(temporary, encoded, { encoding: "utf8", mode: 0o600 });
  try { await fs.chmod(temporary, 0o600); } catch {}
  await fs.rename(temporary, vaultPath);
}

async function readVault() {
  if (!vaultKey || !vaultSalt) throw new Error("AHM Vault قفل است. ابتدا آن را باز کن.");
  const raw = await fs.readFile(vaultPath, "utf8");
  return decryptVaultPayload(raw, vaultKey);
}

async function unlockVault(passphrase) {
  let raw = null;
  try { raw = await fs.readFile(vaultPath, "utf8"); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  if (raw === null) {
    const salt = crypto.randomBytes(16);
    const key = deriveVaultKey(passphrase, salt);
    vaultSalt = salt;
    vaultKey = key;
    await writeVault([]);
    return { configured: false, unlocked: true };
  }

  if (raw.startsWith("AHMV1\\n")) {
    let envelope;
    try { envelope = JSON.parse(raw.slice(6)); }
    catch { throw new Error("ساختار فایل AHM Vault خراب است."); }
    const salt = Buffer.from(envelope.salt || "", "base64");
    if (salt.length !== 16) throw new Error("نمک رمزنگاری AHM Vault معتبر نیست.");
    const key = deriveVaultKey(passphrase, salt);
    let entries;
    try { entries = decryptVaultPayload(raw, key); }
    catch { key.fill(0); throw new Error("گذرواژهٔ اصلی نادرست است یا فایل خزانه آسیب دیده است."); }
    vaultSalt = salt;
    vaultKey = key;
    return { configured: true, unlocked: true, entries: entries.length };
  }

  // One-time migration from the earlier Electron safeStorage prototype.
  let legacyEntries;
  try {
    if (!safeStorage.isEncryptionAvailable()) throw new Error("Legacy key unavailable");
    if (process.platform === "linux" && safeStorage.getSelectedStorageBackend() === "basic_text") {
      throw new Error("Unsafe legacy backend");
    }
    legacyEntries = JSON.parse(safeStorage.decryptString(Buffer.from(raw.trim(), "base64")));
    if (!Array.isArray(legacyEntries) || legacyEntries.length > 500) throw new Error("Invalid legacy vault");
  } catch {
    throw new Error("این فایل متعلق به قالب قدیمی خزانه است و با کلید امن سیستم قابل بازیابی نیست.");
  }
  const salt = crypto.randomBytes(16);
  const key = deriveVaultKey(passphrase, salt);
  vaultSalt = salt;
  vaultKey = key;
  await writeVault(legacyEntries);
  return { configured: true, unlocked: true, migrated: true, entries: legacyEntries.length };
}

function lockVault() {
  if (vaultKey) vaultKey.fill(0);
  if (vaultSalt) vaultSalt.fill(0);
  vaultKey = null;
  vaultSalt = null;
  return { unlocked: false };
}

function publicVaultEntry(entry) {
  return { id: entry.id, origin: entry.origin, username: entry.username, createdAt: entry.createdAt };
}

async function saveShieldState() {
  const payload = {
    enabled: shieldState.enabled,
    domains: [...shieldState.domains],
    source: shieldState.source,
    updatedAt: shieldState.updatedAt
  };
  const temporary = shieldPath + ".tmp";
  await fs.writeFile(temporary, JSON.stringify(payload), { encoding: "utf8", mode: 0o600 });
  try { await fs.chmod(temporary, 0o600); } catch {}
  await fs.rename(temporary, shieldPath);
}

async function loadShieldState() {
  try {
    const saved = JSON.parse(await fs.readFile(shieldPath, "utf8"));
    const domains = Array.isArray(saved.domains)
      ? saved.domains.filter(host => typeof host === "string" && /^[a-z0-9.-]{3,253}$/i.test(host))
      : [];
    shieldState = {
      enabled: saved.enabled !== false,
      domains: new Set(domains.length ? domains : DEFAULT_TRACKERS),
      source: typeof saved.source === "string" ? saved.source : "built-in",
      updatedAt: typeof saved.updatedAt === "string" ? saved.updatedAt : null
    };
  } catch {
    shieldState = { enabled: true, domains: new Set(DEFAULT_TRACKERS), source: "built-in", updatedAt: null };
  }
}

function publicShieldStatus() {
  return {
    enabled: shieldState.enabled,
    domainCount: shieldState.domains.size,
    source: shieldState.source,
    updatedAt: shieldState.updatedAt
  };
}

function registerShieldIpc() {
  ipcMain.handle("ahm:shield:status", event => {
    assertTrustedUi(event);
    return publicShieldStatus();
  });
  ipcMain.handle("ahm:shield:set-enabled", async (event, enabled) => {
    assertTrustedUi(event);
    if (typeof enabled !== "boolean") throw new Error("وضعیت AHM Shield معتبر نیست.");
    shieldState.enabled = enabled;
    await saveShieldState();
    return publicShieldStatus();
  });
  ipcMain.handle("ahm:shield:update", async event => {
    assertTrustedUi(event);
    const response = await fetch(EASYPRIVACY_URL, {
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: { "user-agent": "AHM-Browser-Shield/1.0" }
    });
    if (!response.ok || new URL(response.url).origin !== "https://raw.githubusercontent.com") {
      throw new Error("دریافت فهرست ضدردیابی ناموفق بود.");
    }
    const length = Number(response.headers.get("content-length") || 0);
    if (length > 5 * 1024 * 1024) throw new Error("فهرست ضدردیابی بیش از حد بزرگ است.");
    const body = await response.text();
    const domains = parseTrackerList(body);
    if (domains.size < 100) throw new Error("فهرست دریافتی معتبر یا کامل به نظر نمی‌رسد؛ فهرست قبلی حفظ شد.");
    shieldState.domains = domains;
    shieldState.source = "EasyPrivacy";
    shieldState.updatedAt = new Date().toISOString();
    await saveShieldState();
    return publicShieldStatus();
  });
}

function registerLinkGuardIpc() {
  ipcMain.handle("ahm:linkguard:inspect", (event, rawUrl) => {
    assertTrustedUi(event);
    if (typeof rawUrl !== "string" || rawUrl.length > 4096) throw new Error("نشانی برای بررسی معتبر نیست.");
    return inspectUrl(rawUrl);
  });
}

function registerVaultIpc() {
  ipcMain.handle("ahm:vault:status", async event => {
    assertTrustedUi(event);
    let configured = true;
    try { await fs.access(vaultPath); }
    catch (error) { if (error.code === "ENOENT") configured = false; else throw error; }
    return { available: true, configured, unlocked: !!vaultKey };
  });
  ipcMain.handle("ahm:vault:unlock", async (event, passphrase) => {
    assertTrustedUi(event);
    if (vaultKey) return { configured: true, unlocked: true };
    return unlockVault(passphrase);
  });
  ipcMain.handle("ahm:vault:lock", event => {
    assertTrustedUi(event);
    return lockVault();
  });
  ipcMain.handle("ahm:vault:list", async event => {
    assertTrustedUi(event);
    return (await readVault()).map(publicVaultEntry);
  });
  ipcMain.handle("ahm:vault:add", async (event, input) => {
    assertTrustedUi(event);
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("اطلاعات ورودی معتبر نیست.");
    if (typeof input.origin !== "string" || typeof input.username !== "string" || typeof input.password !== "string") {
      throw new Error("نشانی سایت، نام کاربری و گذرواژه الزامی هستند.");
    }
    let parsed;
    try { parsed = new URL(input.origin); } catch { throw new Error("نشانی سایت معتبر نیست."); }
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || !parsed.hostname) {
      throw new Error("فقط نشانی HTTPS معتبر پذیرفته می‌شود.");
    }
    const origin = parsed.origin;
    const username = input.username.trim();
    if (!username || username.length > 256 || input.password.length < 1 || input.password.length > 4096) {
      throw new Error("طول نام کاربری یا گذرواژه معتبر نیست.");
    }
    const entries = await readVault();
    if (entries.length >= 500) throw new Error("ظرفیت AHM Vault تکمیل شده است.");
    if (entries.some(x => x.origin === origin && x.username === username)) {
      throw new Error("برای این سایت و نام کاربری، ورودی وجود دارد.");
    }
    const entry = {
      id: crypto.randomUUID(), origin, username, password: input.password,
      createdAt: new Date().toISOString()
    };
    entries.push(entry);
    await writeVault(entries);
    return { success: true, entry: publicVaultEntry(entry) };
  });
  ipcMain.handle("ahm:vault:remove", async (event, id) => {
    assertTrustedUi(event);
    if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) throw new Error("شناسه ورودی معتبر نیست.");
    const entries = await readVault();
    const next = entries.filter(x => x.id !== id);
    if (next.length === entries.length) throw new Error("ورودی پیدا نشد.");
    await writeVault(next);
    return { success: true };
  });
}

function registerExtensionIpc() {
  ipcMain.handle("ahm:core:request", (event, method, params) => {
    assertTrustedUi(event);
    if (typeof method !== "string" || !/^(health|settings\.(get|set)|bookmarks\.(list|add|remove)|history\.(add|list|clear))$/.test(method)) {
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
      const ext = await browserSession.extensions.loadExtension(destination, { allowFileAccess: false });
      const item = { id: ext.id, name: info.name, version: info.version, path: destination, permissions: info.permissions, hosts: info.hosts, highRisk: info.highRisk, broad: info.broad };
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
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: "#080d18", title: "AHM Browser",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"), contextIsolation: true,
      nodeIntegration: false, sandbox: true, webviewTag: true, webSecurity: true,
      allowRunningInsecureContent: false, experimentalFeatures: false
    }
  });
  mainWindow.webContents.on("will-attach-webview", (event, prefs, params) => {
    const partition = params.partition || "";
    if (!/^persist:ahm-profile-[a-z0-9-]{8,64}$/.test(partition) || !isWebUrl(params.src || "about:blank")) {
      event.preventDefault();
      return;
    }
    configureSessionSecurity(session.fromPartition(partition));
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
app.whenReady().then(async () => {
  browserSession = session.fromPartition("persist:ahm-default");
  extensionRoot = path.join(app.getPath("userData"), "extensions");
  extensionRegistryPath = path.join(app.getPath("userData"), "extensions.json");
  vaultPath = path.join(app.getPath("userData"), "vault.enc");
  shieldPath = path.join(app.getPath("userData"), "shield.json");
  await loadShieldState();
  configureSecurity();
  try { await startGoCore(); } catch (error) { console.warn("AHM Go Core could not start:", error.message); }
  registerExtensionIpc(); registerVaultIpc(); registerLinkGuardIpc(); registerShieldIpc(); await restoreExtensions(); createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });

app.on("before-quit", () => { if (coreProcess && !coreProcess.killed) coreProcess.kill(); });
