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
