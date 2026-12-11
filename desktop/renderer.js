const view = document.getElementById("view");
const home = document.getElementById("home");
const address = document.getElementById("address");
const panel = document.getElementById("extensions-panel");
const list = document.getElementById("extensions-list");
const status = document.getElementById("extensions-status");
function resolveTarget(value) {
  const text = value.trim();
  if (!text) return "";
  if (/^https?:\/\//i.test(text)) return text;
  if (/^[\w-]+(\.[\w-]+)+([/:?#].*)?$/i.test(text)) return "https://" + text;
  return "https://www.google.com/search?q=" + encodeURIComponent(text);
}
function navigate(value) {
  const target = resolveTarget(value);
  if (!target) return;
  address.value = target; home.hidden = true; view.style.display = "block"; view.loadURL(target);
}
document.getElementById("address-form").addEventListener("submit", e => { e.preventDefault(); navigate(address.value); });
document.getElementById("home-form").addEventListener("submit", e => { e.preventDefault(); navigate(document.getElementById("home-query").value); });
document.getElementById("back").addEventListener("click", () => { if (view.canGoBack()) view.goBack(); });
document.getElementById("forward").addEventListener("click", () => { if (view.canGoForward()) view.goForward(); });
document.getElementById("reload").addEventListener("click", () => { if (view.getURL() && view.getURL() !== "about:blank") view.reload(); });
document.getElementById("new-tab").addEventListener("click", () => { view.loadURL("about:blank"); view.style.display = "none"; home.hidden = false; address.value = ""; });
document.querySelectorAll("[data-url]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.url)));
view.addEventListener("did-navigate", e => { address.value = e.url; });
view.addEventListener("did-navigate-in-page", e => { address.value = e.url; });
view.addEventListener("page-title-updated", e => { document.title = (e.title || "AHM Browser") + " — AHM Browser"; });
function setStatus(message, error = false) { status.textContent = message; status.dataset.error = error ? "true" : "false"; }
async function refreshExtensions() {
  try {
    const items = await window.ahmBrowser.extensions.list();
    list.replaceChildren();
    if (!items.length) { const li = document.createElement("li"); li.textContent = "هنوز افزونه‌ای نصب نشده است."; list.append(li); return; }
    for (const item of items) {
      const li = document.createElement("li"), details = document.createElement("div");
      const name = document.createElement("strong"), version = document.createElement("small");
      name.textContent = item.name;
      version.textContent = "نسخه " + item.version;
      const permissions = document.createElement("small");
      permissions.textContent = "مجوزها: " + (item.permissions.length ? item.permissions.join(", ") : "بدون مجوز اضافی");
      const hosts = document.createElement("small");
      hosts.textContent = "دسترسی سایت: " + (item.hosts.length ? item.hosts.slice(0, 8).join(", ") : "بدون دسترسی میزبان");
      details.append(name, version, permissions, hosts);
      if (item.highRisk.length || item.broad) {
        const warning = document.createElement("small");
        warning.textContent = "هشدار امنیتی: " + [...item.highRisk, ...(item.broad ? ["دسترسی گسترده به سایت‌ها"] : [])].join(", ");
        warning.style.color = "#ffb36b";
        details.append(warning);
      }
      const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "حذف";
      remove.addEventListener("click", async () => {
        try { await window.ahmBrowser.extensions.remove(item.id); setStatus("افزونه حذف شد."); await refreshExtensions(); }
        catch (error) { setStatus(error.message, true); }
      });
      li.append(details, remove); list.append(li);
    }
  } catch (error) { setStatus(error.message, true); }
}
document.getElementById("extensions-button").addEventListener("click", async () => { panel.hidden = !panel.hidden; if (!panel.hidden) await refreshExtensions(); });
document.getElementById("close-extensions").addEventListener("click", () => { panel.hidden = true; });
document.getElementById("install-extension").addEventListener("click", async () => {
  try {
    setStatus("در حال بررسی پوشه افزونه...");
    const result = await window.ahmBrowser.extensions.install();
    if (result.cancelled) { setStatus("نصب لغو شد."); return; }
    setStatus("افزونه " + result.extension.name + " نصب شد."); await refreshExtensions();
  } catch (error) { setStatus(error.message, true); }
});
