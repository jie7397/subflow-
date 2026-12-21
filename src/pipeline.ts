/**
 * Pure-Frontend Bilingual Subtitle Engine:
 * - Smart sentence & clause merging (`mergeRawSegments`)
 * - Automatic domain & glossary inference (`inferDomainAndGlossary`)
 * - Concurrent batch LLM translation with progressive streaming callbacks
 * - Lecture chapter extraction & Context-window AI Tutor
 */
import { saveCachedVideo } from "./storage";
import { httpPostJson } from "./transport";
import {
  CachedVideoData,
  ChapterItem,
  RawSegment,
  SubFlowSettings,
  SubtitleCue,
} from "./types";

const TERMINAL_PUNCT_RE = /[.?!。？！]["')\]]*$/;
const CLAUSE_PUNCT_RE = /[,;:—\-，；：]["')\]]*$/;
const INDEX_LINE_RE = /^\s*\[(\d+)\]\s*(.+?)\s*$/;

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
}

export function formatTimestamp(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds || 0));
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const mStr = String(mm).padStart(2, "0");
  const sStr = String(ss).padStart(2, "0");
  return hh > 0 ? `${hh}:${mStr}:${sStr}` : `${mStr}:${sStr}`;
}

export function mergeRawSegments(raw: RawSegment[], isGenerated = false): SubtitleCue[] {
  if (!raw.length) return [];

  const norm: Array<{ start: number; end: number; text: string }> = [];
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
      text: txt,
    });
  }

  const cues: SubtitleCue[] = [];
  let bufTexts: string[] = [];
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
        zh: "",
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
      const nextGap = i + 1 < norm.length ? norm[i + 1].start - seg.end : 9.0;
      if ((curLen >= 85 && nextGap >= 0.25) || curLen >= 115 || curDur >= 6.0) {
        flush();
      }
    }
  }

  flush();
  return cues;
}

async function callChatLlm(
  cfg: SubFlowSettings,
  messages: Array<{ role: string; content: string }>,
  temperature = 0.15,
  disableThinking = true
): Promise<string> {
  if (!cfg.llmApiKey.trim()) {
    throw new Error("请先点击右上角 ⚙️ 填入大模型 API Key（支持硅基流动 / DeepSeek / OpenAI / Gemini 等接口）");
  }
  const payload: Record<string, unknown> = {
    model: cfg.llmModel.trim() || "deepseek-ai/DeepSeek-V4.1-Flash",
    messages,
    temperature,
  };
  if (disableThinking && /siliconflow\.(cn|com)/i.test(cfg.llmBaseUrl)) {
    payload.enable_thinking = false;
  }
  const res = await httpPostJson<ChatCompletionResponse>(
    `${cfg.llmBaseUrl}/chat/completions`,
    { Authorization: `Bearer ${cfg.llmApiKey.trim()}` },
    payload
  );
  return res.choices?.[0]?.message?.content?.trim() || "";
}

export async function inferDomainAndGlossary(
  cfg: SubFlowSettings,
  title: string,
  sampleCues: SubtitleCue[]
): Promise<{ domain: string; glossary: string }> {
  const sample = sampleCues
    .slice(0, 22)
    .map((c) => c.en)
    .join("\n")
    .slice(0, 1600);
  if (!sample) return { domain: "通用视频", glossary: "" };

  try {
    const content = await callChatLlm(
      cfg,
      [
        {
          role: "user",
          content:
            `视频标题：${title}\n开头字幕：\n${sample}\n\n` +
            `请识别该视频所属学科/领域，并提取 5~15 个应保留英文原词或使用标准译名的专业术语/人名。` +
            `严格只输出单行 JSON：{"domain": "简短领域名(如 大模型与系统 / 量化金融 / 科技访谈)", "glossary": "术语1, 术语2"}`,
        },
      ],
      0.1
    );
    const match = content.match(/\{[\s\S]*\}/);
    if (match) {
      const obj = JSON.parse(match[0]);
      return {
        domain: String(obj.domain || "通用视频").slice(0, 24),
        glossary: String(obj.glossary || "").slice(0, 350),
      };
    }
  } catch {
    // fallback silently
  }
  return { domain: "通用视频", glossary: "" };
}

export function buildTranslatePrompt(domain: string, glossary: string): string {
  const gLine = glossary ? `\n- 本视频核心术语与人名参考：${glossary}` : "";
  return (
    `你是「${domain}」领域的专业双语视频字幕译者。请将输入的字幕逐条翻译为自然、准确、精炼的简体中文。\n\n` +
    `严格遵守以下规则：\n` +
    `1. 输入格式为多行 \`[序号] 原文\`。必须严格按相同序号逐行输出 \`[序号] 中文翻译\`，不得合并、遗漏或更改序号，不输出任何多余说明。\n` +
    `2. 结合相邻行上下文理解整句逻辑，保证相邻两条中文字幕衔接顺畅。\n` +
    `3. 行业通用英文技术缩写（如 Token, BPE, Transformer, KV Cache, FLOPs 等）和人名请保留原词或采用最地道表达，避免生硬直译。${gLine}\n` +
    `4. 适当去掉无意义的口语填充词（如 Um, Uh, You know）。`
  );
}

