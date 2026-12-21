import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXT_DIR = resolve(ROOT, "dist/extension");
const ZIP_OUT = resolve(ROOT, "dist/subflow-chrome-extension.zip");

rmSync(ZIP_OUT, { force: true });
execFileSync("zip", ["-r", "-q", ZIP_OUT, ".", "-x", "*.DS_Store"], { cwd: EXT_DIR });

console.log("📦 Packaged Chrome Web Store / Edge Add-ons bundle -> dist/subflow-chrome-extension.zip");
