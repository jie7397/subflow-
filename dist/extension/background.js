"use strict";
(() => {
  // src/background.ts
  function base64ToArrayBuffer(b64) {
    const bin = atob(b64);
    const buf = new ArrayBuffer(bin.length);
    const arr = new Uint8Array(buf);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return buf;
  }
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg.type !== "string") return false;
    if (msg.type === "SUBFLOW_HTTP_JSON") {
      (async () => {
        try {
          const resp = await fetch(msg.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...msg.headers || {}
            },
            body: msg.body
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok) {
            sendResponse({
              ok: false,
              error: data?.error?.message || data?.detail || `HTTP ${resp.status}`
            });
            return;
          }
          sendResponse({ ok: true, data });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || "\u8BF7\u6C42\u5927\u6A21\u578B\u63A5\u53E3\u5931\u8D25" });
        }
      })();
      return true;
    }
    if (msg.type === "SUBFLOW_HTTP_WHISPER") {
      (async () => {
        try {
          const buf = base64ToArrayBuffer(msg.audioBase64);
          const blob = new Blob([buf], { type: msg.mimeType || "audio/wav" });
          const fd = new FormData();
          fd.append("file", blob, msg.filename || "audio.wav");
          fd.append("model", msg.model || "whisper-large-v3-turbo");
          fd.append("response_format", msg.responseFormat || "verbose_json");
          const resp = await fetch(msg.url, {
            method: "POST",
            headers: { Authorization: `Bearer ${msg.apiKey}` },
            body: fd
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok) {
            sendResponse({
              ok: false,
              error: data?.error?.message || `Whisper HTTP ${resp.status}`
            });
            return;
          }
          sendResponse({ ok: true, data });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || "\u8BED\u97F3\u8BC6\u522B\u8BF7\u6C42\u5931\u8D25" });
        }
      })();
      return true;
    }
    return false;
  });
})();