export async function translateCueBatch(
  cfg: SubFlowSettings,
  batch: SubtitleCue[],
  systemPrompt: string
): Promise<void> {
  let pending = [...batch];
  for (let attempt = 0; attempt < 3 && pending.length > 0; attempt++) {
    try {
      const userLines = pending.map((c) => `[${c.id}] ${c.en}`).join("\n");
      const out = await callChatLlm(
        cfg,
        [
          { role: "system", content: systemPrompt },
          { role: "user", content: userLines },
        ],
        0.15
      );
      const parsed = new Map<number, string>();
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
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
}

export async function generateChapters(
  cfg: SubFlowSettings,
  cues: SubtitleCue[],
  title: string,
  domain: string
): Promise<ChapterItem[]> {
  if (cues.length < 4) return [];
  const step = Math.max(1, Math.floor(cues.length / 60));
  const sampled: string[] = [];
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
          content:
            `视频标题：${title}（领域：${domain}）\n\n` +
            `时间轴抽样字幕：\n${sampled.join("\n")}\n\n` +
            `请将全片划分为 5~12 个章节，严格只输出 JSON 数组：` +
            `[{"start": 起始秒数整数, "title": "简明中文标题", "summary": "一句话概括核心要点"}]`,
        },
      ],
      0.2
    );
    const cleaned = raw.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    const m = cleaned.match(/\[[\s\S]*\]/);
    if (m) {
      const arr = JSON.parse(m[0]);
      if (Array.isArray(arr)) {
        return arr
          .filter((x) => x && x.title)
          .map((x) => ({
            start: Math.max(0, Math.floor(Number(x.start) || 0)),
            title: String(x.title).trim(),
            summary: String(x.summary || "").trim(),
          }));
      }
    }
  } catch {
    // ignore optional chapter failure
  }
  return [];
}

export async function runCaptionTranslationPipeline(params: {
  videoId: string;
  sourceUrl?: string;
  title: string;
  author: string;
  rawSegments: RawSegment[];
  isGenerated: boolean;
  cfg: SubFlowSettings;
  isCancelled?: () => boolean;
  onProgress: (data: CachedVideoData, doneBatches: number, totalBatches: number) => void;
}): Promise<CachedVideoData> {
  const { videoId, sourceUrl, title, author, rawSegments, isGenerated, cfg, isCancelled, onProgress } = params;
  const cues = mergeRawSegments(rawSegments, isGenerated);
  const batchSize = 26;
  const batches: SubtitleCue[][] = [];
  for (let i = 0; i < cues.length; i += batchSize) {
    batches.push(cues.slice(i, i + batchSize));
  }

  const videoObj: CachedVideoData = {
    video_id: videoId,
    source_url: sourceUrl,
    title: title || videoId,
    author,
    domain: "识别领域中...",
    source: "captions",
    duration: cues.length ? cues[cues.length - 1].end : 0,
    cue_count: cues.length,
    updated_at: Date.now(),
    chapters: [],
    cues,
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

export async function askContextTutor(params: {
  videoData: CachedVideoData;
  currentTime: number;
  question: string;
  cfg: SubFlowSettings;
}): Promise<{ timestamp: string; answer: string }> {
  const { videoData, currentTime, question, cfg } = params;
  const windowCues = videoData.cues.filter(
    (c) => c.start >= currentTime - 80 && c.start <= currentTime + 60
  );
  const ctxText = windowCues
    .map((c) => `[${formatTimestamp(c.start)}] 原文: ${c.en}\n         译文: ${c.zh || ""}`)
    .join("\n");

  const answer = await callChatLlm(
    cfg,
    [
      {
        role: "system",
        content:
          `你是「${videoData.domain || "专业课程"}」领域的随堂伴学助教。` +
          `请结合当前视频播放时间点前后的双语字幕上下文，用清晰、平实的中文直接回答用户问题，必要时补充公式、原理或直观例子。`,
      },
      {
        role: "user",
        content:
          `视频：${videoData.title}\n当前时间：${formatTimestamp(currentTime)}\n\n` +
          `【前后字幕上下文】：\n${ctxText}\n\n【问题】：${question}`,
      },
    ],
    0.3,
    false
  );

  return { timestamp: formatTimestamp(currentTime), answer };
}
