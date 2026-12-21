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

export function buildMarkdownContent(params: {
  videoData: CachedVideoData;
  starredIds: Set<number>;
  notes: string;
  qaHistory: QARecord[];
}): { filename: string; noteTitle: string; content: string } {
  const { videoData, starredIds, notes, qaHistory } = params;
  const ytUrl = `https://www.youtube.com/watch?v=${videoData.video_id}`;
  const lines: string[] = [
    `# ${videoData.title}`,
    "",
    `- **视频链接**：[${ytUrl}](${ytUrl})`,
  ];
  if (videoData.domain) lines.push(`- **主题领域**：${videoData.domain}`);
  lines.push(`- **整理日期**：${new Date().toISOString().slice(0, 16).replace("T", " ")}`, "");

  if (videoData.chapters.length > 0) {
    lines.push("## 章节导览", "");
    for (const ch of videoData.chapters) {
      const ts = formatTimestamp(ch.start);
      lines.push(`- **[${ts}](${ytUrl}&t=${ch.start}s) ${ch.title}** — ${ch.summary}`);
    }
    lines.push("");
  }

  const starred = videoData.cues.filter((c) => starredIds.has(c.id));
  if (starred.length > 0) {
    lines.push("## 重点原句摘录", "");
    for (const c of starred) {
      const sec = Math.floor(c.start);
      const ts = formatTimestamp(sec);
      lines.push(`> **[${ts}](${ytUrl}&t=${sec}s)** ${c.zh || ""}`);
      if (c.en && c.en !== c.zh) lines.push(`> *${c.en}*`);
      lines.push("");
    }
  }

  if (notes.trim()) {
    lines.push("## 随堂笔记", "", notes.trim(), "");
  }

  if (qaHistory.length > 0) {
    lines.push("## 随堂问答记录", "");
    for (const qa of qaHistory) {
      lines.push(`### Q (${qa.timestamp}): ${qa.question}`, "", qa.answer, "");
    }
  }

  const safeTitle =
    videoData.title
      .replace(/[\\/:*?"<>|]+/g, "-")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 75) || videoData.video_id;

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
}): string {
  const { filename, content } = buildMarkdownContent(params);
  triggerBlobDownload(filename, content, "text/markdown;charset=utf-8");
  return filename;
}

export function openInObsidianApp(params: {
  videoData: CachedVideoData;
  starredIds: Set<number>;
  notes: string;
  qaHistory: QARecord[];
  vaultName?: string;
}): void {
  const { noteTitle, content } = buildMarkdownContent(params);
  const queryParts = [
    `name=${encodeURIComponent(noteTitle)}`,
    `content=${encodeURIComponent(content)}`,
  ];
  if (params.vaultName && params.vaultName.trim()) {
    queryParts.unshift(`vault=${encodeURIComponent(params.vaultName.trim())}`);
  }
  const uri = `obsidian://new?${queryParts.join("&")}`;
  window.open(uri, "_self");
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
