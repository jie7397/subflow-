/**
 * MAIN-world YouTube Bridge (supports BOTH Desktop `www.youtube.com` AND Mobile `m.youtube.com`!):
 * - Extracts native caption tracks via 3-tier authenticated browser session fallback.
 * - Extracts low-bitrate audio stream URL (when exposed in `streamingData.adaptiveFormats`)
 *   for fast offline ASR on captionless videos.
 */

export function installMainWorldBridge(): void {
  if ((window as unknown as { __SUBFLOW_BRIDGE_INSTALLED__?: boolean }).__SUBFLOW_BRIDGE_INSTALLED__) {
    return;
  }
  (window as unknown as { __SUBFLOW_BRIDGE_INSTALLED__?: boolean }).__SUBFLOW_BRIDGE_INSTALLED__ = true;

  const potByVid: Record<string, string> = {};
  const timedtextUrlByVid: Record<string, string> = {};

  function recordTimedTextUrl(rawUrl: unknown) {
    try {
      if (!rawUrl || !String(rawUrl).includes("/api/timedtext")) return;
      const u = new URL(String(rawUrl), location.origin);
      const vid = u.searchParams.get("v");
      const pot = u.searchParams.get("pot");
      if (vid) {
        timedtextUrlByVid[vid] = u.toString();
        if (pot) potByVid[vid] = pot;
      }
    } catch {
      // ignore
    }
  }

  const origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (
    method: string,
    url: string | URL,
    ...rest: unknown[]
  ) {
    recordTimedTextUrl(url);
    return (origOpen as (...args: unknown[]) => unknown).call(this, method, url, ...rest);
  };

  const origFetch = window.fetch;
  window.fetch = function (input: RequestInfo | URL, init?: RequestInit) {
    try {
      const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input?.url;
      recordTimedTextUrl(urlStr);
    } catch {
      // ignore
    }
    return origFetch.call(this, input, init);
  };

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  function extractBalancedJson(html: string, varName: string): Record<string, any> | null {
    const re = new RegExp(`${varName}\\s*=\\s*\\{`, "g");
    const m = re.exec(html);
    if (!m) return null;
    const startBrace = html.indexOf("{", m.index);
    if (startBrace === -1) return null;
    let depth = 0;
    let inStr = false;
    let esc = false;
    for (let i = startBrace; i < html.length; i++) {
      const ch = html[i];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === '"') inStr = false;
      } else {
        if (ch === '"') inStr = true;
        else if (ch === "{") depth++;
        else if (ch === "}") {
          depth--;
          if (depth === 0) {
            try {
              return JSON.parse(html.slice(startBrace, i + 1));
            } catch {
              return null;
            }
          }
        }
      }
    }
    return null;
  }

  function extractHexEscapedJson(html: string, varName: string): Record<string, any> | null {
    const re = new RegExp(`${varName}\\s*=\\s*'(\\\\x7b[^']+)'`);
    const m = re.exec(html);
    if (!m) return null;
    try {
      const jsStr = m[1].replace(/\\x([0-9a-fA-F]{2})/g, "\\u00$1").replace(/\\'/g, "'");
      const decoded = JSON.parse(`"${jsStr}"`);
      return JSON.parse(decoded);
    } catch {
      return null;
    }
  }

  function parseJson3Events(jsonObj: Record<string, any>) {
    const events = jsonObj?.events || [];
    const out: Array<{ text: string; start: number; duration: number }> = [];
    for (const ev of events) {
      if (!ev || !Array.isArray(ev.segs)) continue;
      const text = ev.segs
        .map((s: any) => (s && s.utf8 ? s.utf8 : ""))
        .join("")
        .replace(/\s+/g, " ")
        .trim();
      if (!text) continue;
      const start = (Number(ev.tStartMs) || 0) / 1000;
      const duration = Math.max(0.4, (Number(ev.dDurationMs) || 2000) / 1000);
      out.push({ text, start, duration });
    }
    return out;
  }

  async function fetchJson3FromUrl(baseUrl: string, pot?: string) {
    const u = new URL(baseUrl, location.origin);
    u.searchParams.set("fmt", "json3");
    if (pot && !u.searchParams.get("pot")) u.searchParams.set("pot", pot);
    const resp = await origFetch(u.toString(), { credentials: "include" });
    if (!resp.ok) return [];
    const txt = (await resp.text()).trim();
    if (!txt || !txt.startsWith("{")) return [];
    return parseJson3Events(JSON.parse(txt));
  }

  function pickBestTrack(tracks: any[]) {
    if (!Array.isArray(tracks) || !tracks.length) return null;
    return (
      tracks.find((t) => t.kind !== "asr" && /^en(-|$)/i.test(t.languageCode || "")) ||
      tracks.find((t) => /^en(-|$)/i.test(t.languageCode || "")) ||
      tracks[0]
    );
  }

  function pickAudioStreamUrl(pr: Record<string, any> | null): string | null {
    const formats: any[] = pr?.streamingData?.adaptiveFormats || [];
    const audioTracks = formats
      .filter((f) => typeof f?.mimeType === "string" && f.mimeType.startsWith("audio/") && f.url)
      .sort((a, b) => (Number(a.bitrate) || 999999) - (Number(b.bitrate) || 999999));
    return audioTracks.length ? String(audioTracks[0].url) : null;
  }

  function collectTranscriptRenderers(node: any, acc: Array<{ text: string; start: number; duration: number }>) {
    if (!node || typeof node !== "object") return;
    if (node.transcriptSegmentRenderer) {
      const seg = node.transcriptSegmentRenderer;
      const startMs = Number(seg.startMs) || 0;
      const endMs = Number(seg.endMs) || startMs + 2500;
      const runs = seg.snippet?.runs || [];
      const text = runs
        .map((r: any) => r.text || "")
        .join("")
        .replace(/\s+/g, " ")
        .trim();
      if (text) {
        acc.push({
          text,
          start: startMs / 1000,
          duration: Math.max(0.4, (endMs - startMs) / 1000),
        });
      }
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) collectTranscriptRenderers(item, acc);
    } else {
      for (const k of Object.keys(node)) collectTranscriptRenderers(node[k], acc);
    }
  }

  function findGetTranscriptParams(node: any): string | null {
    if (!node || typeof node !== "object") return null;
    if (node.getTranscriptEndpoint?.params) return String(node.getTranscriptEndpoint.params);
    if (Array.isArray(node)) {
      for (const item of node) {
        const found = findGetTranscriptParams(item);
        if (found) return found;
      }
    } else {
      for (const k of Object.keys(node)) {
        const found = findGetTranscriptParams(node[k]);
        if (found) return found;
      }
    }
    return null;
  }

  async function tryInnerTubeIosPlayer(videoId: string) {
    try {
      const resp = await origFetch(`${location.origin}/youtubei/v1/player?prettyPrint=false`, {
        method: "POST",
        credentials: "omit",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId,
          context: {
            client: {
              clientName: "IOS",
              clientVersion: "20.10.4",
              hl: "en",
              gl: "US",
            },
          },
        }),
      });
      if (!resp.ok) return null;
      const pr = await resp.json();
      if (pr?.videoDetails?.videoId !== videoId) return null;
      const title =
        pr?.videoDetails?.title || document.title.replace(/\s*-\s*YouTube$/i, "").trim();
      const author = pr?.videoDetails?.author || "";
      const audioStreamUrl = pickAudioStreamUrl(pr);
      const tracks = pr?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
      const chosen = pickBestTrack(tracks);
      if (chosen?.baseUrl) {
        const segs = await fetchJson3FromUrl(chosen.baseUrl);
        if (segs.length > 0) {
          return {
            title,
            author,
            is_generated: chosen.kind === "asr",
            raw_transcript: segs,
            audio_stream_url: audioStreamUrl,
          };
        }
      }
      return {
        title,
        author,
        no_captions: true,
        is_generated: false,
        raw_transcript: [] as Array<{ text: string; start: number; duration: number }>,
        audio_stream_url: audioStreamUrl,
      };
    } catch {
      return null;
    }
  }

  async function extractForVideo(videoId: string) {
    // Tier 0: Fast same-origin InnerTube IOS player call (works in isolated Safari Stay & Desktop without pot!)
    const iosRes = await tryInnerTubeIosPlayer(videoId);
    if (iosRes && !iosRes.no_captions && iosRes.raw_transcript.length > 0) {
      return iosRes;
    }

    const win = window as Record<string, any>;
    let mp: any = document.getElementById("movie_player");
    let pr: Record<string, any> | null = null;

    for (let i = 0; i < 12; i++) {
      mp = document.getElementById("movie_player");
      const cand =
        (mp && typeof mp.getPlayerResponse === "function" && mp.getPlayerResponse()) ||
        win.ytInitialPlayerResponse;
      if (cand?.videoDetails?.videoId === videoId) {
        pr = cand;
        break;
      }
      await sleep(180);
    }

    let watchHtml: string | null = null;
    if (!pr) {
      const r = await origFetch(`${location.origin}/watch?v=${encodeURIComponent(videoId)}`, {
        credentials: "include",
      });
      watchHtml = await r.text();
      pr = extractBalancedJson(watchHtml, "ytInitialPlayerResponse");
    }

    const title =
      pr?.videoDetails?.title ||
      iosRes?.title ||
      document.title.replace(/\s*-\s*YouTube$/i, "").trim();
    const author = pr?.videoDetails?.author || iosRes?.author || "";
    const audioStreamUrl = pickAudioStreamUrl(pr) || iosRes?.audio_stream_url || null;
    const tracks = pr?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
    const chosen = pickBestTrack(tracks);

    if (chosen?.baseUrl) {
      const segs1 = await fetchJson3FromUrl(chosen.baseUrl, potByVid[videoId]);
      if (segs1.length > 0) {
        return {
          title,
          author,
          is_generated: chosen.kind === "asr",
          raw_transcript: segs1,
          audio_stream_url: audioStreamUrl,
        };
      }

      if (mp) {
        const wasOn = typeof mp.isSubtitlesOn === "function" ? mp.isSubtitlesOn() : false;
        try {
          if (typeof mp.loadModule === "function") mp.loadModule("captions");
          if (typeof mp.setOption === "function") {
            mp.setOption("captions", "track", { languageCode: chosen.languageCode });
          } else if (!wasOn && typeof mp.toggleSubtitles === "function") {
            mp.toggleSubtitles();
          }
          for (let w = 0; w < 20; w++) {
            await sleep(120);
            if (potByVid[videoId] || timedtextUrlByVid[videoId]) break;
          }
        } finally {
          try {
            if (!wasOn && typeof mp.setOption === "function") mp.setOption("captions", "track", {});
          } catch {
            // ignore
          }
        }

        const capturedUrl = timedtextUrlByVid[videoId] || chosen.baseUrl;
        const segs2 = await fetchJson3FromUrl(capturedUrl, potByVid[videoId]);
        if (segs2.length > 0) {
          return {
            title,
            author,
            is_generated: chosen.kind === "asr",
            raw_transcript: segs2,
            audio_stream_url: audioStreamUrl,
          };
        }
      }
    }

    let initData = win.ytInitialData && location.search.includes(videoId) ? win.ytInitialData : null;
    let params = findGetTranscriptParams(initData);
    if (!params) {
      if (!watchHtml) {
        const r = await origFetch(`${location.origin}/watch?v=${encodeURIComponent(videoId)}`, {
          credentials: "include",
        });
        watchHtml = await r.text();
      }
      const parsedData =
        extractBalancedJson(watchHtml, "ytInitialData") ||
        extractHexEscapedJson(watchHtml, "ytInitialData");
      params = findGetTranscriptParams(parsedData);
    }

    if (params && win.ytcfg && typeof win.ytcfg.get === "function") {
      const ctx = win.ytcfg.get("INNERTUBE_CONTEXT");
      const apiKey = win.ytcfg.get("INNERTUBE_API_KEY");
      const endpoint = apiKey
        ? `/youtubei/v1/get_transcript?key=${encodeURIComponent(apiKey)}&prettyPrint=false`
        : `/youtubei/v1/get_transcript?prettyPrint=false`;
      const trResp = await origFetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context: ctx, params }),
      });
      if (trResp.ok) {
        const trJson = await trResp.json();
        const segs3: Array<{ text: string; start: number; duration: number }> = [];
        collectTranscriptRenderers(trJson, segs3);
        if (segs3.length > 0) {
          const hasPunct = segs3.slice(0, 40).filter((s) => /[.?!]/.test(s.text)).length >= 5;
          return {
            title,
            author,
            is_generated: !hasPunct,
            raw_transcript: segs3,
            audio_stream_url: audioStreamUrl,
          };
        }
      }
    }

    return {
      title,
      author,
      no_captions: true,
      is_generated: false,
      raw_transcript: [],
      audio_stream_url: audioStreamUrl,
    };
  }

  (window as Record<string, any>).__SUBFLOW_EXTRACT_MEDIA__ = extractForVideo;

  window.addEventListener("message", async (ev) => {
    if (!ev.data || ev.data.source !== "SUBFLOW_CONTENT_REQ") return;
    const { reqId, videoId } = ev.data;
    try {
      const payload = await extractForVideo(videoId);
      window.postMessage({ source: "SUBFLOW_BRIDGE_RES", reqId, ok: true, payload }, "*");
    } catch (err: any) {
      window.postMessage(
        { source: "SUBFLOW_BRIDGE_RES", reqId, ok: false, error: err?.message || String(err) },
        "*"
      );
    }
  });
}

// Auto-install when loaded directly as MV3 MAIN-world content script
installMainWorldBridge();
