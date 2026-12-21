// ==UserScript==
// @name         SubFlow · AI 双语视频伴学插件 (Desktop & Mobile Safari)
// @namespace    https://github.com/jie7397/subflow-
// @version      0.2.2
// @description  零后端服务器！在电脑与手机 YouTube (m.youtube.com) 原生挂载大模型精校双语字幕、无字幕语音识别、章节导览、随堂 AI 助教与一键导入 Obsidian。
// @author       jie7397
// @homepageURL  https://github.com/jie7397/subflow-
// @downloadURL  https://raw.githubusercontent.com/jie7397/subflow-/main/dist/subflow.user.js
// @updateURL    https://raw.githubusercontent.com/jie7397/subflow-/main/dist/subflow.user.js
// @match        *://www.youtube.com/*
// @match        *://m.youtube.com/*
// @match        *://youtube.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      *
// @run-at       document-end
// ==/UserScript==

"use strict";
(() => {
  // src/styles.css
  var styles_default = '/* Scoped SubFlow Styles for BOTH Desktop (www.youtube.com) & Mobile (m.youtube.com)\n   Uses explicit px units because desktop YouTube sets html { font-size: 10px }. */\n\n#sf-ext-below-stage,\n#sf-ext-sidebar,\n#sf-ext-player-overlay,\n#sf-ext-modal-backdrop,\n#sf-ext-fab,\n.sf-toast {\n  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Inter", sans-serif !important;\n  box-sizing: border-box !important;\n}\n\n#sf-ext-below-stage *,\n#sf-ext-sidebar *,\n#sf-ext-player-overlay *,\n#sf-ext-modal-backdrop * {\n  box-sizing: border-box !important;\n}\n\n/* In-player floating subtitle overlay (also visible in Fullscreen) */\n#sf-ext-player-overlay {\n  display: none;\n  position: absolute;\n  left: 5%;\n  right: 5%;\n  bottom: 58px;\n  z-index: 65;\n  pointer-events: none;\n  text-align: center;\n}\n\n#sf-ext-player-overlay.sf-show {\n  display: block;\n}\n\n.sf-float-box {\n  display: inline-block;\n  background: rgba(8, 12, 20, 0.85);\n  backdrop-filter: blur(6px);\n  padding: 7px 16px;\n  border-radius: 10px;\n  border: 1px solid rgba(255, 255, 255, 0.14);\n  max-width: 95%;\n}\n\n/* Below-video docked subtitle stage */\n#sf-ext-below-stage {\n  margin: 10px 0 12px 0;\n  background: linear-gradient(180deg, #111827 0%, #0b101b 100%);\n  border: 1px solid #273248;\n  border-radius: 12px;\n  overflow: hidden;\n  color: #f1f5f9;\n  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);\n}\n\n#sf-ext-below-stage.sf-mobile {\n  margin: 6px 8px 8px 8px;\n  border-radius: 10px;\n}\n\n.sf-stage-sub-area {\n  min-height: 80px;\n  padding: 12px 18px;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  align-items: center;\n  text-align: center;\n  gap: 5px;\n}\n\n#sf-ext-below-stage.sf-mobile .sf-stage-sub-area {\n  min-height: 66px;\n  padding: 9px 12px;\n}\n\n.sf-stage-sub-area.sf-hidden {\n  display: none;\n}\n\n.sf-zh-line {\n  color: #fef08a;\n  font-size: 20px;\n  font-weight: 600;\n  line-height: 1.42;\n  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.75);\n}\n\n#sf-ext-below-stage.sf-mobile .sf-zh-line {\n  font-size: 16.5px;\n}\n\n.sf-en-line {\n  color: #cbd5e1;\n  font-size: 14px;\n  line-height: 1.38;\n}\n\n#sf-ext-below-stage.sf-mobile .sf-en-line {\n  font-size: 12.5px;\n}\n\n.sf-ctrl-bar {\n  background: #131a27;\n  border-top: 1px solid #273248;\n  padding: 7px 10px;\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n}\n\n.sf-ctrl-group {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 5px;\n}\n\n.sf-btn {\n  background: #1a2333;\n  color: #f1f5f9;\n  border: 1px solid #2b3850;\n  border-radius: 6px;\n  height: 28px;\n  padding: 0 9px;\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n  white-space: nowrap;\n}\n\n.sf-btn:hover {\n  background: #243147;\n  border-color: #3f5275;\n}\n\n.sf-btn-primary {\n  background: #0284c7;\n  border-color: #0369a1;\n  color: #ffffff;\n  font-weight: 600;\n}\n\n.sf-btn-primary:hover {\n  background: #0ea5e9;\n}\n\n.sf-btn-active {\n  background: rgba(56, 189, 248, 0.18);\n  border-color: #38bdf8;\n  color: #38bdf8;\n}\n\n/* Companion Panel (Sidebar on Desktop, Below-Stage Drawer on Mobile m.youtube.com) */\n#sf-ext-sidebar {\n  width: 100%;\n  height: 560px;\n  margin-bottom: 16px;\n  background: #131a27;\n  border: 1px solid #273248;\n  border-radius: 12px;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n  color: #f1f5f9;\n  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);\n}\n\n#sf-ext-sidebar.sf-mobile {\n  width: auto;\n  height: 370px;\n  margin: 0 8px 12px 8px;\n  border-radius: 10px;\n}\n\n#sf-ext-sidebar.sf-collapsed {\n  height: auto !important;\n}\n\n.sf-side-header {\n  height: 42px;\n  padding: 0 11px;\n  background: #0d131f;\n  border-bottom: 1px solid #273248;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-shrink: 0;\n}\n\n.sf-brand {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  font-size: 13px;\n  font-weight: 700;\n}\n\n.sf-badge {\n  background: linear-gradient(135deg, #0284c7, #2563eb);\n  color: #fff;\n  font-size: 10.5px;\n  padding: 2px 6px;\n  border-radius: 5px;\n  font-weight: 600;\n}\n\n.sf-domain-tag {\n  background: rgba(56, 189, 248, 0.14);\n  color: #7dd3fc;\n  border: 1px solid rgba(56, 189, 248, 0.3);\n  font-size: 10.5px;\n  padding: 1px 6px;\n  border-radius: 5px;\n  font-weight: 500;\n}\n\n.sf-progress-bar {\n  display: none;\n  padding: 6px 11px;\n  background: #172554;\n  border-bottom: 1px solid #1e40af;\n  font-size: 11.5px;\n  color: #bfdbfe;\n  align-items: center;\n  flex-shrink: 0;\n}\n\n.sf-progress-bar.sf-visible {\n  display: flex;\n}\n\n.sf-side-body {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n#sf-ext-sidebar.sf-collapsed .sf-side-body {\n  display: none;\n}\n\n.sf-tabs {\n  display: flex;\n  background: #0f1522;\n  border-bottom: 1px solid #273248;\n  flex-shrink: 0;\n}\n\n.sf-tab {\n  flex: 1;\n  padding: 9px 6px;\n  background: transparent;\n  border: none;\n  border-bottom: 2px solid transparent;\n  color: #94a3b8;\n  font-size: 12.5px;\n  font-weight: 600;\n  cursor: pointer;\n}\n\n.sf-tab.sf-active {\n  color: #38bdf8;\n  border-bottom-color: #38bdf8;\n  background: rgba(56, 189, 248, 0.06);\n}\n\n.sf-pane {\n  display: none;\n  flex: 1;\n  flex-direction: column;\n  overflow: hidden;\n  position: relative;\n}\n\n.sf-pane.sf-active {\n  display: flex;\n}\n\n.sf-toolbar {\n  padding: 7px 10px;\n  border-bottom: 1px solid #273248;\n  display: flex;\n  gap: 6px;\n  align-items: center;\n  flex-shrink: 0;\n}\n\n.sf-input {\n  flex: 1;\n  height: 30px;\n  background: #0b0f17;\n  color: #f1f5f9;\n  border: 1px solid #273248;\n  border-radius: 6px;\n  padding: 0 9px;\n  font-size: 12px;\n  outline: none;\n}\n\n.sf-input:focus {\n  border-color: #38bdf8;\n}\n\n.sf-scroll-list {\n  flex: 1;\n  overflow-y: auto;\n  padding: 8px 10px;\n  scroll-behavior: smooth;\n  -webkit-overflow-scrolling: touch;\n}\n\n.sf-cue-card {\n  padding: 8px 10px;\n  border-radius: 8px;\n  margin-bottom: 6px;\n  background: #1a2333;\n  border: 1px solid transparent;\n  cursor: pointer;\n}\n\n.sf-cue-card:hover { background: #222e42; }\n.sf-cue-card.sf-active { background: #1e3a5f; border-color: #38bdf8; }\n\n.sf-cue-top {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  margin-bottom: 3px;\n}\n\n.sf-ts {\n  font-family: "SF Mono", Menlo, monospace;\n  font-size: 11px;\n  color: #38bdf8;\n  font-weight: 600;\n}\n\n.sf-star {\n  background: none;\n  border: none;\n  color: #64748b;\n  font-size: 14px;\n  cursor: pointer;\n}\n\n.sf-star.sf-starred { color: #fbbf24; }\n.sf-cue-zh { font-size: 13.5px; color: #f8fafc; line-height: 1.46; font-weight: 500; margin-bottom: 2px; }\n.sf-cue-card.sf-active .sf-cue-zh { color: #fef08a; }\n.sf-cue-en { font-size: 12px; color: #94a3b8; line-height: 1.38; }\n\n.sf-follow-pill {\n  display: none;\n  position: absolute;\n  bottom: 12px;\n  left: 50%;\n  transform: translateX(-50%);\n  background: #0284c7;\n  color: #fff;\n  border: none;\n  border-radius: 999px;\n  padding: 5px 13px;\n  font-size: 12px;\n  font-weight: 600;\n  cursor: pointer;\n  z-index: 10;\n}\n\n.sf-follow-pill.sf-visible { display: block; }\n\n.sf-ch-card {\n  padding: 10px 11px;\n  border-radius: 8px;\n  background: #1a2333;\n  border: 1px solid #273248;\n  margin-bottom: 7px;\n  cursor: pointer;\n}\n.sf-ch-card:hover, .sf-ch-card.sf-active { background: #1e3a5f; border-color: #38bdf8; }\n.sf-ch-title { font-size: 13px; font-weight: 600; margin-bottom: 4px; display: flex; gap: 7px; align-items: center; }\n.sf-ch-sum { font-size: 12px; color: #94a3b8; line-height: 1.42; }\n\n.sf-tutor-wrap { flex: 1; display: flex; flex-direction: column; padding: 8px 10px; gap: 8px; overflow: hidden; }\n.sf-qa-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }\n.sf-qa-item { background: #1a2333; border: 1px solid #273248; border-radius: 8px; padding: 9px 11px; font-size: 12.5px; line-height: 1.52; }\n.sf-qa-q { color: #38bdf8; font-weight: 600; margin-bottom: 4px; }\n.sf-qa-a { color: #f1f5f9; white-space: pre-wrap; }\n.sf-textarea { width: 100%; height: 56px; background: #0b0f17; color: #f1f5f9; border: 1px solid #273248; border-radius: 6px; padding: 6px 8px; font-size: 12px; resize: none; outline: none; }\n\n/* In-Page Settings Modal (works seamlessly on Mobile Safari & Desktop!) */\n#sf-ext-modal-backdrop {\n  display: none;\n  position: fixed;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.72);\n  z-index: 99998;\n  align-items: center;\n  justify-content: center;\n  padding: 12px;\n}\n\n#sf-ext-modal-backdrop.sf-open {\n  display: flex;\n}\n\n.sf-modal {\n  width: 100%;\n  max-width: 440px;\n  max-height: 88vh;\n  overflow-y: auto;\n  background: #131a27;\n  border: 1px solid #2b3850;\n  border-radius: 14px;\n  padding: 16px;\n  color: #f1f5f9;\n  display: flex;\n  flex-direction: column;\n  gap: 11px;\n  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);\n}\n\n.sf-field {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.sf-field label {\n  font-size: 11.5px;\n  color: #94a3b8;\n}\n\n.sf-toast {\n  position: fixed;\n  bottom: 24px;\n  right: 20px;\n  background: #065f46;\n  border: 1px solid #10b981;\n  color: #ecfdf5;\n  padding: 10px 14px;\n  border-radius: 8px;\n  font-size: 12.5px;\n  z-index: 2147483646;\n  display: none;\n}\n\n#sf-ext-modal-backdrop {\n  z-index: 2147483645 !important;\n}\n\n/* Mobile & Universal Floating Quick-Access Pill (guarantees SubFlow \u2699\uFE0F is ALWAYS reachable on mobile!) */\n#sf-ext-fab {\n  position: fixed;\n  right: 12px;\n  bottom: 68px;\n  z-index: 2147483640;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 7px 12px;\n  border-radius: 999px;\n  background: linear-gradient(135deg, #0284c7, #1d4ed8);\n  color: #ffffff;\n  border: 1px solid rgba(125, 211, 252, 0.45);\n  box-shadow: 0 6px 18px rgba(2, 132, 199, 0.45);\n  font-size: 12.5px;\n  font-weight: 600;\n  cursor: pointer;\n  user-select: none;\n  -webkit-tap-highlight-color: transparent;\n}\n\n#sf-ext-below-stage.sf-mobile-fallback {\n  position: relative;\n  z-index: 3;\n  margin: calc(48px + 56.25vw + 8px) 8px 8px 8px;\n}\n';

  // src/page_bridge.ts
  function installMainWorldBridge() {
    if (window.__SUBFLOW_BRIDGE_INSTALLED__) {
      return;
    }
    window.__SUBFLOW_BRIDGE_INSTALLED__ = true;
    const potByVid = {};
    const timedtextUrlByVid = {};
    function recordTimedTextUrl(rawUrl) {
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
      recordTimedTextUrl(url);
      return origOpen.call(this, method, url, ...rest);
    };
    const origFetch = window.fetch;
    window.fetch = function(input, init) {
      try {
        const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input?.url;
        recordTimedTextUrl(urlStr);
      } catch {
      }
      return origFetch.call(this, input, init);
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
      if (!ev.data || ev.data.source !== "SUBFLOW_CONTENT_REQ") return;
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

  // src/types.ts
  var DEFAULT_SETTINGS = {
    llmBaseUrl: "https://api.openai.com/v1",
    llmApiKey: "",
    llmModel: "gpt-4o-mini",
    llmConcurrency: 8,
    asrBaseUrl: "https://api.groq.com/openai/v1",
    asrApiKey: "",
    asrModel: "whisper-large-v3-turbo",
    obsidianVault: ""
  };

  // src/storage.ts
  var SETTINGS_KEY = "subflow_settings_v2";
  var IDB_NAME = "subflow_cache_db";
  var IDB_STORE = "videos";
  function hasChromeStorage() {
    return typeof chrome !== "undefined" && Boolean(chrome.storage && chrome.storage.local);
  }
  async function getSettings() {
    if (hasChromeStorage()) {
      return new Promise((resolve) => {
        chrome.storage.local.get([SETTINGS_KEY], (res) => {
          const saved = res[SETTINGS_KEY] || {};
          resolve({ ...DEFAULT_SETTINGS, ...saved });
        });
      });
    }
    try {
      const raw = typeof GM_getValue === "function" ? GM_getValue(SETTINGS_KEY, "") : localStorage.getItem(SETTINGS_KEY) || "";
      if (raw) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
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
    const serialized = JSON.stringify(merged);
    if (typeof GM_setValue === "function") {
      GM_setValue(SETTINGS_KEY, serialized);
    } else {
      localStorage.setItem(SETTINGS_KEY, serialized);
    }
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
  function hasExtensionRuntime() {
    return typeof chrome !== "undefined" && Boolean(chrome.runtime && typeof chrome.runtime.sendMessage === "function" && chrome.runtime.id);
  }
  function getGmXhr() {
    if (typeof GM_xmlhttpRequest === "function") return GM_xmlhttpRequest;
    if (typeof GM !== "undefined" && GM && typeof GM.xmlHttpRequest === "function") {
      return GM.xmlHttpRequest.bind(GM);
    }
    return null;
  }
  async function httpPostJson(url, headers, payload) {
    if (hasExtensionRuntime()) {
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
    const gmXhr = getGmXhr();
    if (gmXhr) {
      return new Promise((resolve, reject) => {
        gmXhr({
          method: "POST",
          url,
          headers: { "Content-Type": "application/json", ...headers },
          data: JSON.stringify(payload),
          timeout: 9e4,
          onload: (resp2) => {
            try {
              const parsed = JSON.parse(resp2.responseText || "{}");
              if (resp2.status >= 200 && resp2.status < 300) resolve(parsed);
              else reject(new Error(parsed?.error?.message || `HTTP ${resp2.status}`));
            } catch {
              reject(new Error(`\u89E3\u6790\u54CD\u5E94\u5931\u8D25 (HTTP ${resp2.status})`));
            }
          },
          onerror: () => reject(new Error("\u7F51\u7EDC\u8BF7\u6C42\u88AB\u62E6\u622A\u6216\u8FDE\u63A5\u5931\u8D25")),
          ontimeout: () => reject(new Error("\u8BF7\u6C42\u5927\u6A21\u578B\u8D85\u65F6"))
        });
      });
    }
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(payload)
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data?.error?.message || `HTTP ${resp.status}`);
    }
    return data;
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
          timeout: 12e4,
          onload: (resp2) => {
            try {
              const parsed = JSON.parse(resp2.responseText || "{}");
              if (resp2.status >= 200 && resp2.status < 300) resolve(parsed);
              else reject(new Error(parsed?.error?.message || `ASR HTTP ${resp2.status}`));
            } catch {
              reject(new Error(`ASR \u54CD\u5E94\u89E3\u6790\u5931\u8D25 (${resp2.status})`));
            }
          },
          onerror: () => reject(new Error("ASR \u7F51\u7EDC\u8BF7\u6C42\u5931\u8D25"))
        });
      });
    }
    const resp = await fetch(params.endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${params.apiKey}` },
      body: fd
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.error?.message || `ASR HTTP ${resp.status}`);
    return data;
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
    const { videoId, title, author, rawSegments, isGenerated, cfg, isCancelled, onProgress } = params;
    const cues = mergeRawSegments(rawSegments, isGenerated);
    const batchSize = 26;
    const batches = [];
    for (let i = 0; i < cues.length; i += batchSize) {
      batches.push(cues.slice(i, i + batchSize));
    }
    const videoObj = {
      video_id: videoId,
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
    const { videoId, title, author, audioUrl, cfg, isCancelled, onProgress } = params;
    const asrCred = resolveAsrCredentials(cfg);
    const videoObj = {
      video_id: videoId,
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
    const resp = await fetch(audioUrl);
    if (!resp.ok) {
      throw new Error(`\u97F3\u9891\u6D41\u76F4\u62C9\u53D7\u9650 (${resp.status})`);
    }
    const rawAudioBytes = await resp.arrayBuffer();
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
    const { videoEl, videoId, title, author, cfg, onUpdate, onError } = params;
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
  function buildMarkdownContent(params) {
    const { videoData, starredIds, notes, qaHistory } = params;
    const ytUrl = `https://www.youtube.com/watch?v=${videoData.video_id}`;
    const lines = [
      `# ${videoData.title}`,
      "",
      `- **\u89C6\u9891\u94FE\u63A5**\uFF1A[${ytUrl}](${ytUrl})`
    ];
    if (videoData.domain) lines.push(`- **\u4E3B\u9898\u9886\u57DF**\uFF1A${videoData.domain}`);
    lines.push(`- **\u6574\u7406\u65E5\u671F**\uFF1A${(/* @__PURE__ */ new Date()).toISOString().slice(0, 16).replace("T", " ")}`, "");
    if (videoData.chapters.length > 0) {
      lines.push("## \u7AE0\u8282\u5BFC\u89C8", "");
      for (const ch of videoData.chapters) {
        const ts = formatTimestamp(ch.start);
        lines.push(`- **[${ts}](${ytUrl}&t=${ch.start}s) ${ch.title}** \u2014 ${ch.summary}`);
      }
      lines.push("");
    }
    const starred = videoData.cues.filter((c) => starredIds.has(c.id));
    if (starred.length > 0) {
      lines.push("## \u91CD\u70B9\u539F\u53E5\u6458\u5F55", "");
      for (const c of starred) {
        const sec = Math.floor(c.start);
        const ts = formatTimestamp(sec);
        lines.push(`> **[${ts}](${ytUrl}&t=${sec}s)** ${c.zh || ""}`);
        if (c.en && c.en !== c.zh) lines.push(`> *${c.en}*`);
        lines.push("");
      }
    }
    if (notes.trim()) {
      lines.push("## \u968F\u5802\u7B14\u8BB0", "", notes.trim(), "");
    }
    if (qaHistory.length > 0) {
      lines.push("## \u968F\u5802\u95EE\u7B54\u8BB0\u5F55", "");
      for (const qa of qaHistory) {
        lines.push(`### Q (${qa.timestamp}): ${qa.question}`, "", qa.answer, "");
      }
    }
    const safeTitle = videoData.title.replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 75) || videoData.video_id;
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
  function openInObsidianApp(params) {
    const { noteTitle, content } = buildMarkdownContent(params);
    const queryParts = [
      `name=${encodeURIComponent(noteTitle)}`,
      `content=${encodeURIComponent(content)}`
    ];
    if (params.vaultName && params.vaultName.trim()) {
      queryParts.unshift(`vault=${encodeURIComponent(params.vaultName.trim())}`);
    }
    const uri = `obsidian://new?${queryParts.join("&")}`;
    window.open(uri, "_self");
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
    let preferFloatOverlay = false;
    let zhSize = isMobilePage() ? 16.5 : 20;
    let enSize = isMobilePage() ? 12.5 : 14;
    let starredIds = /* @__PURE__ */ new Set();
    let qaHistory = [];
    let programmaticScroll = false;
    let stopLiveAsr = null;
    const ui = {};
    function isMobilePage() {
      return location.hostname === "m.youtube.com" || window.innerWidth < 768;
    }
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
      ui.cfgBase = h("input", { className: "sf-input", type: "text", placeholder: "https://api.openai.com/v1 \u6216 https://api.deepseek.com/v1" });
      ui.cfgKey = h("input", { className: "sf-input", type: "password", placeholder: "sk-..." });
      ui.cfgModel = h("input", { className: "sf-input", type: "text", placeholder: "gpt-4o-mini / deepseek-chat" });
      ui.cfgAsrBase = h("input", { className: "sf-input", type: "text", placeholder: "https://api.groq.com/openai/v1" });
      ui.cfgAsrKey = h("input", { className: "sf-input", type: "password", placeholder: "gsk_... (\u53EF\u9009\uFF0C\u65E0\u539F\u751F\u5B57\u5E55\u8BED\u97F3\u8BC6\u522B\u4F7F\u7528)" });
      ui.cfgAsrModel = h("input", { className: "sf-input", type: "text", placeholder: "whisper-large-v3-turbo" });
      ui.cfgVault = h("input", { className: "sf-input", type: "text", placeholder: "\u53EF\u9009\uFF1A\u6307\u5B9A Obsidian \u4ED3\u5E93\u540D (\u5982 StudyNotes)" });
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
            h("div", { className: "sf-field" }, [h("label", { text: "Whisper \u6A21\u578B\u540D\u79F0" }), ui.cfgAsrModel]),
            h("div", { className: "sf-field" }, [h("label", { text: "Obsidian \u4ED3\u5E93\u540D\u79F0 (\u53EF\u9009)" }), ui.cfgVault]),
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
      const host = document.body || document.documentElement;
      if (host && !ui.settingsBackdrop.isConnected) {
        host.appendChild(ui.settingsBackdrop);
      }
      if (!ui.fab) {
        ui.fab = h(
          "button",
          {
            id: "sf-ext-fab",
            type: "button",
            title: "SubFlow \u53CC\u8BED\u4F34\u5B66\u8BBE\u7F6E / \u5B9A\u4F4D\u5B57\u5E55\u53F0",
            onClick: () => {
              const vid = getWatchVideoId();
              if (!vid) {
                openSettingsModal();
                showToast("\u{1F4A1} \u5DF2\u6253\u5F00\u914D\u7F6E\uFF0C\u70B9\u5F00\u4EFB\u610F YouTube \u89C6\u9891\u5373\u53EF\u6302\u8F7D\u53CC\u8BED\u5B57\u5E55");
                return;
              }
              ensureMounted();
              if (ui.belowStage && ui.belowStage.isConnected) {
                ui.belowStage.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }
              openSettingsModal();
            }
          },
          ["SubFlow \u2699\uFE0F"]
        );
      }
      if (host && !ui.fab.isConnected) {
        host.appendChild(ui.fab);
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
      ui.cfgVault.value = cfg.obsidianVault;
      ui.settingsBackdrop.classList.add("sf-open");
    }
    async function saveSettingsFromModal() {
      await saveSettings({
        llmBaseUrl: ui.cfgBase.value,
        llmApiKey: ui.cfgKey.value,
        llmModel: ui.cfgModel.value,
        asrBaseUrl: ui.cfgAsrBase.value,
        asrApiKey: ui.cfgAsrKey.value,
        asrModel: ui.cfgAsrModel.value,
        obsidianVault: ui.cfgVault.value
      });
      ui.settingsBackdrop.classList.remove("sf-open");
      showToast("\u2705 \u8BBE\u7F6E\u5DF2\u4FDD\u5B58\u5728\u672C\u5730\u6D4F\u89C8\u5668");
    }
    function ensureMounted() {
      buildUI();
      const host = document.body || document.documentElement;
      if (host) {
        if (ui.settingsBackdrop && !ui.settingsBackdrop.isConnected) host.appendChild(ui.settingsBackdrop);
        if (ui.fab && !ui.fab.isConnected) host.appendChild(ui.fab);
      }
      const mobile = isMobilePage();
      const onWatch = Boolean(getWatchVideoId());
      if (ui.fab) {
        ui.fab.style.display = mobile || !onWatch ? "inline-flex" : "none";
      }
      if (!onWatch) return;
      ui.belowStage.classList.toggle("sf-mobile", mobile);
      ui.sidebar.classList.toggle("sf-mobile", mobile);
      const moviePlayer = document.getElementById("movie_player") || document.getElementById("player-container-id") || document.getElementById("player");
      if (moviePlayer && ui.playerOverlay.parentElement !== moviePlayer) {
        moviePlayer.appendChild(ui.playerOverlay);
      }
      if (mobile) {
        const beforeAnchor = document.querySelector("ytm-slim-video-metadata-section-renderer") || document.querySelector("ytm-watch ytm-companion-slot") || document.querySelector("ytm-watch ytm-item-section-renderer") || document.querySelector("ytm-single-column-watch-next-results-renderer") || document.querySelector("ytm-watch .watch-below-the-player") || document.querySelector("#watch-below-the-player, .watch-below-the-player") || document.querySelector(".related-chips-slot-wrapper");
        const afterAnchor = document.querySelector("ytm-watch .player-size") || document.querySelector("ytm-watch .player-placeholder") || document.querySelector("#app .player-placeholder-wrapper");
        if (beforeAnchor && beforeAnchor.parentElement) {
          ui.belowStage.classList.remove("sf-mobile-fallback");
          const parent = beforeAnchor.parentElement;
          if (ui.belowStage.parentElement !== parent) {
            parent.insertBefore(ui.belowStage, beforeAnchor);
          }
          if (ui.sidebar.previousElementSibling !== ui.belowStage) {
            parent.insertBefore(ui.sidebar, ui.belowStage.nextSibling);
          }
        } else if (afterAnchor && afterAnchor.parentElement) {
          ui.belowStage.classList.remove("sf-mobile-fallback");
          const parent = afterAnchor.parentElement;
          if (ui.belowStage.previousElementSibling !== afterAnchor) {
            parent.insertBefore(ui.belowStage, afterAnchor.nextSibling);
          }
          if (ui.sidebar.previousElementSibling !== ui.belowStage) {
            parent.insertBefore(ui.sidebar, ui.belowStage.nextSibling);
          }
        } else {
          const appRoot = document.querySelector("ytm-watch") || document.getElementById("app") || document.body;
          if (appRoot && !ui.belowStage.isConnected) {
            ui.belowStage.classList.add("sf-mobile-fallback");
            appRoot.appendChild(ui.belowStage);
            appRoot.appendChild(ui.sidebar);
          }
        }
      } else {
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
      ensureMounted();
      const vid = getWatchVideoId();
      if (vid && vid !== currentVideoId) {
        onVideoChanged(vid);
        return;
      }
      if (!vid) return;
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
      const cfg = await getSettings();
      openInObsidianApp({
        videoData,
        starredIds,
        notes: ui.notesArea?.value || "",
        qaHistory,
        vaultName: cfg.obsidianVault
      });
    }
    ensureMounted();
    const initVid = getWatchVideoId();
    if (initVid) onVideoChanged(initVid);
  }

  // src/userscript_entry.ts
  function injectStyles() {
    if (document.getElementById("sf-userscript-styles")) return;
    const style = document.createElement("style");
    style.id = "sf-userscript-styles";
    style.textContent = styles_default;
    (document.head || document.documentElement).appendChild(style);
  }
  installMainWorldBridge();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      injectStyles();
      startSubFlowContentUI();
    });
  } else {
    injectStyles();
    startSubFlowContentUI();
  }
})();
