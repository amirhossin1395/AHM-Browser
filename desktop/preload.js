const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("ahmBrowser", {
  version: "0.2.0",
  extensions: {
    list: () => ipcRenderer.invoke("ahm:extensions:list"),
    install: () => ipcRenderer.invoke("ahm:extensions:install"),
    remove: id => ipcRenderer.invoke("ahm:extensions:remove", id)
  }
});
