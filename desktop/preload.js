const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("ahmBrowser", {
  version: "1.0.0",
  isPrivate: process.argv.includes("--ahm-private"),
  privateMode: { open: () => ipcRenderer.invoke("ahm:private:open") },
  privacy: { clearBrowsingData: () => ipcRenderer.invoke("ahm:privacy:clear") },
  core: {
    request: (method, params = {}) => ipcRenderer.invoke("ahm:core:request", method, params)
  },
  downloads: {
    list: () => ipcRenderer.invoke("ahm:downloads:list"),
    cancel: id => ipcRenderer.invoke("ahm:downloads:cancel", id),
    show: id => ipcRenderer.invoke("ahm:downloads:show", id),
    onUpdated: callback => {
      if (typeof callback !== "function") return () => {};
      const listener = (_event, data) => callback(data);
      ipcRenderer.on("ahm:downloads:updated", listener);
      return () => ipcRenderer.removeListener("ahm:downloads:updated", listener);
    }
  },
  extensions: {
    list: () => ipcRenderer.invoke("ahm:extensions:list"),
    install: () => ipcRenderer.invoke("ahm:extensions:install"),
    remove: id => ipcRenderer.invoke("ahm:extensions:remove", id)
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
