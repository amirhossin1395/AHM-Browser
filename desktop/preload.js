const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("ahmBrowser", {
  version: "1.0.0",
  core: {
    request: (method, params = {}) => ipcRenderer.invoke("ahm:core:request", method, params)
  },
  linkGuard: {
    inspect: url => ipcRenderer.invoke("ahm:linkguard:inspect", url)
  },
  shield: {
    status: () => ipcRenderer.invoke("ahm:shield:status"),
    setEnabled: enabled => ipcRenderer.invoke("ahm:shield:set-enabled", enabled),
    update: () => ipcRenderer.invoke("ahm:shield:update")
  },
  vault: {
    status: () => ipcRenderer.invoke("ahm:vault:status"),
    unlock: passphrase => ipcRenderer.invoke("ahm:vault:unlock", passphrase),
    lock: () => ipcRenderer.invoke("ahm:vault:lock"),
    list: () => ipcRenderer.invoke("ahm:vault:list"),
    add: entry => ipcRenderer.invoke("ahm:vault:add", entry),
    remove: id => ipcRenderer.invoke("ahm:vault:remove", id)
  },
  extensions: {
    list: () => ipcRenderer.invoke("ahm:extensions:list"),
    install: () => ipcRenderer.invoke("ahm:extensions:install"),
    remove: id => ipcRenderer.invoke("ahm:extensions:remove", id)
  },
  account: {
    me: () => ipcRenderer.invoke("ahm:account:me"),
    register: input => ipcRenderer.invoke("ahm:account:register", input),
    login: input => ipcRenderer.invoke("ahm:account:login", input),
    github: mode => ipcRenderer.invoke("ahm:account:github", mode),
    logout: () => ipcRenderer.invoke("ahm:account:logout"),
    logoutAll: () => ipcRenderer.invoke("ahm:account:logout-all"),
    changePassword: input => ipcRenderer.invoke("ahm:account:password-change", input),
    delete: username => ipcRenderer.invoke("ahm:account:delete", username)
  },
  downloads: {
    list: () => ipcRenderer.invoke("ahm:downloads:list"),
    clear: () => ipcRenderer.invoke("ahm:downloads:clear"),
    onUpdate: callback => {
      if (typeof callback !== "function") return () => {};
      const listener = (_event, data) => callback(data);
      ipcRenderer.on("ahm:download:update", listener);
      return () => ipcRenderer.removeListener("ahm:download:update", listener);
    }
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
