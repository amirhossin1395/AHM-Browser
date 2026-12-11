const view = document.getElementById("view");
const home = document.getElementById("home");
const address = document.getElementById("address");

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
  address.value = target;
  home.hidden = true;
  view.style.display = "block";
  view.loadURL(target);
}

document.getElementById("address-form").addEventListener("submit", e => {
  e.preventDefault();
  navigate(address.value);
});
document.getElementById("home-form").addEventListener("submit", e => {
  e.preventDefault();
  navigate(document.getElementById("home-query").value);
});
document.getElementById("back").addEventListener("click", () => {
  if (view.canGoBack()) view.goBack();
});
document.getElementById("forward").addEventListener("click", () => {
  if (view.canGoForward()) view.goForward();
});
document.getElementById("reload").addEventListener("click", () => {
  if (view.getURL() && view.getURL() !== "about:blank") view.reload();
});
document.getElementById("new-tab").addEventListener("click", () => {
  view.loadURL("about:blank");
  view.style.display = "none";
  home.hidden = false;
  address.value = "";
});
document.querySelectorAll("[data-url]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.url));
});
view.addEventListener("did-navigate", e => { address.value = e.url; });
view.addEventListener("did-navigate-in-page", e => { address.value = e.url; });
view.addEventListener("page-title-updated", e => {
  document.title = (e.title || "AHM Browser") + " — AHM Browser";
});
