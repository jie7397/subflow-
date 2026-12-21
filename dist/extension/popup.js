"use strict";
(() => {
  // src/types.ts
  var DEFAULT_SETTINGS = {
    llmBaseUrl: "https://api.siliconflow.cn/v1",
    llmApiKey: "",
    llmModel: "deepseek-ai/DeepSeek-V4.1-Flash",
    llmConcurrency: 8,
    asrBaseUrl: "https://api.siliconflow.cn/v1",
    asrApiKey: "",
    asrModel: "FunAudioLLM/SenseVoiceSmall",
    obsidianVault: "",
    obsidianFolder: ""
  };

  // src/storage.ts
  var SETTINGS_KEY = "subflow_settings_v2";
  function hasChromeStorage() {
    return typeof chrome !== "undefined" && Boolean(chrome.storage && chrome.storage.local);
  }
  async function getSettings() {
    const normalize = (saved) => {
      const merged = { ...DEFAULT_SETTINGS, ...saved };
      if (merged.obsidianVault && !merged.obsidianFolder) {
        merged.obsidianFolder = merged.obsidianVault;
      }
      merged.obsidianVault = "";
      return merged;
    };
    if (hasChromeStorage()) {
      return new Promise((resolve) => {
        chrome.storage.local.get([SETTINGS_KEY], (res) => {
          resolve(normalize(res[SETTINGS_KEY] || {}));
        });
      });
    }
    try {
      const raw = localStorage.getItem(SETTINGS_KEY) || "";
      if (raw) {
        return normalize(JSON.parse(raw));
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
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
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
  document.getElementById("activate-btn")?.addEventListener("click", () => {
    if (typeof chrome !== "undefined" && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tabId = tabs[0]?.id;
        const st = document.getElementById("status");
        if (!tabId) return;
        chrome.tabs.sendMessage(tabId, { type: "SUBFLOW_ACTIVATE_PAGE_VIDEO" }, () => {
          if (chrome.runtime.lastError) {
            if (st) st.textContent = "\u{1F4A1} \u8BF7\u5148\u5237\u65B0\u76EE\u6807\u89C6\u9891\u9875\u9762\u540E\u518D\u70B9\u51FB\u542F\u7528";
            return;
          }
          if (st) st.textContent = "\u{1F3AC} \u5DF2\u5728\u5F53\u524D\u9875\u9762\u89C6\u9891\u542F\u52A8 SubFlow\uFF01";
        });
      });
    }
  });
  document.getElementById("save-btn")?.addEventListener("click", async () => {
    await saveSettings({
      llmBaseUrl: el("llm-base").value,
      llmApiKey: el("llm-key").value,
      llmModel: el("llm-model").value,
      asrBaseUrl: el("asr-base").value,
      asrApiKey: el("asr-key").value,
      asrModel: el("asr-model").value
    });
    const st = document.getElementById("status");
    if (st) st.textContent = "\u2705 \u5DF2\u4FDD\u5B58\uFF0C\u6253\u5F00 YouTube \u89C6\u9891\u5373\u53EF\u4F7F\u7528\uFF01";
  });
})();
