/**
 * Chrome / Edge / Orion Manifest V3 Background Service Worker.
 * Performs cross-origin LLM & Whisper API calls directly from the user's browser
 * (zero intermediate backend server!), bypassing YouTube's page CSP cleanly.
 */

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const buf = new ArrayBuffer(bin.length);
  const arr = new Uint8Array(buf);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return buf;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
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
          headers: msg.headers || {},
        });
        if (!resp.ok) {
          sendResponse({ ok: false, error: `HTTP ${resp.status}` });
          return;
        }
        const text = await resp.text();
        sendResponse({ ok: true, text });
      } catch (err: any) {
        sendResponse({ ok: false, error: err?.message || "拉取字幕文本失败" });
      }
    })();
    return true;
  }

  if (msg.type === "SUBFLOW_HTTP_GET_BINARY") {
    (async () => {
      try {
        const resp = await fetch(msg.url, {
          method: "GET",
          headers: msg.headers || {},
        });
        if (!resp.ok) {
          sendResponse({ ok: false, error: `HTTP ${resp.status}` });
          return;
        }
        const maxBytes = Number(msg.maxBytes) || 44 * 1024 * 1024;
        const lenHeader = Number(resp.headers.get("content-length") || 0);
        if (lenHeader > maxBytes) {
          sendResponse({ ok: false, error: `媒体体积超出单次内存切片上限 (${Math.round(lenHeader / 1048576)}MB)` });
          return;
        }
        const buf = await resp.arrayBuffer();
        if (buf.byteLength > maxBytes) {
          sendResponse({ ok: false, error: `媒体体积超出单次内存切片上限 (${Math.round(buf.byteLength / 1048576)}MB)` });
          return;
        }
        sendResponse({
          ok: true,
          base64: arrayBufferToBase64(buf),
          contentType: resp.headers.get("content-type") || "",
        });
      } catch (err: any) {
        sendResponse({ ok: false, error: err?.message || "拉取媒体流失败" });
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
            ...(msg.headers || {}),
          },
          body: msg.body,
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          sendResponse({
            ok: false,
            error: data?.error?.message || data?.detail || `HTTP ${resp.status}`,
          });
          return;
        }
        sendResponse({ ok: true, data });
      } catch (err: any) {
        sendResponse({ ok: false, error: err?.message || "请求大模型接口失败" });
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
          body: fd,
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          sendResponse({
            ok: false,
            error: data?.error?.message || `Whisper HTTP ${resp.status}`,
          });
          return;
        }
        sendResponse({ ok: true, data });
      } catch (err: any) {
        sendResponse({ ok: false, error: err?.message || "语音识别请求失败" });
      }
    })();
    return true;
  }

  return false;
});
