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
  const ytUrl = `https://www.youtube.com/watch?v=${videoData.video_id}`;
  const lines: string[] = [
    `# ${params.customTitle?.trim() || videoData.title}`,
    "",
    `- **视频链接**：${ytUrl}`,
    `- **导出日期**：${new Date().toISOString().slice(0, 16).replace("T", " ")}`,
    "",
  ];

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
    const ts = formatTimestamp(sec);
    const starMark = starredIds.has(c.id) ? " ⭐" : "";
    const zh = (c.zh || "").trim();
    const en = (c.en || "").trim();

    if (langMode === "zh") {
      lines.push(`**[${ts}](${ytUrl}&t=${sec}s)**${starMark} ${zh || en}`, "");
    } else if (langMode === "en") {
      lines.push(`**[${ts}](${ytUrl}&t=${sec}s)**${starMark} ${en || zh}`, "");
    } else {
      if (zh && en && zh !== en) {
        lines.push(`**[${ts}](${ytUrl}&t=${sec}s)**${starMark} ${zh}  `, en, "");
      } else {
        lines.push(`**[${ts}](${ytUrl}&t=${sec}s)**${starMark} ${zh || en}`, "");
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
  vaultName?: string;
  folderPath?: string;
  customTitle?: string;
  langMode?: TranscriptExportLang;
}): Promise<void> {
  const { noteTitle, content } = buildMarkdownContent(params);

  // Smartly separate top-level Vault name vs vault-relative subfolder path
  let vault = (params.vaultName || "").trim().replace(/^\/+|\/+$/g, "");
  let folder = (params.folderPath || "").trim().replace(/^\/+|\/+$/g, "");

  if (vault.includes("/")) {
    const [firstSeg, ...restSegs] = vault.split("/").filter(Boolean);
    vault = firstSeg || "";
    const extraFolder = restSegs.join("/");
    folder = [extraFolder, folder].filter(Boolean).join("/");
  }

  const filePath = folder ? `${folder}/${noteTitle}` : noteTitle;
  const queryParts: string[] = [];
  if (vault) {
    queryParts.push(`vault=${encodeURIComponent(vault)}`);
  }
  queryParts.push(`file=${encodeURIComponent(filePath)}`);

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
