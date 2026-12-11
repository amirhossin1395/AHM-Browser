const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("ahmBrowser", {
  version: "0.1.0"
});
