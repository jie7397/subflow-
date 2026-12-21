/**
 * Pure-Browser Speech Recognition (ASR) for Captionless Videos (Zero Python / Zero FFmpeg):
 * 1) Direct Audio Slice Mode: decodes audio stream via Web Audio API, slices into 4-minute
 *    12kHz mono 16-bit PCM WAV chunks (~5.7 MB each), and pipelines Whisper API + LLM translation.
 * 2) Live Element Capture Mode: if direct stream fetch is unavailable (e.g. SABR), captures live
 *    audio directly from `<video>.captureStream()` via `MediaRecorder` in 18s intervals as you watch.
 */
import {
  buildTranslatePrompt,
  generateChapters,
  inferDomainAndGlossary,
  mergeRawSegments,
  translateCueBatch,
} from "./pipeline";
import { saveCachedVideo } from "./storage";
import { httpGetBinary, httpPostAudioWhisper } from "./transport";
import { CachedVideoData, RawSegment, SubFlowSettings } from "./types";
import { downloadHlsAudioPlaylistBuffer } from "./vtt_hls";

function resolveAsrCredentials(cfg: SubFlowSettings): { endpoint: string; apiKey: string; model: string } {
  const hasDedicatedAsrKey = Boolean(cfg.asrApiKey.trim());
  const reuseLlmForSiliconFlow =
    !hasDedicatedAsrKey && /siliconflow\.(cn|com)/i.test(cfg.llmBaseUrl);
  const apiKey = cfg.asrApiKey.trim() || cfg.llmApiKey.trim();
  const base = (
    hasDedicatedAsrKey
      ? cfg.asrBaseUrl
      : reuseLlmForSiliconFlow
        ? cfg.llmBaseUrl
        : cfg.asrBaseUrl || cfg.llmBaseUrl
  )
    .trim()
    .replace(/\/+$/, "");
  const defaultAsrModel = /siliconflow\.(cn|com)/i.test(base)
    ? "FunAudioLLM/SenseVoiceSmall"
    : "whisper-large-v3-turbo";
  const model =
    reuseLlmForSiliconFlow && cfg.asrModel.trim() === "whisper-large-v3-turbo"
      ? "FunAudioLLM/SenseVoiceSmall"
      : cfg.asrModel.trim() || defaultAsrModel;
  if (!apiKey) {
    throw new Error(
      "该视频无原生字幕，请点击右上角 ⚙️ 配置语音识别 API Key（支持硅基流动 SenseVoiceSmall / Groq Whisper / OpenAI）"
    );
  }
  return {
    endpoint: `${base}/audio/transcriptions`,
    apiKey,
    model,
  };
}

/** Proportionally distribute plain ASR text across [offsetSec, offsetSec + sliceDur] when model omits segment timestamps. */
function splitPlainTextIntoSegments(text: string, offsetSec: number, sliceDur: number): RawSegment[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const parts = clean
    .split(/(?<=[.?!。？！;；])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!parts.length) return [{ text: clean, start: offsetSec, duration: Math.max(1, sliceDur) }];
  const totalChars = Math.max(
    1,
    parts.reduce((acc, s) => acc + s.length, 0)
  );
  let cursor = offsetSec;
  return parts.map((p) => {
    const dur = Math.max(0.8, (p.length / totalChars) * sliceDur);
    const seg: RawSegment = { text: p, start: cursor, duration: dur };
    cursor += dur;
    return seg;
  });
}

/** Encode a slice of Float32 mono audio samples into a compact 16-bit PCM WAV ArrayBuffer. */
function encodeMonoWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return buffer;
}

/** Downsample an AudioBuffer to 12kHz mono Float32Array using OfflineAudioContext. */
async function resampleToMono12k(audioBuffer: AudioBuffer): Promise<Float32Array> {
  const targetRate = 12000;
  const targetLength = Math.ceil(audioBuffer.duration * targetRate);
  const offline = new OfflineAudioContext(1, targetLength, targetRate);
  const src = offline.createBufferSource();
  src.buffer = audioBuffer;
  src.connect(offline.destination);
  src.start(0);
  const rendered = await offline.startRendering();
  return rendered.getChannelData(0);
}

