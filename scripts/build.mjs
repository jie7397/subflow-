import { build } from "esbuild";
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXT_DIR = resolve(ROOT, "dist/extension");
const EXT_ICONS = resolve(EXT_DIR, "icons");

rmSync(EXT_DIR, { recursive: true, force: true });
mkdirSync(EXT_ICONS, { recursive: true });

await Promise.all([
  build({
    entryPoints: [resolve(ROOT, "src/background.ts")],
    bundle: true,
    format: "iife",
    target: "es2022",
    outfile: resolve(EXT_DIR, "background.js"),
  }),
  build({
    entryPoints: [resolve(ROOT, "src/page_bridge.ts")],
    bundle: true,
    format: "iife",
    target: "es2022",
    outfile: resolve(EXT_DIR, "page_bridge.js"),
  }),
  build({
    entryPoints: [resolve(ROOT, "src/content_entry.ts")],
    bundle: true,
    format: "iife",
    target: "es2022",
    loader: { ".css": "text" },
    outfile: resolve(EXT_DIR, "content.js"),
  }),
  build({
    entryPoints: [resolve(ROOT, "src/popup.ts")],
    bundle: true,
    format: "iife",
    target: "es2022",
    outfile: resolve(EXT_DIR, "popup.js"),
  }),
]);

copyFileSync(resolve(ROOT, "src/styles.css"), resolve(EXT_DIR, "styles.css"));
copyFileSync(resolve(ROOT, "src/popup.html"), resolve(EXT_DIR, "popup.html"));
for (const sz of [16, 48, 128]) {
  copyFileSync(resolve(ROOT, `icons/icon${sz}.png`), resolve(EXT_ICONS, `icon${sz}.png`));
}

const manifest = {
  manifest_version: 3,
  name: "SubFlow · 全网 AI 双语视频伴学扩展",
  short_name: "SubFlow",
  version: "0.4.0",
  description:
    "支持 YouTube、Coursera、X/Twitter、B站及任意网页视频的纯前端 AI 双语字幕、无字幕语音识别、随堂 AI 助教与完整字幕导入 Obsidian。",
  icons: {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png",
  },
  permissions: ["storage"],
  host_permissions: ["https://*/*", "http://localhost/*", "http://127.0.0.1/*"],
  action: {
    default_title: "SubFlow 双语视频伴学",
    default_popup: "popup.html",
    default_icon: {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
    },
  },
  background: {
    service_worker: "background.js",
  },
  content_scripts: [
    {
      matches: ["https://*/*", "http://localhost/*", "http://127.0.0.1/*"],
      js: ["page_bridge.js"],
      run_at: "document_start",
      world: "MAIN",
      all_frames: true,
    },
    {
      matches: ["https://*/*", "http://localhost/*", "http://127.0.0.1/*"],
      js: ["content.js"],
      run_at: "document_idle",
      all_frames: true,
    },
  ],
};

writeFileSync(resolve(EXT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

console.log("✅ Built universal desktop MV3 extension -> dist/extension/ (v0.4.0)");
