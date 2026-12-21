import { getSettings, saveSettings } from "./storage";

const el = (id: string) => document.getElementById(id) as HTMLInputElement;

const PRESETS: Record<string, { llmBase: string; llmModel: string; asrBase?: string; asrModel?: string }> = {
  siliconflow: {
    llmBase: "https://api.siliconflow.cn/v1",
    llmModel: "deepseek-ai/DeepSeek-V4.1-Flash",
    asrBase: "https://api.siliconflow.cn/v1",
    asrModel: "FunAudioLLM/SenseVoiceSmall",
  },
  deepseek: {
    llmBase: "https://api.deepseek.com/v1",
    llmModel: "deepseek-chat",
  },
  gemini: {
    llmBase: "https://generativelanguage.googleapis.com/v1beta/openai",
    llmModel: "gemini-4-hydrogen",
  },
  openai: {
    llmBase: "https://api.openai.com/v1",
    llmModel: "gpt-4o-mini",
    asrBase: "https://api.groq.com/openai/v1",
    asrModel: "whisper-large-v3-turbo",
  },
};

(async () => {
  const cfg = await getSettings();
  el("llm-base").value = cfg.llmBaseUrl;
  el("llm-key").value = cfg.llmApiKey;
  el("llm-model").value = cfg.llmModel;
  el("asr-base").value = cfg.asrBaseUrl;
  el("asr-key").value = cfg.asrApiKey;
  el("asr-model").value = cfg.asrModel;
  el("folder").value = cfg.obsidianFolder;
  el("vault").value = cfg.obsidianVault;
})();

document.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = PRESETS[btn.dataset.preset || ""];
    if (!p) return;
    el("llm-base").value = p.llmBase;
    el("llm-model").value = p.llmModel;
    if (p.asrBase) el("asr-base").value = p.asrBase;
    if (p.asrModel) el("asr-model").value = p.asrModel;
  });
});

document.getElementById("save-btn")?.addEventListener("click", async () => {
  await saveSettings({
    llmBaseUrl: el("llm-base").value,
    llmApiKey: el("llm-key").value,
    llmModel: el("llm-model").value,
    asrBaseUrl: el("asr-base").value,
    asrApiKey: el("asr-key").value,
    asrModel: el("asr-model").value,
    obsidianFolder: el("folder").value,
    obsidianVault: el("vault").value,
  });
  const st = document.getElementById("status");
  if (st) st.textContent = "✅ 已保存，打开 YouTube 视频即可使用！";
});
