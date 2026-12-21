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

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg.type !== "string") return false;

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
