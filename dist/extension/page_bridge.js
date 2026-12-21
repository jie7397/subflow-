"use strict";
(() => {
  // src/page_bridge.ts
  function installMainWorldBridge() {
    if (window.__SUBFLOW_BRIDGE_INSTALLED__) {
      return;
    }
    window.__SUBFLOW_BRIDGE_INSTALLED__ = true;
    const potByVid = {};
    const timedtextUrlByVid = {};
    const genericVttUrls = /* @__PURE__ */ new Set();
    const genericM3u8Urls = /* @__PURE__ */ new Set();
    const xVariantsByKey = {};
    const isXHost = /(^|\.)(x|twitter)\.com$/i.test(location.hostname);
    const isYoutubeHost = /(^|\.)youtube\.com$/i.test(location.hostname);
    function extractMediaIdFromTwimgUrl(u) {
      const m = u.match(/(?:amplify_video|ext_tw_video|tweet_video)(?:_thumb)?\/(\d{8,})/);
      return m ? m[1] : null;
    }
    function recordGenericMediaUrl(rawUrl) {
      if (!rawUrl) return;
      const s = String(rawUrl);
      if (!s || s.startsWith("data:")) return;
      try {
        const full = new URL(s, location.href).toString();
        if (/\.(vtt|srt)(\?|#|$)/i.test(full) || /subtitleAssetProxy|\/subtitles?\/|timedtext|captions?\.vtt/i.test(full)) {
          genericVttUrls.add(full);
        }
        if (/\.m3u8(\?|#|$)/i.test(full)) {
          genericM3u8Urls.add(full);
          const mid = extractMediaIdFromTwimgUrl(full);
          if (mid) {
            xVariantsByKey[mid] = { ...xVariantsByKey[mid] || {}, m3u8Url: full };
          }
        }
        if (isXHost && /video\.twimg\.com\/.*\.mp4(\?|$)/i.test(full)) {
          const mid = extractMediaIdFromTwimgUrl(full);
          if (mid && !xVariantsByKey[mid]?.mp4Url) {
            xVariantsByKey[mid] = { ...xVariantsByKey[mid] || {}, mp4Url: full };
          }
        }
      } catch {
      }
    }
    function indexXGraphqlVariants(node, currentTweetId = null) {
      if (!node || typeof node !== "object") return;
      const isMediaEntity = Boolean(node.video_info);
      const nextTweetId = !isMediaEntity ? typeof node.rest_id === "string" && /^\d{10,}$/.test(node.rest_id) ? node.rest_id : typeof node.id_str === "string" && /^\d{10,}$/.test(node.id_str) && (node.full_text || node.extended_entities) ? node.id_str : currentTweetId : currentTweetId;
      const variants = node.video_info?.variants;
      if (Array.isArray(variants) && variants.length > 0) {
        const mp4s = variants.filter((v) => v && v.content_type === "video/mp4" && typeof v.url === "string").sort((a, b) => (Number(a.bitrate) || 9999999) - (Number(b.bitrate) || 9999999));
        const hls = variants.find(
          (v) => v && typeof v.url === "string" && /\.m3u8(\?|$)/i.test(v.url)
        );
        const mp4Url = mp4s[0]?.url;
        const m3u8Url = hls?.url;
        if (m3u8Url) genericM3u8Urls.add(m3u8Url);
        const mediaId = extractMediaIdFromTwimgUrl(mp4Url || "") || extractMediaIdFromTwimgUrl(m3u8Url || "") || (typeof node.id_str === "string" ? node.id_str : null);
        const entry = { mp4Url, m3u8Url };
        if (nextTweetId) xVariantsByKey[nextTweetId] = { ...xVariantsByKey[nextTweetId] || {}, ...entry };
        if (mediaId) xVariantsByKey[mediaId] = { ...xVariantsByKey[mediaId] || {}, ...entry };
        if (typeof node.id_str === "string") {
          xVariantsByKey[node.id_str] = { ...xVariantsByKey[node.id_str] || {}, ...entry };
        }
      }
      if (Array.isArray(node)) {
        for (const item of node) indexXGraphqlVariants(item, nextTweetId);
      } else {
        for (const k of Object.keys(node)) {
          indexXGraphqlVariants(node[k], nextTweetId);
        }
      }
    }
    function inspectPotentialXApiResponse(urlStr, getText) {
      if (!isXHost) return;
      if (!/\/i\/api\/graphql\/|\/1\.1\/statuses\/|TweetDetail|TweetResult|Timeline|Bookmarks/i.test(urlStr)) {
        return;
      }
      getText().then((txt) => {
        if (!txt || !txt.includes("video_info")) return;
        const parsed = JSON.parse(txt);
        indexXGraphqlVariants(parsed, null);
      }).catch(() => {
      });
    }
    function recordTimedTextUrl(rawUrl) {
      recordGenericMediaUrl(rawUrl);
      if (!isYoutubeHost) return;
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
      }
    }
    const origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method, url, ...rest) {
      const uStr = String(url || "");
      recordTimedTextUrl(uStr);
      if (isXHost && /\/i\/api\/graphql\/|\/1\.1\//i.test(uStr)) {
        this.addEventListener("load", () => {
          try {
            if (typeof this.responseText === "string" && this.responseText.includes("video_info")) {
              indexXGraphqlVariants(JSON.parse(this.responseText), null);
            }
          } catch {
          }
        });
      }
      return origOpen.call(this, method, url, ...rest);
    };
    const origFetch = window.fetch;
    window.fetch = function(input, init) {
      let urlStr = "";
      try {
        urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input?.url || "";
        recordTimedTextUrl(urlStr);
      } catch {
      }
      const p = origFetch.call(this, input, init);
      if (isXHost && urlStr) {
        p.then((res) => {
          try {
            inspectPotentialXApiResponse(urlStr, () => res.clone().text());
          } catch {
          }
        }).catch(() => {
        });
      }
      return p;
    };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    function extractBalancedJson(html, varName) {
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
    function extractHexEscapedJson(html, varName) {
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
    function parseJson3Events(jsonObj) {
      const events = jsonObj?.events || [];
      const out = [];
      for (const ev of events) {
        if (!ev || !Array.isArray(ev.segs)) continue;
        const text = ev.segs.map((s) => s && s.utf8 ? s.utf8 : "").join("").replace(/\s+/g, " ").trim();
        if (!text) continue;
        const start = (Number(ev.tStartMs) || 0) / 1e3;
        const duration = Math.max(0.4, (Number(ev.dDurationMs) || 2e3) / 1e3);
        out.push({ text, start, duration });
      }
      return out;
    }
    async function fetchJson3FromUrl(baseUrl, pot) {
      const u = new URL(baseUrl, location.origin);
      u.searchParams.set("fmt", "json3");
      if (pot && !u.searchParams.get("pot")) u.searchParams.set("pot", pot);
      const resp = await origFetch(u.toString(), { credentials: "include" });
      if (!resp.ok) return [];
      const txt = (await resp.text()).trim();
      if (!txt || !txt.startsWith("{")) return [];
      return parseJson3Events(JSON.parse(txt));
    }
    function pickBestTrack(tracks) {
      if (!Array.isArray(tracks) || !tracks.length) return null;
      return tracks.find((t) => t.kind !== "asr" && /^en(-|$)/i.test(t.languageCode || "")) || tracks.find((t) => /^en(-|$)/i.test(t.languageCode || "")) || tracks[0];
    }
    function pickAudioStreamUrl(pr) {
      const formats = pr?.streamingData?.adaptiveFormats || [];
      const audioTracks = formats.filter((f) => typeof f?.mimeType === "string" && f.mimeType.startsWith("audio/") && f.url).sort((a, b) => (Number(a.bitrate) || 999999) - (Number(b.bitrate) || 999999));
      return audioTracks.length ? String(audioTracks[0].url) : null;
    }
    function collectTranscriptRenderers(node, acc) {
      if (!node || typeof node !== "object") return;
      if (node.transcriptSegmentRenderer) {
        const seg = node.transcriptSegmentRenderer;
        const startMs = Number(seg.startMs) || 0;
        const endMs = Number(seg.endMs) || startMs + 2500;
        const runs = seg.snippet?.runs || [];
        const text = runs.map((r) => r.text || "").join("").replace(/\s+/g, " ").trim();
        if (text) {
          acc.push({
            text,
            start: startMs / 1e3,
            duration: Math.max(0.4, (endMs - startMs) / 1e3)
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
    function findGetTranscriptParams(node) {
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
    async function tryInnerTubeIosPlayer(videoId) {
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
                gl: "US"
              }
            }
          })
        });
        if (!resp.ok) return null;
        const pr = await resp.json();
        if (pr?.videoDetails?.videoId !== videoId) return null;
        const title = pr?.videoDetails?.title || document.title.replace(/\s*-\s*YouTube$/i, "").trim();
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
              audio_stream_url: audioStreamUrl
            };
          }
        }
        return {
          title,
          author,
          no_captions: true,
          is_generated: false,
          raw_transcript: [],
          audio_stream_url: audioStreamUrl
        };
      } catch {
        return null;
      }
    }
    async function extractForVideo(videoId) {
      const iosRes = await tryInnerTubeIosPlayer(videoId);
      if (iosRes && !iosRes.no_captions && iosRes.raw_transcript.length > 0) {
        return iosRes;
      }
      const win = window;
      let mp = document.getElementById("movie_player");
      let pr = null;
      for (let i = 0; i < 12; i++) {
        mp = document.getElementById("movie_player");
        const cand = mp && typeof mp.getPlayerResponse === "function" && mp.getPlayerResponse() || win.ytInitialPlayerResponse;
        if (cand?.videoDetails?.videoId === videoId) {
          pr = cand;
          break;
        }
        await sleep(180);
      }
      let watchHtml = null;
      if (!pr) {
        const r = await origFetch(`${location.origin}/watch?v=${encodeURIComponent(videoId)}`, {
          credentials: "include"
        });
        watchHtml = await r.text();
        pr = extractBalancedJson(watchHtml, "ytInitialPlayerResponse");
      }
      const title = pr?.videoDetails?.title || iosRes?.title || document.title.replace(/\s*-\s*YouTube$/i, "").trim();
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
            audio_stream_url: audioStreamUrl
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
              audio_stream_url: audioStreamUrl
            };
          }
        }
      }
      let initData = win.ytInitialData && location.search.includes(videoId) ? win.ytInitialData : null;
      let params = findGetTranscriptParams(initData);
      if (!params) {
        if (!watchHtml) {
          const r = await origFetch(`${location.origin}/watch?v=${encodeURIComponent(videoId)}`, {
            credentials: "include"
          });
          watchHtml = await r.text();
        }
        const parsedData = extractBalancedJson(watchHtml, "ytInitialData") || extractHexEscapedJson(watchHtml, "ytInitialData");
        params = findGetTranscriptParams(parsedData);
      }
      if (params && win.ytcfg && typeof win.ytcfg.get === "function") {
        const ctx = win.ytcfg.get("INNERTUBE_CONTEXT");
        const apiKey = win.ytcfg.get("INNERTUBE_API_KEY");
        const endpoint = apiKey ? `/youtubei/v1/get_transcript?key=${encodeURIComponent(apiKey)}&prettyPrint=false` : `/youtubei/v1/get_transcript?prettyPrint=false`;
        const trResp = await origFetch(endpoint, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ context: ctx, params })
        });
        if (trResp.ok) {
          const trJson = await trResp.json();
          const segs3 = [];
          collectTranscriptRenderers(trJson, segs3);
          if (segs3.length > 0) {
            const hasPunct = segs3.slice(0, 40).filter((s) => /[.?!]/.test(s.text)).length >= 5;
            return {
              title,
              author,
              is_generated: !hasPunct,
              raw_transcript: segs3,
              audio_stream_url: audioStreamUrl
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
        audio_stream_url: audioStreamUrl
      };
    }
    window.__SUBFLOW_EXTRACT_MEDIA__ = extractForVideo;
    window.addEventListener("message", async (ev) => {
      if (!ev.data || typeof ev.data.source !== "string") return;
      if (ev.data.source === "SUBFLOW_GENERIC_PROBE_REQ") {
        const { reqId: reqId2, tweetId, mediaId } = ev.data;
        try {
          if (typeof performance !== "undefined" && typeof performance.getEntriesByType === "function") {
            for (const entry of performance.getEntriesByType("resource")) {
              recordGenericMediaUrl(entry.name);
            }
          }
          const matchedX = mediaId && xVariantsByKey[mediaId] || tweetId && xVariantsByKey[tweetId] || null;
          window.postMessage(
            {
              source: "SUBFLOW_GENERIC_PROBE_RES",
              reqId: reqId2,
              ok: true,
              payload: {
                vttUrls: [...genericVttUrls],
                m3u8Urls: [...genericM3u8Urls],
                xMp4Url: matchedX?.mp4Url || null,
                xM3u8Url: matchedX?.m3u8Url || null
              }
            },
            "*"
          );
        } catch (err) {
          window.postMessage(
            { source: "SUBFLOW_GENERIC_PROBE_RES", reqId: reqId2, ok: false, error: err?.message || String(err) },
            "*"
          );
        }
        return;
      }
      if (ev.data.source !== "SUBFLOW_CONTENT_REQ") return;
      const { reqId, videoId } = ev.data;
      try {
        const payload = await extractForVideo(videoId);
        window.postMessage({ source: "SUBFLOW_BRIDGE_RES", reqId, ok: true, payload }, "*");
      } catch (err) {
        window.postMessage(
          { source: "SUBFLOW_BRIDGE_RES", reqId, ok: false, error: err?.message || String(err) },
          "*"
        );
      }
    });
  }
  installMainWorldBridge();
})();
