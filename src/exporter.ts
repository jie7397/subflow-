/**
 * Pure-Frontend Exporters:
 * 1) `openInObsidianApp` : Launches Obsidian natively on macOS / Windows / iOS / Android via `obsidian://new`!
 * 2) `downloadMarkdown`  : Downloads `.md` file directly in browser.
 * 3) `downloadSrt`       : Downloads bilingual `.srt` subtitle file.
 */
import { formatTimestamp } from "./pipeline";
import { CachedVideoData, QARecord } from "./types";

function formatSrtTime(sec: number): string {
  const msTotal = Math.max(0, Math.round(sec * 1000));
  const hh = Math.floor(msTotal / 3_600_000);
  let rem = msTotal % 3_600_000;
  const mm = Math.floor(rem / 60_000);
  rem %= 60_000;
  const ss = Math.floor(rem / 1000);
  const ms = rem % 1000;
  return (
    `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:` +
    `${String(ss).padStart(2, "0")},${String(ms).padStart(3, "0")}`
  );
}

export function sanitizeNoteTitle(rawTitle: string, fallbackId = "note"): string {
  return (
    rawTitle
      .replace(/[\\/:*?"<>|#^\[\]]+/g, "-")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80) || fallbackId
  );
}

export type TranscriptExportLang = "both" | "zh" | "en";

function buildTimestampLink(baseUrl: string, sec: number, isYoutube: boolean): string {
  const ts = formatTimestamp(sec);
  if (isYoutube) {
    const sep = baseUrl.includes("?") ? "&" : "?";
    return `[${ts}](${baseUrl}${sep}t=${sec}s)`;
  }
  return `[${ts}](${baseUrl})`;
}

export function buildMarkdownContent(params: {
  videoData: CachedVideoData;
  starredIds: Set<number>;
  notes: string;
  qaHistory: QARecord[];
  customTitle?: string;
  langMode?: TranscriptExportLang;
}): { filename: string; noteTitle: string; content: string } {
  const { videoData, starredIds, notes, qaHistory } = params;
  const langMode: TranscriptExportLang = params.langMode || "both";
  const isYoutube =
    Boolean(videoData.source_url && videoData.source_url.includes("youtube.com")) ||
    (!videoData.source_url && /^[a-zA-Z0-9_-]{11}$/.test(videoData.video_id));
  const videoUrl =
    videoData.source_url ||
    (isYoutube ? `https://www.youtube.com/watch?v=${videoData.video_id}` : location.href);

  const lines: string[] = [
    `# ${params.customTitle?.trim() || videoData.title}`,
    "",
    `- **视频链接**：${videoUrl}`,
  ];
  if (videoData.author) {
    lines.push(`- **作者 / 来源**：${videoData.author}`);
  }
  lines.push(`- **导出日期**：${new Date().toISOString().slice(0, 16).replace("T", " ")}`, "");

  if (notes.trim()) {
    lines.push("## 随堂笔记", "", notes.trim(), "");
  }

  if (qaHistory.length > 0) {
    lines.push("## 随堂问答记录", "");
    for (const qa of qaHistory) {
      lines.push(`### Q (${qa.timestamp}): ${qa.question}`, "", qa.answer, "");
    }
  }

  lines.push("## 完整字幕", "");
  for (const c of videoData.cues) {
    const sec = Math.max(0, Math.floor(c.start));
    const tsLink = buildTimestampLink(videoUrl, sec, isYoutube);
    const starMark = starredIds.has(c.id) ? " ⭐" : "";
    const zh = (c.zh || "").trim();
    const en = (c.en || "").trim();

    if (langMode === "zh") {
      lines.push(`**${tsLink}**${starMark} ${zh || en}`, "");
    } else if (langMode === "en") {
      lines.push(`**${tsLink}**${starMark} ${en || zh}`, "");
    } else {
      if (zh && en && zh !== en) {
        lines.push(`**${tsLink}**${starMark} ${zh}  `, en, "");
      } else {
        lines.push(`**${tsLink}**${starMark} ${zh || en}`, "");
      }
    }
  }

  const safeTitle = sanitizeNoteTitle(params.customTitle?.trim() || videoData.title, videoData.video_id);

  return {
    noteTitle: safeTitle,
    filename: `${safeTitle}.md`,
    content: lines.join("\n"),
  };
}

function triggerBlobDownload(filename: string, text: string, mime: string) {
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

export function downloadMarkdownNote(params: {
  videoData: CachedVideoData;
  starredIds: Set<number>;
  notes: string;
  qaHistory: QARecord[];
  langMode?: TranscriptExportLang;
}): string {
  const { filename, content } = buildMarkdownContent(params);
  triggerBlobDownload(filename, content, "text/markdown;charset=utf-8");
  return filename;
}

export async function openInObsidianApp(params: {
  videoData: CachedVideoData;
  starredIds: Set<number>;
  notes: string;
  qaHistory: QARecord[];
  folderPath?: string;
  customTitle?: string;
  langMode?: TranscriptExportLang;
}): Promise<void> {
  const { noteTitle, content } = buildMarkdownContent(params);

  // Omit `vault=` so Obsidian always targets the user's active/last-opened vault (never triggers "Vault not found")
  const folder = (params.folderPath || "").trim().replace(/^\/+|\/+$/g, "");
  const filePath = folder ? `${folder}/${noteTitle}` : noteTitle;
  const queryParts: string[] = [`file=${encodeURIComponent(filePath)}`];

  // Copy full Markdown via Clipboard + `clipboard=true` so browser URL length limits (~2KB) never truncate long notes!
  let copiedToClipboard = false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(content);
      copiedToClipboard = true;
    }
  } catch {
    copiedToClipboard = false;
  }

  if (copiedToClipboard) {
    queryParts.push("clipboard=true");
  } else {
    queryParts.push(`content=${encodeURIComponent(content)}`);
  }

  const uri = `obsidian://new?${queryParts.join("&")}`;
  const a = document.createElement("a");
  a.href = uri;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function downloadBilingualSrt(videoData: CachedVideoData, mode: "both" | "zh" = "both"): void {
  const blocks = videoData.cues.map((c, idx) => {
    const st = formatSrtTime(c.start);
    const ed = formatSrtTime(Math.max(c.end, c.start + 0.5));
    const body =
      mode === "zh"
        ? c.zh || c.en
        : c.zh && c.zh !== c.en
        ? `${c.zh}\n${c.en}`
        : c.zh || c.en;
    return `${idx + 1}\n${st} --> ${ed}\n${body}`;
  });
  triggerBlobDownload(
    `${videoData.video_id}.${mode === "both" ? "zh-en" : "zh"}.srt`,
    blocks.join("\n\n") + "\n",
    "text/plain;charset=utf-8"
  );
}
