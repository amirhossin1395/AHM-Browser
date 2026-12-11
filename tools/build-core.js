// © 2026 AHM Browser
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const outputDir = path.join(root, "desktop", "bin");
const executable = process.platform === "win32" ? "ahm-core.exe" : "ahm-core";
const output = path.join(outputDir, executable);

fs.mkdirSync(outputDir, { recursive: true });
const result = spawnSync("go", [
  "-C", root, "build", "-trimpath", "-ldflags=-s -w",
  "-o", output, "./cmd/ahm-core"
], { stdio: "inherit", windowsHide: true });

if (result.error) {
  console.error("Go SDK was not found. Install Go 1.23 or newer to build AHM Browser from source.");
  process.exit(1);
}
if (result.status !== 0) process.exit(result.status || 1);
console.log("Built bundled AHM Go core:", output);