export async function runDirectAudioAsrPipeline(params: {
  videoId: string;
  sourceUrl?: string;
  title: string;
  author: string;
  audioUrl: string;
  isHlsAudioPlaylist?: boolean;
  cfg: SubFlowSettings;
  isCancelled?: () => boolean;
  onProgress: (data: CachedVideoData, done: number, total: number, stage: string) => void;
}): Promise<CachedVideoData> {
  const { videoId, sourceUrl, title, author, audioUrl, isHlsAudioPlaylist, cfg, isCancelled, onProgress } = params;
  const asrCred = resolveAsrCredentials(cfg);

  const videoObj: CachedVideoData = {
    video_id: videoId,
    source_url: sourceUrl,
    title: title || videoId,
    author,
    domain: "语音识别中",
    source: "asr",
    duration: 0,
    cue_count: 0,
    updated_at: Date.now(),
    chapters: [],
    cues: [],
  };

  onProgress(videoObj, 0, 1, "downloading_audio");
  const rawAudioBytes =
    isHlsAudioPlaylist || /\.m3u8(\?|$)/i.test(audioUrl)
      ? await downloadHlsAudioPlaylistBuffer(audioUrl)
      : await httpGetBinary(audioUrl);

  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const actx = new AudioCtx();
  let decoded: AudioBuffer;
  try {
    decoded = await actx.decodeAudioData(rawAudioBytes.slice(0));
  } finally {
    await actx.close().catch(() => {});
  }

  const monoSamples = await resampleToMono12k(decoded);
  const sampleRate = 12000;
  const isNonSegmentAsr = /siliconflow\.(cn|com)/i.test(asrCred.endpoint);
  const chunkSec = isNonSegmentAsr ? 30 : 240; // 30s slices for non-timestamped ASR (SenseVoice/Qwen-ASR), 4m for Whisper
  const samplesPerChunk = chunkSec * sampleRate;
  const totalChunks = Math.max(1, Math.ceil(monoSamples.length / samplesPerChunk));

  let sysPrompt: string | null = null;
  const translationTasks: Promise<void>[] = [];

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
      filename: `chunk_${idx}.wav`,
    });

    const lang = String(wRes.language || (/[\u4e00-\u9fff]/.test(String(wRes.text || "")) ? "zh" : "en"));
    const rawSegs: RawSegment[] = [];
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

    // Pipeline LLM translation concurrently while next audio slice runs Whisper!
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

/**
 * Fallback Live Stream Capture ASR when direct audio URL is blocked (e.g. YouTube SABR):
 * Captures live audio directly from the playing `<video>` element in 16s slices!
 */
export function startLiveElementAsr(params: {
  videoEl: HTMLVideoElement;
  videoId: string;
  sourceUrl?: string;
  title: string;
  author: string;
  cfg: SubFlowSettings;
  onUpdate: (data: CachedVideoData) => void;
  onError: (msg: string) => void;
}): () => void {
  const { videoEl, videoId, sourceUrl, title, author, cfg, onUpdate, onError } = params;
  let stopped = false;
  let recorder: MediaRecorder | null = null;
  let sliceTimer: number | null = null;

  (async () => {
    try {
      const asrCred = resolveAsrCredentials(cfg);
      const captureFn =
        (videoEl as unknown as { captureStream?: () => MediaStream; mozCaptureStream?: () => MediaStream })
          .captureStream ||
        (videoEl as unknown as { mozCaptureStream?: () => MediaStream }).mozCaptureStream;
      if (!captureFn) {
        throw new Error("当前浏览器不支持直接捕获视频流音频，请在电脑 Chrome/Edge 中使用无字幕实时听写");
      }

      const fullStream = captureFn.call(videoEl);
      const audioTracks = fullStream.getAudioTracks();
      if (!audioTracks.length) {
        throw new Error("未检测到音轨，请先取消视频静音并点击播放");
      }
      const audioStream = new MediaStream(audioTracks);
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/mp4";

      const videoObj: CachedVideoData = {
        video_id: videoId,
        source_url: sourceUrl,
        title: title || videoId,
        author,
        domain: "实时听写同传",
        source: "asr",
        duration: videoEl.duration || 0,
        cue_count: 0,
        updated_at: Date.now(),
        chapters: [],
        cues: [],
      };
      const sysPrompt = buildTranslatePrompt("专业视频", "");

      const recordOneSlice = () => {
        if (stopped) return;
        if (videoEl.paused) {
          sliceTimer = window.setTimeout(recordOneSlice, 800);
          return;
        }
        const sliceStartVideoTime = videoEl.currentTime;
        recorder = new MediaRecorder(audioStream, { mimeType });
        const chunks: BlobPart[] = [];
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
              filename: `live.${ext}`,
            });
            const segs: RawSegment[] = [];
            if (wRes.segments && wRes.segments.length) {
              for (const s of wRes.segments) {
                const txt = String(s.text || "").trim();
                if (!txt) continue;
                segs.push({
                  text: txt,
                  start: sliceStartVideoTime + (Number(s.start) || 0),
                  duration: Math.max(0.5, (Number(s.end) || 2) - (Number(s.start) || 0)),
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
        }, 15000);
      };

      if (videoEl.paused) {
        await videoEl.play().catch(() => {});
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
        // ignore
      }
    }
  };
}
