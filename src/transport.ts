/**
 * Desktop Manifest V3 Extension HTTP Transport:
 * Proxies cross-origin LLM & ASR API calls via the MV3 Background Service Worker
 * (`chrome.runtime.sendMessage`), cleanly bypassing YouTube's page Content-Security-Policy (`connect-src`).
 */

export async function httpPostJson<T = Record<string, unknown>>(
  url: string,
  headers: Record<string, string>,
  payload: unknown
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    chrome.runtime.sendMessage(
      {
        type: "SUBFLOW_HTTP_JSON",
        url,
        headers,
        body: JSON.stringify(payload),
      },
      (res) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        if (!res || !res.ok) {
          reject(new Error((res && res.error) || "请求大模型接口失败"));
          return;
        }
        resolve(res.data as T);
      }
    );
  });
}

export function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const bin = atob(b64);
  const buf = new ArrayBuffer(bin.length);
  const arr = new Uint8Array(buf);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return buf;
}

export async function httpGetText(url: string, headers: Record<string, string> = {}): Promise<string> {
  if (url.startsWith("blob:")) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.text();
  }
  try {
    const r = await fetch(url, { credentials: "include", headers });
    if (r.ok) return await r.text();
  } catch {
    // Fall back to MV3 Service Worker cross-origin fetch
  }

  return new Promise<string>((resolve, reject) => {
    chrome.runtime.sendMessage({ type: "SUBFLOW_HTTP_GET_TEXT", url, headers }, (res) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      if (!res || !res.ok) {
        reject(new Error((res && res.error) || "拉取字幕文本失败"));
        return;
      }
      resolve(String(res.text || ""));
    });
  });
}

export async function httpGetBinary(
  url: string,
  maxBytes = 42 * 1024 * 1024,
  headers: Record<string, string> = {}
): Promise<ArrayBuffer> {
  try {
    const r = await fetch(url, { headers });
    if (r.ok) {
      const len = Number(r.headers.get("content-length") || 0);
      if (len > maxBytes) throw new Error("TOO_LARGE");
      const buf = await r.arrayBuffer();
      if (buf.byteLength > maxBytes) throw new Error("TOO_LARGE");
      return buf;
    }
  } catch (e: any) {
    if (e?.message === "TOO_LARGE") throw new Error("视频直链体积较大，自动切换为实时音频流听写");
  }

  return new Promise<ArrayBuffer>((resolve, reject) => {
    chrome.runtime.sendMessage({ type: "SUBFLOW_HTTP_GET_BINARY", url, maxBytes, headers }, (res) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      if (!res || !res.ok) {
        reject(new Error((res && res.error) || "拉取媒体音频流失败"));
        return;
      }
      resolve(base64ToArrayBuffer(String(res.base64 || "")));
    });
  });
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function httpPostAudioWhisper(params: {
  endpoint: string;
  apiKey: string;
  model: string;
  audioBuffer: ArrayBuffer;
  mimeType: string;
  filename: string;
}): Promise<{ language?: string; text?: string; segments?: Array<{ start: number; end: number; text: string }> }> {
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
        filename: params.filename,
      },
      (res) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        if (!res || !res.ok) {
          reject(new Error((res && res.error) || "语音识别接口请求失败"));
          return;
        }
        resolve(res.data);
      }
    );
  });
}
