const { app, BrowserWindow, dialog, ipcMain, session, shell } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { pathToFileURL } = require("node:url");
const { spawn } = require("node:child_process");
const readline = require("node:readline");

let mainWindow, browserSession, extensionRoot, extensionRegistryPath, pwaRegistryPath, coreProcess;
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

  browserSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  browserSession.setPermissionCheckHandler(() => false);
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

function registerExtensionIpc() {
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
function isInsidePwaScope(candidate, scope) {
  try {
    const target = new URL(candidate);
    const base = new URL(scope);
    const prefix = base.pathname.endsWith("/") ? base.pathname : base.pathname + "/";
    return target.protocol === "https:" && target.origin === base.origin &&
      (target.pathname === base.pathname || target.pathname.startsWith(prefix));
  } catch { return false; }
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

    const pwaWindow = new BrowserWindow({
      width: 1120, height: 780, minWidth: 420, minHeight: 560,
      title: name, backgroundColor: "#080d18", autoHideMenuBar: true,
      webPreferences: {
        partition: "persist:ahm-default", contextIsolation: true,
        nodeIntegration: false, sandbox: true, webSecurity: true,
        allowRunningInsecureContent: false, experimentalFeatures: false
      }
    });
    pwaWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    pwaWindow.webContents.on("will-navigate", (navigationEvent, url) => {
      if (!isInsidePwaScope(url, scopeUrl.href)) navigationEvent.preventDefault();
    });
    await pwaWindow.loadURL(start.href);
    return { installed: true, name, startUrl: start.href };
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
app.whenReady().then(async () => {
  browserSession = session.fromPartition("persist:ahm-default");
  extensionRoot = path.join(app.getPath("userData"), "extensions");
  extensionRegistryPath = path.join(app.getPath("userData"), "extensions.json");
  pwaRegistryPath = path.join(app.getPath("userData"), "installed-pwas.json");
  configureSecurity();
  try { await startGoCore(); } catch (error) { console.warn("AHM Go Core could not start:", error.message); }
  registerExtensionIpc(); await registerPwaIpc(); await restoreExtensions(); createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });

app.on("before-quit", () => { if (coreProcess && !coreProcess.killed) coreProcess.kill(); });
