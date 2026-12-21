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
  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const chunkSize = 32768;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg.type !== "string") return false;
    if (msg.type === "SUBFLOW_HTTP_GET_TEXT") {
      (async () => {
        try {
          const resp = await fetch(msg.url, {
            method: "GET",
            headers: msg.headers || {}
          });
          if (!resp.ok) {
            sendResponse({ ok: false, error: `HTTP ${resp.status}` });
            return;
          }
          const text = await resp.text();
          sendResponse({ ok: true, text });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || "\u62C9\u53D6\u5B57\u5E55\u6587\u672C\u5931\u8D25" });
        }
      })();
      return true;
    }
    if (msg.type === "SUBFLOW_HTTP_GET_BINARY") {
      (async () => {
        try {
          const resp = await fetch(msg.url, {
            method: "GET",
            headers: msg.headers || {}
          });
          if (!resp.ok) {
            sendResponse({ ok: false, error: `HTTP ${resp.status}` });
            return;
          }
          const maxBytes = Number(msg.maxBytes) || 44 * 1024 * 1024;
          const lenHeader = Number(resp.headers.get("content-length") || 0);
          if (lenHeader > maxBytes) {
            sendResponse({ ok: false, error: `\u5A92\u4F53\u4F53\u79EF\u8D85\u51FA\u5355\u6B21\u5185\u5B58\u5207\u7247\u4E0A\u9650 (${Math.round(lenHeader / 1048576)}MB)` });
            return;
          }
          const buf = await resp.arrayBuffer();
          if (buf.byteLength > maxBytes) {
            sendResponse({ ok: false, error: `\u5A92\u4F53\u4F53\u79EF\u8D85\u51FA\u5355\u6B21\u5185\u5B58\u5207\u7247\u4E0A\u9650 (${Math.round(buf.byteLength / 1048576)}MB)` });
            return;
          }
          sendResponse({
            ok: true,
            base64: arrayBufferToBase64(buf),
            contentType: resp.headers.get("content-type") || ""
          });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || "\u62C9\u53D6\u5A92\u4F53\u6D41\u5931\u8D25" });
        }
      })();
      return true;
    }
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
