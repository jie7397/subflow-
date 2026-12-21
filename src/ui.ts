/**
 * SubFlow Pure-Frontend Desktop Extension UI Controller (`www.youtube.com`).
 * Zero `innerHTML` calls (100% compliant with YouTube's TrustedHTML policy).
 */
import { runDirectAudioAsrPipeline, startLiveElementAsr } from "./asr";
import {
  downloadBilingualSrt,
  downloadMarkdownNote,
  openInObsidianApp,
  sanitizeNoteTitle,
  TranscriptExportLang,
} from "./exporter";
import {
  askContextTutor,
  formatTimestamp,
  runCaptionTranslationPipeline,
} from "./pipeline";
import { deleteCachedVideo, getCachedVideo, getSettings, saveSettings } from "./storage";
import { CachedVideoData, ExtractedPageMedia, QARecord } from "./types";

export function startSubFlowContentUI(): void {
  if ((window as unknown as { __SUBFLOW_UI_STARTED__?: boolean }).__SUBFLOW_UI_STARTED__) {
    return;
  }
  (window as unknown as { __SUBFLOW_UI_STARTED__?: boolean }).__SUBFLOW_UI_STARTED__ = true;

  let currentVideoId: string | null = null;
  let videoData: CachedVideoData | null = null;
  let activeCueIdx = -1;
  let autoFollow = true;
  let loopCue = false;
  let subMode: "both" | "zh" | "en" = "both";
  let exportLangMode: TranscriptExportLang = "both";
  let preferFloatOverlay = false;
  let zhSize = 20;
  let enSize = 14;
  let starredIds = new Set<number>();
  let qaHistory: QARecord[] = [];
  let programmaticScroll = false;
  let stopLiveAsr: (() => void) | null = null;

  const ui: Record<string, any> = {};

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

  function getWatchVideoId(): string | null {
    if (location.pathname.startsWith("/watch")) {
      return new URLSearchParams(location.search).get("v");
    }
    const shortsMatch = location.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]{6,})/);
    if (shortsMatch) return shortsMatch[1];
    return null;
  }

  function getYtVideo(): HTMLVideoElement | null {
    return (
      document.querySelector<HTMLVideoElement>("#movie_player video.html5-main-video") ||
      document.querySelector<HTMLVideoElement>("video.html5-main-video") ||
      document.querySelector<HTMLVideoElement>("video")
    );
  }

  function extractFromPageBridge(videoId: string): Promise<ExtractedPageMedia> {
    const directFn = (window as unknown as { __SUBFLOW_EXTRACT_MEDIA__?: (v: string) => Promise<ExtractedPageMedia> })
      .__SUBFLOW_EXTRACT_MEDIA__;
    if (typeof directFn === "function") {
      return directFn(videoId);
    }

    return new Promise((resolve, reject) => {
      const reqId = `sf_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const timer = window.setTimeout(() => {
        window.removeEventListener("message", onMsg);
        reject(new Error("读取页面媒体信息超时，请刷新页面重试"));
      }, 12000);

      function onMsg(ev: MessageEvent) {
        if (!ev.data || ev.data.source !== "SUBFLOW_BRIDGE_RES") return;
        if (ev.data.reqId !== reqId) return;
        clearTimeout(timer);
        window.removeEventListener("message", onMsg);
        if (ev.data.ok) resolve(ev.data.payload as ExtractedPageMedia);
        else reject(new Error(ev.data.error || "提取字幕失败"));
      }

      window.addEventListener("message", onMsg);
      window.postMessage({ source: "SUBFLOW_CONTENT_REQ", reqId, videoId }, "*");
    });
  }

  function showToast(msg: string) {
    if (!ui.toast) {
      ui.toast = h("div", { className: "sf-toast" });
    }
    const host = document.body || document.documentElement;
    if (host && ui.toast.parentElement !== host) {
      host.appendChild(ui.toast);
    }
    ui.toast.textContent = msg;
    ui.toast.style.display = "block";
    clearTimeout(ui.toast._t);
    ui.toast._t = setTimeout(() => {
      ui.toast.style.display = "none";
    }, 3600);
  }

  function buildUI() {
    if (ui.belowStage && ui.sidebar && ui.playerOverlay && ui.settingsBackdrop) return;

    // 1. In-player overlay
    ui.floatZh = h("div", { className: "sf-zh-line" });
    ui.floatEn = h("div", { className: "sf-en-line" });
    ui.playerOverlay = h("div", { id: "sf-ext-player-overlay" }, [
      h("div", { className: "sf-float-box" }, [ui.floatZh, ui.floatEn]),
    ]);

    // 2. Below-video subtitle stage + controls
    ui.stageZh = h("div", { className: "sf-zh-line", text: "SubFlow 双语伴学已就绪" });
    ui.stageEn = h("div", { className: "sf-en-line", text: "" });
    ui.actionWrap = h("div", {
      style: { marginTop: "6px", display: "none", gap: "7px", flexWrap: "wrap", justifyContent: "center" },
    });
    ui.actionWrap.appendChild(
      h(
        "button",
        { className: "sf-btn sf-btn-primary", onClick: () => runTranslateFlow(false) },
        ["✨ 生成 AI 双语字幕"]
      )
    );
    ui.actionWrap.appendChild(
      h(
        "button",
        { className: "sf-btn", onClick: () => runTranslateFlow(true) },
        ["🎙️ 语音识别生肉"]
      )
    );

    ui.stageSubArea = h("div", { className: "sf-stage-sub-area" }, [
      ui.stageZh,
      ui.stageEn,
      ui.actionWrap,
    ]);

    ui.loopBtn = h("button", { className: "sf-btn", onClick: toggleLoop }, ["🔁 循环"]);
    ui.modeBtn = h("button", { className: "sf-btn", onClick: cycleSubMode }, ["双语"]);
    ui.posBtn = h("button", { className: "sf-btn", onClick: togglePosition }, ["下方"]);

    const ctrlBar = h("div", { className: "sf-ctrl-bar" }, [
      h("div", { className: "sf-ctrl-group" }, [
        h("button", { className: "sf-btn", onClick: () => jumpCue(-1) }, ["⏮"]),
        h("button", { className: "sf-btn", onClick: replayCue }, ["重听"]),
        h("button", { className: "sf-btn", onClick: () => jumpCue(1) }, ["⏭"]),
        ui.loopBtn,
        ui.modeBtn,
        ui.posBtn,
      ]),
      h("div", { className: "sf-ctrl-group" }, [
        h("button", { className: "sf-btn", onClick: () => changeFontSize(-1.5) }, ["A-"]),
        h("button", { className: "sf-btn", onClick: () => changeFontSize(1.5) }, ["A+"]),
        h("button", { className: "sf-btn", onClick: starCurrentCue }, ["★ 收藏"]),
        h("button", { className: "sf-btn sf-btn-primary", onClick: quickExplain }, ["🤖 讲透"]),
        h("button", { className: "sf-btn", onClick: openSettingsModal, title: "配置 API Key" }, ["⚙️"]),
      ]),
    ]);

    ui.belowStage = h("div", { id: "sf-ext-below-stage" }, [ui.stageSubArea, ctrlBar]);

    // 3. Companion Panel (Desktop Sidebar / Mobile Collapsible Drawer)
    ui.domainBadge = h("span", { className: "sf-domain-tag", style: { display: "none" } });
    ui.collapseBtn = h(
      "button",
      {
        className: "sf-btn",
        onClick: () => {
          const collapsed = ui.sidebar.classList.toggle("sf-collapsed");
          ui.collapseBtn.textContent = collapsed ? "展开列表" : "收起";
        },
      },
      ["收起"]
    );

    const sideHeader = h("div", { className: "sf-side-header" }, [
      h("div", { className: "sf-brand" }, [
        h("span", { className: "sf-badge", text: "SubFlow" }),
        h("span", { text: "伴学面板" }),
        ui.domainBadge,
      ]),
      h("div", { className: "sf-ctrl-group" }, [
        h(
          "button",
          { className: "sf-btn", onClick: handleObsidianExport, title: "一键唤起 Obsidian App 创建笔记" },
          ["Obsidian"]
        ),
        h("button", { className: "sf-btn", onClick: handleMarkdownDownload, title: "下载 .md 笔记" }, [
          ".md",
        ]),
        h(
          "button",
          { className: "sf-btn", onClick: () => videoData && downloadBilingualSrt(videoData, "both"), title: "下载双语 .srt 字幕" },
          [".srt"]
        ),
        ui.collapseBtn,
      ]),
    ]);

    ui.progressText = h("span", { text: "处理中..." });
    ui.progressBar = h("div", { className: "sf-progress-bar" }, [ui.progressText]);

    ui.tabTranscriptBtn = h(
      "button",
      { className: "sf-tab sf-active", onClick: () => switchTab("transcript") },
      ["双语字幕"]
    );
    ui.tabChaptersBtn = h(
      "button",
      { className: "sf-tab", onClick: () => switchTab("chapters") },
      ["章节导览"]
    );
    ui.tabTutorBtn = h(
      "button",
      { className: "sf-tab", onClick: () => switchTab("tutor") },
      ["AI 助教 & 笔记"]
    );

    ui.searchInput = h("input", {
      className: "sf-input",
      type: "text",
      placeholder: "搜索术语或中英关键词...",
      onInput: renderCueList,
    });
    ui.followBtn = h(
      "button",
      { className: "sf-btn sf-btn-active", onClick: enableAutoFollow },
      ["跟随"]
    );
    ui.retranslateBtn = h(
      "button",
      {
        className: "sf-btn",
        title: "清除当前视频缓存并重新翻译",
        onClick: async () => {
          if (!currentVideoId) return;
          await deleteCachedVideo(currentVideoId);
          runTranslateFlow(false);
        },
      },
      ["重译"]
    );
    ui.cueList = h("div", {
      className: "sf-scroll-list",
      onWheel: () => {
        if (!programmaticScroll && autoFollow) {
          autoFollow = false;
          ui.followBtn.classList.remove("sf-btn-active");
          ui.followPill.classList.add("sf-visible");
        }
      },
      onTouchmove: () => {
        if (!programmaticScroll && autoFollow) {
          autoFollow = false;
          ui.followBtn.classList.remove("sf-btn-active");
          ui.followPill.classList.add("sf-visible");
        }
      },
    });
    ui.followPill = h(
      "button",
      { className: "sf-follow-pill", onClick: enableAutoFollow },
      ["📍 回到当前播放处"]
    );
    ui.paneTranscript = h("div", { className: "sf-pane sf-active" }, [
      h("div", { className: "sf-toolbar" }, [ui.searchInput, ui.followBtn, ui.retranslateBtn]),
      ui.cueList,
      ui.followPill,
    ]);

    ui.chapterList = h("div", { className: "sf-scroll-list" });
    ui.paneChapters = h("div", { className: "sf-pane" }, [ui.chapterList]);

    ui.qaList = h("div", { className: "sf-qa-list" }, [
      h("div", {
        className: "sf-qa-item",
        style: { color: "#94a3b8" },
        text: "点击快捷提问或在下方输入问题，助教会读取当前时间点前后 2 分钟的双语字幕上下文为你解答。",
      }),
    ]);
    ui.askInput = h("input", {
      className: "sf-input",
      type: "text",
      placeholder: "结合当前片段向助教提问...",
      onKeydown: (e: KeyboardEvent) => {
        if (e.key === "Enter") sendTutorQuestion();
      },
    });
    ui.notesArea = h("textarea", {
      className: "sf-textarea",
      placeholder: "随堂速记（点右上角 Obsidian 或 .md 一键导出大纲、★收藏句与问答）...",
      onInput: saveLocalStudy,
    });
    ui.starredLabel = h("span", {
      style: { fontSize: "12px", color: "#94a3b8" },
      text: "已收藏: 0 条",
    });

    ui.paneTutor = h("div", { className: "sf-pane" }, [
      h("div", { className: "sf-tutor-wrap" }, [
        h("div", { className: "sf-ctrl-group" }, [
          h(
            "button",
            {
              className: "sf-btn",
              onClick: () => askPreset("请用清晰直白的中文讲透当前这段的核心观点与背后逻辑。"),
            },
            ["💡 讲透这段"]
          ),
          h(
            "button",
            {
              className: "sf-btn",
              onClick: () => askPreset("请拆解当前片段涉及的关键技术细节、公式或术语。"),
            },
            ["📐 拆解细节"]
          ),
          h(
            "button",
            {
              className: "sf-btn",
              onClick: () => askPreset("请总结最近两分钟内容的 3 个核心要点。"),
            },
            ["📝 提炼要点"]
          ),
        ]),
        ui.qaList,
        h("div", { style: { display: "flex", gap: "6px" } }, [
          ui.askInput,
          h("button", { className: "sf-btn sf-btn-primary", onClick: sendTutorQuestion }, ["提问"]),
        ]),
        ui.notesArea,
        h(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
          [
            ui.starredLabel,
            h("div", { className: "sf-ctrl-group" }, [
              h("button", { className: "sf-btn", onClick: handleMarkdownDownload }, ["下载 .md"]),
              h("button", { className: "sf-btn sf-btn-primary", onClick: handleObsidianExport }, [
                "存入 Obsidian",
              ]),
            ]),
          ]
        ),
      ]),
    ]);

    ui.sidebar = h("div", { id: "sf-ext-sidebar" }, [
      sideHeader,
      ui.progressBar,
      h("div", { className: "sf-side-body" }, [
        h("div", { className: "sf-tabs" }, [
          ui.tabTranscriptBtn,
          ui.tabChaptersBtn,
          ui.tabTutorBtn,
        ]),
        ui.paneTranscript,
        ui.paneChapters,
        ui.paneTutor,
      ]),
    ]);

    // 4. In-Page API Settings Modal (Focused purely on AI Model & ASR keys)
    ui.cfgBase = h("input", { className: "sf-input", type: "text", placeholder: "https://api.siliconflow.cn/v1" });
    ui.cfgKey = h("input", { className: "sf-input", type: "password", placeholder: "sk-... / pk-..." });
    ui.cfgModel = h("input", { className: "sf-input", type: "text", placeholder: "deepseek-ai/DeepSeek-V4.1-Flash" });
    ui.cfgAsrBase = h("input", { className: "sf-input", type: "text", placeholder: "https://api.siliconflow.cn/v1" });
    ui.cfgAsrKey = h("input", { className: "sf-input", type: "password", placeholder: "留空则默认复用上方大模型 Key" });
    ui.cfgAsrModel = h("input", { className: "sf-input", type: "text", placeholder: "FunAudioLLM/SenseVoiceSmall" });

    const applyProviderPreset = (preset: {
      llmBase: string;
      llmModel: string;
      asrBase?: string;
      asrModel?: string;
    }) => {
      ui.cfgBase.value = preset.llmBase;
      ui.cfgModel.value = preset.llmModel;
      if (preset.asrBase) ui.cfgAsrBase.value = preset.asrBase;
      if (preset.asrModel) ui.cfgAsrModel.value = preset.asrModel;
    };

    const presetRow = h(
      "div",
      { style: { display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "4px" } },
      [
        h(
          "button",
          {
            className: "sf-btn sf-btn-primary",
            onClick: () =>
              applyProviderPreset({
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
            onClick: () =>
              applyProviderPreset({
                llmBase: "https://api.deepseek.com/v1",
                llmModel: "deepseek-chat",
              }),
          },
          ["DeepSeek 官方"]
        ),
        h(
          "button",
          {
            className: "sf-btn",
            onClick: () =>
              applyProviderPreset({
                llmBase: "https://generativelanguage.googleapis.com/v1beta/openai",
                llmModel: "gemini-4-hydrogen",
              }),
          },
          ["Gemini AI Studio"]
        ),
        h(
          "button",
          {
            className: "sf-btn",
            onClick: () =>
              applyProviderPreset({
                llmBase: "https://api.openai.com/v1",
                llmModel: "gpt-4o-mini",
                asrBase: "https://api.groq.com/openai/v1",
                asrModel: "whisper-large-v3-turbo",
              }),
          },
          ["OpenAI"]
        ),
      ]
    );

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
          h("div", { style: { fontWeight: "700", fontSize: "15px" }, text: "⚙️ SubFlow 纯前端插件设置" }),
          h("div", {
            style: { fontSize: "11.5px", color: "#94a3b8", lineHeight: "1.45" },
            text: "所有密钥仅保存在你当前浏览器本地，直连大模型接口。点击下方预设可一键填好地址与模型：",
          }),
          presetRow,
          h("div", { className: "sf-field" }, [
            h("label", { text: "大模型 Base URL (支持硅基流动 / DeepSeek / Gemini / OpenAI)" }),
            ui.cfgBase,
          ]),
          h("div", { className: "sf-field" }, [h("label", { text: "大模型 API Key" }), ui.cfgKey]),
          h("div", { className: "sf-field" }, [h("label", { text: "翻译与助教模型名称" }), ui.cfgModel]),
          h("div", { className: "sf-field" }, [
            h("label", { text: "无字幕语音识别 Whisper Base URL (推荐 Groq 极速免费接口)" }),
            ui.cfgAsrBase,
          ]),
          h("div", { className: "sf-field" }, [
            h("label", { text: "Whisper API Key (留空则默认复用上方大模型 Key)" }),
            ui.cfgAsrKey,
          ]),
          h("div", { className: "sf-field" }, [h("label", { text: "语音识别模型名称" }), ui.cfgAsrModel]),
          h("div", { style: { display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "6px" } }, [
            h(
              "button",
              {
                className: "sf-btn",
                onClick: () => ui.settingsBackdrop.classList.remove("sf-open"),
              },
              ["取消"]
            ),
            h("button", { className: "sf-btn sf-btn-primary", onClick: saveSettingsFromModal }, [
              "保存设置",
            ]),
          ]),
        ]),
      ]
    );

    // 5. On-Demand Obsidian Export Dialog (Only shown when clicking "存入 Obsidian", remembers last folder!)
    const onObsKeydown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        confirmObsidianExport();
      }
    };
    ui.obsTitle = h("input", {
      className: "sf-input",
      type: "text",
      placeholder: "笔记文件名",
      onKeydown: onObsKeydown,
    });
    ui.obsFolder = h("input", {
      className: "sf-input",
      type: "text",
      placeholder: "可选：库内子文件夹 (如 课程笔记/CS336，留空则存根目录)",
      onKeydown: onObsKeydown,
    });
    ui.obsVault = h("input", {
      className: "sf-input",
      type: "text",
      placeholder: "单库用户请保持留空（自动写入当前打开的库）",
      onKeydown: onObsKeydown,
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
            style: { fontSize: "11.5px", color: "#94a3b8", lineHeight: "1.45" },
            text: "将全片完整字幕（带时间戳跳转）直接写入 Obsidian，不做删减总结：",
          }),
          h("div", { className: "sf-field" }, [
            h("label", { text: "导出字幕语言" }),
            h("div", { className: "sf-ctrl-group" }, [ui.obsLangBoth, ui.obsLangZh, ui.obsLangEn]),
          ]),
          h("div", { className: "sf-field" }, [h("label", { text: "笔记文件名" }), ui.obsTitle]),
          h("div", { className: "sf-field" }, [
            h("label", { text: "保存到子文件夹 (可选，不存在会自动创建)" }),
            ui.obsFolder,
          ]),
          h("div", { className: "sf-field" }, [
            h("label", { text: "高级：指定顶层仓库名 Vault (单库用户请留空！不要填子文件夹名)" }),
            ui.obsVault,
          ]),
          h("div", { style: { display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "6px" } }, [
            h(
              "button",
              {
                className: "sf-btn",
                onClick: () => ui.obsidianBackdrop.classList.remove("sf-open"),
              },
              ["取消"]
            ),
            h("button", { className: "sf-btn sf-btn-primary", onClick: confirmObsidianExport }, [
              "立即写入 Obsidian",
            ]),
          ]),
        ]),
      ]
    );

    const host = document.body || document.documentElement;
    if (host) {
      if (!ui.settingsBackdrop.isConnected) host.appendChild(ui.settingsBackdrop);
      if (!ui.obsidianBackdrop.isConnected) host.appendChild(ui.obsidianBackdrop);
    }
  }

  async function openSettingsModal() {
    buildUI();
    const host = document.body || document.documentElement;
    if (host && !ui.settingsBackdrop.isConnected) {
      host.appendChild(ui.settingsBackdrop);
    }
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
    showToast("✅ 设置已保存在本地浏览器");
  }

  function ensureMounted() {
    if (!getWatchVideoId()) return;
    buildUI();
    const host = document.body || document.documentElement;
    if (host) {
      if (ui.settingsBackdrop && !ui.settingsBackdrop.isConnected) host.appendChild(ui.settingsBackdrop);
      if (ui.obsidianBackdrop && !ui.obsidianBackdrop.isConnected) host.appendChild(ui.obsidianBackdrop);
    }

    const moviePlayer = document.getElementById("movie_player");
    if (moviePlayer && ui.playerOverlay.parentElement !== moviePlayer) {
      moviePlayer.appendChild(ui.playerOverlay);
    }

    // Desktop www.youtube.com layout (supports Default mode and Theater mode)
    const isTheater = Boolean(document.querySelector("ytd-watch-flexy[theater]"));
    const fullBleed = document.getElementById("full-bleed-container");
    const belowEl = document.getElementById("below");
    if (isTheater && fullBleed && fullBleed.parentElement) {
      if (ui.belowStage.previousElementSibling !== fullBleed) {
        fullBleed.parentElement.insertBefore(ui.belowStage, fullBleed.nextSibling);
      }
    } else if (belowEl) {
      if (ui.belowStage.parentElement !== belowEl || belowEl.firstElementChild !== ui.belowStage) {
        belowEl.insertBefore(ui.belowStage, belowEl.firstChild);
      }
    }

    const secondaryInner =
      document.getElementById("secondary-inner") || document.getElementById("secondary");
    if (secondaryInner) {
      if (
        ui.sidebar.parentElement !== secondaryInner ||
        secondaryInner.firstElementChild !== ui.sidebar
      ) {
        secondaryInner.insertBefore(ui.sidebar, secondaryInner.firstChild);
      }
    }

    syncOverlayVisibility();
  }

  function syncOverlayVisibility() {
    if (!ui.playerOverlay || !ui.stageSubArea) return;
    const isFullscreen = Boolean(document.fullscreenElement);
    const useFloat = preferFloatOverlay || isFullscreen;
    ui.playerOverlay.classList.toggle("sf-show", useFloat);
    ui.stageSubArea.classList.toggle("sf-hidden", preferFloatOverlay && !isFullscreen);
  }

  document.addEventListener("fullscreenchange", syncOverlayVisibility);

  function switchTab(which: "transcript" | "chapters" | "tutor") {
    ui.tabTranscriptBtn.classList.toggle("sf-active", which === "transcript");
    ui.tabChaptersBtn.classList.toggle("sf-active", which === "chapters");
    ui.tabTutorBtn.classList.toggle("sf-active", which === "tutor");
    ui.paneTranscript.classList.toggle("sf-active", which === "transcript");
    ui.paneChapters.classList.toggle("sf-active", which === "chapters");
    ui.paneTutor.classList.toggle("sf-active", which === "tutor");
  }

  async function onVideoChanged(vid: string) {
    if (stopLiveAsr) {
      stopLiveAsr();
      stopLiveAsr = null;
    }
    currentVideoId = vid;
    videoData = null;
    activeCueIdx = -1;
    qaHistory = [];
    restoreLocalStudy(vid);
    ensureMounted();

    ui.domainBadge.style.display = "none";
    ui.progressBar.classList.remove("sf-visible");
    clearNode(ui.cueList);
    clearNode(ui.chapterList);

    const cached = await getCachedVideo(vid);
    if (cached && cached.cues.length > 0) {
      videoData = cached;
      activeCueIdx = 0;
      ui.actionWrap.style.display = "none";
      updateDomainTag(cached.domain);
      renderCueList();
      renderChapters();
      syncSubtitleDisplay();
      return;
    }

    ui.stageZh.textContent = "准备就绪 · 点击生成本视频双语精校字幕";
    ui.stageEn.textContent = "纯本地浏览器运行 · 无原生字幕时支持语音识别";
    ui.actionWrap.style.display = "flex";
    ui.cueList.appendChild(
      h("div", { style: { padding: "20px", textAlign: "center", color: "#94a3b8", fontSize: "12.5px" } }, [
        h("p", { style: { marginBottom: "10px" }, text: "本视频尚未缓存双语字幕：" }),
        h(
          "button",
          { className: "sf-btn sf-btn-primary", onClick: () => runTranslateFlow(false) },
          ["✨ 一键生成 AI 双语字幕"]
        ),
      ])
    );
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

  async function runTranslateFlow(forceAsr: boolean) {
    if (!currentVideoId) return;
    const activeVid = currentVideoId;
    if (stopLiveAsr) {
      stopLiveAsr();
      stopLiveAsr = null;
    }

    const cfg = await getSettings();
    if (!cfg.llmApiKey.trim()) {
      openSettingsModal();
      showToast("⚙️ 请先填入大模型 API Key");
      return;
    }

    ui.actionWrap.style.display = "none";
    ui.stageZh.textContent = "正在从页面读取字幕与音轨信息...";
    ui.stageEn.textContent = "";

    try {
      const extracted = await extractFromPageBridge(activeVid);
      const isCancelled = () => currentVideoId !== activeVid;

      if (!forceAsr && !extracted.no_captions && extracted.raw_transcript.length > 0) {
        ui.progressBar.classList.add("sf-visible");
        await runCaptionTranslationPipeline({
          videoId: activeVid,
          title: extracted.title,
          author: extracted.author,
          rawSegments: extracted.raw_transcript,
          isGenerated: extracted.is_generated,
          cfg,
          isCancelled,
          onProgress: (data, done, total) => {
            if (isCancelled()) return;
            videoData = data;
            if (activeCueIdx < 0) activeCueIdx = 0;
            updateDomainTag(data.domain);
            const pct = Math.round((done / Math.max(1, total)) * 100);
            ui.progressText.textContent = `⚡ 并发精翻双语字幕：${done}/${total} 批 (${pct}%) · 已译部分可直接观看`;
            renderCueList();
            renderChapters();
            syncSubtitleDisplay();
          },
        });
        if (!isCancelled()) {
          ui.progressBar.classList.remove("sf-visible");
          showToast("✅ 全片双语字幕与章节导览已生成并缓存！");
        }
        return;
      }

      // Captionless video (or forced ASR): try fast full-audio slice first, fallback to live <video> stream capture
      if (extracted.audio_stream_url) {
        try {
          ui.progressBar.classList.add("sf-visible");
          await runDirectAudioAsrPipeline({
            videoId: activeVid,
            title: extracted.title,
            author: extracted.author,
            audioUrl: extracted.audio_stream_url,
            cfg,
            isCancelled,
            onProgress: (data, done, total, stage) => {
              if (isCancelled()) return;
              videoData = data;
              if (activeCueIdx < 0 && data.cues.length) activeCueIdx = 0;
              updateDomainTag(data.domain);
              if (stage === "downloading_audio") {
                ui.progressText.textContent = "📥 无原生字幕 · 正在提取轻量音频流进行切片识别...";
              } else {
                const pct = Math.round((done / Math.max(1, total)) * 100);
                ui.progressText.textContent = `🎙️ 语音识别 + 双语精翻：${done}/${total} 段 (${pct}%) · 已出字幕可直接观看`;
              }
              renderCueList();
              renderChapters();
              syncSubtitleDisplay();
            },
          });
          if (!isCancelled()) {
            ui.progressBar.classList.remove("sf-visible");
            showToast("✅ 语音识别与双语精翻全部完成！");
          }
          return;
        } catch {
          // Fall through to live element stream capture
        }
      }

      const videoEl = getYtVideo();
      if (!videoEl) throw new Error("未找到页面视频播放器");
      ui.progressBar.classList.add("sf-visible");
      ui.progressText.textContent = "🎙️ 实时语音听写同传进行中（随视频播放自动生成双语字幕）...";
      ui.stageZh.textContent = "🎙️ 正在实时听写当前播放音频（约 15 秒出第一句双语字幕）...";
      stopLiveAsr = startLiveElementAsr({
        videoEl,
        videoId: activeVid,
        title: extracted.title,
        author: extracted.author,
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
          showToast("❌ " + errMsg);
          ui.stageZh.textContent = errMsg;
          ui.actionWrap.style.display = "flex";
        },
      });
    } catch (err: any) {
      ui.progressBar.classList.remove("sf-visible");
      const msg = err?.message || String(err);
      showToast("❌ " + msg);
      ui.stageZh.textContent = msg;
      ui.actionWrap.style.display = "flex";
    }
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

  window.setInterval(() => {
    const vid = getWatchVideoId();
    if (vid && vid !== currentVideoId) {
      onVideoChanged(vid);
      return;
    }
    if (!vid) return;
    ensureMounted();

    if (!videoData || !videoData.cues.length) return;
    const video = getYtVideo();
    if (!video) return;

    const t = video.currentTime || 0;
    const cues = videoData.cues;

    if (loopCue && activeCueIdx >= 0 && activeCueIdx < cues.length) {
      const cur = cues[activeCueIdx];
      if (t >= cur.end || t < cur.start - 0.35) {
        video.currentTime = cur.start;
        return;
      }
    }

    const idx = findCueIndex(cues, t);
    if (idx !== activeCueIdx) {
      activeCueIdx = idx;
      syncSubtitleDisplay();
      highlightActiveCue();
      highlightActiveChapter(t);
    }
  }, 100);

  document.addEventListener("yt-navigate-finish", () => {
    const vid = getWatchVideoId();
    if (vid && vid !== currentVideoId) onVideoChanged(vid);
  });

  function syncSubtitleDisplay() {
    if (!videoData || !videoData.cues.length) return;
    const idx = activeCueIdx >= 0 && activeCueIdx < videoData.cues.length ? activeCueIdx : 0;
    const cue = videoData.cues[idx];
    const zh = cue ? cue.zh || "⏳ 正在翻译本句..." : "";
    const en = cue ? cue.en || "" : "";

    const showZh = subMode === "both" || subMode === "zh";
    const showEn = subMode === "both" || subMode === "en";

    for (const [zhNode, enNode] of [
      [ui.stageZh, ui.stageEn],
      [ui.floatZh, ui.floatEn],
    ]) {
      if (!zhNode || !enNode) continue;
      zhNode.style.display = showZh ? "block" : "none";
      enNode.style.display = showEn ? "block" : "none";
      zhNode.style.fontSize = `${zhSize}px`;
      enNode.style.fontSize = `${enSize}px`;
      zhNode.textContent = zh;
      enNode.textContent = en;
    }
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
            id: `sf-ext-cue-${i}`,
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
      frag.appendChild(
        h("div", { style: { padding: "16px", color: "#94a3b8", fontSize: "12.5px" }, text: "无匹配字幕" })
      );
    }
    ui.cueList.appendChild(frag);
  }

  function renderChapters() {
    if (!ui.chapterList) return;
    clearNode(ui.chapterList);
    const chapters = videoData?.chapters || [];
    if (!chapters.length) {
      ui.chapterList.appendChild(
        h("div", {
          style: { padding: "16px", color: "#94a3b8", fontSize: "12.5px" },
          text: "全片字幕处理完成后将自动生成章节导览...",
        })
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
    if (!ui.cueList) return;
    const prev = ui.cueList.querySelector(".sf-cue-card.sf-active");
    if (prev) prev.classList.remove("sf-active");
    const cur = document.getElementById(`sf-ext-cue-${activeCueIdx}`);
    if (cur) {
      cur.classList.add("sf-active");
      if (autoFollow) {
        programmaticScroll = true;
        cur.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => {
          programmaticScroll = false;
        }, 450);
      }
    }
  }

  function highlightActiveChapter(t: number) {
    if (!ui.chapterList || !videoData?.chapters?.length) return;
    let active = 0;
    videoData.chapters.forEach((ch, idx) => {
      if (ch.start <= t) active = idx;
    });
    ui.chapterList.querySelectorAll(".sf-ch-card").forEach((c: Element, idx: number) => {
      c.classList.toggle("sf-active", idx === active);
    });
  }

  function enableAutoFollow() {
    autoFollow = true;
    ui.followBtn.classList.add("sf-btn-active");
    ui.followPill.classList.remove("sf-visible");
    highlightActiveCue();
  }

  function seekSeconds(sec: number) {
    const video = getYtVideo();
    if (video) {
      video.currentTime = sec;
      video.play().catch(() => {});
    }
  }

  function seekToCue(idx: number) {
    if (!videoData || !videoData.cues[idx]) return;
    activeCueIdx = idx;
    syncSubtitleDisplay();
    highlightActiveCue();
    seekSeconds(videoData.cues[idx].start);
  }

  function jumpCue(delta: number) {
    if (!videoData || !videoData.cues.length) return;
    const base = activeCueIdx >= 0 ? activeCueIdx : 0;
    seekToCue(Math.min(videoData.cues.length - 1, Math.max(0, base + delta)));
  }

  function replayCue() {
    if (activeCueIdx >= 0) seekToCue(activeCueIdx);
  }

  function toggleLoop() {
    loopCue = !loopCue;
    ui.loopBtn.textContent = loopCue ? "🔁 循环开" : "🔁 循环";
    ui.loopBtn.classList.toggle("sf-btn-active", loopCue);
  }

  function cycleSubMode() {
    const order: Array<"both" | "zh" | "en"> = ["both", "zh", "en"];
    const labels = { both: "双语", zh: "仅中", en: "原文" };
    subMode = order[(order.indexOf(subMode) + 1) % order.length];
    ui.modeBtn.textContent = labels[subMode];
    syncSubtitleDisplay();
  }

  function togglePosition() {
    preferFloatOverlay = !preferFloatOverlay;
    ui.posBtn.textContent = preferFloatOverlay ? "悬浮" : "下方";
    syncOverlayVisibility();
  }

  function changeFontSize(delta: number) {
    zhSize = Math.min(32, Math.max(14, zhSize + delta));
    enSize = Math.min(24, Math.max(11, enSize + delta * 0.75));
    syncSubtitleDisplay();
  }

  function starCurrentCue() {
    if (!videoData || activeCueIdx < 0 || !videoData.cues[activeCueIdx]) return;
    const c = videoData.cues[activeCueIdx];
    starredIds.add(c.id);
    saveLocalStudy();
    renderCueList();
    showToast(`⭐ 已收藏 [${formatTimestamp(c.start)}]`);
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

  function quickExplain() {
    switchTab("tutor");
    askPreset("请结合当前时间点前后的字幕内容，用清晰平实的中文讲透这段的核心观点与背后逻辑。");
  }

  function askPreset(q: string) {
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
    const video = getYtVideo();
    const t = (video && video.currentTime) || 0;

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

  function handleMarkdownDownload() {
    if (!videoData) return;
    const name = downloadMarkdownNote({
      videoData,
      starredIds,
      notes: ui.notesArea?.value || "",
      qaHistory,
    });
    showToast(`📥 已下载笔记: ${name}`);
  }

  async function handleObsidianExport() {
    if (!videoData) return;
    buildUI();
    const host = document.body || document.documentElement;
    if (host && ui.obsidianBackdrop && !ui.obsidianBackdrop.isConnected) {
      host.appendChild(ui.obsidianBackdrop);
    }
    const cfg = await getSettings();
    ui.obsTitle.value = sanitizeNoteTitle(videoData.title, videoData.video_id);
    ui.obsFolder.value = cfg.obsidianFolder || "";
    ui.obsVault.value = cfg.obsidianVault || "";
    ui.obsidianBackdrop.classList.add("sf-open");
    setTimeout(() => ui.obsFolder.focus(), 40);
  }

  async function confirmObsidianExport() {
    if (!videoData) return;
    const folderPath = (ui.obsFolder.value || "").trim();
    const vaultName = (ui.obsVault.value || "").trim();
    const customTitle = (ui.obsTitle.value || "").trim();

    await saveSettings({
      obsidianFolder: folderPath,
      obsidianVault: vaultName,
    });
    ui.obsidianBackdrop.classList.remove("sf-open");

    await openInObsidianApp({
      videoData,
      starredIds,
      notes: ui.notesArea?.value || "",
      qaHistory,
      vaultName,
      folderPath,
      customTitle,
      langMode: exportLangMode,
    });
    showToast(`📓 已将全片 ${videoData.cues.length} 条完整字幕写入 Obsidian！`);
  }

  const initVid = getWatchVideoId();
  if (initVid) onVideoChanged(initVid);
}
