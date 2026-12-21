/**
 * Multi-Platform & Universal HTML5 `<video>` Media Probe:
 * Specialized extractors for:
 * - Coursera (`www.coursera.org`): `<track>` WebVTT, Video.js `textTracks`, & intercepted `subtitleAssetProxy` VTTs
 * - X / Twitter (`x.com` / `twitter.com`): Tweet context (`statusId`, author, tweet text), HLS `.m3u8` native WebVTT,
 *   GraphQL low-bitrate `.mp4` variant, & HLS fMP4 audio-only playlist (`init.mp4 + *.m4s`)
 * - Bilibili (`www.bilibili.com`): official `/x/player/wbi/v2` CC / AI JSON subtitles
 * - Any HTML5 `<video>` across the web: `<track>`, `video.textTracks`, intercepted `.vtt`/`.srt`, HLS `.m3u8`, or direct `.mp4`
 */
import { httpGetText } from "./transport";
import { ExtractedPageMedia, RawSegment } from "./types";
import { inspectHlsMasterPlaylist, parseVttOrSrt } from "./vtt_hls";

interface MainBridgeGenericPayload {
  vttUrls: string[];
  m3u8Urls: string[];
  xMp4Url: string | null;
  xM3u8Url: string | null;
}

function shortHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function queryGenericBridge(tweetId: string | null, mediaId: string | null): Promise<MainBridgeGenericPayload> {
  return new Promise((resolve) => {
    const reqId = `sfg_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const timer = window.setTimeout(() => {
      window.removeEventListener("message", onMsg);
      resolve({ vttUrls: [], m3u8Urls: [], xMp4Url: null, xM3u8Url: null });
    }, 1800);

    function onMsg(ev: MessageEvent) {
      if (!ev.data || ev.data.source !== "SUBFLOW_GENERIC_PROBE_RES" || ev.data.reqId !== reqId) return;
      clearTimeout(timer);
      window.removeEventListener("message", onMsg);
      resolve(
        ev.data.ok && ev.data.payload
          ? (ev.data.payload as MainBridgeGenericPayload)
          : { vttUrls: [], m3u8Urls: [], xMp4Url: null, xM3u8Url: null }
      );
    }

    window.addEventListener("message", onMsg);
    window.postMessage({ source: "SUBFLOW_GENERIC_PROBE_REQ", reqId, tweetId, mediaId }, "*");
  });
}

export interface VideoContextMeta {
  videoId: string;
  title: string;
  author: string;
  sourceUrl: string;
  tweetId: string | null;
  mediaId: string | null;
}

/** Identify stable cache ID, human-readable title, author, and source link for any `<video>` element. */
export function resolveVideoContextMeta(videoEl: HTMLVideoElement): VideoContextMeta {
  const host = location.hostname.toLowerCase();
  const isX = /(^|\.)(x|twitter)\.com$/i.test(host);
  const isCoursera = /(^|\.)coursera\.org$/i.test(host);
  const isBilibili = /(^|\.)bilibili\.com$/i.test(host);

  const poster = videoEl.getAttribute("poster") || "";
  const posterMediaMatch = poster.match(/(?:amplify_video|ext_tw_video|tweet_video)(?:_thumb)?\/(\d{8,})/);
  const mediaId = posterMediaMatch ? posterMediaMatch[1] : null;

  if (isX) {
    const article = videoEl.closest('article[data-testid="tweet"]') || videoEl.closest("article");
    let tweetId: string | null = null;
    const urlMatch = location.pathname.match(/\/status\/(\d{10,})/);
    if (article) {
      const statusAnchors = Array.from(article.querySelectorAll<HTMLAnchorElement>('a[href*="/status/"]'));
      for (const a of statusAnchors) {
        const m = a.href.match(/\/status\/(\d{10,})/);
        if (m) {
          tweetId = m[1];
          break;
        }
      }
    }
    if (!tweetId && urlMatch) tweetId = urlMatch[1];

    const tweetText =
      article?.querySelector('[data-testid="tweetText"]')?.textContent?.replace(/\s+/g, " ").trim() || "";
    const authorText =
      article?.querySelector('[data-testid="User-Name"]')?.textContent?.replace(/\s+/g, " ").trim() || "X / Twitter";
    const cleanTitle = tweetText
      ? `X - ${tweetText.slice(0, 56)}`
      : document.title.replace(/\s*\/\s*X$/i, "").trim() || `X Video ${tweetId || mediaId || ""}`;
    const sourceUrl = tweetId ? `https://x.com/i/status/${tweetId}` : location.href;
    const videoId = `x_${tweetId || mediaId || shortHash(poster || location.href)}`;
    return { videoId, title: cleanTitle, author: authorText, sourceUrl, tweetId, mediaId };
  }

  if (isCoursera) {
    const h1 =
      document.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim() ||
      document.title.replace(/\s*\|\s*Coursera$/i, "").trim();
    const courseName =
      document.querySelector('[data-e2e="course-name"], a[href*="/learn/"]')?.textContent?.replace(/\s+/g, " ").trim() ||
      "Coursera";
    const slugMatch = location.pathname.match(/\/lecture\/([^/]+)/);
    const videoId = slugMatch
      ? `coursera_${slugMatch[1]}`
      : `coursera_${shortHash(location.pathname)}`;
    return {
      videoId,
      title: h1 || "Coursera Lecture",
      author: courseName,
      sourceUrl: location.href.split("#")[0],
      tweetId: null,
      mediaId: null,
    };
  }

  if (isBilibili) {
    const bvMatch = location.pathname.match(/\/(BV[a-zA-Z0-9]+)/);
    const pParam = new URLSearchParams(location.search).get("p") || "1";
    const title =
      document.querySelector("h1.video-title, .video-title")?.textContent?.trim() ||
      document.title.replace(/_哔哩哔哩_bilibili$/i, "").trim();
    const author = document.querySelector(".up-name")?.textContent?.trim() || "Bilibili";
    const videoId = bvMatch ? `bili_${bvMatch[1]}_p${pParam}` : `bili_${shortHash(location.href)}`;
    return { videoId, title, author, sourceUrl: location.href, tweetId: null, mediaId: null };
  }

  const rawSrc = videoEl.currentSrc || videoEl.src || "";
  const idSeed = rawSrc && !rawSrc.startsWith("blob:") ? rawSrc.split("?")[0] : location.origin + location.pathname;
  const h1 = document.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim() || "";
  const title = h1 || document.title.trim() || location.hostname;
  return {
    videoId: `web_${shortHash(idSeed)}`,
    title,
    author: location.hostname,
    sourceUrl: location.href,
    tweetId: null,
    mediaId,
  };
}

/** Read cues from HTML5 `<track>` tags and `video.textTracks` (used by Coursera Video.js, edX, Plyr, etc.). */
async function extractHtml5TextTracks(videoEl: HTMLVideoElement): Promise<RawSegment[]> {
  // 1) Explicit <track src="..."> DOM elements
  const trackEls = Array.from(videoEl.querySelectorAll("track")).filter((t) => {
    const kind = (t.kind || "subtitles").toLowerCase();
    return (kind === "subtitles" || kind === "captions") && Boolean(t.src);
  });

  if (trackEls.length > 0) {
    const sorted = [...trackEls].sort((a, b) => {
      const aEn = /^en/i.test(a.srclang || a.label || "") ? 0 : 1;
      const bEn = /^en/i.test(b.srclang || b.label || "") ? 0 : 1;
      return aEn - bEn;
    });
    for (const tr of sorted.slice(0, 3)) {
      try {
        const vttText = await httpGetText(tr.src);
        const segs = parseVttOrSrt(vttText);
        if (segs.length > 0) return segs;
      } catch {
        // try next track
      }
    }
  }

  // 2) Live `video.textTracks` (e.g. Coursera / HLS.js / Video.js programmatic tracks)
  const textTracks = videoEl.textTracks ? Array.from(videoEl.textTracks) : [];
  const candidateTracks = textTracks.filter(
    (t) => t.kind === "subtitles" || t.kind === "captions"
  );
  if (candidateTracks.length > 0) {
    const chosen =
      candidateTracks.find((t) => /^en/i.test(t.language || t.label || "")) ||
      candidateTracks[0];
    const prevMode = chosen.mode;
    try {
      if (chosen.mode === "disabled") {
        chosen.mode = "hidden";
      }
      for (let w = 0; w < 10; w++) {
        if (chosen.cues && chosen.cues.length > 0) break;
        await new Promise((r) => setTimeout(r, 100));
      }
      if (chosen.cues && chosen.cues.length > 0) {
        const out: RawSegment[] = [];
        for (let i = 0; i < chosen.cues.length; i++) {
          const cue = chosen.cues[i] as VTTCue;
          const txt = String(cue.text || "")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim();
          if (!txt) continue;
          const st = Number(cue.startTime) || 0;
          const ed = Number(cue.endTime) || st + 2.5;
          out.push({ text: txt, start: st, duration: Math.max(0.4, ed - st) });
        }
        if (out.length > 0) return out;
      }
    } finally {
      try {
        if (prevMode === "disabled") chosen.mode = "disabled";
      } catch {
        // ignore
      }
    }
  }

  return [];
}

async function tryBilibiliSubtitles(): Promise<RawSegment[]> {
  if (!/(^|\.)bilibili\.com$/i.test(location.hostname)) return [];
  const bvMatch = location.pathname.match(/\/(BV[a-zA-Z0-9]+)/);
  if (!bvMatch) return [];
  try {
    const pNum = Math.max(1, Number(new URLSearchParams(location.search).get("p") || "1"));
    const viewTxt = await httpGetText(
      `https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bvMatch[1])}`
    );
    const viewJson = JSON.parse(viewTxt);
    const aid = viewJson?.data?.aid;
    const pages: any[] = viewJson?.data?.pages || [];
    const cid = pages[pNum - 1]?.cid || viewJson?.data?.cid;
    if (!aid || !cid) return [];

    const playerTxt = await httpGetText(
      `https://api.bilibili.com/x/player/wbi/v2?aid=${aid}&cid=${cid}`
    );
    const playerJson = JSON.parse(playerTxt);
    const subs: any[] = playerJson?.data?.subtitle?.subtitles || [];
    if (!subs.length) return [];
    const chosen = subs.find((s) => /en/i.test(s.lan || "")) || subs[0];
    let subUrl = String(chosen?.subtitle_url || "");
    if (!subUrl) return [];
    if (subUrl.startsWith("//")) subUrl = "https:" + subUrl;
    const subBody = JSON.parse(await httpGetText(subUrl));
    const bodyArr: any[] = subBody?.body || [];
    return bodyArr
      .filter((item) => item && item.content)
      .map((item) => {
        const st = Number(item.from) || 0;
        const ed = Number(item.to) || st + 2.5;
        return {
          text: String(item.content).trim(),
          start: st,
          duration: Math.max(0.4, ed - st),
        };
      });
  } catch {
    return [];
  }
}

/**
 * Probe captions and downloadable audio streams for any non-YouTube `<video>` element.
 */
export async function probeUniversalVideoMedia(videoEl: HTMLVideoElement): Promise<ExtractedPageMedia & { videoId: string }> {
  const meta = resolveVideoContextMeta(videoEl);

  // 1) HTML5 <track> / Video.js textTracks (Coursera primary path!)
  const domTrackSegs = await extractHtml5TextTracks(videoEl);
  if (domTrackSegs.length > 0) {
    const hasPunct = domTrackSegs.slice(0, 30).filter((s) => /[.?!]/.test(s.text)).length >= 3;
    return {
      videoId: meta.videoId,
      source_url: meta.sourceUrl,
      title: meta.title,
      author: meta.author,
      is_generated: !hasPunct,
      raw_transcript: domTrackSegs,
    };
  }

  // 2) Bilibili official CC/AI subtitle API
  const biliSegs = await tryBilibiliSubtitles();
  if (biliSegs.length > 0) {
    return {
      videoId: meta.videoId,
      source_url: meta.sourceUrl,
      title: meta.title,
      author: meta.author,
      is_generated: false,
      raw_transcript: biliSegs,
    };
  }

  // 3) Query MAIN-world bridge for intercepted .vtt/.srt, HLS .m3u8, and X/Twitter video_info variants
  const bridgeInfo = await queryGenericBridge(meta.tweetId, meta.mediaId);

  // 3a) Try intercepted .vtt / .srt URLs (e.g. Coursera subtitleAssetProxy, Vimeo VTT)
  for (const vttUrl of bridgeInfo.vttUrls.slice(-4).reverse()) {
    try {
      const txt = await httpGetText(vttUrl);
      const segs = parseVttOrSrt(txt);
      if (segs.length > 0) {
        const hasPunct = segs.slice(0, 30).filter((s) => /[.?!]/.test(s.text)).length >= 3;
        return {
          videoId: meta.videoId,
          source_url: meta.sourceUrl,
          title: meta.title,
          author: meta.author,
          is_generated: !hasPunct,
          raw_transcript: segs,
        };
      }
    } catch {
      // continue
    }
  }

  // 3b) Inspect HLS (.m3u8) Master Playlist (X/Twitter HLS WebVTT captions & fMP4 audio-only stream!)
  const candidateM3u8s: string[] = [];
  if (bridgeInfo.xM3u8Url) candidateM3u8s.push(bridgeInfo.xM3u8Url);
  const rawSrc = videoEl.currentSrc || videoEl.src || "";
  if (/\.m3u8(\?|$)/i.test(rawSrc)) candidateM3u8s.push(rawSrc);
  for (const u of bridgeInfo.m3u8Urls.slice(-4).reverse()) {
    if (!candidateM3u8s.includes(u)) {
      if (!meta.mediaId || u.includes(meta.mediaId)) {
        candidateM3u8s.push(u);
      }
    }
  }

  let hlsAudioPlaylistUrl: string | null = null;
  for (const m3u8 of candidateM3u8s) {
    try {
      const hlsInfo = await inspectHlsMasterPlaylist(m3u8);
      if (hlsInfo.subtitles.length > 0) {
        const hasPunct = hlsInfo.subtitles.slice(0, 30).filter((s) => /[.?!]/.test(s.text)).length >= 3;
        return {
          videoId: meta.videoId,
          source_url: meta.sourceUrl,
          title: meta.title,
          author: meta.author,
          is_generated: !hasPunct,
          raw_transcript: hlsInfo.subtitles,
          audio_stream_url: bridgeInfo.xMp4Url || hlsInfo.audioPlaylistUrl,
        };
      }
      if (!hlsAudioPlaylistUrl && hlsInfo.audioPlaylistUrl) {
        hlsAudioPlaylistUrl = hlsInfo.audioPlaylistUrl;
      }
    } catch {
      // continue
    }
  }

  // 4) No native captions found -> return best downloadable audio stream URL (X low-bitrate MP4, HLS fMP4 audio, or direct MP4 src)
  const directVideoSrc =
    rawSrc && /^https?:\/\//i.test(rawSrc) ? rawSrc : null;
  const bestAudioStreamUrl = bridgeInfo.xMp4Url || hlsAudioPlaylistUrl || directVideoSrc || null;

  return {
    videoId: meta.videoId,
    source_url: meta.sourceUrl,
    title: meta.title,
    author: meta.author,
    no_captions: true,
    is_generated: false,
    raw_transcript: [],
    audio_stream_url: bestAudioStreamUrl,
  };
}
