/**
 * Universal Browser `<video>` AI Bilingual Companion UI (Shadow DOM Isolated).
 * Works across X/Twitter (`x.com`), Coursera (`www.coursera.org`), Bilibili, Vimeo,
 * edX, Udemy, university course sites, and any HTML5 `<video>` (including iframes & Fullscreen)!
 */
import { runDirectAudioAsrPipeline, startLiveElementAsr } from "./asr";
import {
  downloadBilingualSrt,
  downloadMarkdownNote,
  openInObsidianApp,
  sanitizeNoteTitle,
  TranscriptExportLang,
} from "./exporter";
import { probeUniversalVideoMedia, resolveVideoContextMeta } from "./media_probe";
import { askContextTutor, formatTimestamp, runCaptionTranslationPipeline } from "./pipeline";
import { deleteCachedVideo, getCachedVideo, getSettings, saveSettings } from "./storage";
import { CachedVideoData, QARecord } from "./types";

const UNIVERSAL_EXTRA_CSS = `
:host {
  all: initial;
}
#sf-u-root {
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Inter", sans-serif;
  color: #f1f5f9;
}
#sf-u-hover-pill {
  position: fixed;
  display: none;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(8, 13, 23, 0.88);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(56, 189, 248, 0.55);
  color: #f8fafc;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  z-index: 2147483641;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45);
  transition: transform 0.12s ease, background 0.15s ease;
  user-select: none;
}
#sf-u-hover-pill:hover {
  background: #0284c7;
  border-color: #7dd3fc;
  transform: scale(1.03);
}
#sf-u-sub-bar {
  position: fixed;
  display: none;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  max-width: min(820px, 90vw);
  min-width: 260px;
  padding: 9px 16px 8px 16px;
  border-radius: 12px;
  background: rgba(8, 12, 20, 0.86);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(148, 163, 184, 0.24);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
  z-index: 2147483642;
  text-align: center;
  cursor: grab;
  user-select: none;
}
#sf-u-sub-bar:active {
  cursor: grabbing;
}
#sf-u-sub-tools {
  display: none;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 3px;
  padding-top: 5px;
  border-top: 1px solid rgba(148, 163, 184, 0.18);
}
#sf-u-sub-bar:hover #sf-u-sub-tools,
#sf-u-sub-bar.sf-idle #sf-u-sub-tools {
  display: flex;
}
.sf-u-mini-btn {
  background: rgba(30, 41, 59, 0.9);
  color: #e2e8f0;
  border: 1px solid rgba(100, 116, 139, 0.4);
  border-radius: 5px;
  height: 23px;
  padding: 0 7px;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
}
.sf-u-mini-btn:hover {
  background: #0284c7;
  border-color: #38bdf8;
  color: #fff;
}
.sf-u-mini-btn.sf-active {
  background: rgba(2, 132, 199, 0.35);
  border-color: #38bdf8;
  color: #7dd3fc;
}
#sf-u-drawer {
  position: fixed;
  top: 64px;
  right: 16px;
  width: 370px;
  max-width: calc(100vw - 24px);
  height: min(600px, calc(100vh - 88px));
  z-index: 2147483643;
  display: none;
}
#sf-u-drawer.sf-open {
  display: flex;
}
#sf-u-drawer #sf-ext-sidebar {
  height: 100%;
  margin-bottom: 0;
}
`;

