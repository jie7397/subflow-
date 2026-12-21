export interface SubFlowSettings {
  llmBaseUrl: string;
  llmApiKey: string;
  llmModel: string;
  llmConcurrency: number;
  asrBaseUrl: string;
  asrApiKey: string;
  asrModel: string;
  obsidianVault: string;
  obsidianFolder: string;
}

export const DEFAULT_SETTINGS: SubFlowSettings = {
  llmBaseUrl: "https://api.siliconflow.cn/v1",
  llmApiKey: "",
  llmModel: "deepseek-ai/DeepSeek-V4.1-Flash",
  llmConcurrency: 8,
  asrBaseUrl: "https://api.siliconflow.cn/v1",
  asrApiKey: "",
  asrModel: "FunAudioLLM/SenseVoiceSmall",
  obsidianVault: "",
  obsidianFolder: "",
};

export interface RawSegment {
  text: string;
  start: number;
  duration: number;
}

export interface SubtitleCue {
  id: number;
  start: number;
  end: number;
  en: string;
  zh: string;
}

export interface ChapterItem {
  start: number;
  title: string;
  summary: string;
}

export interface CachedVideoData {
  video_id: string;
  source_url?: string;
  title: string;
  author: string;
  domain: string;
  source: "captions" | "asr";
  duration: number;
  cue_count: number;
  updated_at: number;
  chapters: ChapterItem[];
  cues: SubtitleCue[];
}

export interface QARecord {
  timestamp: string;
  question: string;
  answer: string;
}

export interface ExtractedPageMedia {
  title: string;
  author: string;
  source_url?: string;
  no_captions?: boolean;
  is_generated: boolean;
  raw_transcript: RawSegment[];
  audio_stream_url?: string | null;
  hls_master_url?: string | null;
  vtt_urls?: string[];
}
