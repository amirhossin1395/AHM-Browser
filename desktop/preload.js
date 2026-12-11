// © 2026 AHM Browser
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("ahmBrowser", {
  version: "1.00",
  tools: { qr: input => ipcRenderer.invoke("ahm:tools:qr", input), ping: (url, count) => ipcRenderer.invoke("ahm:tools:ping", url, count), dns: host => ipcRenderer.invoke("ahm:tools:dns", host) },
  repository: { open: () => ipcRenderer.invoke("ahm:repository:open") },
  developer: { info: () => ipcRenderer.invoke("ahm:developer:info"), openDevTools: () => ipcRenderer.invoke("ahm:developer:open-devtools") },
  proxy: {
    get: () => ipcRenderer.invoke("ahm:proxy:get"),
    set: settings => ipcRenderer.invoke("ahm:proxy:set", settings),
    test: () => ipcRenderer.invoke("ahm:proxy:test")
  },
  core: {
    request: (method, params = {}) => ipcRenderer.invoke("ahm:core:request", method, params)
  },
  extensions: {
    list: () => ipcRenderer.invoke("ahm:extensions:list"),
    install: () => ipcRenderer.invoke("ahm:extensions:install"),
    remove: id => ipcRenderer.invoke("ahm:extensions:remove", id)
  },
  pwa: {
    install: details => ipcRenderer.invoke("ahm:pwa:install", details),
    list: () => ipcRenderer.invoke("ahm:pwa:list"),
    open: startUrl => ipcRenderer.invoke("ahm:pwa:open", startUrl),
    remove: startUrl => ipcRenderer.invoke("ahm:pwa:remove", startUrl)
  },
  private: { clear: () => ipcRenderer.invoke("ahm:private:clear") },
  profiles: { clear: id => ipcRenderer.invoke("ahm:profile:clear", id) },
  downloads: {
    list: () => ipcRenderer.invoke("ahm:downloads:list"),
    cancel: id => ipcRenderer.invoke("ahm:downloads:cancel", id),
    onUpdated: callback => {
      if (typeof callback !== "function") return () => {};
      const listener = (_event, record) => callback(record);
      ipcRenderer.on("ahm:downloads:updated", listener);
      return () => ipcRenderer.removeListener("ahm:downloads:updated", listener);
    },
    reveal: filePath => ipcRenderer.invoke("ahm:downloads:reveal", filePath)
  },
  security: {
    onCertificateError: callback => {
      if (typeof callback !== "function") return () => {};
      const listener = (_event, data) => callback(data);
      ipcRenderer.on("ahm:security:certificate-error", listener);
      return () => ipcRenderer.removeListener("ahm:security:certificate-error", listener);
    }
  }
});