export function startUniversalVideoUI(baseCssText: string): void {
  if ((window as unknown as { __SUBFLOW_UNIVERSAL_STARTED__?: boolean }).__SUBFLOW_UNIVERSAL_STARTED__) {
    return;
  }
  (window as unknown as { __SUBFLOW_UNIVERSAL_STARTED__?: boolean }).__SUBFLOW_UNIVERSAL_STARTED__ = true;

  const isXHost = /(^|\.)(x|twitter)\.com$/i.test(location.hostname);

  let hostEl: HTMLDivElement | null = null;
  let shadow: ShadowRoot | null = null;
  const ui: Record<string, any> = {};

  let hoveredVideo: HTMLVideoElement | null = null;
  let hoverHideTimer: number | null = null;

  let targetVideo: HTMLVideoElement | null = null;
  let currentVideoId: string | null = null;
  let videoData: CachedVideoData | null = null;
  let activeCueIdx = -1;
  let autoFollow = true;
  let loopCue = false;
  let subMode: "both" | "zh" | "en" = "both";
  let exportLangMode: TranscriptExportLang = "both";
  let zhSize = 18.5;
  let enSize = 13.5;
  let starredIds = new Set<number>();
  let qaHistory: QARecord[] = [];
  let programmaticScroll = false;
  let stopLiveAsr: (() => void) | null = null;

  // Custom drag offset relative to viewport (null = auto-anchor to active <video>)
  let customPos: { left: number; top: number } | null = null;

  function h(
    tag: string,
    attrs: Record<string, any> = {},
    children: Array<Node | string | null | undefined> = []
  ): HTMLElement {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      if (k === "className") node.className = v;
      else if (k === "text") node.textContent = String(v);
      else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
      else if (k.startsWith("on") && typeof v === "function") {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else {
        node.setAttribute(k, String(v));
      }
    }
    for (const child of children) {
      if (child === null || child === undefined) continue;
      if (typeof child === "string") node.appendChild(document.createTextNode(child));
      else node.appendChild(child);
    }
    return node;
  }

  function clearNode(node: HTMLElement | null | undefined) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function isQualifyingVideo(v: HTMLVideoElement): boolean {
    const rect = v.getBoundingClientRect();
    if (rect.width < 220 || rect.height < 120) return false;
    if (rect.bottom < 0 || rect.top > window.innerHeight) return false;
    // Filter out short silent decorative background loops on marketing sites (keep X videos which autoplay muted!)
    if (!isXHost && v.loop && v.muted && v.duration > 0 && v.duration < 12 && !v.controls) {
      return false;
    }
    return true;
  }

  function findBestPageVideo(): HTMLVideoElement | null {
    const videos = Array.from(document.querySelectorAll("video")).filter(isQualifyingVideo);
    if (!videos.length) return null;
    // Prefer currently playing video, otherwise largest visible area
    const playing = videos.filter((v) => !v.paused && !v.ended);
    const pool = playing.length ? playing : videos;
    return pool.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      return rb.width * rb.height - ra.width * ra.height;
    })[0];
  }

  function ensureShadowUI() {
    if (hostEl && shadow) {
      const desiredParent = (document.fullscreenElement as HTMLElement) || document.documentElement;
      if (hostEl.parentElement !== desiredParent) {
        desiredParent.appendChild(hostEl);
      }
      return;
    }

    hostEl = document.createElement("div");
    hostEl.id = "subflow-universal-host";
    Object.assign(hostEl.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: "0",
      height: "0",
      zIndex: "2147483640",
      pointerEvents: "none",
    });
    shadow = hostEl.attachShadow({ mode: "open" });

    const styleEl = document.createElement("style");
    styleEl.textContent = baseCssText + "\n" + UNIVERSAL_EXTRA_CSS;
    shadow.appendChild(styleEl);

    ui.root = h("div", { id: "sf-u-root", style: { pointerEvents: "auto" } });
    shadow.appendChild(ui.root);

    // 1. Hover trigger pill ("SubFlow ✨")
    ui.hoverPill = h(
      "button",
      {
        id: "sf-u-hover-pill",
        type: "button",
        onMouseenter: () => {
          if (hoverHideTimer) clearTimeout(hoverHideTimer);
        },
        onClick: (e: MouseEvent) => {
          e.stopPropagation();
          e.preventDefault();
          const v = hoveredVideo || findBestPageVideo();
          if (v) attachAndRunOnVideo(v, true);
        },
      },
      ["SubFlow ✨ 双语字幕"]
    );
    ui.root.appendChild(ui.hoverPill);

    // 2. Floating Draggable Bilingual Subtitle Bar
    ui.subZh = h("div", { className: "sf-zh-line", text: "SubFlow 已挂载" });
    ui.subEn = h("div", { className: "sf-en-line", text: "" });
    ui.modeBtn = h("button", { className: "sf-u-mini-btn", onClick: cycleSubMode }, ["双语"]);
    ui.loopBtn = h("button", { className: "sf-u-mini-btn", onClick: toggleLoop }, ["🔁 循环"]);
    ui.drawerBtn = h(
      "button",
      {
        className: "sf-u-mini-btn",
        onClick: () => ui.drawerWrap.classList.toggle("sf-open"),
      },
      ["📖 伴学面板"]
    );

    const subTools = h("div", { id: "sf-u-sub-tools" }, [
      h("button", { className: "sf-u-mini-btn", onClick: () => runTranslateFlow(false) }, ["✨ 生成字幕"]),
      h("button", { className: "sf-u-mini-btn", onClick: () => runTranslateFlow(true) }, ["🎙️ 听写"]),
      ui.modeBtn,
      ui.loopBtn,
      h("button", { className: "sf-u-mini-btn", onClick: () => changeFontSize(-1.5) }, ["A-"]),
      h("button", { className: "sf-u-mini-btn", onClick: () => changeFontSize(1.5) }, ["A+"]),
      ui.drawerBtn,
      h("button", { className: "sf-u-mini-btn", onClick: handleObsidianExport }, ["📓 存 Obsidian"]),
      h("button", { className: "sf-u-mini-btn", onClick: openSettingsModal }, ["⚙️"]),
      h("button", { className: "sf-u-mini-btn", onClick: detachCurrentVideo, title: "关闭悬浮字幕" }, ["✕"]),
    ]);

    ui.subBar = h(
      "div",
      {
        id: "sf-u-sub-bar",
        className: "sf-idle",
        onDblclick: () => {
          customPos = null;
          positionOverlays();
        },
      },
      [ui.subZh, ui.subEn, subTools]
    );
    enableDragging(ui.subBar);
    ui.root.appendChild(ui.subBar);

    // 3. Collapsible Floating Companion Drawer (Full Transcript + Chapters + AI Tutor + Obsidian)
    ui.domainBadge = h("span", { className: "sf-domain-tag", style: { display: "none" } });
    const sideHeader = h("div", { className: "sf-side-header" }, [
      h("div", { className: "sf-brand" }, [
        h("span", { className: "sf-badge", text: "SubFlow" }),
        h("span", { text: "通用伴学" }),
        ui.domainBadge,
      ]),
      h("div", { className: "sf-ctrl-group" }, [
        h(
          "button",
          {
            className: "sf-btn",
            onClick: async () => {
              if (currentVideoId) await deleteCachedVideo(currentVideoId);
              runTranslateFlow(false);
            },
          },
          ["重翻"]
        ),
        h(
          "button",
          {
            className: "sf-btn",
            onClick: () => {
              if (videoData) downloadBilingualSrt(videoData, "both");
            },
          },
          [".srt"]
        ),
        h("button", { className: "sf-btn", onClick: openSettingsModal }, ["⚙️"]),
        h(
          "button",
          {
            className: "sf-btn",
            onClick: () => ui.drawerWrap.classList.remove("sf-open"),
          },
          ["收起"]
        ),
      ]),
    ]);

    ui.progressText = h("span", { text: "准备中..." });
    ui.progressBar = h("div", { className: "sf-progress-bar" }, [ui.progressText]);

    ui.tabTranscriptBtn = h(
      "button",
      { className: "sf-tab sf-active", onClick: () => switchTab("transcript") },
      ["双语字幕"]
    );
    ui.tabChaptersBtn = h("button", { className: "sf-tab", onClick: () => switchTab("chapters") }, ["章节导览"]);
    ui.tabTutorBtn = h("button", { className: "sf-tab", onClick: () => switchTab("tutor") }, ["AI 助教 & 笔记"]);

    ui.searchInput = h("input", {
      className: "sf-input",
      type: "text",
      placeholder: "搜索中英文字幕...",
      onInput: () => renderCueList(),
    });
    ui.followBtn = h(
      "button",
      {
        className: "sf-btn sf-btn-active",
        onClick: () => {
          autoFollow = !autoFollow;
          ui.followBtn.classList.toggle("sf-btn-active", autoFollow);
          if (autoFollow) highlightActiveCue();
        },
      },
      ["跟随"]
    );
    ui.cueList = h("div", {
      className: "sf-scroll-list",
      onScroll: () => {
        if (!programmaticScroll && autoFollow) {
          autoFollow = false;
          ui.followBtn.classList.remove("sf-btn-active");
        }
      },
    });

    ui.paneTranscript = h("div", { className: "sf-pane sf-active" }, [
      h("div", { className: "sf-toolbar" }, [ui.searchInput, ui.followBtn]),
      ui.cueList,
    ]);
    ui.chapterList = h("div", { className: "sf-scroll-list" });
    ui.paneChapters = h("div", { className: "sf-pane" }, [ui.chapterList]);

    ui.qaList = h("div", { className: "sf-qa-list" }, [
      h("div", {
        style: { color: "#94a3b8", fontSize: "12px" },
        text: "点击下方按钮，AI 自动结合当前播放位置前后的双语字幕上下文答疑。",
      }),
    ]);
    ui.askInput = h("input", {
      className: "sf-input",
      type: "text",
      placeholder: "针对当前片段提问...",
      onKeydown: (e: KeyboardEvent) => {
        if (e.key === "Enter") sendTutorQuestion();
      },
    });
    ui.notesArea = h("textarea", {
      className: "sf-textarea",
      placeholder: "随堂个人笔记（自动保存在本地）...",
      onInput: () => saveLocalStudy(),
    });
    ui.starredLabel = h("span", { style: { fontSize: "11.5px", color: "#94a3b8" }, text: "已收藏: 0 条" });

    ui.paneTutor = h("div", { className: "sf-pane" }, [
      h("div", { className: "sf-tutor-wrap" }, [
        h("div", { className: "sf-ctrl-group" }, [
          h(
            "button",
            { className: "sf-btn", onClick: () => askPreset("请用清晰直白的中文讲透当前这段的核心观点与背后逻辑。") },
            ["💡 讲透这段"]
          ),
          h(
            "button",
            { className: "sf-btn", onClick: () => askPreset("请拆解当前片段涉及的关键技术细节或核心术语。") },
            ["📐 拆解细节"]
          ),
          h(
            "button",
            { className: "sf-btn", onClick: () => askPreset("请总结这段视频的核心要点。") },
            ["📝 提炼要点"]
          ),
        ]),
        ui.qaList,
        h("div", { style: { display: "flex", gap: "6px" } }, [
          ui.askInput,
          h("button", { className: "sf-btn sf-btn-primary", onClick: sendTutorQuestion }, ["提问"]),
        ]),
        ui.notesArea,
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } }, [
          ui.starredLabel,
          h("div", { className: "sf-ctrl-group" }, [
            h("button", { className: "sf-btn", onClick: handleMarkdownDownload }, ["下载 .md"]),
            h("button", { className: "sf-btn sf-btn-primary", onClick: handleObsidianExport }, ["存入 Obsidian"]),
          ]),
        ]),
      ]),
    ]);

    const sidebarInner = h("div", { id: "sf-ext-sidebar" }, [
      sideHeader,
      ui.progressBar,
      h("div", { className: "sf-side-body" }, [
        h("div", { className: "sf-tabs" }, [ui.tabTranscriptBtn, ui.tabChaptersBtn, ui.tabTutorBtn]),
        ui.paneTranscript,
        ui.paneChapters,
        ui.paneTutor,
      ]),
    ]);
    ui.drawerWrap = h("div", { id: "sf-u-drawer" }, [sidebarInner]);
    ui.root.appendChild(ui.drawerWrap);

    // 4. API Settings Modal
    ui.cfgBase = h("input", { className: "sf-input", type: "text", placeholder: "https://api.siliconflow.cn/v1" });
    ui.cfgKey = h("input", { className: "sf-input", type: "password", placeholder: "sk-... / pk-..." });
    ui.cfgModel = h("input", { className: "sf-input", type: "text", placeholder: "deepseek-ai/DeepSeek-V4.1-Flash" });
    ui.cfgAsrBase = h("input", { className: "sf-input", type: "text", placeholder: "https://api.siliconflow.cn/v1" });
    ui.cfgAsrKey = h("input", { className: "sf-input", type: "password", placeholder: "留空则自动复用上方大模型 Key" });
    ui.cfgAsrModel = h("input", { className: "sf-input", type: "text", placeholder: "FunAudioLLM/SenseVoiceSmall" });

    const applyPreset = (p: { llmBase: string; llmModel: string; asrBase?: string; asrModel?: string }) => {
      ui.cfgBase.value = p.llmBase;
      ui.cfgModel.value = p.llmModel;
      if (p.asrBase) ui.cfgAsrBase.value = p.asrBase;
      if (p.asrModel) ui.cfgAsrModel.value = p.asrModel;
    };

    ui.settingsBackdrop = h(
      "div",
      {
        id: "sf-ext-modal-backdrop",
        onClick: (e: MouseEvent) => {
          if (e.target === ui.settingsBackdrop) ui.settingsBackdrop.classList.remove("sf-open");
        },
      },
      [
        h("div", { className: "sf-modal" }, [
          h("div", { style: { fontWeight: "700", fontSize: "15px" }, text: "⚙️ SubFlow 模型与语音识别配置" }),
          h("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px" } }, [
            h(
              "button",
              {
                className: "sf-btn sf-btn-primary",
                onClick: () =>
                  applyPreset({
                    llmBase: "https://api.siliconflow.cn/v1",
                    llmModel: "deepseek-ai/DeepSeek-V4.1-Flash",
                    asrBase: "https://api.siliconflow.cn/v1",
                    asrModel: "FunAudioLLM/SenseVoiceSmall",
                  }),
              },
              ["⚡ 硅基流动 (免VPN)"]
            ),
            h(
              "button",
              {
                className: "sf-btn",
                onClick: () => applyPreset({ llmBase: "https://api.deepseek.com/v1", llmModel: "deepseek-chat" }),
              },
              ["DeepSeek"]
            ),
            h(
              "button",
              {
                className: "sf-btn",
                onClick: () =>
                  applyPreset({
                    llmBase: "https://generativelanguage.googleapis.com/v1beta/openai",
                    llmModel: "gemini-4-hydrogen",
                  }),
              },
              ["Gemini"]
            ),
            h(
              "button",
              {
                className: "sf-btn",
                onClick: () =>
                  applyPreset({
                    llmBase: "https://api.openai.com/v1",
                    llmModel: "gpt-4o-mini",
                    asrBase: "https://api.groq.com/openai/v1",
                    asrModel: "whisper-large-v3-turbo",
                  }),
              },
              ["OpenAI"]
            ),
          ]),
          h("div", { className: "sf-field" }, [h("label", { text: "大模型 Base URL" }), ui.cfgBase]),
          h("div", { className: "sf-field" }, [h("label", { text: "大模型 API Key" }), ui.cfgKey]),
          h("div", { className: "sf-field" }, [h("label", { text: "翻译与助教模型名称" }), ui.cfgModel]),
          h("div", { className: "sf-field" }, [h("label", { text: "语音识别 Base URL" }), ui.cfgAsrBase]),
          h("div", { className: "sf-field" }, [h("label", { text: "语音识别 API Key (可选)" }), ui.cfgAsrKey]),
          h("div", { className: "sf-field" }, [h("label", { text: "语音识别模型名称" }), ui.cfgAsrModel]),
          h("div", { style: { display: "flex", justifyContent: "flex-end", gap: "8px" } }, [
            h("button", { className: "sf-btn", onClick: () => ui.settingsBackdrop.classList.remove("sf-open") }, [
              "取消",
            ]),
            h("button", { className: "sf-btn sf-btn-primary", onClick: saveSettingsFromModal }, ["保存设置"]),
          ]),
        ]),
      ]
    );
    ui.root.appendChild(ui.settingsBackdrop);

    // 5. On-Demand Obsidian Full-Transcript Export Modal
    const onObsKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        confirmObsidianExport();
      }
    };
    ui.obsTitle = h("input", { className: "sf-input", type: "text", onKeydown: onObsKey });
    ui.obsFolder = h("input", {
      className: "sf-input",
      type: "text",
      placeholder: "可选：库内子文件夹 (如 课程笔记/Coursera)",
      onKeydown: onObsKey,
    });
    const makeLangBtn = (mode: TranscriptExportLang, label: string) =>
      h(
        "button",
        {
          type: "button",
          className: `sf-btn ${exportLangMode === mode ? "sf-btn-active" : ""}`,
          onClick: () => {
            exportLangMode = mode;
            ui.obsLangBoth.classList.toggle("sf-btn-active", mode === "both");
            ui.obsLangZh.classList.toggle("sf-btn-active", mode === "zh");
            ui.obsLangEn.classList.toggle("sf-btn-active", mode === "en");
          },
        },
        [label]
      );
    ui.obsLangBoth = makeLangBtn("both", "中英双语全文");
    ui.obsLangZh = makeLangBtn("zh", "仅中文全文");
    ui.obsLangEn = makeLangBtn("en", "仅英文全文");

    ui.obsidianBackdrop = h(
      "div",
      {
        id: "sf-ext-obs-backdrop",
        onClick: (e: MouseEvent) => {
          if (e.target === ui.obsidianBackdrop) ui.obsidianBackdrop.classList.remove("sf-open");
        },
      },
      [
        h("div", { className: "sf-modal" }, [
          h("div", { style: { fontWeight: "700", fontSize: "15px" }, text: "📓 存入 Obsidian（完整字幕）" }),
          h("div", {
            style: { fontSize: "11.5px", color: "#94a3b8" },
            text: "将当前视频完整字幕与来源链接直接写入你正在使用的 Obsidian 库：",
          }),
          h("div", { className: "sf-field" }, [
            h("label", { text: "导出字幕语言" }),
            h("div", { className: "sf-ctrl-group" }, [ui.obsLangBoth, ui.obsLangZh, ui.obsLangEn]),
          ]),
          h("div", { className: "sf-field" }, [h("label", { text: "笔记文件名" }), ui.obsTitle]),
          h("div", { className: "sf-field" }, [
            h("label", { text: "保存到子文件夹 (可选，自动写入当前打开的库)" }),
            ui.obsFolder,
          ]),
          h("div", { style: { display: "flex", justifyContent: "flex-end", gap: "8px" } }, [
            h("button", { className: "sf-btn", onClick: () => ui.obsidianBackdrop.classList.remove("sf-open") }, [
              "取消",
            ]),
            h("button", { className: "sf-btn sf-btn-primary", onClick: confirmObsidianExport }, ["立即写入 Obsidian"]),
          ]),
        ]),
      ]
    );
    ui.root.appendChild(ui.obsidianBackdrop);

    ui.toast = h("div", { className: "sf-toast" });
    ui.root.appendChild(ui.toast);

    const parent = (document.fullscreenElement as HTMLElement) || document.documentElement;
    parent.appendChild(hostEl);
  }

  function enableDragging(el: HTMLElement) {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    el.addEventListener("mousedown", (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.tagName === "BUTTON") return;
      dragging = true;
      const r = el.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = r.left;
      origTop = r.top;
      e.preventDefault();
    });

    window.addEventListener("mousemove", (e: MouseEvent) => {
      if (!dragging) return;
      customPos = {
        left: Math.max(8, Math.min(window.innerWidth - 160, origLeft + (e.clientX - startX))),
        top: Math.max(8, Math.min(window.innerHeight - 60, origTop + (e.clientY - startY))),
      };
      positionOverlays();
    });

    window.addEventListener("mouseup", () => {
      dragging = false;
    });
  }

  function showToast(msg: string) {
    ensureShadowUI();
    ui.toast.textContent = msg;
    ui.toast.style.display = "block";
    clearTimeout(ui.toast._t);
    ui.toast._t = setTimeout(() => {
      ui.toast.style.display = "none";
    }, 3600);
  }

  function positionOverlays() {
    if (!ui.root) return;

    // Position hover trigger pill at top-right of hoveredVideo (hide if already attached to that exact video)
    if (hoveredVideo && hoveredVideo.isConnected && hoveredVideo !== targetVideo && isQualifyingVideo(hoveredVideo)) {
      const r = hoveredVideo.getBoundingClientRect();
      ui.hoverPill.style.display = "inline-flex";
      ui.hoverPill.style.top = `${Math.max(8, r.top + 12)}px`;
      ui.hoverPill.style.left = `${Math.max(12, r.right - 150)}px`;
    } else {
      ui.hoverPill.style.display = "none";
    }

    // Position subtitle bar on targetVideo
    if (!targetVideo || !targetVideo.isConnected) {
      if (ui.subBar) ui.subBar.style.display = "none";
      return;
    }

    const r = targetVideo.getBoundingClientRect();
    if (r.bottom < 40 || r.top > window.innerHeight - 40 || r.width < 120) {
      ui.subBar.style.display = "none";
      return;
    }

    ui.subBar.style.display = "flex";
    ui.subBar.style.maxWidth = `${Math.max(260, Math.min(820, r.width * 0.92))}px`;

    if (customPos) {
      ui.subBar.style.left = `${customPos.left}px`;
      ui.subBar.style.top = `${customPos.top}px`;
      ui.subBar.style.bottom = "auto";
      ui.subBar.style.transform = "none";
    } else {
      const centerX = r.left + r.width / 2;
      const bottomOffset = Math.max(16, window.innerHeight - r.bottom + 46);
      ui.subBar.style.left = `${centerX}px`;
      ui.subBar.style.top = "auto";
      ui.subBar.style.bottom = `${bottomOffset}px`;
      ui.subBar.style.transform = "translateX(-50%)";
    }
  }

  async function attachAndRunOnVideo(videoEl: HTMLVideoElement, autoTriggerTranslate: boolean) {
    ensureShadowUI();
    if (stopLiveAsr) {
      stopLiveAsr();
      stopLiveAsr = null;
    }

    targetVideo = videoEl;
    customPos = null;
    const meta = resolveVideoContextMeta(videoEl);
    currentVideoId = meta.videoId;
    videoData = null;
    activeCueIdx = -1;
    qaHistory = [];
    restoreLocalStudy(meta.videoId);
    ui.hoverPill.style.display = "none";
    positionOverlays();

    const cached = await getCachedVideo(meta.videoId);
    if (cached && cached.cues.length > 0) {
      videoData = cached;
      activeCueIdx = 0;
      ui.subBar.classList.remove("sf-idle");
      updateDomainTag(cached.domain);
      renderCueList();
      renderChapters();
      syncSubtitleDisplay();
      showToast("✅ 已加载本地缓存的双语字幕");
      return;
    }

    ui.subBar.classList.add("sf-idle");
    ui.subZh.textContent = "准备生成双语字幕...";
    ui.subEn.textContent = meta.title.slice(0, 64);

    if (autoTriggerTranslate) {
      await runTranslateFlow(false);
    }
  }

  function detachCurrentVideo() {
    if (stopLiveAsr) {
      stopLiveAsr();
      stopLiveAsr = null;
    }
    targetVideo = null;
    currentVideoId = null;
    videoData = null;
    if (ui.subBar) ui.subBar.style.display = "none";
    if (ui.drawerWrap) ui.drawerWrap.classList.remove("sf-open");
  }

  async function runTranslateFlow(forceAsr: boolean) {
    if (!targetVideo) {
      const best = findBestPageVideo();
      if (!best) {
        showToast("未在当前页面检测到可播放的视频");
        return;
      }
      targetVideo = best;
    }

    const cfg = await getSettings();
    if (!cfg.llmApiKey.trim()) {
      openSettingsModal();
      showToast("⚙️ 请先填入大模型 API Key");
      return;
    }

    const videoEl = targetVideo;
    const meta = resolveVideoContextMeta(videoEl);
    currentVideoId = meta.videoId;
    const activeVid = meta.videoId;

    if (stopLiveAsr) {
      stopLiveAsr();
      stopLiveAsr = null;
    }

    ui.subZh.textContent = "🔍 正在探测视频字幕轨与音频流...";
    ui.subEn.textContent = "";
    positionOverlays();

    try {
      const probed = await probeUniversalVideoMedia(videoEl);
      const isCancelled = () => currentVideoId !== activeVid;

      // Path 1: Native WebVTT / SRT / HLS Subtitles / Bilibili CC -> Full pre-translation in seconds!
      if (!forceAsr && !probed.no_captions && probed.raw_transcript.length > 0) {
        ui.progressBar.classList.add("sf-visible");
        ui.subBar.classList.remove("sf-idle");
        await runCaptionTranslationPipeline({
          videoId: activeVid,
          sourceUrl: probed.source_url,
          title: probed.title,
          author: probed.author,
          rawSegments: probed.raw_transcript,
          isGenerated: probed.is_generated,
          cfg,
          isCancelled,
          onProgress: (data, done, total) => {
            if (isCancelled()) return;
            videoData = data;
            if (activeCueIdx < 0) activeCueIdx = 0;
            updateDomainTag(data.domain);
            const pct = Math.round((done / Math.max(1, total)) * 100);
            ui.progressText.textContent = `⚡ 并发精翻字幕：${done}/${total} 批 (${pct}%)`;
            renderCueList();
            renderChapters();
            syncSubtitleDisplay();
          },
        });
        if (!isCancelled()) {
          ui.progressBar.classList.remove("sf-visible");
          showToast(`✅ 全片 ${videoData?.cues.length || 0} 句双语字幕已就绪！`);
        }
        return;
      }

      // Path 2: Downloadable MP4 or X/Twitter HLS fMP4 audio-only stream -> Full-video SenseVoice/Whisper ASR!
      if (probed.audio_stream_url) {
        try {
          ui.progressBar.classList.add("sf-visible");
          ui.subBar.classList.remove("sf-idle");
          ui.subZh.textContent = "📥 无原生字幕 · 正在拉取轻量音轨进行全片语音识别...";
          await runDirectAudioAsrPipeline({
            videoId: activeVid,
            sourceUrl: probed.source_url,
            title: probed.title,
            author: probed.author,
            audioUrl: probed.audio_stream_url,
            cfg,
            isCancelled,
            onProgress: (data, done, total, stage) => {
              if (isCancelled()) return;
              videoData = data;
              if (activeCueIdx < 0 && data.cues.length) activeCueIdx = 0;
              updateDomainTag(data.domain);
              if (stage === "downloading_audio") {
                ui.progressText.textContent = "📥 正在拉取轻量音轨并切片...";
              } else {
                const pct = Math.round((done / Math.max(1, total)) * 100);
                ui.progressText.textContent = `🎙️ 语音识别 + 双语精翻：${done}/${total} 段 (${pct}%)`;
              }
              renderCueList();
              renderChapters();
              syncSubtitleDisplay();
            },
          });
          if (!isCancelled()) {
            ui.progressBar.classList.remove("sf-visible");
            showToast("✅ 语音识别与全片双语字幕生成完成！");
          }
          return;
        } catch {
          // Fall through seamlessly to Path 3 live element capture
        }
      }

      // Path 3: Live `<video>` stream dictation fallback (works on encrypted/chunked MSE streams & live streams)
      if (videoEl.muted) {
        videoEl.muted = false;
      }
      ui.progressBar.classList.add("sf-visible");
      ui.subBar.classList.remove("sf-idle");
      ui.progressText.textContent = "🎙️ 实时听写同传中（随播放流式生成双语字幕）...";
      ui.subZh.textContent = "🎙️ 正在实时听写当前播放音频（约 12 秒出首句双语字幕）...";
      stopLiveAsr = startLiveElementAsr({
        videoEl,
        videoId: activeVid,
        sourceUrl: probed.source_url,
        title: probed.title,
        author: probed.author,
        cfg,
        onUpdate: (data) => {
          if (isCancelled()) return;
          videoData = data;
          updateDomainTag(data.domain);
          renderCueList();
          syncSubtitleDisplay();
        },
        onError: (errMsg) => {
          ui.progressBar.classList.remove("sf-visible");
          ui.subBar.classList.add("sf-idle");
          ui.subZh.textContent = errMsg;
          showToast("❌ " + errMsg);
        },
      });
    } catch (err: any) {
      ui.progressBar.classList.remove("sf-visible");
      ui.subBar.classList.add("sf-idle");
      const msg = err?.message || String(err);
      ui.subZh.textContent = msg;
      showToast("❌ " + msg);
    }
  }

  function updateDomainTag(domain?: string) {
    if (!ui.domainBadge) return;
    if (domain) {
      ui.domainBadge.textContent = domain;
      ui.domainBadge.style.display = "inline-block";
    } else {
      ui.domainBadge.style.display = "none";
    }
  }

  function switchTab(which: "transcript" | "chapters" | "tutor") {
    ui.tabTranscriptBtn.classList.toggle("sf-active", which === "transcript");
    ui.tabChaptersBtn.classList.toggle("sf-active", which === "chapters");
    ui.tabTutorBtn.classList.toggle("sf-active", which === "tutor");
    ui.paneTranscript.classList.toggle("sf-active", which === "transcript");
    ui.paneChapters.classList.toggle("sf-active", which === "chapters");
    ui.paneTutor.classList.toggle("sf-active", which === "tutor");
  }

  function findCueIndex(cues: CachedVideoData["cues"], t: number): number {
    if (!cues.length) return -1;
    if (t < cues[0].start) return 0;
    let lo = 0;
    let hi = cues.length - 1;
    let ans = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (cues[mid].start <= t) {
        ans = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  }

  function syncSubtitleDisplay() {
    if (!ui.subZh || !ui.subEn || !videoData || !videoData.cues.length) return;
    const idx = activeCueIdx >= 0 && activeCueIdx < videoData.cues.length ? activeCueIdx : 0;
    const cue = videoData.cues[idx];
    const zh = cue ? cue.zh || "⏳ 正在翻译..." : "";
    const en = cue ? cue.en || "" : "";

    ui.subZh.style.display = subMode === "both" || subMode === "zh" ? "block" : "none";
    ui.subEn.style.display = subMode === "both" || subMode === "en" ? "block" : "none";
    ui.subZh.style.fontSize = `${zhSize}px`;
    ui.subEn.style.fontSize = `${enSize}px`;
    ui.subZh.textContent = zh;
    ui.subEn.textContent = en;
  }

  function renderCueList() {
    if (!ui.cueList) return;
    clearNode(ui.cueList);
    const cues = videoData?.cues || [];
    const q = (ui.searchInput?.value || "").trim().toLowerCase();
    const frag = document.createDocumentFragment();
    let count = 0;

    cues.forEach((c, i) => {
      if (q && !(c.en.toLowerCase().includes(q) || (c.zh || "").toLowerCase().includes(q))) return;
      count++;
      const starBtn = h(
        "button",
        {
          className: `sf-star ${starredIds.has(c.id) ? "sf-starred" : ""}`,
          onClick: (ev: MouseEvent) => {
            ev.stopPropagation();
            if (starredIds.has(c.id)) starredIds.delete(c.id);
            else starredIds.add(c.id);
            saveLocalStudy();
            renderCueList();
          },
        },
        ["★"]
      );

      frag.appendChild(
        h(
          "div",
          {
            id: `sf-u-cue-${i}`,
            className: `sf-cue-card ${i === activeCueIdx ? "sf-active" : ""}`,
            onClick: () => seekToCue(i),
          },
          [
            h("div", { className: "sf-cue-top" }, [
              h("span", { className: "sf-ts", text: formatTimestamp(c.start) }),
              starBtn,
            ]),
            h("div", { className: "sf-cue-zh", text: c.zh || "⏳ 翻译中..." }),
            c.en && c.en !== c.zh ? h("div", { className: "sf-cue-en", text: c.en }) : null,
          ]
        )
      );
    });

    if (count === 0) {
      frag.appendChild(h("div", { style: { padding: "16px", color: "#94a3b8", fontSize: "12.5px" }, text: "暂无字幕" }));
    }
    ui.cueList.appendChild(frag);
  }

  function renderChapters() {
    if (!ui.chapterList) return;
    clearNode(ui.chapterList);
    const chapters = videoData?.chapters || [];
    if (!chapters.length) {
      ui.chapterList.appendChild(
        h("div", { style: { padding: "16px", color: "#94a3b8", fontSize: "12.5px" }, text: "字幕生成后自动提取章节..." })
      );
      return;
    }
    const frag = document.createDocumentFragment();
    chapters.forEach((ch) => {
      frag.appendChild(
        h("div", { className: "sf-ch-card", onClick: () => seekSeconds(ch.start) }, [
          h("div", { className: "sf-ch-title" }, [
            h("span", { className: "sf-ts", text: formatTimestamp(ch.start) }),
            h("span", { text: ch.title }),
          ]),
          h("div", { className: "sf-ch-sum", text: ch.summary }),
        ])
      );
    });
    ui.chapterList.appendChild(frag);
  }

  function highlightActiveCue() {
    if (!ui.cueList || !shadow) return;
    const prev = ui.cueList.querySelector(".sf-cue-card.sf-active");
    if (prev) prev.classList.remove("sf-active");
    const cur = shadow.getElementById(`sf-u-cue-${activeCueIdx}`);
    if (cur) {
      cur.classList.add("sf-active");
      if (autoFollow) {
        programmaticScroll = true;
        cur.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => {
          programmaticScroll = false;
        }, 400);
      }
    }
  }

  function seekSeconds(sec: number) {
    if (targetVideo) {
      targetVideo.currentTime = sec;
      targetVideo.play().catch(() => {});
    }
  }

  function seekToCue(idx: number) {
    if (!videoData || !videoData.cues[idx]) return;
    activeCueIdx = idx;
    syncSubtitleDisplay();
    highlightActiveCue();
    seekSeconds(videoData.cues[idx].start);
  }

  function toggleLoop() {
    loopCue = !loopCue;
    ui.loopBtn.textContent = loopCue ? "🔁 循环开" : "🔁 循环";
    ui.loopBtn.classList.toggle("sf-active", loopCue);
  }

  function cycleSubMode() {
    const order: Array<"both" | "zh" | "en"> = ["both", "zh", "en"];
    const labels = { both: "双语", zh: "仅中", en: "原文" };
    subMode = order[(order.indexOf(subMode) + 1) % order.length];
    ui.modeBtn.textContent = labels[subMode];
    syncSubtitleDisplay();
  }

  function changeFontSize(delta: number) {
    zhSize = Math.min(32, Math.max(13, zhSize + delta));
    enSize = Math.min(24, Math.max(10.5, enSize + delta * 0.75));
    syncSubtitleDisplay();
  }

  function saveLocalStudy() {
    if (!currentVideoId) return;
    localStorage.setItem(`subflow_stars_${currentVideoId}`, JSON.stringify([...starredIds]));
    if (ui.notesArea) localStorage.setItem(`subflow_notes_${currentVideoId}`, ui.notesArea.value);
    if (ui.starredLabel) ui.starredLabel.textContent = `已收藏: ${starredIds.size} 条`;
  }

  function restoreLocalStudy(vid: string) {
    try {
      starredIds = new Set(JSON.parse(localStorage.getItem(`subflow_stars_${vid}`) || "[]"));
    } catch {
      starredIds = new Set();
    }
    if (ui.notesArea) ui.notesArea.value = localStorage.getItem(`subflow_notes_${vid}`) || "";
    if (ui.starredLabel) ui.starredLabel.textContent = `已收藏: ${starredIds.size} 条`;
  }

  function askPreset(q: string) {
    ui.drawerWrap.classList.add("sf-open");
    switchTab("tutor");
    ui.askInput.value = q;
    sendTutorQuestion();
  }

  async function sendTutorQuestion() {
    const q = (ui.askInput.value || "").trim();
    if (!q || !videoData) return;
    const cfg = await getSettings();
    if (!cfg.llmApiKey.trim()) {
      openSettingsModal();
      return;
    }
    ui.askInput.value = "";
    const t = targetVideo?.currentTime || 0;
    const ansNode = h("div", { className: "sf-qa-a", style: { color: "#94a3b8" }, text: "思考中..." });
    ui.qaList.appendChild(
      h("div", { className: "sf-qa-item" }, [
        h("div", { className: "sf-qa-q", text: `[${formatTimestamp(t)}] ${q}` }),
        ansNode,
      ])
    );
    ui.qaList.scrollTop = ui.qaList.scrollHeight;

    try {
      const res = await askContextTutor({ videoData, currentTime: t, question: q, cfg });
      ansNode.style.color = "#f1f5f9";
      ansNode.textContent = res.answer;
      qaHistory.push({ timestamp: res.timestamp, question: q, answer: res.answer });
      ui.qaList.scrollTop = ui.qaList.scrollHeight;
    } catch (err: any) {
      ansNode.textContent = "❌ " + (err?.message || String(err));
    }
  }

  async function openSettingsModal() {
    ensureShadowUI();
    const cfg = await getSettings();
    ui.cfgBase.value = cfg.llmBaseUrl;
    ui.cfgKey.value = cfg.llmApiKey;
    ui.cfgModel.value = cfg.llmModel;
    ui.cfgAsrBase.value = cfg.asrBaseUrl;
    ui.cfgAsrKey.value = cfg.asrApiKey;
    ui.cfgAsrModel.value = cfg.asrModel;
    ui.settingsBackdrop.classList.add("sf-open");
  }

  async function saveSettingsFromModal() {
    await saveSettings({
      llmBaseUrl: ui.cfgBase.value,
      llmApiKey: ui.cfgKey.value,
      llmModel: ui.cfgModel.value,
      asrBaseUrl: ui.cfgAsrBase.value,
      asrApiKey: ui.cfgAsrKey.value,
      asrModel: ui.cfgAsrModel.value,
    });
    ui.settingsBackdrop.classList.remove("sf-open");
    showToast("✅ 模型配置已保存");
  }

  function handleMarkdownDownload() {
    if (!videoData) return;
    const name = downloadMarkdownNote({
      videoData,
      starredIds,
      notes: ui.notesArea?.value || "",
      qaHistory,
      langMode: exportLangMode,
    });
    showToast(`📥 已下载笔记: ${name}`);
  }

  async function handleObsidianExport() {
    if (!videoData) {
      showToast("请先生成当前视频的双语字幕");
      return;
    }
    ensureShadowUI();
    const cfg = await getSettings();
    ui.obsTitle.value = sanitizeNoteTitle(videoData.title, videoData.video_id);
    ui.obsFolder.value = cfg.obsidianFolder || "";
    ui.obsidianBackdrop.classList.add("sf-open");
    setTimeout(() => ui.obsFolder.focus(), 40);
  }

  async function confirmObsidianExport() {
    if (!videoData) return;
    const folderPath = (ui.obsFolder.value || "").trim();
    const customTitle = (ui.obsTitle.value || "").trim();
    await saveSettings({ obsidianFolder: folderPath, obsidianVault: "" });
    ui.obsidianBackdrop.classList.remove("sf-open");
    await openInObsidianApp({
      videoData,
      starredIds,
      notes: ui.notesArea?.value || "",
      qaHistory,
      folderPath,
      customTitle,
      langMode: exportLangMode,
    });
    showToast(`📓 已将全片 ${videoData.cues.length} 条完整字幕写入 Obsidian！`);
  }

  // Detect pointer hovering over any qualifying `<video>` (even through transparent player overlays on X & Coursera!)
  window.addEventListener(
    "mousemove",
    (e: MouseEvent) => {
      const videos = document.getElementsByTagName("video");
      if (!videos.length) return;
      let hit: HTMLVideoElement | null = null;
      for (let i = 0; i < videos.length; i++) {
        const v = videos[i];
        const r = v.getBoundingClientRect();
        if (
          r.width >= 220 &&
          r.height >= 120 &&
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom &&
          isQualifyingVideo(v)
        ) {
          hit = v;
          break;
        }
      }
      if (hit) {
        hoveredVideo = hit;
        ensureShadowUI();
        positionOverlays();
        if (hoverHideTimer) clearTimeout(hoverHideTimer);
        hoverHideTimer = window.setTimeout(() => {
          hoveredVideo = null;
          positionOverlays();
        }, 2800);
      }
    },
    { passive: true }
  );

  window.addEventListener("scroll", positionOverlays, { passive: true });
  window.addEventListener("resize", positionOverlays, { passive: true });
  document.addEventListener("fullscreenchange", () => {
    ensureShadowUI();
    positionOverlays();
  });

  // Main 100ms playback sync loop
  window.setInterval(() => {
    if (!targetVideo) return;
    // Handle SPA video node replacement (e.g. Coursera switching to next lecture!)
    if (!targetVideo.isConnected) {
      const replacement = findBestPageVideo();
      if (replacement) {
        const newMeta = resolveVideoContextMeta(replacement);
        if (newMeta.videoId !== currentVideoId) {
          attachAndRunOnVideo(replacement, false);
          return;
        }
        targetVideo = replacement;
      } else {
        return;
      }
    }

    positionOverlays();
    if (!videoData || !videoData.cues.length) return;

    const t = targetVideo.currentTime || 0;
    const cues = videoData.cues;

    if (loopCue && activeCueIdx >= 0 && activeCueIdx < cues.length) {
      const cur = cues[activeCueIdx];
      if (t >= cur.end || t < cur.start - 0.35) {
        targetVideo.currentTime = cur.start;
        return;
      }
    }

    const idx = findCueIndex(cues, t);
    if (idx !== activeCueIdx) {
      activeCueIdx = idx;
      syncSubtitleDisplay();
      highlightActiveCue();
    }
  }, 100);

  // Listen for 1-click toolbar Popup activation ("🎬 为当前页面视频开启双语字幕")
  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg && msg.type === "SUBFLOW_ACTIVATE_PAGE_VIDEO") {
        const best = targetVideo && targetVideo.isConnected ? targetVideo : findBestPageVideo();
        if (best) {
          attachAndRunOnVideo(best, true);
          sendResponse({ ok: true });
        } else {
          sendResponse({ ok: false });
        }
      }
    });
  }
}
