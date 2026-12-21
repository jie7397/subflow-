"use strict";
(() => {
  // src/types.ts
  var DEFAULT_SETTINGS = {
    llmBaseUrl: "https://api.openai.com/v1",
    llmApiKey: "",
    llmModel: "gpt-4o-mini",
    llmConcurrency: 8,
    asrBaseUrl: "https://api.groq.com/openai/v1",
    asrApiKey: "",
    asrModel: "whisper-large-v3-turbo",
    obsidianVault: ""
  };

  // src/storage.ts
  var SETTINGS_KEY = "subflow_settings_v2";
  function hasChromeStorage() {
    return typeof chrome !== "undefined" && Boolean(chrome.storage && chrome.storage.local);
  }
  async function getSettings() {
    if (hasChromeStorage()) {
      return new Promise((resolve) => {
        chrome.storage.local.get([SETTINGS_KEY], (res) => {
          const saved = res[SETTINGS_KEY] || {};
          resolve({ ...DEFAULT_SETTINGS, ...saved });
        });
      });
    }
    try {
      const raw = typeof GM_getValue === "function" ? GM_getValue(SETTINGS_KEY, "") : localStorage.getItem(SETTINGS_KEY) || "";
      if (raw) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      }
    } catch {
    }
    return { ...DEFAULT_SETTINGS };
  }
  async function saveSettings(partial) {
    const current = await getSettings();
    const merged = {
      ...current,
      ...partial,
      llmBaseUrl: (partial.llmBaseUrl ?? current.llmBaseUrl).trim().replace(/\/+$/, ""),
      asrBaseUrl: (partial.asrBaseUrl ?? current.asrBaseUrl).trim().replace(/\/+$/, "")
    };
    if (hasChromeStorage()) {
      await new Promise((resolve) => {
        chrome.storage.local.set({ [SETTINGS_KEY]: merged }, () => resolve());
      });
      return merged;
    }
    const serialized = JSON.stringify(merged);
    if (typeof GM_setValue === "function") {
      GM_setValue(SETTINGS_KEY, serialized);
    } else {
      localStorage.setItem(SETTINGS_KEY, serialized);
    }
    return merged;
  }

  // src/popup.ts
  var el = (id) => document.getElementById(id);
  var PRESETS = {
    siliconflow: {
      llmBase: "https://api.siliconflow.cn/v1",
      llmModel: "deepseek-ai/DeepSeek-V4.1-Flash",
      asrBase: "https://api.siliconflow.cn/v1",
      asrModel: "FunAudioLLM/SenseVoiceSmall"
    },
    deepseek: {
      llmBase: "https://api.deepseek.com/v1",
      llmModel: "deepseek-chat"
    },
    gemini: {
      llmBase: "https://generativelanguage.googleapis.com/v1beta/openai",
      llmModel: "gemini-4-hydrogen"
    },
    openai: {
      llmBase: "https://api.openai.com/v1",
      llmModel: "gpt-4o-mini",
      asrBase: "https://api.groq.com/openai/v1",
      asrModel: "whisper-large-v3-turbo"
    }
  };
  (async () => {
    const cfg = await getSettings();
    el("llm-base").value = cfg.llmBaseUrl;
    el("llm-key").value = cfg.llmApiKey;
    el("llm-model").value = cfg.llmModel;
    el("asr-base").value = cfg.asrBaseUrl;
    el("asr-key").value = cfg.asrApiKey;
    el("asr-model").value = cfg.asrModel;
    el("vault").value = cfg.obsidianVault;
  })();
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESETS[btn.dataset.preset || ""];
      if (!p) return;
      el("llm-base").value = p.llmBase;
      el("llm-model").value = p.llmModel;
      if (p.asrBase) el("asr-base").value = p.asrBase;
      if (p.asrModel) el("asr-model").value = p.asrModel;
    });
  });
  document.getElementById("save-btn")?.addEventListener("click", async () => {
    await saveSettings({
      llmBaseUrl: el("llm-base").value,
      llmApiKey: el("llm-key").value,
      llmModel: el("llm-model").value,
      asrBaseUrl: el("asr-base").value,
      asrApiKey: el("asr-key").value,
      asrModel: el("asr-model").value,
      obsidianVault: el("vault").value
    });
    const st = document.getElementById("status");
    if (st) st.textContent = "\u2705 \u5DF2\u4FDD\u5B58\uFF0C\u6253\u5F00 YouTube \u89C6\u9891\u5373\u53EF\u4F7F\u7528\uFF01";
  });
})();
