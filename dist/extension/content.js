"use strict";
(() => {
  // src/styles.css
  var styles_default = '/* Scoped SubFlow Styles for Desktop YouTube (www.youtube.com)\n   Uses explicit px units because desktop YouTube sets html { font-size: 10px }. */\n\n#sf-ext-below-stage,\n#sf-ext-sidebar,\n#sf-ext-player-overlay,\n#sf-ext-modal-backdrop,\n#sf-ext-obs-backdrop,\n.sf-toast {\n  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Inter", sans-serif !important;\n  box-sizing: border-box !important;\n}\n\n#sf-ext-below-stage *,\n#sf-ext-sidebar *,\n#sf-ext-player-overlay *,\n#sf-ext-modal-backdrop *,\n#sf-ext-obs-backdrop * {\n  box-sizing: border-box !important;\n}\n\n/* In-player floating subtitle overlay (also visible in Fullscreen) */\n#sf-ext-player-overlay {\n  display: none;\n  position: absolute;\n  left: 5%;\n  right: 5%;\n  bottom: 58px;\n  z-index: 65;\n  pointer-events: none;\n  text-align: center;\n}\n\n#sf-ext-player-overlay.sf-show {\n  display: block;\n}\n\n.sf-float-box {\n  display: inline-block;\n  background: rgba(8, 12, 20, 0.85);\n  backdrop-filter: blur(6px);\n  padding: 7px 16px;\n  border-radius: 10px;\n  border: 1px solid rgba(255, 255, 255, 0.14);\n  max-width: 95%;\n}\n\n/* Below-video docked subtitle stage */\n#sf-ext-below-stage {\n  margin: 10px 0 12px 0;\n  background: linear-gradient(180deg, #111827 0%, #0b101b 100%);\n  border: 1px solid #273248;\n  border-radius: 12px;\n  overflow: hidden;\n  color: #f1f5f9;\n  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);\n}\n\n.sf-stage-sub-area {\n  min-height: 80px;\n  padding: 12px 18px;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  align-items: center;\n  text-align: center;\n  gap: 5px;\n}\n\n.sf-stage-sub-area.sf-hidden {\n  display: none;\n}\n\n.sf-zh-line {\n  color: #fef08a;\n  font-size: 20px;\n  font-weight: 600;\n  line-height: 1.42;\n  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.75);\n}\n\n.sf-en-line {\n  color: #cbd5e1;\n  font-size: 14px;\n  line-height: 1.38;\n}\n\n.sf-ctrl-bar {\n  background: #131a27;\n  border-top: 1px solid #273248;\n  padding: 7px 10px;\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n}\n\n.sf-ctrl-group {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 5px;\n}\n\n.sf-btn {\n  background: #1a2333;\n  color: #f1f5f9;\n  border: 1px solid #2b3850;\n  border-radius: 6px;\n  height: 28px;\n  padding: 0 9px;\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n  white-space: nowrap;\n}\n\n.sf-btn:hover {\n  background: #243147;\n  border-color: #3f5275;\n}\n\n.sf-btn-primary {\n  background: #0284c7;\n  border-color: #0369a1;\n  color: #ffffff;\n  font-weight: 600;\n}\n\n.sf-btn-primary:hover {\n  background: #0ea5e9;\n}\n\n.sf-btn-active {\n  background: rgba(56, 189, 248, 0.18);\n  border-color: #38bdf8;\n  color: #38bdf8;\n}\n\n/* Companion Sidebar Panel (Desktop www.youtube.com) */\n#sf-ext-sidebar {\n  width: 100%;\n  height: 560px;\n  margin-bottom: 16px;\n  background: #131a27;\n  border: 1px solid #273248;\n  border-radius: 12px;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n  color: #f1f5f9;\n  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);\n}\n\n#sf-ext-sidebar.sf-collapsed {\n  height: auto !important;\n}\n\n.sf-side-header {\n  height: 42px;\n  padding: 0 11px;\n  background: #0d131f;\n  border-bottom: 1px solid #273248;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-shrink: 0;\n}\n\n.sf-brand {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  font-size: 13px;\n  font-weight: 700;\n}\n\n.sf-badge {\n  background: linear-gradient(135deg, #0284c7, #2563eb);\n  color: #fff;\n  font-size: 10.5px;\n  padding: 2px 6px;\n  border-radius: 5px;\n  font-weight: 600;\n}\n\n.sf-domain-tag {\n  background: rgba(56, 189, 248, 0.14);\n  color: #7dd3fc;\n  border: 1px solid rgba(56, 189, 248, 0.3);\n  font-size: 10.5px;\n  padding: 1px 6px;\n  border-radius: 5px;\n  font-weight: 500;\n}\n\n.sf-progress-bar {\n  display: none;\n  padding: 6px 11px;\n  background: #172554;\n  border-bottom: 1px solid #1e40af;\n  font-size: 11.5px;\n  color: #bfdbfe;\n  align-items: center;\n  flex-shrink: 0;\n}\n\n.sf-progress-bar.sf-visible {\n  display: flex;\n}\n\n.sf-side-body {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n#sf-ext-sidebar.sf-collapsed .sf-side-body {\n  display: none;\n}\n\n.sf-tabs {\n  display: flex;\n  background: #0f1522;\n  border-bottom: 1px solid #273248;\n  flex-shrink: 0;\n}\n\n.sf-tab {\n  flex: 1;\n  padding: 9px 6px;\n  background: transparent;\n  border: none;\n  border-bottom: 2px solid transparent;\n  color: #94a3b8;\n  font-size: 12.5px;\n  font-weight: 600;\n  cursor: pointer;\n}\n\n.sf-tab.sf-active {\n  color: #38bdf8;\n  border-bottom-color: #38bdf8;\n  background: rgba(56, 189, 248, 0.06);\n}\n\n.sf-pane {\n  display: none;\n  flex: 1;\n  flex-direction: column;\n  overflow: hidden;\n  position: relative;\n}\n\n.sf-pane.sf-active {\n  display: flex;\n}\n\n.sf-toolbar {\n  padding: 7px 10px;\n  border-bottom: 1px solid #273248;\n  display: flex;\n  gap: 6px;\n  align-items: center;\n  flex-shrink: 0;\n}\n\n.sf-input {\n  flex: 1;\n  height: 30px;\n  background: #0b0f17;\n  color: #f1f5f9;\n  border: 1px solid #273248;\n  border-radius: 6px;\n  padding: 0 9px;\n  font-size: 12px;\n  outline: none;\n}\n\n.sf-input:focus {\n  border-color: #38bdf8;\n}\n\n.sf-scroll-list {\n  flex: 1;\n  overflow-y: auto;\n  padding: 8px 10px;\n  scroll-behavior: smooth;\n  -webkit-overflow-scrolling: touch;\n}\n\n.sf-cue-card {\n  padding: 8px 10px;\n  border-radius: 8px;\n  margin-bottom: 6px;\n  background: #1a2333;\n  border: 1px solid transparent;\n  cursor: pointer;\n}\n\n.sf-cue-card:hover { background: #222e42; }\n.sf-cue-card.sf-active { background: #1e3a5f; border-color: #38bdf8; }\n\n.sf-cue-top {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  margin-bottom: 3px;\n}\n\n.sf-ts {\n  font-family: "SF Mono", Menlo, monospace;\n  font-size: 11px;\n  color: #38bdf8;\n  font-weight: 600;\n}\n\n.sf-star {\n  background: none;\n  border: none;\n  color: #64748b;\n  font-size: 14px;\n  cursor: pointer;\n}\n\n.sf-star.sf-starred { color: #fbbf24; }\n.sf-cue-zh { font-size: 13.5px; color: #f8fafc; line-height: 1.46; font-weight: 500; margin-bottom: 2px; }\n.sf-cue-card.sf-active .sf-cue-zh { color: #fef08a; }\n.sf-cue-en { font-size: 12px; color: #94a3b8; line-height: 1.38; }\n\n.sf-follow-pill {\n  display: none;\n  position: absolute;\n  bottom: 12px;\n  left: 50%;\n  transform: translateX(-50%);\n  background: #0284c7;\n  color: #fff;\n  border: none;\n  border-radius: 999px;\n  padding: 5px 13px;\n  font-size: 12px;\n  font-weight: 600;\n  cursor: pointer;\n  z-index: 10;\n}\n\n.sf-follow-pill.sf-visible { display: block; }\n\n.sf-ch-card {\n  padding: 10px 11px;\n  border-radius: 8px;\n  background: #1a2333;\n  border: 1px solid #273248;\n  margin-bottom: 7px;\n  cursor: pointer;\n}\n.sf-ch-card:hover, .sf-ch-card.sf-active { background: #1e3a5f; border-color: #38bdf8; }\n.sf-ch-title { font-size: 13px; font-weight: 600; margin-bottom: 4px; display: flex; gap: 7px; align-items: center; }\n.sf-ch-sum { font-size: 12px; color: #94a3b8; line-height: 1.42; }\n\n.sf-tutor-wrap { flex: 1; display: flex; flex-direction: column; padding: 8px 10px; gap: 8px; overflow: hidden; }\n.sf-qa-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }\n.sf-qa-item { background: #1a2333; border: 1px solid #273248; border-radius: 8px; padding: 9px 11px; font-size: 12.5px; line-height: 1.52; }\n.sf-qa-q { color: #38bdf8; font-weight: 600; margin-bottom: 4px; }\n.sf-qa-a { color: #f1f5f9; white-space: pre-wrap; }\n.sf-textarea { width: 100%; height: 56px; background: #0b0f17; color: #f1f5f9; border: 1px solid #273248; border-radius: 6px; padding: 6px 8px; font-size: 12px; resize: none; outline: none; }\n\n/* In-Page Modals (API Settings & On-Demand Obsidian Export) */\n#sf-ext-modal-backdrop,\n#sf-ext-obs-backdrop {\n  display: none;\n  position: fixed;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.72);\n  z-index: 2147483645 !important;\n  align-items: center;\n  justify-content: center;\n  padding: 12px;\n}\n\n#sf-ext-modal-backdrop.sf-open,\n#sf-ext-obs-backdrop.sf-open {\n  display: flex;\n}\n\n.sf-modal {\n  width: 100%;\n  max-width: 440px;\n  max-height: 88vh;\n  overflow-y: auto;\n  background: #131a27;\n  border: 1px solid #2b3850;\n  border-radius: 14px;\n  padding: 16px;\n  color: #f1f5f9;\n  display: flex;\n  flex-direction: column;\n  gap: 11px;\n  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);\n}\n\n.sf-field {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.sf-field label {\n  font-size: 11.5px;\n  color: #94a3b8;\n}\n\n.sf-toast {\n  position: fixed;\n  bottom: 24px;\n  right: 20px;\n  background: #065f46;\n  border: 1px solid #10b981;\n  color: #ecfdf5;\n  padding: 10px 14px;\n  border-radius: 8px;\n  font-size: 12.5px;\n  z-index: 2147483646;\n  display: none;\n}\n';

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
  var IDB_NAME = "subflow_cache_db";
  var IDB_STORE = "videos";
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
  function openDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: "video_id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function getCachedVideo(videoId) {
    try {
      const db = await openDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(videoId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }
  async function saveCachedVideo(data) {
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(data);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
    }
  }
  async function deleteCachedVideo(videoId) {
    try {
      const db = await openDb();
      await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).delete(videoId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
    }
  }

  // src/transport.ts
  async function httpPostJson(url, headers, payload) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        {
          type: "SUBFLOW_HTTP_JSON",
          url,
          headers,
          body: JSON.stringify(payload)
        },
        (res) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          if (!res || !res.ok) {
            reject(new Error(res && res.error || "\u8BF7\u6C42\u5927\u6A21\u578B\u63A5\u53E3\u5931\u8D25"));
            return;
          }
          resolve(res.data);
        }
      );
    });
  }
  function base64ToArrayBuffer(b64) {
    const bin = atob(b64);
    const buf = new ArrayBuffer(bin.length);
    const arr = new Uint8Array(buf);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return buf;
  }
  async function httpGetText(url, headers = {}) {
    if (url.startsWith("blob:")) {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    }
    try {
      const r = await fetch(url, { credentials: "include", headers });
      if (r.ok) return await r.text();
    } catch {
    }
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ type: "SUBFLOW_HTTP_GET_TEXT", url, headers }, (res) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        if (!res || !res.ok) {
          reject(new Error(res && res.error || "\u62C9\u53D6\u5B57\u5E55\u6587\u672C\u5931\u8D25"));
          return;
        }
        resolve(String(res.text || ""));
      });
    });
  }
  async function httpGetBinary(url, maxBytes = 42 * 1024 * 1024, headers = {}) {
    try {
      const r = await fetch(url, { headers });
      if (r.ok) {
        const len = Number(r.headers.get("content-length") || 0);
        if (len > maxBytes) throw new Error("TOO_LARGE");
        const buf = await r.arrayBuffer();
        if (buf.byteLength > maxBytes) throw new Error("TOO_LARGE");
        return buf;
      }
    } catch (e) {
      if (e?.message === "TOO_LARGE") throw new Error("\u89C6\u9891\u76F4\u94FE\u4F53\u79EF\u8F83\u5927\uFF0C\u81EA\u52A8\u5207\u6362\u4E3A\u5B9E\u65F6\u97F3\u9891\u6D41\u542C\u5199");
    }
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ type: "SUBFLOW_HTTP_GET_BINARY", url, maxBytes, headers }, (res) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        if (!res || !res.ok) {
          reject(new Error(res && res.error || "\u62C9\u53D6\u5A92\u4F53\u97F3\u9891\u6D41\u5931\u8D25"));
          return;
        }
        resolve(base64ToArrayBuffer(String(res.base64 || "")));
      });
    });
  }
  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const chunkSize = 32768;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }
  async function httpPostAudioWhisper(params) {
    const responseFormat = /siliconflow\.(cn|com)/i.test(params.endpoint) ? "json" : "verbose_json";
    const b64 = arrayBufferToBase64(params.audioBuffer);
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        {
          type: "SUBFLOW_HTTP_WHISPER",
          url: params.endpoint,
          apiKey: params.apiKey,
          model: params.model,
          responseFormat,
          audioBase64: b64,
          mimeType: params.mimeType,
          filename: params.filename
        },
        (res) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          if (!res || !res.ok) {
            reject(new Error(res && res.error || "\u8BED\u97F3\u8BC6\u522B\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25"));
            return;
          }
          resolve(res.data);
        }
      );
    });
  }

  // src/pipeline.ts
  var TERMINAL_PUNCT_RE = /[.?!。？！]["')\]]*$/;
  var CLAUSE_PUNCT_RE = /[,;:—\-，；：]["')\]]*$/;
  var INDEX_LINE_RE = /^\s*\[(\d+)\]\s*(.+?)\s*$/;
  function formatTimestamp(seconds) {
    const s = Math.max(0, Math.floor(seconds || 0));
    const hh = Math.floor(s / 3600);
    const mm = Math.floor(s % 3600 / 60);
    const ss = s % 60;
    const mStr = String(mm).padStart(2, "0");
    const sStr = String(ss).padStart(2, "0");
    return hh > 0 ? `${hh}:${mStr}:${sStr}` : `${mStr}:${sStr}`;
  }
  function mergeRawSegments(raw, isGenerated = false) {
    if (!raw.length) return [];
    const norm = [];
    for (let i = 0; i < raw.length; i++) {
      const txt = (raw[i].text || "").replace(/\s+/g, " ").trim();
      if (!txt) continue;
      const start = Number(raw[i].start) || 0;
      const dur = Number(raw[i].duration) || 2.5;
      let end = start + dur;
      if (i + 1 < raw.length) {
        const nextStart = Number(raw[i + 1].start) || end;
        if (nextStart > start) end = Math.min(end, nextStart);
      }
      if (end <= start) end = start + 1.5;
      norm.push({
        start: Math.round(start * 100) / 100,
        end: Math.round(end * 100) / 100,
        text: txt
      });
    }
    const cues = [];
    let bufTexts = [];
    let bufStart = 0;
    let bufEnd = 0;
    const flush = () => {
      if (!bufTexts.length) return;
      const joined = bufTexts.join(" ").replace(/\s+/g, " ").trim();
      if (joined) {
        cues.push({
          id: cues.length,
          start: Math.round(bufStart * 100) / 100,
          end: Math.round(Math.max(bufEnd, bufStart + 0.8) * 100) / 100,
          en: joined,
          zh: ""
        });
      }
      bufTexts = [];
    };
    for (let i = 0; i < norm.length; i++) {
      const seg = norm[i];
      if (!bufTexts.length) {
        bufStart = seg.start;
        bufEnd = seg.end;
        bufTexts = [seg.text];
      } else {
        const gap = seg.start - bufEnd;
        const projLen = bufTexts.reduce((a, b) => a + b.length, 0) + 1 + seg.text.length;
        const projDur = seg.end - bufStart;
        if (gap > 1.2 || projLen > 155 || projDur > 9.5) {
          flush();
          bufStart = seg.start;
          bufEnd = seg.end;
          bufTexts = [seg.text];
        } else {
          bufTexts.push(seg.text);
          bufEnd = seg.end;
        }
      }
      const curText = bufTexts.join(" ");
      const curLen = curText.length;
      const curDur = bufEnd - bufStart;
      if (!isGenerated) {
        if (TERMINAL_PUNCT_RE.test(seg.text) && (curDur >= 1.5 || curLen >= 34)) {
          flush();
        } else if (CLAUSE_PUNCT_RE.test(seg.text) && (curLen >= 92 || curDur >= 5.8)) {
          flush();
        }
      } else {
        const nextGap = i + 1 < norm.length ? norm[i + 1].start - seg.end : 9;
        if (curLen >= 85 && nextGap >= 0.25 || curLen >= 115 || curDur >= 6) {
          flush();
        }
      }
    }
    flush();
    return cues;
  }
  async function callChatLlm(cfg, messages, temperature = 0.15, disableThinking = true) {
    if (!cfg.llmApiKey.trim()) {
      throw new Error("\u8BF7\u5148\u70B9\u51FB\u53F3\u4E0A\u89D2 \u2699\uFE0F \u586B\u5165\u5927\u6A21\u578B API Key\uFF08\u652F\u6301\u7845\u57FA\u6D41\u52A8 / DeepSeek / OpenAI / Gemini \u7B49\u63A5\u53E3\uFF09");
    }
    const payload = {
      model: cfg.llmModel.trim() || "deepseek-ai/DeepSeek-V4.1-Flash",
      messages,
      temperature
    };
    if (disableThinking && /siliconflow\.(cn|com)/i.test(cfg.llmBaseUrl)) {
      payload.enable_thinking = false;
    }
    const res = await httpPostJson(
      `${cfg.llmBaseUrl}/chat/completions`,
      { Authorization: `Bearer ${cfg.llmApiKey.trim()}` },
      payload
    );
    return res.choices?.[0]?.message?.content?.trim() || "";
  }
  async function inferDomainAndGlossary(cfg, title, sampleCues) {
    const sample = sampleCues.slice(0, 22).map((c) => c.en).join("\n").slice(0, 1600);
    if (!sample) return { domain: "\u901A\u7528\u89C6\u9891", glossary: "" };
    try {
      const content = await callChatLlm(
        cfg,
        [
          {
            role: "user",
            content: `\u89C6\u9891\u6807\u9898\uFF1A${title}
\u5F00\u5934\u5B57\u5E55\uFF1A
${sample}

\u8BF7\u8BC6\u522B\u8BE5\u89C6\u9891\u6240\u5C5E\u5B66\u79D1/\u9886\u57DF\uFF0C\u5E76\u63D0\u53D6 5~15 \u4E2A\u5E94\u4FDD\u7559\u82F1\u6587\u539F\u8BCD\u6216\u4F7F\u7528\u6807\u51C6\u8BD1\u540D\u7684\u4E13\u4E1A\u672F\u8BED/\u4EBA\u540D\u3002\u4E25\u683C\u53EA\u8F93\u51FA\u5355\u884C JSON\uFF1A{"domain": "\u7B80\u77ED\u9886\u57DF\u540D(\u5982 \u5927\u6A21\u578B\u4E0E\u7CFB\u7EDF / \u91CF\u5316\u91D1\u878D / \u79D1\u6280\u8BBF\u8C08)", "glossary": "\u672F\u8BED1, \u672F\u8BED2"}`
          }
        ],
        0.1
      );
      const match = content.match(/\{[\s\S]*\}/);
      if (match) {
        const obj = JSON.parse(match[0]);
        return {
          domain: String(obj.domain || "\u901A\u7528\u89C6\u9891").slice(0, 24),
          glossary: String(obj.glossary || "").slice(0, 350)
        };
      }
    } catch {
    }
    return { domain: "\u901A\u7528\u89C6\u9891", glossary: "" };
  }
  function buildTranslatePrompt(domain, glossary) {
    const gLine = glossary ? `
- \u672C\u89C6\u9891\u6838\u5FC3\u672F\u8BED\u4E0E\u4EBA\u540D\u53C2\u8003\uFF1A${glossary}` : "";
    return `\u4F60\u662F\u300C${domain}\u300D\u9886\u57DF\u7684\u4E13\u4E1A\u53CC\u8BED\u89C6\u9891\u5B57\u5E55\u8BD1\u8005\u3002\u8BF7\u5C06\u8F93\u5165\u7684\u5B57\u5E55\u9010\u6761\u7FFB\u8BD1\u4E3A\u81EA\u7136\u3001\u51C6\u786E\u3001\u7CBE\u70BC\u7684\u7B80\u4F53\u4E2D\u6587\u3002

\u4E25\u683C\u9075\u5B88\u4EE5\u4E0B\u89C4\u5219\uFF1A
1. \u8F93\u5165\u683C\u5F0F\u4E3A\u591A\u884C \`[\u5E8F\u53F7] \u539F\u6587\`\u3002\u5FC5\u987B\u4E25\u683C\u6309\u76F8\u540C\u5E8F\u53F7\u9010\u884C\u8F93\u51FA \`[\u5E8F\u53F7] \u4E2D\u6587\u7FFB\u8BD1\`\uFF0C\u4E0D\u5F97\u5408\u5E76\u3001\u9057\u6F0F\u6216\u66F4\u6539\u5E8F\u53F7\uFF0C\u4E0D\u8F93\u51FA\u4EFB\u4F55\u591A\u4F59\u8BF4\u660E\u3002
2. \u7ED3\u5408\u76F8\u90BB\u884C\u4E0A\u4E0B\u6587\u7406\u89E3\u6574\u53E5\u903B\u8F91\uFF0C\u4FDD\u8BC1\u76F8\u90BB\u4E24\u6761\u4E2D\u6587\u5B57\u5E55\u8854\u63A5\u987A\u7545\u3002
3. \u884C\u4E1A\u901A\u7528\u82F1\u6587\u6280\u672F\u7F29\u5199\uFF08\u5982 Token, BPE, Transformer, KV Cache, FLOPs \u7B49\uFF09\u548C\u4EBA\u540D\u8BF7\u4FDD\u7559\u539F\u8BCD\u6216\u91C7\u7528\u6700\u5730\u9053\u8868\u8FBE\uFF0C\u907F\u514D\u751F\u786C\u76F4\u8BD1\u3002${gLine}
4. \u9002\u5F53\u53BB\u6389\u65E0\u610F\u4E49\u7684\u53E3\u8BED\u586B\u5145\u8BCD\uFF08\u5982 Um, Uh, You know\uFF09\u3002`;
  }
  async function translateCueBatch(cfg, batch, systemPrompt) {
    let pending = [...batch];
    for (let attempt = 0; attempt < 3 && pending.length > 0; attempt++) {
      try {
        const userLines = pending.map((c) => `[${c.id}] ${c.en}`).join("\n");
        const out = await callChatLlm(
          cfg,
          [
            { role: "system", content: systemPrompt },
            { role: "user", content: userLines }
          ],
          0.15
        );
        const parsed = /* @__PURE__ */ new Map();
        for (const line of out.split(/\r?\n/)) {
          const m = line.match(INDEX_LINE_RE);
          if (m) parsed.set(Number(m[1]), m[2].trim());
        }
        for (const item of pending) {
          const zh = parsed.get(item.id);
          if (zh) item.zh = zh;
        }
        pending = pending.filter((c) => !c.zh);
      } catch (err) {
        if (attempt === 2) throw err;
        await new Promise((r) => setTimeout(r, 1e3 * (attempt + 1)));
      }
    }
  }
  async function generateChapters(cfg, cues, title, domain) {
    if (cues.length < 4) return [];
    const step = Math.max(1, Math.floor(cues.length / 60));
    const sampled = [];
    for (let i = 0; i < cues.length; i += step) {
      const c = cues[i];
      sampled.push(`[${formatTimestamp(c.start)} | ${Math.floor(c.start)}s] ${c.en}`);
    }
    try {
      const raw = await callChatLlm(
        cfg,
        [
          {
            role: "user",
            content: `\u89C6\u9891\u6807\u9898\uFF1A${title}\uFF08\u9886\u57DF\uFF1A${domain}\uFF09

\u65F6\u95F4\u8F74\u62BD\u6837\u5B57\u5E55\uFF1A
${sampled.join("\n")}

\u8BF7\u5C06\u5168\u7247\u5212\u5206\u4E3A 5~12 \u4E2A\u7AE0\u8282\uFF0C\u4E25\u683C\u53EA\u8F93\u51FA JSON \u6570\u7EC4\uFF1A[{"start": \u8D77\u59CB\u79D2\u6570\u6574\u6570, "title": "\u7B80\u660E\u4E2D\u6587\u6807\u9898", "summary": "\u4E00\u53E5\u8BDD\u6982\u62EC\u6838\u5FC3\u8981\u70B9"}]`
          }
        ],
        0.2
      );
      const cleaned = raw.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
      const m = cleaned.match(/\[[\s\S]*\]/);
      if (m) {
        const arr = JSON.parse(m[0]);
        if (Array.isArray(arr)) {
          return arr.filter((x) => x && x.title).map((x) => ({
            start: Math.max(0, Math.floor(Number(x.start) || 0)),
            title: String(x.title).trim(),
            summary: String(x.summary || "").trim()
          }));
        }
      }
    } catch {
    }
    return [];
  }
  async function runCaptionTranslationPipeline(params) {
    const { videoId, sourceUrl, title, author, rawSegments, isGenerated, cfg, isCancelled, onProgress } = params;
    const cues = mergeRawSegments(rawSegments, isGenerated);
    const batchSize = 26;
    const batches = [];
    for (let i = 0; i < cues.length; i += batchSize) {
      batches.push(cues.slice(i, i + batchSize));
    }
    const videoObj = {
      video_id: videoId,
      source_url: sourceUrl,
      title: title || videoId,
      author,
      domain: "\u8BC6\u522B\u9886\u57DF\u4E2D...",
      source: "captions",
      duration: cues.length ? cues[cues.length - 1].end : 0,
      cue_count: cues.length,
      updated_at: Date.now(),
      chapters: [],
      cues
    };
    const total = Math.max(1, batches.length);
    onProgress(videoObj, 0, total);
    const { domain, glossary } = await inferDomainAndGlossary(cfg, title, cues);
    videoObj.domain = domain;
    const sysPrompt = buildTranslatePrompt(domain, glossary);
    onProgress(videoObj, 0, total);
    const chapterPromise = generateChapters(cfg, cues, title, domain);
    let done = 0;
    let cursor = 0;
    const concurrency = Math.max(1, Math.min(16, Number(cfg.llmConcurrency) || 8));
    async function worker() {
      while (cursor < batches.length) {
        if (isCancelled && isCancelled()) return;
        const myIdx = cursor++;
        await translateCueBatch(cfg, batches[myIdx], sysPrompt);
        done++;
        onProgress(videoObj, done, total);
      }
    }
    await Promise.all(Array.from({ length: Math.min(concurrency, batches.length) }, () => worker()));
    if (isCancelled && isCancelled()) return videoObj;
    videoObj.chapters = await chapterPromise;
    videoObj.updated_at = Date.now();
    await saveCachedVideo(videoObj);
    onProgress(videoObj, total, total);
    return videoObj;
  }
  async function askContextTutor(params) {
    const { videoData, currentTime, question, cfg } = params;
    const windowCues = videoData.cues.filter(
      (c) => c.start >= currentTime - 80 && c.start <= currentTime + 60
    );
    const ctxText = windowCues.map((c) => `[${formatTimestamp(c.start)}] \u539F\u6587: ${c.en}
         \u8BD1\u6587: ${c.zh || ""}`).join("\n");
    const answer = await callChatLlm(
      cfg,
      [
        {
          role: "system",
          content: `\u4F60\u662F\u300C${videoData.domain || "\u4E13\u4E1A\u8BFE\u7A0B"}\u300D\u9886\u57DF\u7684\u968F\u5802\u4F34\u5B66\u52A9\u6559\u3002\u8BF7\u7ED3\u5408\u5F53\u524D\u89C6\u9891\u64AD\u653E\u65F6\u95F4\u70B9\u524D\u540E\u7684\u53CC\u8BED\u5B57\u5E55\u4E0A\u4E0B\u6587\uFF0C\u7528\u6E05\u6670\u3001\u5E73\u5B9E\u7684\u4E2D\u6587\u76F4\u63A5\u56DE\u7B54\u7528\u6237\u95EE\u9898\uFF0C\u5FC5\u8981\u65F6\u8865\u5145\u516C\u5F0F\u3001\u539F\u7406\u6216\u76F4\u89C2\u4F8B\u5B50\u3002`
        },
        {
          role: "user",
          content: `\u89C6\u9891\uFF1A${videoData.title}
\u5F53\u524D\u65F6\u95F4\uFF1A${formatTimestamp(currentTime)}

\u3010\u524D\u540E\u5B57\u5E55\u4E0A\u4E0B\u6587\u3011\uFF1A
${ctxText}

\u3010\u95EE\u9898\u3011\uFF1A${question}`
        }
      ],
      0.3,
      false
    );
    return { timestamp: formatTimestamp(currentTime), answer };
  }

  // src/vtt_hls.ts
  function parseTimestampSec(raw) {
    const clean = raw.trim().replace(",", ".");
    const parts = clean.split(":").map((p) => Number(p));
    if (parts.some((n) => Number.isNaN(n))) return -1;
    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
    return -1;
  }
  function cleanCueText(raw) {
    return raw.replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/\{[^}]*\}/g, "").replace(/\s+/g, " ").trim();
  }
  function parseVttOrSrt(text) {
    if (!text || typeof text !== "string") return [];
    const normalized = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const blocks = normalized.split(/\n{2,}/);
    const out = [];
    const arrowRe = /((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})/;
    for (const block of blocks) {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      if (!lines.length) continue;
      if (/^(WEBVTT|NOTE|STYLE|REGION)\b/i.test(lines[0])) {
        const arrowIdx = lines.findIndex((l) => arrowRe.test(l));
        if (arrowIdx === -1) continue;
        lines.splice(0, arrowIdx);
      }
      const timingLineIdx = lines.findIndex((l) => arrowRe.test(l));
      if (timingLineIdx === -1) continue;
      const m = lines[timingLineIdx].match(arrowRe);
      if (!m) continue;
      const start = parseTimestampSec(m[1]);
      const end = parseTimestampSec(m[2]);
      if (start < 0 || end < start) continue;
      const rawBody = lines.slice(timingLineIdx + 1).join(" ");
      const cleaned = cleanCueText(rawBody);
      if (!cleaned) continue;
      const prev = out[out.length - 1];
      if (prev && prev.text === cleaned && Math.abs(prev.start + prev.duration - start) < 0.6) {
        prev.duration = Math.max(prev.duration, end - prev.start);
        continue;
      }
      out.push({
        text: cleaned,
        start: Math.round(start * 100) / 100,
        duration: Math.max(0.4, Math.round((end - start) * 100) / 100)
      });
    }
    return out;
  }
  function resolveRelativeUrl(rel, baseUrl) {
    try {
      return new URL(rel, baseUrl).toString();
    } catch {
      return rel;
    }
  }
  function parseM3u8Attributes(attrList) {
    const attrs = {};
    const re = /([A-Z0-9-]+)=(?:"([^"]*)"|([^,]*))/gi;
    let m;
    while ((m = re.exec(attrList)) !== null) {
      attrs[m[1].toUpperCase()] = m[2] !== void 0 ? m[2] : m[3];
    }
    return attrs;
  }
  async function inspectHlsMasterPlaylist(m3u8Url) {
    const masterText = await httpGetText(m3u8Url);
    if (!masterText.includes("#EXTM3U")) {
      return { subtitles: [], audioPlaylistUrl: null };
    }
    const lines = masterText.split(/\r?\n/).map((l) => l.trim());
    const subTracks = [];
    const audioTracks = [];
    for (const line of lines) {
      if (!line.startsWith("#EXT-X-MEDIA:")) continue;
      const attrs = parseM3u8Attributes(line.slice("#EXT-X-MEDIA:".length));
      const type = (attrs.TYPE || "").toUpperCase();
      const uri = attrs.URI ? resolveRelativeUrl(attrs.URI, m3u8Url) : "";
      if (!uri) continue;
      if (type === "SUBTITLES") {
        subTracks.push({ lang: (attrs.LANGUAGE || "").toLowerCase(), uri });
      } else if (type === "AUDIO") {
        audioTracks.push({ uri, groupId: attrs["GROUP-ID"] || "" });
      }
    }
    let subtitles = [];
    if (subTracks.length > 0) {
      const chosenSub = subTracks.find((t) => t.lang.startsWith("en")) || subTracks[0];
      try {
        subtitles = await fetchHlsSubtitlePlaylist(chosenSub.uri);
      } catch {
        subtitles = [];
      }
    }
    const audioPlaylistUrl = audioTracks.length > 0 ? audioTracks[0].uri : null;
    return { subtitles, audioPlaylistUrl };
  }
  async function fetchHlsSubtitlePlaylist(subM3u8Url) {
    const text = await httpGetText(subM3u8Url);
    if (/^WEBVTT/i.test(text.trim())) {
      return parseVttOrSrt(text);
    }
    const segUrls = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((l) => resolveRelativeUrl(l, subM3u8Url));
    if (!segUrls.length) return [];
    const capped = segUrls.slice(0, 120);
    const texts = new Array(capped.length).fill("");
    let cursor = 0;
    async function worker() {
      while (cursor < capped.length) {
        const idx = cursor++;
        try {
          texts[idx] = await httpGetText(capped[idx]);
        } catch {
          texts[idx] = "";
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(10, capped.length) }, () => worker()));
    const all = [];
    for (const vtt of texts) {
      for (const seg of parseVttOrSrt(vtt)) {
        const prev = all[all.length - 1];
        if (prev && prev.text === seg.text && Math.abs(prev.start - seg.start) < 0.5) continue;
        all.push(seg);
      }
    }
    all.sort((a, b) => a.start - b.start);
    return all;
  }
  async function downloadHlsAudioPlaylistBuffer(audioM3u8Url, maxTotalBytes = 32 * 1024 * 1024) {
    const plText = await httpGetText(audioM3u8Url);
    if (!plText.includes("#EXTM3U")) {
      throw new Error("\u975E\u6807\u51C6 HLS \u97F3\u9891\u6D41");
    }
    let mapInitUrl = null;
    const segmentUrls = [];
    for (const rawLine of plText.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith("#EXT-X-MAP:")) {
        const attrs = parseM3u8Attributes(line.slice("#EXT-X-MAP:".length));
        if (attrs.URI) mapInitUrl = resolveRelativeUrl(attrs.URI, audioM3u8Url);
      } else if (!line.startsWith("#")) {
        if (/\.ts(\?|$)/i.test(line) && !mapInitUrl) {
          throw new Error("MPEG-TS \u6D41\u5C06\u5207\u6362\u81F3\u5B9E\u65F6\u542C\u5199\u6A21\u5F0F");
        }
        segmentUrls.push(resolveRelativeUrl(line, audioM3u8Url));
      }
    }
    if (!segmentUrls.length) {
      throw new Error("HLS \u97F3\u9891\u64AD\u653E\u5217\u8868\u4E3A\u7A7A");
    }
    const urlsToFetch = mapInitUrl ? [mapInitUrl, ...segmentUrls] : segmentUrls;
    const buffers = new Array(urlsToFetch.length);
    let totalBytes = 0;
    let cursor = 0;
    let abortedTooLarge = false;
    async function worker() {
      while (cursor < urlsToFetch.length && !abortedTooLarge) {
        const idx = cursor++;
        const buf = await httpGetBinary(urlsToFetch[idx], 8 * 1024 * 1024);
        buffers[idx] = buf;
        totalBytes += buf.byteLength;
        if (totalBytes > maxTotalBytes) {
          abortedTooLarge = true;
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(6, urlsToFetch.length) }, () => worker()));
    if (abortedTooLarge) {
      throw new Error("\u8D85\u957F HLS \u97F3\u9891\u6D41\u81EA\u52A8\u5207\u6362\u4E3A\u5B9E\u65F6\u97F3\u9891\u6D41\u542C\u5199");
    }
    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const b of buffers) {
      if (!b) continue;
      merged.set(new Uint8Array(b), offset);
      offset += b.byteLength;
    }
    return merged.buffer;
  }

  // src/asr.ts
  function resolveAsrCredentials(cfg) {
    const hasDedicatedAsrKey = Boolean(cfg.asrApiKey.trim());
    const reuseLlmForSiliconFlow = !hasDedicatedAsrKey && /siliconflow\.(cn|com)/i.test(cfg.llmBaseUrl);
    const apiKey = cfg.asrApiKey.trim() || cfg.llmApiKey.trim();
    const base = (hasDedicatedAsrKey ? cfg.asrBaseUrl : reuseLlmForSiliconFlow ? cfg.llmBaseUrl : cfg.asrBaseUrl || cfg.llmBaseUrl).trim().replace(/\/+$/, "");
    const defaultAsrModel = /siliconflow\.(cn|com)/i.test(base) ? "FunAudioLLM/SenseVoiceSmall" : "whisper-large-v3-turbo";
    const model = reuseLlmForSiliconFlow && cfg.asrModel.trim() === "whisper-large-v3-turbo" ? "FunAudioLLM/SenseVoiceSmall" : cfg.asrModel.trim() || defaultAsrModel;
    if (!apiKey) {
      throw new Error(
        "\u8BE5\u89C6\u9891\u65E0\u539F\u751F\u5B57\u5E55\uFF0C\u8BF7\u70B9\u51FB\u53F3\u4E0A\u89D2 \u2699\uFE0F \u914D\u7F6E\u8BED\u97F3\u8BC6\u522B API Key\uFF08\u652F\u6301\u7845\u57FA\u6D41\u52A8 SenseVoiceSmall / Groq Whisper / OpenAI\uFF09"
      );
    }
    return {
      endpoint: `${base}/audio/transcriptions`,
      apiKey,
      model
    };
  }
  function splitPlainTextIntoSegments(text, offsetSec, sliceDur) {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean) return [];
    const parts = clean.split(/(?<=[.?!。？！;；])\s+/).map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return [{ text: clean, start: offsetSec, duration: Math.max(1, sliceDur) }];
    const totalChars = Math.max(
      1,
      parts.reduce((acc, s) => acc + s.length, 0)
    );
    let cursor = offsetSec;
    return parts.map((p) => {
      const dur = Math.max(0.8, p.length / totalChars * sliceDur);
      const seg = { text: p, start: cursor, duration: dur };
      cursor += dur;
      return seg;
    });
  }
  function encodeMonoWav(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeStr = (offset2, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset2 + i, str.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, samples.length * 2, true);
    let offset = 44;
    for (let i = 0; i < samples.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 32768 : s * 32767, true);
    }
    return buffer;
  }
  async function resampleToMono12k(audioBuffer) {
    const targetRate = 12e3;
    const targetLength = Math.ceil(audioBuffer.duration * targetRate);
    const offline = new OfflineAudioContext(1, targetLength, targetRate);
    const src = offline.createBufferSource();
    src.buffer = audioBuffer;
    src.connect(offline.destination);
    src.start(0);
    const rendered = await offline.startRendering();
    return rendered.getChannelData(0);
  }
  async function runDirectAudioAsrPipeline(params) {
    const { videoId, sourceUrl, title, author, audioUrl, isHlsAudioPlaylist, cfg, isCancelled, onProgress } = params;
    const asrCred = resolveAsrCredentials(cfg);
    const videoObj = {
      video_id: videoId,
      source_url: sourceUrl,
      title: title || videoId,
      author,
      domain: "\u8BED\u97F3\u8BC6\u522B\u4E2D",
      source: "asr",
      duration: 0,
      cue_count: 0,
      updated_at: Date.now(),
      chapters: [],
      cues: []
    };
    onProgress(videoObj, 0, 1, "downloading_audio");
    const rawAudioBytes = isHlsAudioPlaylist || /\.m3u8(\?|$)/i.test(audioUrl) ? await downloadHlsAudioPlaylistBuffer(audioUrl) : await httpGetBinary(audioUrl);
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const actx = new AudioCtx();
    let decoded;
    try {
      decoded = await actx.decodeAudioData(rawAudioBytes.slice(0));
    } finally {
      await actx.close().catch(() => {
      });
    }
    const monoSamples = await resampleToMono12k(decoded);
    const sampleRate = 12e3;
    const isNonSegmentAsr = /siliconflow\.(cn|com)/i.test(asrCred.endpoint);
    const chunkSec = isNonSegmentAsr ? 30 : 240;
    const samplesPerChunk = chunkSec * sampleRate;
    const totalChunks = Math.max(1, Math.ceil(monoSamples.length / samplesPerChunk));
    let sysPrompt = null;
    const translationTasks = [];
    for (let idx = 0; idx < totalChunks; idx++) {
      if (isCancelled && isCancelled()) return videoObj;
      onProgress(videoObj, idx, totalChunks, "asr_translating");
      const startSample = idx * samplesPerChunk;
      const endSample = Math.min(monoSamples.length, startSample + samplesPerChunk);
      const sliceDurSec = Math.max(1, (endSample - startSample) / sampleRate);
      const wavBuf = encodeMonoWav(monoSamples.subarray(startSample, endSample), sampleRate);
      const offsetSec = idx * chunkSec;
      const wRes = await httpPostAudioWhisper({
        endpoint: asrCred.endpoint,
        apiKey: asrCred.apiKey,
        model: asrCred.model,
        audioBuffer: wavBuf,
        mimeType: "audio/wav",
        filename: `chunk_${idx}.wav`
      });
      const lang = String(wRes.language || (/[\u4e00-\u9fff]/.test(String(wRes.text || "")) ? "zh" : "en"));
      const rawSegs = [];
      if (wRes.segments && wRes.segments.length) {
        for (const s of wRes.segments) {
          const txt = String(s.text || "").trim();
          if (!txt) continue;
          const st = offsetSec + (Number(s.start) || 0);
          const ed = offsetSec + (Number(s.end) || st + 2.5);
          rawSegs.push({ text: txt, start: st, duration: Math.max(0.4, ed - st) });
        }
      } else if (wRes.text) {
        rawSegs.push(...splitPlainTextIntoSegments(String(wRes.text), offsetSec, sliceDurSec));
      }
      const merged = mergeRawSegments(rawSegs, false);
      const baseId = videoObj.cues.length;
      merged.forEach((c, i) => {
        c.id = baseId + i;
      });
      videoObj.cues.push(...merged);
      videoObj.cue_count = videoObj.cues.length;
      if (videoObj.cues.length) {
        videoObj.duration = videoObj.cues[videoObj.cues.length - 1].end;
      }
      onProgress(videoObj, idx, totalChunks, "asr_translating");
      const tTask = (async () => {
        if (!sysPrompt) {
          const dg = await inferDomainAndGlossary(cfg, title, merged);
          videoObj.domain = dg.domain;
          sysPrompt = buildTranslatePrompt(dg.domain, dg.glossary);
        }
        if (lang.toLowerCase().startsWith("zh")) {
          merged.forEach((c) => {
            c.zh = c.en;
          });
        } else {
          for (let i = 0; i < merged.length; i += 24) {
            await translateCueBatch(cfg, merged.slice(i, i + 24), sysPrompt);
          }
        }
        onProgress(videoObj, idx + 1, totalChunks, "asr_translating");
      })();
      translationTasks.push(tTask);
    }
    await Promise.all(translationTasks);
    videoObj.chapters = await generateChapters(cfg, videoObj.cues, title, videoObj.domain);
    videoObj.updated_at = Date.now();
    await saveCachedVideo(videoObj);
    onProgress(videoObj, totalChunks, totalChunks, "done");
    return videoObj;
  }
  function startLiveElementAsr(params) {
    const { videoEl, videoId, sourceUrl, title, author, cfg, onUpdate, onError } = params;
    let stopped = false;
    let recorder = null;
    let sliceTimer = null;
    (async () => {
      try {
        const asrCred = resolveAsrCredentials(cfg);
        const captureFn = videoEl.captureStream || videoEl.mozCaptureStream;
        if (!captureFn) {
          throw new Error("\u5F53\u524D\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u76F4\u63A5\u6355\u83B7\u89C6\u9891\u6D41\u97F3\u9891\uFF0C\u8BF7\u5728\u7535\u8111 Chrome/Edge \u4E2D\u4F7F\u7528\u65E0\u5B57\u5E55\u5B9E\u65F6\u542C\u5199");
        }
        const fullStream = captureFn.call(videoEl);
        const audioTracks = fullStream.getAudioTracks();
        if (!audioTracks.length) {
          throw new Error("\u672A\u68C0\u6D4B\u5230\u97F3\u8F68\uFF0C\u8BF7\u5148\u53D6\u6D88\u89C6\u9891\u9759\u97F3\u5E76\u70B9\u51FB\u64AD\u653E");
        }
        const audioStream = new MediaStream(audioTracks);
        const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/mp4";
        const videoObj = {
          video_id: videoId,
          source_url: sourceUrl,
          title: title || videoId,
          author,
          domain: "\u5B9E\u65F6\u542C\u5199\u540C\u4F20",
          source: "asr",
          duration: videoEl.duration || 0,
          cue_count: 0,
          updated_at: Date.now(),
          chapters: [],
          cues: []
        };
        const sysPrompt = buildTranslatePrompt("\u4E13\u4E1A\u89C6\u9891", "");
        const recordOneSlice = () => {
          if (stopped) return;
          if (videoEl.paused) {
            sliceTimer = window.setTimeout(recordOneSlice, 800);
            return;
          }
          const sliceStartVideoTime = videoEl.currentTime;
          recorder = new MediaRecorder(audioStream, { mimeType });
          const chunks = [];
          recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunks.push(e.data);
          };
          recorder.onstop = async () => {
            if (!stopped) recordOneSlice();
            if (!chunks.length) return;
            try {
              const blob = new Blob(chunks, { type: mimeType });
              const buf = await blob.arrayBuffer();
              const ext = mimeType.includes("webm") ? "webm" : "m4a";
              const wRes = await httpPostAudioWhisper({
                endpoint: asrCred.endpoint,
                apiKey: asrCred.apiKey,
                model: asrCred.model,
                audioBuffer: buf,
                mimeType,
                filename: `live.${ext}`
              });
              const segs = [];
              if (wRes.segments && wRes.segments.length) {
                for (const s of wRes.segments) {
                  const txt = String(s.text || "").trim();
                  if (!txt) continue;
                  segs.push({
                    text: txt,
                    start: sliceStartVideoTime + (Number(s.start) || 0),
                    duration: Math.max(0.5, (Number(s.end) || 2) - (Number(s.start) || 0))
                  });
                }
              } else if (wRes.text) {
                segs.push(...splitPlainTextIntoSegments(String(wRes.text), sliceStartVideoTime, 15));
              }
              const merged = mergeRawSegments(segs, false);
              if (!merged.length) return;
              const baseId = videoObj.cues.length;
              merged.forEach((c, i) => {
                c.id = baseId + i;
              });
              const detectedLang = String(
                wRes.language || (/[\u4e00-\u9fff]/.test(String(wRes.text || "")) ? "zh" : "en")
              );
              if (detectedLang.toLowerCase().startsWith("zh")) {
                merged.forEach((c) => {
                  c.zh = c.en;
                });
              } else {
                await translateCueBatch(cfg, merged, sysPrompt);
              }
              videoObj.cues.push(...merged);
              videoObj.cues.sort((a, b) => a.start - b.start);
              videoObj.cues.forEach((c, idx) => {
                c.id = idx;
              });
              videoObj.cue_count = videoObj.cues.length;
              await saveCachedVideo(videoObj);
              onUpdate(videoObj);
            } catch (err) {
              onError(err instanceof Error ? err.message : String(err));
            }
          };
          recorder.start();
          sliceTimer = window.setTimeout(() => {
            if (recorder && recorder.state === "recording") recorder.stop();
          }, 15e3);
        };
        if (videoEl.paused) {
          await videoEl.play().catch(() => {
          });
        }
        recordOneSlice();
      } catch (err) {
        onError(err instanceof Error ? err.message : String(err));
      }
    })();
    return () => {
      stopped = true;
      if (sliceTimer) clearTimeout(sliceTimer);
      if (recorder && recorder.state === "recording") {
        try {
          recorder.stop();
        } catch {
        }
      }
    };
  }

  // src/exporter.ts
  function formatSrtTime(sec) {
    const msTotal = Math.max(0, Math.round(sec * 1e3));
    const hh = Math.floor(msTotal / 36e5);
    let rem = msTotal % 36e5;
    const mm = Math.floor(rem / 6e4);
    rem %= 6e4;
    const ss = Math.floor(rem / 1e3);
    const ms = rem % 1e3;
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
  }
  function sanitizeNoteTitle(rawTitle, fallbackId = "note") {
    return rawTitle.replace(/[\\/:*?"<>|#^\[\]]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 80) || fallbackId;
  }
  function buildTimestampLink(baseUrl, sec, isYoutube) {
    const ts = formatTimestamp(sec);
    if (isYoutube) {
      const sep = baseUrl.includes("?") ? "&" : "?";
      return `[${ts}](${baseUrl}${sep}t=${sec}s)`;
    }
    return `[${ts}](${baseUrl})`;
  }
  function buildMarkdownContent(params) {
    const { videoData, starredIds, notes, qaHistory } = params;
    const langMode = params.langMode || "both";
    const isYoutube = Boolean(videoData.source_url && videoData.source_url.includes("youtube.com")) || !videoData.source_url && /^[a-zA-Z0-9_-]{11}$/.test(videoData.video_id);
    const videoUrl = videoData.source_url || (isYoutube ? `https://www.youtube.com/watch?v=${videoData.video_id}` : location.href);
    const lines = [
      `# ${params.customTitle?.trim() || videoData.title}`,
      "",
      `- **\u89C6\u9891\u94FE\u63A5**\uFF1A${videoUrl}`
    ];
    if (videoData.author) {
      lines.push(`- **\u4F5C\u8005 / \u6765\u6E90**\uFF1A${videoData.author}`);
    }
    lines.push(`- **\u5BFC\u51FA\u65E5\u671F**\uFF1A${(/* @__PURE__ */ new Date()).toISOString().slice(0, 16).replace("T", " ")}`, "");
    if (notes.trim()) {
      lines.push("## \u968F\u5802\u7B14\u8BB0", "", notes.trim(), "");
    }
    if (qaHistory.length > 0) {
      lines.push("## \u968F\u5802\u95EE\u7B54\u8BB0\u5F55", "");
      for (const qa of qaHistory) {
        lines.push(`### Q (${qa.timestamp}): ${qa.question}`, "", qa.answer, "");
      }
    }
    lines.push("## \u5B8C\u6574\u5B57\u5E55", "");
    for (const c of videoData.cues) {
      const sec = Math.max(0, Math.floor(c.start));
      const tsLink = buildTimestampLink(videoUrl, sec, isYoutube);
      const starMark = starredIds.has(c.id) ? " \u2B50" : "";
      const zh = (c.zh || "").trim();
      const en = (c.en || "").trim();
      if (langMode === "zh") {
        lines.push(`**${tsLink}**${starMark} ${zh || en}`, "");
      } else if (langMode === "en") {
        lines.push(`**${tsLink}**${starMark} ${en || zh}`, "");
      } else {
        if (zh && en && zh !== en) {
          lines.push(`**${tsLink}**${starMark} ${zh}  `, en, "");
        } else {
          lines.push(`**${tsLink}**${starMark} ${zh || en}`, "");
        }
      }
    }
    const safeTitle = sanitizeNoteTitle(params.customTitle?.trim() || videoData.title, videoData.video_id);
    return {
      noteTitle: safeTitle,
      filename: `${safeTitle}.md`,
      content: lines.join("\n")
    };
  }
  function triggerBlobDownload(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
  function downloadMarkdownNote(params) {
    const { filename, content } = buildMarkdownContent(params);
    triggerBlobDownload(filename, content, "text/markdown;charset=utf-8");
    return filename;
  }
  async function openInObsidianApp(params) {
    const { noteTitle, content } = buildMarkdownContent(params);
    const folder = (params.folderPath || "").trim().replace(/^\/+|\/+$/g, "");
    const filePath = folder ? `${folder}/${noteTitle}` : noteTitle;
    const queryParts = [`file=${encodeURIComponent(filePath)}`];
    let copiedToClipboard = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(content);
        copiedToClipboard = true;
      }
    } catch {
      copiedToClipboard = false;
    }
    if (copiedToClipboard) {
      queryParts.push("clipboard=true");
    } else {
      queryParts.push(`content=${encodeURIComponent(content)}`);
    }
    const uri = `obsidian://new?${queryParts.join("&")}`;
    const a = document.createElement("a");
    a.href = uri;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function downloadBilingualSrt(videoData, mode = "both") {
    const blocks = videoData.cues.map((c, idx) => {
      const st = formatSrtTime(c.start);
      const ed = formatSrtTime(Math.max(c.end, c.start + 0.5));
      const body = mode === "zh" ? c.zh || c.en : c.zh && c.zh !== c.en ? `${c.zh}
${c.en}` : c.zh || c.en;
      return `${idx + 1}
${st} --> ${ed}
${body}`;
    });
    triggerBlobDownload(
      `${videoData.video_id}.${mode === "both" ? "zh-en" : "zh"}.srt`,
      blocks.join("\n\n") + "\n",
      "text/plain;charset=utf-8"
    );
  }

  // src/ui.ts
  function startSubFlowContentUI() {
    if (window.__SUBFLOW_UI_STARTED__) {
      return;
    }
    window.__SUBFLOW_UI_STARTED__ = true;
    let currentVideoId = null;
    let videoData = null;
    let activeCueIdx = -1;
    let autoFollow = true;
    let loopCue = false;
    let subMode = "both";
    let exportLangMode = "both";
    let preferFloatOverlay = false;
    let zhSize = 20;
    let enSize = 14;
    let starredIds = /* @__PURE__ */ new Set();
    let qaHistory = [];
    let programmaticScroll = false;
    let stopLiveAsr = null;
    const ui = {};
    function h(tag, attrs = {}, children = []) {
      const node = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === void 0) continue;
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
        if (child === null || child === void 0) continue;
        if (typeof child === "string") node.appendChild(document.createTextNode(child));
        else node.appendChild(child);
      }
      return node;
    }
    function clearNode(node) {
      while (node && node.firstChild) node.removeChild(node.firstChild);
    }
    function getWatchVideoId() {
      if (location.pathname.startsWith("/watch")) {
        return new URLSearchParams(location.search).get("v");
      }
      const shortsMatch = location.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]{6,})/);
      if (shortsMatch) return shortsMatch[1];
      return null;
    }
    function getYtVideo() {
      return document.querySelector("#movie_player video.html5-main-video") || document.querySelector("video.html5-main-video") || document.querySelector("video");
    }
    function extractFromPageBridge(videoId) {
      const directFn = window.__SUBFLOW_EXTRACT_MEDIA__;
      if (typeof directFn === "function") {
        return directFn(videoId);
      }
      return new Promise((resolve, reject) => {
        const reqId = `sf_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        const timer = window.setTimeout(() => {
          window.removeEventListener("message", onMsg);
          reject(new Error("\u8BFB\u53D6\u9875\u9762\u5A92\u4F53\u4FE1\u606F\u8D85\u65F6\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u91CD\u8BD5"));
        }, 12e3);
        function onMsg(ev) {
          if (!ev.data || ev.data.source !== "SUBFLOW_BRIDGE_RES") return;
          if (ev.data.reqId !== reqId) return;
          clearTimeout(timer);
          window.removeEventListener("message", onMsg);
          if (ev.data.ok) resolve(ev.data.payload);
          else reject(new Error(ev.data.error || "\u63D0\u53D6\u5B57\u5E55\u5931\u8D25"));
        }
        window.addEventListener("message", onMsg);
        window.postMessage({ source: "SUBFLOW_CONTENT_REQ", reqId, videoId }, "*");
      });
    }
    function showToast(msg) {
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
      ui.floatZh = h("div", { className: "sf-zh-line" });
      ui.floatEn = h("div", { className: "sf-en-line" });
      ui.playerOverlay = h("div", { id: "sf-ext-player-overlay" }, [
        h("div", { className: "sf-float-box" }, [ui.floatZh, ui.floatEn])
      ]);
      ui.stageZh = h("div", { className: "sf-zh-line", text: "SubFlow \u53CC\u8BED\u4F34\u5B66\u5DF2\u5C31\u7EEA" });
      ui.stageEn = h("div", { className: "sf-en-line", text: "" });
      ui.actionWrap = h("div", {
        style: { marginTop: "6px", display: "none", gap: "7px", flexWrap: "wrap", justifyContent: "center" }
      });
      ui.actionWrap.appendChild(
        h(
          "button",
          { className: "sf-btn sf-btn-primary", onClick: () => runTranslateFlow(false) },
          ["\u2728 \u751F\u6210 AI \u53CC\u8BED\u5B57\u5E55"]
        )
      );
      ui.actionWrap.appendChild(
        h(
          "button",
          { className: "sf-btn", onClick: () => runTranslateFlow(true) },
          ["\u{1F399}\uFE0F \u8BED\u97F3\u8BC6\u522B\u751F\u8089"]
        )
      );
      ui.stageSubArea = h("div", { className: "sf-stage-sub-area" }, [
        ui.stageZh,
        ui.stageEn,
        ui.actionWrap
      ]);
      ui.loopBtn = h("button", { className: "sf-btn", onClick: toggleLoop }, ["\u{1F501} \u5FAA\u73AF"]);
      ui.modeBtn = h("button", { className: "sf-btn", onClick: cycleSubMode }, ["\u53CC\u8BED"]);
      ui.posBtn = h("button", { className: "sf-btn", onClick: togglePosition }, ["\u4E0B\u65B9"]);
      const ctrlBar = h("div", { className: "sf-ctrl-bar" }, [
        h("div", { className: "sf-ctrl-group" }, [
          h("button", { className: "sf-btn", onClick: () => jumpCue(-1) }, ["\u23EE"]),
          h("button", { className: "sf-btn", onClick: replayCue }, ["\u91CD\u542C"]),
          h("button", { className: "sf-btn", onClick: () => jumpCue(1) }, ["\u23ED"]),
          ui.loopBtn,
          ui.modeBtn,
          ui.posBtn
        ]),
        h("div", { className: "sf-ctrl-group" }, [
          h("button", { className: "sf-btn", onClick: () => changeFontSize(-1.5) }, ["A-"]),
          h("button", { className: "sf-btn", onClick: () => changeFontSize(1.5) }, ["A+"]),
          h("button", { className: "sf-btn", onClick: starCurrentCue }, ["\u2605 \u6536\u85CF"]),
          h("button", { className: "sf-btn sf-btn-primary", onClick: quickExplain }, ["\u{1F916} \u8BB2\u900F"]),
          h("button", { className: "sf-btn", onClick: openSettingsModal, title: "\u914D\u7F6E API Key" }, ["\u2699\uFE0F"])
        ])
      ]);
      ui.belowStage = h("div", { id: "sf-ext-below-stage" }, [ui.stageSubArea, ctrlBar]);
      ui.domainBadge = h("span", { className: "sf-domain-tag", style: { display: "none" } });
      ui.collapseBtn = h(
        "button",
        {
          className: "sf-btn",
          onClick: () => {
            const collapsed = ui.sidebar.classList.toggle("sf-collapsed");
            ui.collapseBtn.textContent = collapsed ? "\u5C55\u5F00\u5217\u8868" : "\u6536\u8D77";
          }
        },
        ["\u6536\u8D77"]
      );
      const sideHeader = h("div", { className: "sf-side-header" }, [
        h("div", { className: "sf-brand" }, [
          h("span", { className: "sf-badge", text: "SubFlow" }),
          h("span", { text: "\u4F34\u5B66\u9762\u677F" }),
          ui.domainBadge
        ]),
        h("div", { className: "sf-ctrl-group" }, [
          h(
            "button",
            { className: "sf-btn", onClick: handleObsidianExport, title: "\u4E00\u952E\u5524\u8D77 Obsidian App \u521B\u5EFA\u7B14\u8BB0" },
            ["Obsidian"]
          ),
          h("button", { className: "sf-btn", onClick: handleMarkdownDownload, title: "\u4E0B\u8F7D .md \u7B14\u8BB0" }, [
            ".md"
          ]),
          h(
            "button",
            { className: "sf-btn", onClick: () => videoData && downloadBilingualSrt(videoData, "both"), title: "\u4E0B\u8F7D\u53CC\u8BED .srt \u5B57\u5E55" },
            [".srt"]
          ),
          ui.collapseBtn
        ])
      ]);
      ui.progressText = h("span", { text: "\u5904\u7406\u4E2D..." });
      ui.progressBar = h("div", { className: "sf-progress-bar" }, [ui.progressText]);
      ui.tabTranscriptBtn = h(
        "button",
        { className: "sf-tab sf-active", onClick: () => switchTab("transcript") },
        ["\u53CC\u8BED\u5B57\u5E55"]
      );
      ui.tabChaptersBtn = h(
        "button",
        { className: "sf-tab", onClick: () => switchTab("chapters") },
        ["\u7AE0\u8282\u5BFC\u89C8"]
      );
      ui.tabTutorBtn = h(
        "button",
        { className: "sf-tab", onClick: () => switchTab("tutor") },
        ["AI \u52A9\u6559 & \u7B14\u8BB0"]
      );
      ui.searchInput = h("input", {
        className: "sf-input",
        type: "text",
        placeholder: "\u641C\u7D22\u672F\u8BED\u6216\u4E2D\u82F1\u5173\u952E\u8BCD...",
        onInput: renderCueList
      });
      ui.followBtn = h(
        "button",
        { className: "sf-btn sf-btn-active", onClick: enableAutoFollow },
        ["\u8DDF\u968F"]
      );
      ui.retranslateBtn = h(
        "button",
        {
          className: "sf-btn",
          title: "\u6E05\u9664\u5F53\u524D\u89C6\u9891\u7F13\u5B58\u5E76\u91CD\u65B0\u7FFB\u8BD1",
          onClick: async () => {
            if (!currentVideoId) return;
            await deleteCachedVideo(currentVideoId);
            runTranslateFlow(false);
          }
        },
        ["\u91CD\u8BD1"]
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
        }
      });
      ui.followPill = h(
        "button",
        { className: "sf-follow-pill", onClick: enableAutoFollow },
        ["\u{1F4CD} \u56DE\u5230\u5F53\u524D\u64AD\u653E\u5904"]
      );
      ui.paneTranscript = h("div", { className: "sf-pane sf-active" }, [
        h("div", { className: "sf-toolbar" }, [ui.searchInput, ui.followBtn, ui.retranslateBtn]),
        ui.cueList,
        ui.followPill
      ]);
      ui.chapterList = h("div", { className: "sf-scroll-list" });
      ui.paneChapters = h("div", { className: "sf-pane" }, [ui.chapterList]);
      ui.qaList = h("div", { className: "sf-qa-list" }, [
        h("div", {
          className: "sf-qa-item",
          style: { color: "#94a3b8" },
          text: "\u70B9\u51FB\u5FEB\u6377\u63D0\u95EE\u6216\u5728\u4E0B\u65B9\u8F93\u5165\u95EE\u9898\uFF0C\u52A9\u6559\u4F1A\u8BFB\u53D6\u5F53\u524D\u65F6\u95F4\u70B9\u524D\u540E 2 \u5206\u949F\u7684\u53CC\u8BED\u5B57\u5E55\u4E0A\u4E0B\u6587\u4E3A\u4F60\u89E3\u7B54\u3002"
        })
      ]);
      ui.askInput = h("input", {
        className: "sf-input",
        type: "text",
        placeholder: "\u7ED3\u5408\u5F53\u524D\u7247\u6BB5\u5411\u52A9\u6559\u63D0\u95EE...",
        onKeydown: (e) => {
          if (e.key === "Enter") sendTutorQuestion();
        }
      });
      ui.notesArea = h("textarea", {
        className: "sf-textarea",
        placeholder: "\u968F\u5802\u901F\u8BB0\uFF08\u70B9\u53F3\u4E0A\u89D2 Obsidian \u6216 .md \u4E00\u952E\u5BFC\u51FA\u5927\u7EB2\u3001\u2605\u6536\u85CF\u53E5\u4E0E\u95EE\u7B54\uFF09...",
        onInput: saveLocalStudy
      });
      ui.starredLabel = h("span", {
        style: { fontSize: "12px", color: "#94a3b8" },
        text: "\u5DF2\u6536\u85CF: 0 \u6761"
      });
      ui.paneTutor = h("div", { className: "sf-pane" }, [
        h("div", { className: "sf-tutor-wrap" }, [
          h("div", { className: "sf-ctrl-group" }, [
            h(
              "button",
              {
                className: "sf-btn",
                onClick: () => askPreset("\u8BF7\u7528\u6E05\u6670\u76F4\u767D\u7684\u4E2D\u6587\u8BB2\u900F\u5F53\u524D\u8FD9\u6BB5\u7684\u6838\u5FC3\u89C2\u70B9\u4E0E\u80CC\u540E\u903B\u8F91\u3002")
              },
              ["\u{1F4A1} \u8BB2\u900F\u8FD9\u6BB5"]
            ),
            h(
              "button",
              {
                className: "sf-btn",
                onClick: () => askPreset("\u8BF7\u62C6\u89E3\u5F53\u524D\u7247\u6BB5\u6D89\u53CA\u7684\u5173\u952E\u6280\u672F\u7EC6\u8282\u3001\u516C\u5F0F\u6216\u672F\u8BED\u3002")
              },
              ["\u{1F4D0} \u62C6\u89E3\u7EC6\u8282"]
            ),
            h(
              "button",
              {
                className: "sf-btn",
                onClick: () => askPreset("\u8BF7\u603B\u7ED3\u6700\u8FD1\u4E24\u5206\u949F\u5185\u5BB9\u7684 3 \u4E2A\u6838\u5FC3\u8981\u70B9\u3002")
              },
              ["\u{1F4DD} \u63D0\u70BC\u8981\u70B9"]
            )
          ]),
          ui.qaList,
          h("div", { style: { display: "flex", gap: "6px" } }, [
            ui.askInput,
            h("button", { className: "sf-btn sf-btn-primary", onClick: sendTutorQuestion }, ["\u63D0\u95EE"])
          ]),
          ui.notesArea,
          h(
            "div",
            { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
            [
              ui.starredLabel,
              h("div", { className: "sf-ctrl-group" }, [
                h("button", { className: "sf-btn", onClick: handleMarkdownDownload }, ["\u4E0B\u8F7D .md"]),
                h("button", { className: "sf-btn sf-btn-primary", onClick: handleObsidianExport }, [
                  "\u5B58\u5165 Obsidian"
                ])
              ])
            ]
          )
        ])
      ]);
      ui.sidebar = h("div", { id: "sf-ext-sidebar" }, [
        sideHeader,
        ui.progressBar,
        h("div", { className: "sf-side-body" }, [
          h("div", { className: "sf-tabs" }, [
            ui.tabTranscriptBtn,
            ui.tabChaptersBtn,
            ui.tabTutorBtn
          ]),
          ui.paneTranscript,
          ui.paneChapters,
          ui.paneTutor
        ])
      ]);
      ui.cfgBase = h("input", { className: "sf-input", type: "text", placeholder: "https://api.siliconflow.cn/v1" });
      ui.cfgKey = h("input", { className: "sf-input", type: "password", placeholder: "sk-... / pk-..." });
      ui.cfgModel = h("input", { className: "sf-input", type: "text", placeholder: "deepseek-ai/DeepSeek-V4.1-Flash" });
      ui.cfgAsrBase = h("input", { className: "sf-input", type: "text", placeholder: "https://api.siliconflow.cn/v1" });
      ui.cfgAsrKey = h("input", { className: "sf-input", type: "password", placeholder: "\u7559\u7A7A\u5219\u9ED8\u8BA4\u590D\u7528\u4E0A\u65B9\u5927\u6A21\u578B Key" });
      ui.cfgAsrModel = h("input", { className: "sf-input", type: "text", placeholder: "FunAudioLLM/SenseVoiceSmall" });
      const applyProviderPreset = (preset) => {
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
              onClick: () => applyProviderPreset({
                llmBase: "https://api.siliconflow.cn/v1",
                llmModel: "deepseek-ai/DeepSeek-V4.1-Flash",
                asrBase: "https://api.siliconflow.cn/v1",
                asrModel: "FunAudioLLM/SenseVoiceSmall"
              })
            },
            ["\u26A1 \u7845\u57FA\u6D41\u52A8 (\u514DVPN)"]
          ),
          h(
            "button",
            {
              className: "sf-btn",
              onClick: () => applyProviderPreset({
                llmBase: "https://api.deepseek.com/v1",
                llmModel: "deepseek-chat"
              })
            },
            ["DeepSeek \u5B98\u65B9"]
          ),
          h(
            "button",
            {
              className: "sf-btn",
              onClick: () => applyProviderPreset({
                llmBase: "https://generativelanguage.googleapis.com/v1beta/openai",
                llmModel: "gemini-4-hydrogen"
              })
            },
            ["Gemini AI Studio"]
          ),
          h(
            "button",
            {
              className: "sf-btn",
              onClick: () => applyProviderPreset({
                llmBase: "https://api.openai.com/v1",
                llmModel: "gpt-4o-mini",
                asrBase: "https://api.groq.com/openai/v1",
                asrModel: "whisper-large-v3-turbo"
              })
            },
            ["OpenAI"]
          )
        ]
      );
      ui.settingsBackdrop = h(
        "div",
        {
          id: "sf-ext-modal-backdrop",
          onClick: (e) => {
            if (e.target === ui.settingsBackdrop) ui.settingsBackdrop.classList.remove("sf-open");
          }
        },
        [
          h("div", { className: "sf-modal" }, [
            h("div", { style: { fontWeight: "700", fontSize: "15px" }, text: "\u2699\uFE0F SubFlow \u7EAF\u524D\u7AEF\u63D2\u4EF6\u8BBE\u7F6E" }),
            h("div", {
              style: { fontSize: "11.5px", color: "#94a3b8", lineHeight: "1.45" },
              text: "\u6240\u6709\u5BC6\u94A5\u4EC5\u4FDD\u5B58\u5728\u4F60\u5F53\u524D\u6D4F\u89C8\u5668\u672C\u5730\uFF0C\u76F4\u8FDE\u5927\u6A21\u578B\u63A5\u53E3\u3002\u70B9\u51FB\u4E0B\u65B9\u9884\u8BBE\u53EF\u4E00\u952E\u586B\u597D\u5730\u5740\u4E0E\u6A21\u578B\uFF1A"
            }),
            presetRow,
            h("div", { className: "sf-field" }, [
              h("label", { text: "\u5927\u6A21\u578B Base URL (\u652F\u6301\u7845\u57FA\u6D41\u52A8 / DeepSeek / Gemini / OpenAI)" }),
              ui.cfgBase
            ]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u5927\u6A21\u578B API Key" }), ui.cfgKey]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u7FFB\u8BD1\u4E0E\u52A9\u6559\u6A21\u578B\u540D\u79F0" }), ui.cfgModel]),
            h("div", { className: "sf-field" }, [
              h("label", { text: "\u65E0\u5B57\u5E55\u8BED\u97F3\u8BC6\u522B Whisper Base URL (\u63A8\u8350 Groq \u6781\u901F\u514D\u8D39\u63A5\u53E3)" }),
              ui.cfgAsrBase
            ]),
            h("div", { className: "sf-field" }, [
              h("label", { text: "Whisper API Key (\u7559\u7A7A\u5219\u9ED8\u8BA4\u590D\u7528\u4E0A\u65B9\u5927\u6A21\u578B Key)" }),
              ui.cfgAsrKey
            ]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u8BED\u97F3\u8BC6\u522B\u6A21\u578B\u540D\u79F0" }), ui.cfgAsrModel]),
            h("div", { style: { display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "6px" } }, [
              h(
                "button",
                {
                  className: "sf-btn",
                  onClick: () => ui.settingsBackdrop.classList.remove("sf-open")
                },
                ["\u53D6\u6D88"]
              ),
              h("button", { className: "sf-btn sf-btn-primary", onClick: saveSettingsFromModal }, [
                "\u4FDD\u5B58\u8BBE\u7F6E"
              ])
            ])
          ])
        ]
      );
      const onObsKeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          confirmObsidianExport();
        }
      };
      ui.obsTitle = h("input", {
        className: "sf-input",
        type: "text",
        placeholder: "\u7B14\u8BB0\u6587\u4EF6\u540D",
        onKeydown: onObsKeydown
      });
      ui.obsFolder = h("input", {
        className: "sf-input",
        type: "text",
        placeholder: "\u53EF\u9009\uFF1A\u5E93\u5185\u5B50\u6587\u4EF6\u5939 (\u5982 \u8BFE\u7A0B\u7B14\u8BB0/CS336\uFF0C\u7559\u7A7A\u5219\u5B58\u6839\u76EE\u5F55)",
        onKeydown: onObsKeydown
      });
      const makeLangBtn = (mode, label) => h(
        "button",
        {
          type: "button",
          className: `sf-btn ${exportLangMode === mode ? "sf-btn-active" : ""}`,
          onClick: () => {
            exportLangMode = mode;
            ui.obsLangBoth.classList.toggle("sf-btn-active", mode === "both");
            ui.obsLangZh.classList.toggle("sf-btn-active", mode === "zh");
            ui.obsLangEn.classList.toggle("sf-btn-active", mode === "en");
          }
        },
        [label]
      );
      ui.obsLangBoth = makeLangBtn("both", "\u4E2D\u82F1\u53CC\u8BED\u5168\u6587");
      ui.obsLangZh = makeLangBtn("zh", "\u4EC5\u4E2D\u6587\u5168\u6587");
      ui.obsLangEn = makeLangBtn("en", "\u4EC5\u82F1\u6587\u5168\u6587");
      ui.obsidianBackdrop = h(
        "div",
        {
          id: "sf-ext-obs-backdrop",
          onClick: (e) => {
            if (e.target === ui.obsidianBackdrop) ui.obsidianBackdrop.classList.remove("sf-open");
          }
        },
        [
          h("div", { className: "sf-modal" }, [
            h("div", { style: { fontWeight: "700", fontSize: "15px" }, text: "\u{1F4D3} \u5B58\u5165 Obsidian\uFF08\u5B8C\u6574\u5B57\u5E55\uFF09" }),
            h("div", {
              style: { fontSize: "11.5px", color: "#94a3b8", lineHeight: "1.45" },
              text: "\u5C06\u5168\u7247\u5B8C\u6574\u5B57\u5E55\uFF08\u5E26\u65F6\u95F4\u6233\u8DF3\u8F6C\uFF09\u76F4\u63A5\u5199\u5165 Obsidian\uFF0C\u4E0D\u505A\u5220\u51CF\u603B\u7ED3\uFF1A"
            }),
            h("div", { className: "sf-field" }, [
              h("label", { text: "\u5BFC\u51FA\u5B57\u5E55\u8BED\u8A00" }),
              h("div", { className: "sf-ctrl-group" }, [ui.obsLangBoth, ui.obsLangZh, ui.obsLangEn])
            ]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u7B14\u8BB0\u6587\u4EF6\u540D" }), ui.obsTitle]),
            h("div", { className: "sf-field" }, [
              h("label", { text: "\u4FDD\u5B58\u5230\u5B50\u6587\u4EF6\u5939 (\u53EF\u9009\uFF0C\u81EA\u52A8\u5199\u5165\u4F60\u5F53\u524D\u6253\u5F00\u7684 Obsidian \u5E93)" }),
              ui.obsFolder
            ]),
            h("div", { style: { display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "6px" } }, [
              h(
                "button",
                {
                  className: "sf-btn",
                  onClick: () => ui.obsidianBackdrop.classList.remove("sf-open")
                },
                ["\u53D6\u6D88"]
              ),
              h("button", { className: "sf-btn sf-btn-primary", onClick: confirmObsidianExport }, [
                "\u7ACB\u5373\u5199\u5165 Obsidian"
              ])
            ])
          ])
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
        asrModel: ui.cfgAsrModel.value
      });
      ui.settingsBackdrop.classList.remove("sf-open");
      showToast("\u2705 \u8BBE\u7F6E\u5DF2\u4FDD\u5B58\u5728\u672C\u5730\u6D4F\u89C8\u5668");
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
      const secondaryInner = document.getElementById("secondary-inner") || document.getElementById("secondary");
      if (secondaryInner) {
        if (ui.sidebar.parentElement !== secondaryInner || secondaryInner.firstElementChild !== ui.sidebar) {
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
    function switchTab(which) {
      ui.tabTranscriptBtn.classList.toggle("sf-active", which === "transcript");
      ui.tabChaptersBtn.classList.toggle("sf-active", which === "chapters");
      ui.tabTutorBtn.classList.toggle("sf-active", which === "tutor");
      ui.paneTranscript.classList.toggle("sf-active", which === "transcript");
      ui.paneChapters.classList.toggle("sf-active", which === "chapters");
      ui.paneTutor.classList.toggle("sf-active", which === "tutor");
    }
    async function onVideoChanged(vid) {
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
      ui.stageZh.textContent = "\u51C6\u5907\u5C31\u7EEA \xB7 \u70B9\u51FB\u751F\u6210\u672C\u89C6\u9891\u53CC\u8BED\u7CBE\u6821\u5B57\u5E55";
      ui.stageEn.textContent = "\u7EAF\u672C\u5730\u6D4F\u89C8\u5668\u8FD0\u884C \xB7 \u65E0\u539F\u751F\u5B57\u5E55\u65F6\u652F\u6301\u8BED\u97F3\u8BC6\u522B";
      ui.actionWrap.style.display = "flex";
      ui.cueList.appendChild(
        h("div", { style: { padding: "20px", textAlign: "center", color: "#94a3b8", fontSize: "12.5px" } }, [
          h("p", { style: { marginBottom: "10px" }, text: "\u672C\u89C6\u9891\u5C1A\u672A\u7F13\u5B58\u53CC\u8BED\u5B57\u5E55\uFF1A" }),
          h(
            "button",
            { className: "sf-btn sf-btn-primary", onClick: () => runTranslateFlow(false) },
            ["\u2728 \u4E00\u952E\u751F\u6210 AI \u53CC\u8BED\u5B57\u5E55"]
          )
        ])
      );
    }
    function updateDomainTag(domain) {
      if (!ui.domainBadge) return;
      if (domain) {
        ui.domainBadge.textContent = domain;
        ui.domainBadge.style.display = "inline-block";
      } else {
        ui.domainBadge.style.display = "none";
      }
    }
    async function runTranslateFlow(forceAsr) {
      if (!currentVideoId) return;
      const activeVid = currentVideoId;
      if (stopLiveAsr) {
        stopLiveAsr();
        stopLiveAsr = null;
      }
      const cfg = await getSettings();
      if (!cfg.llmApiKey.trim()) {
        openSettingsModal();
        showToast("\u2699\uFE0F \u8BF7\u5148\u586B\u5165\u5927\u6A21\u578B API Key");
        return;
      }
      ui.actionWrap.style.display = "none";
      ui.stageZh.textContent = "\u6B63\u5728\u4ECE\u9875\u9762\u8BFB\u53D6\u5B57\u5E55\u4E0E\u97F3\u8F68\u4FE1\u606F...";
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
              const pct = Math.round(done / Math.max(1, total) * 100);
              ui.progressText.textContent = `\u26A1 \u5E76\u53D1\u7CBE\u7FFB\u53CC\u8BED\u5B57\u5E55\uFF1A${done}/${total} \u6279 (${pct}%) \xB7 \u5DF2\u8BD1\u90E8\u5206\u53EF\u76F4\u63A5\u89C2\u770B`;
              renderCueList();
              renderChapters();
              syncSubtitleDisplay();
            }
          });
          if (!isCancelled()) {
            ui.progressBar.classList.remove("sf-visible");
            showToast("\u2705 \u5168\u7247\u53CC\u8BED\u5B57\u5E55\u4E0E\u7AE0\u8282\u5BFC\u89C8\u5DF2\u751F\u6210\u5E76\u7F13\u5B58\uFF01");
          }
          return;
        }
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
                  ui.progressText.textContent = "\u{1F4E5} \u65E0\u539F\u751F\u5B57\u5E55 \xB7 \u6B63\u5728\u63D0\u53D6\u8F7B\u91CF\u97F3\u9891\u6D41\u8FDB\u884C\u5207\u7247\u8BC6\u522B...";
                } else {
                  const pct = Math.round(done / Math.max(1, total) * 100);
                  ui.progressText.textContent = `\u{1F399}\uFE0F \u8BED\u97F3\u8BC6\u522B + \u53CC\u8BED\u7CBE\u7FFB\uFF1A${done}/${total} \u6BB5 (${pct}%) \xB7 \u5DF2\u51FA\u5B57\u5E55\u53EF\u76F4\u63A5\u89C2\u770B`;
                }
                renderCueList();
                renderChapters();
                syncSubtitleDisplay();
              }
            });
            if (!isCancelled()) {
              ui.progressBar.classList.remove("sf-visible");
              showToast("\u2705 \u8BED\u97F3\u8BC6\u522B\u4E0E\u53CC\u8BED\u7CBE\u7FFB\u5168\u90E8\u5B8C\u6210\uFF01");
            }
            return;
          } catch {
          }
        }
        const videoEl = getYtVideo();
        if (!videoEl) throw new Error("\u672A\u627E\u5230\u9875\u9762\u89C6\u9891\u64AD\u653E\u5668");
        ui.progressBar.classList.add("sf-visible");
        ui.progressText.textContent = "\u{1F399}\uFE0F \u5B9E\u65F6\u8BED\u97F3\u542C\u5199\u540C\u4F20\u8FDB\u884C\u4E2D\uFF08\u968F\u89C6\u9891\u64AD\u653E\u81EA\u52A8\u751F\u6210\u53CC\u8BED\u5B57\u5E55\uFF09...";
        ui.stageZh.textContent = "\u{1F399}\uFE0F \u6B63\u5728\u5B9E\u65F6\u542C\u5199\u5F53\u524D\u64AD\u653E\u97F3\u9891\uFF08\u7EA6 15 \u79D2\u51FA\u7B2C\u4E00\u53E5\u53CC\u8BED\u5B57\u5E55\uFF09...";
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
            showToast("\u274C " + errMsg);
            ui.stageZh.textContent = errMsg;
            ui.actionWrap.style.display = "flex";
          }
        });
      } catch (err) {
        ui.progressBar.classList.remove("sf-visible");
        const msg = err?.message || String(err);
        showToast("\u274C " + msg);
        ui.stageZh.textContent = msg;
        ui.actionWrap.style.display = "flex";
      }
    }
    function findCueIndex(cues, t) {
      if (!cues.length) return -1;
      if (t < cues[0].start) return 0;
      let lo = 0;
      let hi = cues.length - 1;
      let ans = 0;
      while (lo <= hi) {
        const mid = lo + hi >> 1;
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
      const zh = cue ? cue.zh || "\u23F3 \u6B63\u5728\u7FFB\u8BD1\u672C\u53E5..." : "";
      const en = cue ? cue.en || "" : "";
      const showZh = subMode === "both" || subMode === "zh";
      const showEn = subMode === "both" || subMode === "en";
      for (const [zhNode, enNode] of [
        [ui.stageZh, ui.stageEn],
        [ui.floatZh, ui.floatEn]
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
            onClick: (ev) => {
              ev.stopPropagation();
              if (starredIds.has(c.id)) starredIds.delete(c.id);
              else starredIds.add(c.id);
              saveLocalStudy();
              renderCueList();
            }
          },
          ["\u2605"]
        );
        frag.appendChild(
          h(
            "div",
            {
              id: `sf-ext-cue-${i}`,
              className: `sf-cue-card ${i === activeCueIdx ? "sf-active" : ""}`,
              onClick: () => seekToCue(i)
            },
            [
              h("div", { className: "sf-cue-top" }, [
                h("span", { className: "sf-ts", text: formatTimestamp(c.start) }),
                starBtn
              ]),
              h("div", { className: "sf-cue-zh", text: c.zh || "\u23F3 \u7FFB\u8BD1\u4E2D..." }),
              c.en && c.en !== c.zh ? h("div", { className: "sf-cue-en", text: c.en }) : null
            ]
          )
        );
      });
      if (count === 0) {
        frag.appendChild(
          h("div", { style: { padding: "16px", color: "#94a3b8", fontSize: "12.5px" }, text: "\u65E0\u5339\u914D\u5B57\u5E55" })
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
            text: "\u5168\u7247\u5B57\u5E55\u5904\u7406\u5B8C\u6210\u540E\u5C06\u81EA\u52A8\u751F\u6210\u7AE0\u8282\u5BFC\u89C8..."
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
              h("span", { text: ch.title })
            ]),
            h("div", { className: "sf-ch-sum", text: ch.summary })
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
    function highlightActiveChapter(t) {
      if (!ui.chapterList || !videoData?.chapters?.length) return;
      let active = 0;
      videoData.chapters.forEach((ch, idx) => {
        if (ch.start <= t) active = idx;
      });
      ui.chapterList.querySelectorAll(".sf-ch-card").forEach((c, idx) => {
        c.classList.toggle("sf-active", idx === active);
      });
    }
    function enableAutoFollow() {
      autoFollow = true;
      ui.followBtn.classList.add("sf-btn-active");
      ui.followPill.classList.remove("sf-visible");
      highlightActiveCue();
    }
    function seekSeconds(sec) {
      const video = getYtVideo();
      if (video) {
        video.currentTime = sec;
        video.play().catch(() => {
        });
      }
    }
    function seekToCue(idx) {
      if (!videoData || !videoData.cues[idx]) return;
      activeCueIdx = idx;
      syncSubtitleDisplay();
      highlightActiveCue();
      seekSeconds(videoData.cues[idx].start);
    }
    function jumpCue(delta) {
      if (!videoData || !videoData.cues.length) return;
      const base = activeCueIdx >= 0 ? activeCueIdx : 0;
      seekToCue(Math.min(videoData.cues.length - 1, Math.max(0, base + delta)));
    }
    function replayCue() {
      if (activeCueIdx >= 0) seekToCue(activeCueIdx);
    }
    function toggleLoop() {
      loopCue = !loopCue;
      ui.loopBtn.textContent = loopCue ? "\u{1F501} \u5FAA\u73AF\u5F00" : "\u{1F501} \u5FAA\u73AF";
      ui.loopBtn.classList.toggle("sf-btn-active", loopCue);
    }
    function cycleSubMode() {
      const order = ["both", "zh", "en"];
      const labels = { both: "\u53CC\u8BED", zh: "\u4EC5\u4E2D", en: "\u539F\u6587" };
      subMode = order[(order.indexOf(subMode) + 1) % order.length];
      ui.modeBtn.textContent = labels[subMode];
      syncSubtitleDisplay();
    }
    function togglePosition() {
      preferFloatOverlay = !preferFloatOverlay;
      ui.posBtn.textContent = preferFloatOverlay ? "\u60AC\u6D6E" : "\u4E0B\u65B9";
      syncOverlayVisibility();
    }
    function changeFontSize(delta) {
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
      showToast(`\u2B50 \u5DF2\u6536\u85CF [${formatTimestamp(c.start)}]`);
    }
    function saveLocalStudy() {
      if (!currentVideoId) return;
      localStorage.setItem(`subflow_stars_${currentVideoId}`, JSON.stringify([...starredIds]));
      if (ui.notesArea) localStorage.setItem(`subflow_notes_${currentVideoId}`, ui.notesArea.value);
      if (ui.starredLabel) ui.starredLabel.textContent = `\u5DF2\u6536\u85CF: ${starredIds.size} \u6761`;
    }
    function restoreLocalStudy(vid) {
      try {
        starredIds = new Set(JSON.parse(localStorage.getItem(`subflow_stars_${vid}`) || "[]"));
      } catch {
        starredIds = /* @__PURE__ */ new Set();
      }
      if (ui.notesArea) ui.notesArea.value = localStorage.getItem(`subflow_notes_${vid}`) || "";
      if (ui.starredLabel) ui.starredLabel.textContent = `\u5DF2\u6536\u85CF: ${starredIds.size} \u6761`;
    }
    function quickExplain() {
      switchTab("tutor");
      askPreset("\u8BF7\u7ED3\u5408\u5F53\u524D\u65F6\u95F4\u70B9\u524D\u540E\u7684\u5B57\u5E55\u5185\u5BB9\uFF0C\u7528\u6E05\u6670\u5E73\u5B9E\u7684\u4E2D\u6587\u8BB2\u900F\u8FD9\u6BB5\u7684\u6838\u5FC3\u89C2\u70B9\u4E0E\u80CC\u540E\u903B\u8F91\u3002");
    }
    function askPreset(q) {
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
      const t = video && video.currentTime || 0;
      const ansNode = h("div", { className: "sf-qa-a", style: { color: "#94a3b8" }, text: "\u601D\u8003\u4E2D..." });
      ui.qaList.appendChild(
        h("div", { className: "sf-qa-item" }, [
          h("div", { className: "sf-qa-q", text: `[${formatTimestamp(t)}] ${q}` }),
          ansNode
        ])
      );
      ui.qaList.scrollTop = ui.qaList.scrollHeight;
      try {
        const res = await askContextTutor({ videoData, currentTime: t, question: q, cfg });
        ansNode.style.color = "#f1f5f9";
        ansNode.textContent = res.answer;
        qaHistory.push({ timestamp: res.timestamp, question: q, answer: res.answer });
        ui.qaList.scrollTop = ui.qaList.scrollHeight;
      } catch (err) {
        ansNode.textContent = "\u274C " + (err?.message || String(err));
      }
    }
    function handleMarkdownDownload() {
      if (!videoData) return;
      const name = downloadMarkdownNote({
        videoData,
        starredIds,
        notes: ui.notesArea?.value || "",
        qaHistory
      });
      showToast(`\u{1F4E5} \u5DF2\u4E0B\u8F7D\u7B14\u8BB0: ${name}`);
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
      ui.obsidianBackdrop.classList.add("sf-open");
      setTimeout(() => ui.obsFolder.focus(), 40);
    }
    async function confirmObsidianExport() {
      if (!videoData) return;
      const folderPath = (ui.obsFolder.value || "").trim();
      const customTitle = (ui.obsTitle.value || "").trim();
      await saveSettings({
        obsidianFolder: folderPath,
        obsidianVault: ""
      });
      ui.obsidianBackdrop.classList.remove("sf-open");
      await openInObsidianApp({
        videoData,
        starredIds,
        notes: ui.notesArea?.value || "",
        qaHistory,
        folderPath,
        customTitle,
        langMode: exportLangMode
      });
      showToast(`\u{1F4D3} \u5DF2\u5C06\u5168\u7247 ${videoData.cues.length} \u6761\u5B8C\u6574\u5B57\u5E55\u5199\u5165 Obsidian\uFF01`);
    }
    if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage) {
      chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
        if (msg && msg.type === "SUBFLOW_ACTIVATE_PAGE_VIDEO") {
          runTranslateFlow(false);
          sendResponse({ ok: true });
        }
      });
    }
    const initVid = getWatchVideoId();
    if (initVid) onVideoChanged(initVid);
  }

  // src/media_probe.ts
  function shortHash(input) {
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }
  function queryGenericBridge(tweetId, mediaId) {
    return new Promise((resolve) => {
      const reqId = `sfg_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const timer = window.setTimeout(() => {
        window.removeEventListener("message", onMsg);
        resolve({ vttUrls: [], m3u8Urls: [], xMp4Url: null, xM3u8Url: null });
      }, 1800);
      function onMsg(ev) {
        if (!ev.data || ev.data.source !== "SUBFLOW_GENERIC_PROBE_RES" || ev.data.reqId !== reqId) return;
        clearTimeout(timer);
        window.removeEventListener("message", onMsg);
        resolve(
          ev.data.ok && ev.data.payload ? ev.data.payload : { vttUrls: [], m3u8Urls: [], xMp4Url: null, xM3u8Url: null }
        );
      }
      window.addEventListener("message", onMsg);
      window.postMessage({ source: "SUBFLOW_GENERIC_PROBE_REQ", reqId, tweetId, mediaId }, "*");
    });
  }
  function resolveVideoContextMeta(videoEl) {
    const host = location.hostname.toLowerCase();
    const isX = /(^|\.)(x|twitter)\.com$/i.test(host);
    const isCoursera = /(^|\.)coursera\.org$/i.test(host);
    const isBilibili = /(^|\.)bilibili\.com$/i.test(host);
    const poster = videoEl.getAttribute("poster") || "";
    const posterMediaMatch = poster.match(/(?:amplify_video|ext_tw_video|tweet_video)(?:_thumb)?\/(\d{8,})/);
    const mediaId = posterMediaMatch ? posterMediaMatch[1] : null;
    if (isX) {
      const article = videoEl.closest('article[data-testid="tweet"]') || videoEl.closest("article");
      let tweetId = null;
      const urlMatch = location.pathname.match(/\/status\/(\d{10,})/);
      if (article) {
        const statusAnchors = Array.from(article.querySelectorAll('a[href*="/status/"]'));
        for (const a of statusAnchors) {
          const m = a.href.match(/\/status\/(\d{10,})/);
          if (m) {
            tweetId = m[1];
            break;
          }
        }
      }
      if (!tweetId && urlMatch) tweetId = urlMatch[1];
      const tweetText = article?.querySelector('[data-testid="tweetText"]')?.textContent?.replace(/\s+/g, " ").trim() || "";
      const authorText = article?.querySelector('[data-testid="User-Name"]')?.textContent?.replace(/\s+/g, " ").trim() || "X / Twitter";
      const cleanTitle = tweetText ? `X - ${tweetText.slice(0, 56)}` : document.title.replace(/\s*\/\s*X$/i, "").trim() || `X Video ${tweetId || mediaId || ""}`;
      const sourceUrl = tweetId ? `https://x.com/i/status/${tweetId}` : location.href;
      const videoId = `x_${tweetId || mediaId || shortHash(poster || location.href)}`;
      return { videoId, title: cleanTitle, author: authorText, sourceUrl, tweetId, mediaId };
    }
    if (isCoursera) {
      const h12 = document.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim() || document.title.replace(/\s*\|\s*Coursera$/i, "").trim();
      const courseName = document.querySelector('[data-e2e="course-name"], a[href*="/learn/"]')?.textContent?.replace(/\s+/g, " ").trim() || "Coursera";
      const slugMatch = location.pathname.match(/\/lecture\/([^/]+)/);
      const videoId = slugMatch ? `coursera_${slugMatch[1]}` : `coursera_${shortHash(location.pathname)}`;
      return {
        videoId,
        title: h12 || "Coursera Lecture",
        author: courseName,
        sourceUrl: location.href.split("#")[0],
        tweetId: null,
        mediaId: null
      };
    }
    if (isBilibili) {
      const bvMatch = location.pathname.match(/\/(BV[a-zA-Z0-9]+)/);
      const pParam = new URLSearchParams(location.search).get("p") || "1";
      const title2 = document.querySelector("h1.video-title, .video-title")?.textContent?.trim() || document.title.replace(/_哔哩哔哩_bilibili$/i, "").trim();
      const author = document.querySelector(".up-name")?.textContent?.trim() || "Bilibili";
      const videoId = bvMatch ? `bili_${bvMatch[1]}_p${pParam}` : `bili_${shortHash(location.href)}`;
      return { videoId, title: title2, author, sourceUrl: location.href, tweetId: null, mediaId: null };
    }
    const rawSrc = videoEl.currentSrc || videoEl.src || "";
    const idSeed = rawSrc && !rawSrc.startsWith("blob:") ? rawSrc.split("?")[0] : location.origin + location.pathname;
    const h1 = document.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim() || "";
    const title = h1 || document.title.trim() || location.hostname;
    return {
      videoId: `web_${shortHash(idSeed)}`,
      title,
      author: location.hostname,
      sourceUrl: location.href,
      tweetId: null,
      mediaId
    };
  }
  async function extractHtml5TextTracks(videoEl) {
    const trackEls = Array.from(videoEl.querySelectorAll("track")).filter((t) => {
      const kind = (t.kind || "subtitles").toLowerCase();
      return (kind === "subtitles" || kind === "captions") && Boolean(t.src);
    });
    if (trackEls.length > 0) {
      const sorted = [...trackEls].sort((a, b) => {
        const aEn = /^en/i.test(a.srclang || a.label || "") ? 0 : 1;
        const bEn = /^en/i.test(b.srclang || b.label || "") ? 0 : 1;
        return aEn - bEn;
      });
      for (const tr of sorted.slice(0, 3)) {
        try {
          const vttText = await httpGetText(tr.src);
          const segs = parseVttOrSrt(vttText);
          if (segs.length > 0) return segs;
        } catch {
        }
      }
    }
    const textTracks = videoEl.textTracks ? Array.from(videoEl.textTracks) : [];
    const candidateTracks = textTracks.filter(
      (t) => t.kind === "subtitles" || t.kind === "captions"
    );
    if (candidateTracks.length > 0) {
      const chosen = candidateTracks.find((t) => /^en/i.test(t.language || t.label || "")) || candidateTracks[0];
      const prevMode = chosen.mode;
      try {
        if (chosen.mode === "disabled") {
          chosen.mode = "hidden";
        }
        for (let w = 0; w < 10; w++) {
          if (chosen.cues && chosen.cues.length > 0) break;
          await new Promise((r) => setTimeout(r, 100));
        }
        if (chosen.cues && chosen.cues.length > 0) {
          const out = [];
          for (let i = 0; i < chosen.cues.length; i++) {
            const cue = chosen.cues[i];
            const txt = String(cue.text || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
            if (!txt) continue;
            const st = Number(cue.startTime) || 0;
            const ed = Number(cue.endTime) || st + 2.5;
            out.push({ text: txt, start: st, duration: Math.max(0.4, ed - st) });
          }
          if (out.length > 0) return out;
        }
      } finally {
        try {
          if (prevMode === "disabled") chosen.mode = "disabled";
        } catch {
        }
      }
    }
    return [];
  }
  async function tryBilibiliSubtitles() {
    if (!/(^|\.)bilibili\.com$/i.test(location.hostname)) return [];
    const bvMatch = location.pathname.match(/\/(BV[a-zA-Z0-9]+)/);
    if (!bvMatch) return [];
    try {
      const pNum = Math.max(1, Number(new URLSearchParams(location.search).get("p") || "1"));
      const viewTxt = await httpGetText(
        `https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bvMatch[1])}`
      );
      const viewJson = JSON.parse(viewTxt);
      const aid = viewJson?.data?.aid;
      const pages = viewJson?.data?.pages || [];
      const cid = pages[pNum - 1]?.cid || viewJson?.data?.cid;
      if (!aid || !cid) return [];
      const playerTxt = await httpGetText(
        `https://api.bilibili.com/x/player/wbi/v2?aid=${aid}&cid=${cid}`
      );
      const playerJson = JSON.parse(playerTxt);
      const subs = playerJson?.data?.subtitle?.subtitles || [];
      if (!subs.length) return [];
      const chosen = subs.find((s) => /en/i.test(s.lan || "")) || subs[0];
      let subUrl = String(chosen?.subtitle_url || "");
      if (!subUrl) return [];
      if (subUrl.startsWith("//")) subUrl = "https:" + subUrl;
      const subBody = JSON.parse(await httpGetText(subUrl));
      const bodyArr = subBody?.body || [];
      return bodyArr.filter((item) => item && item.content).map((item) => {
        const st = Number(item.from) || 0;
        const ed = Number(item.to) || st + 2.5;
        return {
          text: String(item.content).trim(),
          start: st,
          duration: Math.max(0.4, ed - st)
        };
      });
    } catch {
      return [];
    }
  }
  async function probeUniversalVideoMedia(videoEl) {
    const meta = resolveVideoContextMeta(videoEl);
    const domTrackSegs = await extractHtml5TextTracks(videoEl);
    if (domTrackSegs.length > 0) {
      const hasPunct = domTrackSegs.slice(0, 30).filter((s) => /[.?!]/.test(s.text)).length >= 3;
      return {
        videoId: meta.videoId,
        source_url: meta.sourceUrl,
        title: meta.title,
        author: meta.author,
        is_generated: !hasPunct,
        raw_transcript: domTrackSegs
      };
    }
    const biliSegs = await tryBilibiliSubtitles();
    if (biliSegs.length > 0) {
      return {
        videoId: meta.videoId,
        source_url: meta.sourceUrl,
        title: meta.title,
        author: meta.author,
        is_generated: false,
        raw_transcript: biliSegs
      };
    }
    const bridgeInfo = await queryGenericBridge(meta.tweetId, meta.mediaId);
    for (const vttUrl of bridgeInfo.vttUrls.slice(-4).reverse()) {
      try {
        const txt = await httpGetText(vttUrl);
        const segs = parseVttOrSrt(txt);
        if (segs.length > 0) {
          const hasPunct = segs.slice(0, 30).filter((s) => /[.?!]/.test(s.text)).length >= 3;
          return {
            videoId: meta.videoId,
            source_url: meta.sourceUrl,
            title: meta.title,
            author: meta.author,
            is_generated: !hasPunct,
            raw_transcript: segs
          };
        }
      } catch {
      }
    }
    const candidateM3u8s = [];
    if (bridgeInfo.xM3u8Url) candidateM3u8s.push(bridgeInfo.xM3u8Url);
    const rawSrc = videoEl.currentSrc || videoEl.src || "";
    if (/\.m3u8(\?|$)/i.test(rawSrc)) candidateM3u8s.push(rawSrc);
    for (const u of bridgeInfo.m3u8Urls.slice(-4).reverse()) {
      if (!candidateM3u8s.includes(u)) {
        if (!meta.mediaId || u.includes(meta.mediaId)) {
          candidateM3u8s.push(u);
        }
      }
    }
    let hlsAudioPlaylistUrl = null;
    for (const m3u8 of candidateM3u8s) {
      try {
        const hlsInfo = await inspectHlsMasterPlaylist(m3u8);
        if (hlsInfo.subtitles.length > 0) {
          const hasPunct = hlsInfo.subtitles.slice(0, 30).filter((s) => /[.?!]/.test(s.text)).length >= 3;
          return {
            videoId: meta.videoId,
            source_url: meta.sourceUrl,
            title: meta.title,
            author: meta.author,
            is_generated: !hasPunct,
            raw_transcript: hlsInfo.subtitles,
            audio_stream_url: bridgeInfo.xMp4Url || hlsInfo.audioPlaylistUrl
          };
        }
        if (!hlsAudioPlaylistUrl && hlsInfo.audioPlaylistUrl) {
          hlsAudioPlaylistUrl = hlsInfo.audioPlaylistUrl;
        }
      } catch {
      }
    }
    const directVideoSrc = rawSrc && /^https?:\/\//i.test(rawSrc) ? rawSrc : null;
    const bestAudioStreamUrl = bridgeInfo.xMp4Url || hlsAudioPlaylistUrl || directVideoSrc || null;
    return {
      videoId: meta.videoId,
      source_url: meta.sourceUrl,
      title: meta.title,
      author: meta.author,
      no_captions: true,
      is_generated: false,
      raw_transcript: [],
      audio_stream_url: bestAudioStreamUrl
    };
  }

  // src/universal_ui.ts
  var UNIVERSAL_EXTRA_CSS = `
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
  function startUniversalVideoUI(baseCssText) {
    if (window.__SUBFLOW_UNIVERSAL_STARTED__) {
      return;
    }
    window.__SUBFLOW_UNIVERSAL_STARTED__ = true;
    const isXHost = /(^|\.)(x|twitter)\.com$/i.test(location.hostname);
    let hostEl = null;
    let shadow = null;
    const ui = {};
    let hoveredVideo = null;
    let hoverHideTimer = null;
    let targetVideo = null;
    let currentVideoId = null;
    let videoData = null;
    let activeCueIdx = -1;
    let autoFollow = true;
    let loopCue = false;
    let subMode = "both";
    let exportLangMode = "both";
    let zhSize = 18.5;
    let enSize = 13.5;
    let starredIds = /* @__PURE__ */ new Set();
    let qaHistory = [];
    let programmaticScroll = false;
    let stopLiveAsr = null;
    let customPos = null;
    function h(tag, attrs = {}, children = []) {
      const node = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === void 0) continue;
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
        if (child === null || child === void 0) continue;
        if (typeof child === "string") node.appendChild(document.createTextNode(child));
        else node.appendChild(child);
      }
      return node;
    }
    function clearNode(node) {
      while (node && node.firstChild) node.removeChild(node.firstChild);
    }
    function isQualifyingVideo(v) {
      const rect = v.getBoundingClientRect();
      if (rect.width < 220 || rect.height < 120) return false;
      if (rect.bottom < 0 || rect.top > window.innerHeight) return false;
      if (!isXHost && v.loop && v.muted && v.duration > 0 && v.duration < 12 && !v.controls) {
        return false;
      }
      return true;
    }
    function findBestPageVideo() {
      const videos = Array.from(document.querySelectorAll("video")).filter(isQualifyingVideo);
      if (!videos.length) return null;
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
        const desiredParent = document.fullscreenElement || document.documentElement;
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
        pointerEvents: "none"
      });
      shadow = hostEl.attachShadow({ mode: "open" });
      const styleEl = document.createElement("style");
      styleEl.textContent = baseCssText + "\n" + UNIVERSAL_EXTRA_CSS;
      shadow.appendChild(styleEl);
      ui.root = h("div", { id: "sf-u-root", style: { pointerEvents: "auto" } });
      shadow.appendChild(ui.root);
      ui.hoverPill = h(
        "button",
        {
          id: "sf-u-hover-pill",
          type: "button",
          onMouseenter: () => {
            if (hoverHideTimer) clearTimeout(hoverHideTimer);
          },
          onClick: (e) => {
            e.stopPropagation();
            e.preventDefault();
            const v = hoveredVideo || findBestPageVideo();
            if (v) attachAndRunOnVideo(v, true);
          }
        },
        ["SubFlow \u2728 \u53CC\u8BED\u5B57\u5E55"]
      );
      ui.root.appendChild(ui.hoverPill);
      ui.subZh = h("div", { className: "sf-zh-line", text: "SubFlow \u5DF2\u6302\u8F7D" });
      ui.subEn = h("div", { className: "sf-en-line", text: "" });
      ui.modeBtn = h("button", { className: "sf-u-mini-btn", onClick: cycleSubMode }, ["\u53CC\u8BED"]);
      ui.loopBtn = h("button", { className: "sf-u-mini-btn", onClick: toggleLoop }, ["\u{1F501} \u5FAA\u73AF"]);
      ui.drawerBtn = h(
        "button",
        {
          className: "sf-u-mini-btn",
          onClick: () => ui.drawerWrap.classList.toggle("sf-open")
        },
        ["\u{1F4D6} \u4F34\u5B66\u9762\u677F"]
      );
      const subTools = h("div", { id: "sf-u-sub-tools" }, [
        h("button", { className: "sf-u-mini-btn", onClick: () => runTranslateFlow(false) }, ["\u2728 \u751F\u6210\u5B57\u5E55"]),
        h("button", { className: "sf-u-mini-btn", onClick: () => runTranslateFlow(true) }, ["\u{1F399}\uFE0F \u542C\u5199"]),
        ui.modeBtn,
        ui.loopBtn,
        h("button", { className: "sf-u-mini-btn", onClick: () => changeFontSize(-1.5) }, ["A-"]),
        h("button", { className: "sf-u-mini-btn", onClick: () => changeFontSize(1.5) }, ["A+"]),
        ui.drawerBtn,
        h("button", { className: "sf-u-mini-btn", onClick: handleObsidianExport }, ["\u{1F4D3} \u5B58 Obsidian"]),
        h("button", { className: "sf-u-mini-btn", onClick: openSettingsModal }, ["\u2699\uFE0F"]),
        h("button", { className: "sf-u-mini-btn", onClick: detachCurrentVideo, title: "\u5173\u95ED\u60AC\u6D6E\u5B57\u5E55" }, ["\u2715"])
      ]);
      ui.subBar = h(
        "div",
        {
          id: "sf-u-sub-bar",
          className: "sf-idle",
          onDblclick: () => {
            customPos = null;
            positionOverlays();
          }
        },
        [ui.subZh, ui.subEn, subTools]
      );
      enableDragging(ui.subBar);
      ui.root.appendChild(ui.subBar);
      ui.domainBadge = h("span", { className: "sf-domain-tag", style: { display: "none" } });
      const sideHeader = h("div", { className: "sf-side-header" }, [
        h("div", { className: "sf-brand" }, [
          h("span", { className: "sf-badge", text: "SubFlow" }),
          h("span", { text: "\u901A\u7528\u4F34\u5B66" }),
          ui.domainBadge
        ]),
        h("div", { className: "sf-ctrl-group" }, [
          h(
            "button",
            {
              className: "sf-btn",
              onClick: async () => {
                if (currentVideoId) await deleteCachedVideo(currentVideoId);
                runTranslateFlow(false);
              }
            },
            ["\u91CD\u7FFB"]
          ),
          h(
            "button",
            {
              className: "sf-btn",
              onClick: () => {
                if (videoData) downloadBilingualSrt(videoData, "both");
              }
            },
            [".srt"]
          ),
          h("button", { className: "sf-btn", onClick: openSettingsModal }, ["\u2699\uFE0F"]),
          h(
            "button",
            {
              className: "sf-btn",
              onClick: () => ui.drawerWrap.classList.remove("sf-open")
            },
            ["\u6536\u8D77"]
          )
        ])
      ]);
      ui.progressText = h("span", { text: "\u51C6\u5907\u4E2D..." });
      ui.progressBar = h("div", { className: "sf-progress-bar" }, [ui.progressText]);
      ui.tabTranscriptBtn = h(
        "button",
        { className: "sf-tab sf-active", onClick: () => switchTab("transcript") },
        ["\u53CC\u8BED\u5B57\u5E55"]
      );
      ui.tabChaptersBtn = h("button", { className: "sf-tab", onClick: () => switchTab("chapters") }, ["\u7AE0\u8282\u5BFC\u89C8"]);
      ui.tabTutorBtn = h("button", { className: "sf-tab", onClick: () => switchTab("tutor") }, ["AI \u52A9\u6559 & \u7B14\u8BB0"]);
      ui.searchInput = h("input", {
        className: "sf-input",
        type: "text",
        placeholder: "\u641C\u7D22\u4E2D\u82F1\u6587\u5B57\u5E55...",
        onInput: () => renderCueList()
      });
      ui.followBtn = h(
        "button",
        {
          className: "sf-btn sf-btn-active",
          onClick: () => {
            autoFollow = !autoFollow;
            ui.followBtn.classList.toggle("sf-btn-active", autoFollow);
            if (autoFollow) highlightActiveCue();
          }
        },
        ["\u8DDF\u968F"]
      );
      ui.cueList = h("div", {
        className: "sf-scroll-list",
        onScroll: () => {
          if (!programmaticScroll && autoFollow) {
            autoFollow = false;
            ui.followBtn.classList.remove("sf-btn-active");
          }
        }
      });
      ui.paneTranscript = h("div", { className: "sf-pane sf-active" }, [
        h("div", { className: "sf-toolbar" }, [ui.searchInput, ui.followBtn]),
        ui.cueList
      ]);
      ui.chapterList = h("div", { className: "sf-scroll-list" });
      ui.paneChapters = h("div", { className: "sf-pane" }, [ui.chapterList]);
      ui.qaList = h("div", { className: "sf-qa-list" }, [
        h("div", {
          style: { color: "#94a3b8", fontSize: "12px" },
          text: "\u70B9\u51FB\u4E0B\u65B9\u6309\u94AE\uFF0CAI \u81EA\u52A8\u7ED3\u5408\u5F53\u524D\u64AD\u653E\u4F4D\u7F6E\u524D\u540E\u7684\u53CC\u8BED\u5B57\u5E55\u4E0A\u4E0B\u6587\u7B54\u7591\u3002"
        })
      ]);
      ui.askInput = h("input", {
        className: "sf-input",
        type: "text",
        placeholder: "\u9488\u5BF9\u5F53\u524D\u7247\u6BB5\u63D0\u95EE...",
        onKeydown: (e) => {
          if (e.key === "Enter") sendTutorQuestion();
        }
      });
      ui.notesArea = h("textarea", {
        className: "sf-textarea",
        placeholder: "\u968F\u5802\u4E2A\u4EBA\u7B14\u8BB0\uFF08\u81EA\u52A8\u4FDD\u5B58\u5728\u672C\u5730\uFF09...",
        onInput: () => saveLocalStudy()
      });
      ui.starredLabel = h("span", { style: { fontSize: "11.5px", color: "#94a3b8" }, text: "\u5DF2\u6536\u85CF: 0 \u6761" });
      ui.paneTutor = h("div", { className: "sf-pane" }, [
        h("div", { className: "sf-tutor-wrap" }, [
          h("div", { className: "sf-ctrl-group" }, [
            h(
              "button",
              { className: "sf-btn", onClick: () => askPreset("\u8BF7\u7528\u6E05\u6670\u76F4\u767D\u7684\u4E2D\u6587\u8BB2\u900F\u5F53\u524D\u8FD9\u6BB5\u7684\u6838\u5FC3\u89C2\u70B9\u4E0E\u80CC\u540E\u903B\u8F91\u3002") },
              ["\u{1F4A1} \u8BB2\u900F\u8FD9\u6BB5"]
            ),
            h(
              "button",
              { className: "sf-btn", onClick: () => askPreset("\u8BF7\u62C6\u89E3\u5F53\u524D\u7247\u6BB5\u6D89\u53CA\u7684\u5173\u952E\u6280\u672F\u7EC6\u8282\u6216\u6838\u5FC3\u672F\u8BED\u3002") },
              ["\u{1F4D0} \u62C6\u89E3\u7EC6\u8282"]
            ),
            h(
              "button",
              { className: "sf-btn", onClick: () => askPreset("\u8BF7\u603B\u7ED3\u8FD9\u6BB5\u89C6\u9891\u7684\u6838\u5FC3\u8981\u70B9\u3002") },
              ["\u{1F4DD} \u63D0\u70BC\u8981\u70B9"]
            )
          ]),
          ui.qaList,
          h("div", { style: { display: "flex", gap: "6px" } }, [
            ui.askInput,
            h("button", { className: "sf-btn sf-btn-primary", onClick: sendTutorQuestion }, ["\u63D0\u95EE"])
          ]),
          ui.notesArea,
          h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } }, [
            ui.starredLabel,
            h("div", { className: "sf-ctrl-group" }, [
              h("button", { className: "sf-btn", onClick: handleMarkdownDownload }, ["\u4E0B\u8F7D .md"]),
              h("button", { className: "sf-btn sf-btn-primary", onClick: handleObsidianExport }, ["\u5B58\u5165 Obsidian"])
            ])
          ])
        ])
      ]);
      const sidebarInner = h("div", { id: "sf-ext-sidebar" }, [
        sideHeader,
        ui.progressBar,
        h("div", { className: "sf-side-body" }, [
          h("div", { className: "sf-tabs" }, [ui.tabTranscriptBtn, ui.tabChaptersBtn, ui.tabTutorBtn]),
          ui.paneTranscript,
          ui.paneChapters,
          ui.paneTutor
        ])
      ]);
      ui.drawerWrap = h("div", { id: "sf-u-drawer" }, [sidebarInner]);
      ui.root.appendChild(ui.drawerWrap);
      ui.cfgBase = h("input", { className: "sf-input", type: "text", placeholder: "https://api.siliconflow.cn/v1" });
      ui.cfgKey = h("input", { className: "sf-input", type: "password", placeholder: "sk-... / pk-..." });
      ui.cfgModel = h("input", { className: "sf-input", type: "text", placeholder: "deepseek-ai/DeepSeek-V4.1-Flash" });
      ui.cfgAsrBase = h("input", { className: "sf-input", type: "text", placeholder: "https://api.siliconflow.cn/v1" });
      ui.cfgAsrKey = h("input", { className: "sf-input", type: "password", placeholder: "\u7559\u7A7A\u5219\u81EA\u52A8\u590D\u7528\u4E0A\u65B9\u5927\u6A21\u578B Key" });
      ui.cfgAsrModel = h("input", { className: "sf-input", type: "text", placeholder: "FunAudioLLM/SenseVoiceSmall" });
      const applyPreset = (p) => {
        ui.cfgBase.value = p.llmBase;
        ui.cfgModel.value = p.llmModel;
        if (p.asrBase) ui.cfgAsrBase.value = p.asrBase;
        if (p.asrModel) ui.cfgAsrModel.value = p.asrModel;
      };
      ui.settingsBackdrop = h(
        "div",
        {
          id: "sf-ext-modal-backdrop",
          onClick: (e) => {
            if (e.target === ui.settingsBackdrop) ui.settingsBackdrop.classList.remove("sf-open");
          }
        },
        [
          h("div", { className: "sf-modal" }, [
            h("div", { style: { fontWeight: "700", fontSize: "15px" }, text: "\u2699\uFE0F SubFlow \u6A21\u578B\u4E0E\u8BED\u97F3\u8BC6\u522B\u914D\u7F6E" }),
            h("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px" } }, [
              h(
                "button",
                {
                  className: "sf-btn sf-btn-primary",
                  onClick: () => applyPreset({
                    llmBase: "https://api.siliconflow.cn/v1",
                    llmModel: "deepseek-ai/DeepSeek-V4.1-Flash",
                    asrBase: "https://api.siliconflow.cn/v1",
                    asrModel: "FunAudioLLM/SenseVoiceSmall"
                  })
                },
                ["\u26A1 \u7845\u57FA\u6D41\u52A8 (\u514DVPN)"]
              ),
              h(
                "button",
                {
                  className: "sf-btn",
                  onClick: () => applyPreset({ llmBase: "https://api.deepseek.com/v1", llmModel: "deepseek-chat" })
                },
                ["DeepSeek"]
              ),
              h(
                "button",
                {
                  className: "sf-btn",
                  onClick: () => applyPreset({
                    llmBase: "https://generativelanguage.googleapis.com/v1beta/openai",
                    llmModel: "gemini-4-hydrogen"
                  })
                },
                ["Gemini"]
              ),
              h(
                "button",
                {
                  className: "sf-btn",
                  onClick: () => applyPreset({
                    llmBase: "https://api.openai.com/v1",
                    llmModel: "gpt-4o-mini",
                    asrBase: "https://api.groq.com/openai/v1",
                    asrModel: "whisper-large-v3-turbo"
                  })
                },
                ["OpenAI"]
              )
            ]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u5927\u6A21\u578B Base URL" }), ui.cfgBase]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u5927\u6A21\u578B API Key" }), ui.cfgKey]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u7FFB\u8BD1\u4E0E\u52A9\u6559\u6A21\u578B\u540D\u79F0" }), ui.cfgModel]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u8BED\u97F3\u8BC6\u522B Base URL" }), ui.cfgAsrBase]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u8BED\u97F3\u8BC6\u522B API Key (\u53EF\u9009)" }), ui.cfgAsrKey]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u8BED\u97F3\u8BC6\u522B\u6A21\u578B\u540D\u79F0" }), ui.cfgAsrModel]),
            h("div", { style: { display: "flex", justifyContent: "flex-end", gap: "8px" } }, [
              h("button", { className: "sf-btn", onClick: () => ui.settingsBackdrop.classList.remove("sf-open") }, [
                "\u53D6\u6D88"
              ]),
              h("button", { className: "sf-btn sf-btn-primary", onClick: saveSettingsFromModal }, ["\u4FDD\u5B58\u8BBE\u7F6E"])
            ])
          ])
        ]
      );
      ui.root.appendChild(ui.settingsBackdrop);
      const onObsKey = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          confirmObsidianExport();
        }
      };
      ui.obsTitle = h("input", { className: "sf-input", type: "text", onKeydown: onObsKey });
      ui.obsFolder = h("input", {
        className: "sf-input",
        type: "text",
        placeholder: "\u53EF\u9009\uFF1A\u5E93\u5185\u5B50\u6587\u4EF6\u5939 (\u5982 \u8BFE\u7A0B\u7B14\u8BB0/Coursera)",
        onKeydown: onObsKey
      });
      const makeLangBtn = (mode, label) => h(
        "button",
        {
          type: "button",
          className: `sf-btn ${exportLangMode === mode ? "sf-btn-active" : ""}`,
          onClick: () => {
            exportLangMode = mode;
            ui.obsLangBoth.classList.toggle("sf-btn-active", mode === "both");
            ui.obsLangZh.classList.toggle("sf-btn-active", mode === "zh");
            ui.obsLangEn.classList.toggle("sf-btn-active", mode === "en");
          }
        },
        [label]
      );
      ui.obsLangBoth = makeLangBtn("both", "\u4E2D\u82F1\u53CC\u8BED\u5168\u6587");
      ui.obsLangZh = makeLangBtn("zh", "\u4EC5\u4E2D\u6587\u5168\u6587");
      ui.obsLangEn = makeLangBtn("en", "\u4EC5\u82F1\u6587\u5168\u6587");
      ui.obsidianBackdrop = h(
        "div",
        {
          id: "sf-ext-obs-backdrop",
          onClick: (e) => {
            if (e.target === ui.obsidianBackdrop) ui.obsidianBackdrop.classList.remove("sf-open");
          }
        },
        [
          h("div", { className: "sf-modal" }, [
            h("div", { style: { fontWeight: "700", fontSize: "15px" }, text: "\u{1F4D3} \u5B58\u5165 Obsidian\uFF08\u5B8C\u6574\u5B57\u5E55\uFF09" }),
            h("div", {
              style: { fontSize: "11.5px", color: "#94a3b8" },
              text: "\u5C06\u5F53\u524D\u89C6\u9891\u5B8C\u6574\u5B57\u5E55\u4E0E\u6765\u6E90\u94FE\u63A5\u76F4\u63A5\u5199\u5165\u4F60\u6B63\u5728\u4F7F\u7528\u7684 Obsidian \u5E93\uFF1A"
            }),
            h("div", { className: "sf-field" }, [
              h("label", { text: "\u5BFC\u51FA\u5B57\u5E55\u8BED\u8A00" }),
              h("div", { className: "sf-ctrl-group" }, [ui.obsLangBoth, ui.obsLangZh, ui.obsLangEn])
            ]),
            h("div", { className: "sf-field" }, [h("label", { text: "\u7B14\u8BB0\u6587\u4EF6\u540D" }), ui.obsTitle]),
            h("div", { className: "sf-field" }, [
              h("label", { text: "\u4FDD\u5B58\u5230\u5B50\u6587\u4EF6\u5939 (\u53EF\u9009\uFF0C\u81EA\u52A8\u5199\u5165\u5F53\u524D\u6253\u5F00\u7684\u5E93)" }),
              ui.obsFolder
            ]),
            h("div", { style: { display: "flex", justifyContent: "flex-end", gap: "8px" } }, [
              h("button", { className: "sf-btn", onClick: () => ui.obsidianBackdrop.classList.remove("sf-open") }, [
                "\u53D6\u6D88"
              ]),
              h("button", { className: "sf-btn sf-btn-primary", onClick: confirmObsidianExport }, ["\u7ACB\u5373\u5199\u5165 Obsidian"])
            ])
          ])
        ]
      );
      ui.root.appendChild(ui.obsidianBackdrop);
      ui.toast = h("div", { className: "sf-toast" });
      ui.root.appendChild(ui.toast);
      const parent = document.fullscreenElement || document.documentElement;
      parent.appendChild(hostEl);
    }
    function enableDragging(el) {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let origLeft = 0;
      let origTop = 0;
      el.addEventListener("mousedown", (e) => {
        if (e.target?.tagName === "BUTTON") return;
        dragging = true;
        const r = el.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = r.left;
        origTop = r.top;
        e.preventDefault();
      });
      window.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        customPos = {
          left: Math.max(8, Math.min(window.innerWidth - 160, origLeft + (e.clientX - startX))),
          top: Math.max(8, Math.min(window.innerHeight - 60, origTop + (e.clientY - startY)))
        };
        positionOverlays();
      });
      window.addEventListener("mouseup", () => {
        dragging = false;
      });
    }
    function showToast(msg) {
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
      if (hoveredVideo && hoveredVideo.isConnected && hoveredVideo !== targetVideo && isQualifyingVideo(hoveredVideo)) {
        const r2 = hoveredVideo.getBoundingClientRect();
        ui.hoverPill.style.display = "inline-flex";
        ui.hoverPill.style.top = `${Math.max(8, r2.top + 12)}px`;
        ui.hoverPill.style.left = `${Math.max(12, r2.right - 150)}px`;
      } else {
        ui.hoverPill.style.display = "none";
      }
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
    async function attachAndRunOnVideo(videoEl, autoTriggerTranslate) {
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
        showToast("\u2705 \u5DF2\u52A0\u8F7D\u672C\u5730\u7F13\u5B58\u7684\u53CC\u8BED\u5B57\u5E55");
        return;
      }
      ui.subBar.classList.add("sf-idle");
      ui.subZh.textContent = "\u51C6\u5907\u751F\u6210\u53CC\u8BED\u5B57\u5E55...";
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
    async function runTranslateFlow(forceAsr) {
      if (!targetVideo) {
        const best = findBestPageVideo();
        if (!best) {
          showToast("\u672A\u5728\u5F53\u524D\u9875\u9762\u68C0\u6D4B\u5230\u53EF\u64AD\u653E\u7684\u89C6\u9891");
          return;
        }
        targetVideo = best;
      }
      const cfg = await getSettings();
      if (!cfg.llmApiKey.trim()) {
        openSettingsModal();
        showToast("\u2699\uFE0F \u8BF7\u5148\u586B\u5165\u5927\u6A21\u578B API Key");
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
      ui.subZh.textContent = "\u{1F50D} \u6B63\u5728\u63A2\u6D4B\u89C6\u9891\u5B57\u5E55\u8F68\u4E0E\u97F3\u9891\u6D41...";
      ui.subEn.textContent = "";
      positionOverlays();
      try {
        const probed = await probeUniversalVideoMedia(videoEl);
        const isCancelled = () => currentVideoId !== activeVid;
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
              const pct = Math.round(done / Math.max(1, total) * 100);
              ui.progressText.textContent = `\u26A1 \u5E76\u53D1\u7CBE\u7FFB\u5B57\u5E55\uFF1A${done}/${total} \u6279 (${pct}%)`;
              renderCueList();
              renderChapters();
              syncSubtitleDisplay();
            }
          });
          if (!isCancelled()) {
            ui.progressBar.classList.remove("sf-visible");
            showToast(`\u2705 \u5168\u7247 ${videoData?.cues.length || 0} \u53E5\u53CC\u8BED\u5B57\u5E55\u5DF2\u5C31\u7EEA\uFF01`);
          }
          return;
        }
        if (probed.audio_stream_url) {
          try {
            ui.progressBar.classList.add("sf-visible");
            ui.subBar.classList.remove("sf-idle");
            ui.subZh.textContent = "\u{1F4E5} \u65E0\u539F\u751F\u5B57\u5E55 \xB7 \u6B63\u5728\u62C9\u53D6\u8F7B\u91CF\u97F3\u8F68\u8FDB\u884C\u5168\u7247\u8BED\u97F3\u8BC6\u522B...";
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
                  ui.progressText.textContent = "\u{1F4E5} \u6B63\u5728\u62C9\u53D6\u8F7B\u91CF\u97F3\u8F68\u5E76\u5207\u7247...";
                } else {
                  const pct = Math.round(done / Math.max(1, total) * 100);
                  ui.progressText.textContent = `\u{1F399}\uFE0F \u8BED\u97F3\u8BC6\u522B + \u53CC\u8BED\u7CBE\u7FFB\uFF1A${done}/${total} \u6BB5 (${pct}%)`;
                }
                renderCueList();
                renderChapters();
                syncSubtitleDisplay();
              }
            });
            if (!isCancelled()) {
              ui.progressBar.classList.remove("sf-visible");
              showToast("\u2705 \u8BED\u97F3\u8BC6\u522B\u4E0E\u5168\u7247\u53CC\u8BED\u5B57\u5E55\u751F\u6210\u5B8C\u6210\uFF01");
            }
            return;
          } catch {
          }
        }
        if (videoEl.muted) {
          videoEl.muted = false;
        }
        ui.progressBar.classList.add("sf-visible");
        ui.subBar.classList.remove("sf-idle");
        ui.progressText.textContent = "\u{1F399}\uFE0F \u5B9E\u65F6\u542C\u5199\u540C\u4F20\u4E2D\uFF08\u968F\u64AD\u653E\u6D41\u5F0F\u751F\u6210\u53CC\u8BED\u5B57\u5E55\uFF09...";
        ui.subZh.textContent = "\u{1F399}\uFE0F \u6B63\u5728\u5B9E\u65F6\u542C\u5199\u5F53\u524D\u64AD\u653E\u97F3\u9891\uFF08\u7EA6 12 \u79D2\u51FA\u9996\u53E5\u53CC\u8BED\u5B57\u5E55\uFF09...";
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
            showToast("\u274C " + errMsg);
          }
        });
      } catch (err) {
        ui.progressBar.classList.remove("sf-visible");
        ui.subBar.classList.add("sf-idle");
        const msg = err?.message || String(err);
        ui.subZh.textContent = msg;
        showToast("\u274C " + msg);
      }
    }
    function updateDomainTag(domain) {
      if (!ui.domainBadge) return;
      if (domain) {
        ui.domainBadge.textContent = domain;
        ui.domainBadge.style.display = "inline-block";
      } else {
        ui.domainBadge.style.display = "none";
      }
    }
    function switchTab(which) {
      ui.tabTranscriptBtn.classList.toggle("sf-active", which === "transcript");
      ui.tabChaptersBtn.classList.toggle("sf-active", which === "chapters");
      ui.tabTutorBtn.classList.toggle("sf-active", which === "tutor");
      ui.paneTranscript.classList.toggle("sf-active", which === "transcript");
      ui.paneChapters.classList.toggle("sf-active", which === "chapters");
      ui.paneTutor.classList.toggle("sf-active", which === "tutor");
    }
    function findCueIndex(cues, t) {
      if (!cues.length) return -1;
      if (t < cues[0].start) return 0;
      let lo = 0;
      let hi = cues.length - 1;
      let ans = 0;
      while (lo <= hi) {
        const mid = lo + hi >> 1;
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
      const zh = cue ? cue.zh || "\u23F3 \u6B63\u5728\u7FFB\u8BD1..." : "";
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
            onClick: (ev) => {
              ev.stopPropagation();
              if (starredIds.has(c.id)) starredIds.delete(c.id);
              else starredIds.add(c.id);
              saveLocalStudy();
              renderCueList();
            }
          },
          ["\u2605"]
        );
        frag.appendChild(
          h(
            "div",
            {
              id: `sf-u-cue-${i}`,
              className: `sf-cue-card ${i === activeCueIdx ? "sf-active" : ""}`,
              onClick: () => seekToCue(i)
            },
            [
              h("div", { className: "sf-cue-top" }, [
                h("span", { className: "sf-ts", text: formatTimestamp(c.start) }),
                starBtn
              ]),
              h("div", { className: "sf-cue-zh", text: c.zh || "\u23F3 \u7FFB\u8BD1\u4E2D..." }),
              c.en && c.en !== c.zh ? h("div", { className: "sf-cue-en", text: c.en }) : null
            ]
          )
        );
      });
      if (count === 0) {
        frag.appendChild(h("div", { style: { padding: "16px", color: "#94a3b8", fontSize: "12.5px" }, text: "\u6682\u65E0\u5B57\u5E55" }));
      }
      ui.cueList.appendChild(frag);
    }
    function renderChapters() {
      if (!ui.chapterList) return;
      clearNode(ui.chapterList);
      const chapters = videoData?.chapters || [];
      if (!chapters.length) {
        ui.chapterList.appendChild(
          h("div", { style: { padding: "16px", color: "#94a3b8", fontSize: "12.5px" }, text: "\u5B57\u5E55\u751F\u6210\u540E\u81EA\u52A8\u63D0\u53D6\u7AE0\u8282..." })
        );
        return;
      }
      const frag = document.createDocumentFragment();
      chapters.forEach((ch) => {
        frag.appendChild(
          h("div", { className: "sf-ch-card", onClick: () => seekSeconds(ch.start) }, [
            h("div", { className: "sf-ch-title" }, [
              h("span", { className: "sf-ts", text: formatTimestamp(ch.start) }),
              h("span", { text: ch.title })
            ]),
            h("div", { className: "sf-ch-sum", text: ch.summary })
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
    function seekSeconds(sec) {
      if (targetVideo) {
        targetVideo.currentTime = sec;
        targetVideo.play().catch(() => {
        });
      }
    }
    function seekToCue(idx) {
      if (!videoData || !videoData.cues[idx]) return;
      activeCueIdx = idx;
      syncSubtitleDisplay();
      highlightActiveCue();
      seekSeconds(videoData.cues[idx].start);
    }
    function toggleLoop() {
      loopCue = !loopCue;
      ui.loopBtn.textContent = loopCue ? "\u{1F501} \u5FAA\u73AF\u5F00" : "\u{1F501} \u5FAA\u73AF";
      ui.loopBtn.classList.toggle("sf-active", loopCue);
    }
    function cycleSubMode() {
      const order = ["both", "zh", "en"];
      const labels = { both: "\u53CC\u8BED", zh: "\u4EC5\u4E2D", en: "\u539F\u6587" };
      subMode = order[(order.indexOf(subMode) + 1) % order.length];
      ui.modeBtn.textContent = labels[subMode];
      syncSubtitleDisplay();
    }
    function changeFontSize(delta) {
      zhSize = Math.min(32, Math.max(13, zhSize + delta));
      enSize = Math.min(24, Math.max(10.5, enSize + delta * 0.75));
      syncSubtitleDisplay();
    }
    function saveLocalStudy() {
      if (!currentVideoId) return;
      localStorage.setItem(`subflow_stars_${currentVideoId}`, JSON.stringify([...starredIds]));
      if (ui.notesArea) localStorage.setItem(`subflow_notes_${currentVideoId}`, ui.notesArea.value);
      if (ui.starredLabel) ui.starredLabel.textContent = `\u5DF2\u6536\u85CF: ${starredIds.size} \u6761`;
    }
    function restoreLocalStudy(vid) {
      try {
        starredIds = new Set(JSON.parse(localStorage.getItem(`subflow_stars_${vid}`) || "[]"));
      } catch {
        starredIds = /* @__PURE__ */ new Set();
      }
      if (ui.notesArea) ui.notesArea.value = localStorage.getItem(`subflow_notes_${vid}`) || "";
      if (ui.starredLabel) ui.starredLabel.textContent = `\u5DF2\u6536\u85CF: ${starredIds.size} \u6761`;
    }
    function askPreset(q) {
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
      const ansNode = h("div", { className: "sf-qa-a", style: { color: "#94a3b8" }, text: "\u601D\u8003\u4E2D..." });
      ui.qaList.appendChild(
        h("div", { className: "sf-qa-item" }, [
          h("div", { className: "sf-qa-q", text: `[${formatTimestamp(t)}] ${q}` }),
          ansNode
        ])
      );
      ui.qaList.scrollTop = ui.qaList.scrollHeight;
      try {
        const res = await askContextTutor({ videoData, currentTime: t, question: q, cfg });
        ansNode.style.color = "#f1f5f9";
        ansNode.textContent = res.answer;
        qaHistory.push({ timestamp: res.timestamp, question: q, answer: res.answer });
        ui.qaList.scrollTop = ui.qaList.scrollHeight;
      } catch (err) {
        ansNode.textContent = "\u274C " + (err?.message || String(err));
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
        asrModel: ui.cfgAsrModel.value
      });
      ui.settingsBackdrop.classList.remove("sf-open");
      showToast("\u2705 \u6A21\u578B\u914D\u7F6E\u5DF2\u4FDD\u5B58");
    }
    function handleMarkdownDownload() {
      if (!videoData) return;
      const name = downloadMarkdownNote({
        videoData,
        starredIds,
        notes: ui.notesArea?.value || "",
        qaHistory,
        langMode: exportLangMode
      });
      showToast(`\u{1F4E5} \u5DF2\u4E0B\u8F7D\u7B14\u8BB0: ${name}`);
    }
    async function handleObsidianExport() {
      if (!videoData) {
        showToast("\u8BF7\u5148\u751F\u6210\u5F53\u524D\u89C6\u9891\u7684\u53CC\u8BED\u5B57\u5E55");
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
        langMode: exportLangMode
      });
      showToast(`\u{1F4D3} \u5DF2\u5C06\u5168\u7247 ${videoData.cues.length} \u6761\u5B8C\u6574\u5B57\u5E55\u5199\u5165 Obsidian\uFF01`);
    }
    window.addEventListener(
      "mousemove",
      (e) => {
        const videos = document.getElementsByTagName("video");
        if (!videos.length) return;
        let hit = null;
        for (let i = 0; i < videos.length; i++) {
          const v = videos[i];
          const r = v.getBoundingClientRect();
          if (r.width >= 220 && r.height >= 120 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom && isQualifyingVideo(v)) {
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
    window.setInterval(() => {
      if (!targetVideo) return;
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

  // src/content_entry.ts
  var isYoutubeDesktop = /(^|\.)youtube\.com$/i.test(location.hostname);
  if (isYoutubeDesktop) {
    if (window === window.top) {
      if (!document.getElementById("sf-yt-styles")) {
        const style = document.createElement("style");
        style.id = "sf-yt-styles";
        style.textContent = styles_default;
        (document.head || document.documentElement).appendChild(style);
      }
      startSubFlowContentUI();
    }
  } else {
    startUniversalVideoUI(styles_default);
  }
})();
