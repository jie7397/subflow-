/**
 * Universal WebVTT / SRT Subtitle Parser & HLS (.m3u8) Subtitle/Audio Assembler.
 * Powers Coursera (.vtt tracks), X/Twitter (HLS .m3u8 subtitles & fMP4 audio tracks),
 * Vimeo, edX, Udemy, and generic HTML5 video players!
 */
import { httpGetBinary, httpGetText } from "./transport";
import { RawSegment } from "./types";

function parseTimestampSec(raw: string): number {
  const clean = raw.trim().replace(",", ".");
  const parts = clean.split(":").map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return -1;
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return -1;
}

function cleanCueText(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\{[^}]*\}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Parse standard WebVTT (.vtt) or SubRip (.srt) text into deduplicated RawSegment[]. */
export function parseVttOrSrt(text: string): RawSegment[] {
  if (!text || typeof text !== "string") return [];
  const normalized = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const blocks = normalized.split(/\n{2,}/);
  const out: RawSegment[] = [];

  const arrowRe =
    /((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})/;

  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) continue;
    if (/^(WEBVTT|NOTE|STYLE|REGION)\b/i.test(lines[0])) {
      // Handle single-newline header edge case where cue follows WEBVTT header directly
      const arrowIdx = lines.findIndex((l) => arrowRe.test(l));
      if (arrowIdx === -1) continue;
      lines.splice(0, arrowIdx);
    }

    const timingLineIdx = lines.findIndex((l) => arrowRe.test(l));
    if (timingLineIdx === -1) continue;
    const m = lines[timingLineIdx].match(arrowRe);
    if (!m) continue;

    const start = parseTimestampSec(m[1]);
    const end = parseTimestampSec(m[2]);
    if (start < 0 || end < start) continue;

    const rawBody = lines.slice(timingLineIdx + 1).join(" ");
    const cleaned = cleanCueText(rawBody);
    if (!cleaned) continue;

    // Deduplicate identical consecutive or roll-up lines common in broadcast/X WebVTT
    const prev = out[out.length - 1];
    if (prev && prev.text === cleaned && Math.abs(prev.start + prev.duration - start) < 0.6) {
      prev.duration = Math.max(prev.duration, end - prev.start);
      continue;
    }

    out.push({
      text: cleaned,
      start: Math.round(start * 100) / 100,
      duration: Math.max(0.4, Math.round((end - start) * 100) / 100),
    });
  }

  return out;
}

function resolveRelativeUrl(rel: string, baseUrl: string): string {
  try {
    return new URL(rel, baseUrl).toString();
  } catch {
    return rel;
  }
}

function parseM3u8Attributes(attrList: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([A-Z0-9-]+)=(?:"([^"]*)"|([^,]*))/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(attrList)) !== null) {
    attrs[m[1].toUpperCase()] = m[2] !== undefined ? m[2] : m[3];
  }
  return attrs;
}

/**
 * Inspect an HLS (.m3u8) playlist (e.g., X/Twitter `video.twimg.com/...m3u8`, Coursera, Vimeo):
 * 1) Extracts full WebVTT subtitle segments if `#EXT-X-MEDIA:TYPE=SUBTITLES` exists!
 * 2) Returns audio-only fMP4 `.m3u8` URL if `#EXT-X-MEDIA:TYPE=AUDIO` exists!
 */
export async function inspectHlsMasterPlaylist(m3u8Url: string): Promise<{
  subtitles: RawSegment[];
  audioPlaylistUrl: string | null;
}> {
  const masterText = await httpGetText(m3u8Url);
  if (!masterText.includes("#EXTM3U")) {
    return { subtitles: [], audioPlaylistUrl: null };
  }

  const lines = masterText.split(/\r?\n/).map((l) => l.trim());
  const subTracks: Array<{ lang: string; uri: string }> = [];
  const audioTracks: Array<{ uri: string; groupId: string }> = [];

  for (const line of lines) {
    if (!line.startsWith("#EXT-X-MEDIA:")) continue;
    const attrs = parseM3u8Attributes(line.slice("#EXT-X-MEDIA:".length));
    const type = (attrs.TYPE || "").toUpperCase();
    const uri = attrs.URI ? resolveRelativeUrl(attrs.URI, m3u8Url) : "";
    if (!uri) continue;

    if (type === "SUBTITLES") {
      subTracks.push({ lang: (attrs.LANGUAGE || "").toLowerCase(), uri });
    } else if (type === "AUDIO") {
      audioTracks.push({ uri, groupId: attrs["GROUP-ID"] || "" });
    }
  }

  // Prefer English subtitle track first (so SubFlow translates EN -> ZH bilingual cleanly), else first track
  let subtitles: RawSegment[] = [];
  if (subTracks.length > 0) {
    const chosenSub =
      subTracks.find((t) => t.lang.startsWith("en")) || subTracks[0];
    try {
      subtitles = await fetchHlsSubtitlePlaylist(chosenSub.uri);
    } catch {
      subtitles = [];
    }
  }

  // Pick audio playlist if available (Twitter/X puts mp4a fMP4 audio here!)
  const audioPlaylistUrl = audioTracks.length > 0 ? audioTracks[0].uri : null;
  return { subtitles, audioPlaylistUrl };
}

