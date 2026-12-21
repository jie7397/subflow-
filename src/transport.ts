/**
 * Unified Cross-Origin HTTP Transport:
 * - Chrome/Edge/Orion Extension: proxies via MV3 Background Service Worker (`chrome.runtime.sendMessage`)
 * - Mobile Safari (Stay / Userscripts) & Tampermonkey: uses `GM_xmlhttpRequest` / `GM.xmlHttpRequest`
 * Bypasses YouTube's strict page Content-Security-Policy (`connect-src`) on both Desktop and Mobile!
 */

declare const GM_xmlhttpRequest: ((details: Record<string, unknown>) => void) | undefined;
declare const GM: { xmlHttpRequest?: (details: Record<string, unknown>) => void } | undefined;

function hasExtensionRuntime(): boolean {
  return (
    typeof chrome !== "undefined" &&
    Boolean(chrome.runtime && typeof chrome.runtime.sendMessage === "function" && chrome.runtime.id)
  );
}

function getGmXhr(): ((details: Record<string, unknown>) => void) | null {
  if (typeof GM_xmlhttpRequest === "function") return GM_xmlhttpRequest;
  if (typeof GM !== "undefined" && GM && typeof GM.xmlHttpRequest === "function") {
    return GM.xmlHttpRequest.bind(GM);
  }
  return null;
}

export async function httpPostJson<T = Record<string, unknown>>(
  url: string,
  headers: Record<string, string>,
  payload: unknown
): Promise<T> {
  if (hasExtensionRuntime()) {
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

  const gmXhr = getGmXhr();
  if (gmXhr) {
    return new Promise<T>((resolve, reject) => {
      gmXhr({
        method: "POST",
        url,
        headers: { "Content-Type": "application/json", ...headers },
        data: JSON.stringify(payload),
        timeout: 90000,
        onload: (resp: { status: number; responseText: string }) => {
          try {
            const parsed = JSON.parse(resp.responseText || "{}");
            if (resp.status >= 200 && resp.status < 300) resolve(parsed as T);
            else reject(new Error(parsed?.error?.message || `HTTP ${resp.status}`));
          } catch {
            reject(new Error(`解析响应失败 (HTTP ${resp.status})`));
          }
        },
        onerror: () => reject(new Error("网络请求被拦截或连接失败")),
        ontimeout: () => reject(new Error("请求大模型超时")),
      });
    });
  }

  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(payload),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data?.error?.message || `HTTP ${resp.status}`);
  }
  return data as T;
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
  if (hasExtensionRuntime()) {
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

  const blob = new Blob([params.audioBuffer], { type: params.mimeType });
  const fd = new FormData();
  fd.append("file", blob, params.filename);
  fd.append("model", params.model);
  fd.append("response_format", responseFormat);

  const gmXhr = getGmXhr();
  if (gmXhr) {
    return new Promise((resolve, reject) => {
      gmXhr({
        method: "POST",
        url: params.endpoint,
        headers: { Authorization: `Bearer ${params.apiKey}` },
        data: fd,
        timeout: 120000,
        onload: (resp: { status: number; responseText: string }) => {
          try {
            const parsed = JSON.parse(resp.responseText || "{}");
            if (resp.status >= 200 && resp.status < 300) resolve(parsed);
            else reject(new Error(parsed?.error?.message || `ASR HTTP ${resp.status}`));
          } catch {
            reject(new Error(`ASR 响应解析失败 (${resp.status})`));
          }
        },
        onerror: () => reject(new Error("ASR 网络请求失败")),
      });
    });
  }

  const resp = await fetch(params.endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${params.apiKey}` },
    body: fd,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(data?.error?.message || `ASR HTTP ${resp.status}`);
  return data;
}
