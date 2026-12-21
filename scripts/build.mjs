import { build } from "esbuild";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXT_DIR = resolve(ROOT, "dist/extension");
const EXT_ICONS = resolve(EXT_DIR, "icons");
mkdirSync(EXT_ICONS, { recursive: true });

await Promise.all([
  build({
    entryPoints: [resolve(ROOT, "src/background.ts")],
    bundle: true,
    format: "iife",
    target: "es2021",
    outfile: resolve(EXT_DIR, "background.js"),
  }),
  build({
    entryPoints: [resolve(ROOT, "src/page_bridge.ts")],
    bundle: true,
    format: "iife",
    target: "es2021",
    outfile: resolve(EXT_DIR, "page_bridge.js"),
  }),
  build({
    entryPoints: [resolve(ROOT, "src/content_entry.ts")],
    bundle: true,
    format: "iife",
    target: "es2021",
    outfile: resolve(EXT_DIR, "content.js"),
  }),
  build({
    entryPoints: [resolve(ROOT, "src/popup.ts")],
    bundle: true,
    format: "iife",
    target: "es2021",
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
  name: "SubFlow · Serverless AI Bilingual Video Companion",
  version: "0.2.2",
  description:
    "Zero-backend AI bilingual subtitles, speech recognition for captionless videos, chapters, AI tutor & Obsidian export for Desktop and Mobile YouTube.",
  icons: {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png",
  },
  permissions: ["storage"],
  host_permissions: ["http://*/*", "https://*/*"],
  action: {
    default_title: "SubFlow Settings",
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
      matches: ["https://www.youtube.com/*", "https://m.youtube.com/*"],
      js: ["page_bridge.js"],
      run_at: "document_start",
      world: "MAIN",
    },
    {
      matches: ["https://www.youtube.com/*", "https://m.youtube.com/*"],
      css: ["styles.css"],
      js: ["content.js"],
      run_at: "document_idle",
    },
  ],
};

writeFileSync(resolve(EXT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

const userscriptBanner = `// ==UserScript==
// @name         SubFlow · AI 双语视频伴学插件 (Desktop & Mobile Safari)
// @namespace    https://github.com/jie7397/subflow-
// @version      0.2.2
// @description  零后端服务器！在电脑与手机 YouTube (m.youtube.com) 原生挂载大模型精校双语字幕、无字幕语音识别、章节导览、随堂 AI 助教与一键导入 Obsidian。
// @author       jie7397
// @homepageURL  https://github.com/jie7397/subflow-
// @downloadURL  https://raw.githubusercontent.com/jie7397/subflow-/main/dist/subflow.user.js
// @updateURL    https://raw.githubusercontent.com/jie7397/subflow-/main/dist/subflow.user.js
// @match        *://www.youtube.com/*
// @match        *://m.youtube.com/*
// @match        *://youtube.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      *
// @run-at       document-end
// ==/UserScript==
`;

await build({
  entryPoints: [resolve(ROOT, "src/userscript_entry.ts")],
  bundle: true,
  format: "iife",
  target: "es2021",
  loader: { ".css": "text" },
  banner: { js: userscriptBanner },
  outfile: resolve(ROOT, "dist/subflow.user.js"),
});

console.log("✅ Built dist/extension/ (MV3 Extension) and dist/subflow.user.js (Mobile/Desktop Userscript)");