async function fetchHlsSubtitlePlaylist(subM3u8Url: string): Promise<RawSegment[]> {
  const text = await httpGetText(subM3u8Url);
  // Sometimes URI points directly to a single .vtt file instead of a media playlist
  if (/^WEBVTT/i.test(text.trim())) {
    return parseVttOrSrt(text);
  }
  const segUrls = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => resolveRelativeUrl(l, subM3u8Url));

  if (!segUrls.length) return [];

  // Fetch up to 120 VTT segments concurrently (batches of 10)
  const capped = segUrls.slice(0, 120);
  const texts: string[] = new Array(capped.length).fill("");
  let cursor = 0;
  async function worker() {
    while (cursor < capped.length) {
      const idx = cursor++;
      try {
        texts[idx] = await httpGetText(capped[idx]);
      } catch {
        texts[idx] = "";
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(10, capped.length) }, () => worker()));

  const all: RawSegment[] = [];
  for (const vtt of texts) {
    for (const seg of parseVttOrSrt(vtt)) {
      const prev = all[all.length - 1];
      if (prev && prev.text === seg.text && Math.abs(prev.start - seg.start) < 0.5) continue;
      all.push(seg);
    }
  }
  all.sort((a, b) => a.start - b.start);
  return all;
}

/**
 * Download and assemble an HLS fMP4 audio-only playlist (`#EXT-X-MAP:URI="init.mp4"` + `.m4s` / `.aac` segments)
 * into a single contiguous ArrayBuffer decodable by `AudioContext.decodeAudioData()`!
 * Works directly on X/Twitter (`video.twimg.com`) captionless videos!
 */
export async function downloadHlsAudioPlaylistBuffer(
  audioM3u8Url: string,
  maxTotalBytes = 32 * 1024 * 1024
): Promise<ArrayBuffer> {
  const plText = await httpGetText(audioM3u8Url);
  if (!plText.includes("#EXTM3U")) {
    throw new Error("非标准 HLS 音频流");
  }

  let mapInitUrl: string | null = null;
  const segmentUrls: string[] = [];

  for (const rawLine of plText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("#EXT-X-MAP:")) {
      const attrs = parseM3u8Attributes(line.slice("#EXT-X-MAP:".length));
      if (attrs.URI) mapInitUrl = resolveRelativeUrl(attrs.URI, audioM3u8Url);
    } else if (!line.startsWith("#")) {
      if (/\.ts(\?|$)/i.test(line) && !mapInitUrl) {
        // Raw MPEG-TS without fMP4 init box isn't directly decoded by Web Audio API without demuxing
        throw new Error("MPEG-TS 流将切换至实时听写模式");
      }
      segmentUrls.push(resolveRelativeUrl(line, audioM3u8Url));
    }
  }

  if (!segmentUrls.length) {
    throw new Error("HLS 音频播放列表为空");
  }

  const urlsToFetch = mapInitUrl ? [mapInitUrl, ...segmentUrls] : segmentUrls;
  const buffers: ArrayBuffer[] = new Array(urlsToFetch.length);
  let totalBytes = 0;
  let cursor = 0;
  let abortedTooLarge = false;

  async function worker() {
    while (cursor < urlsToFetch.length && !abortedTooLarge) {
      const idx = cursor++;
      const buf = await httpGetBinary(urlsToFetch[idx], 8 * 1024 * 1024);
      buffers[idx] = buf;
      totalBytes += buf.byteLength;
      if (totalBytes > maxTotalBytes) {
        abortedTooLarge = true;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(6, urlsToFetch.length) }, () => worker()));
  if (abortedTooLarge) {
    throw new Error("超长 HLS 音频流自动切换为实时音频流听写");
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const b of buffers) {
    if (!b) continue;
    merged.set(new Uint8Array(b), offset);
    offset += b.byteLength;
  }
  return merged.buffer;
}
