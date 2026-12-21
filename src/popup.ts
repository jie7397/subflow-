import { getSettings, saveSettings } from "./storage";

const el = (id: string) => document.getElementById(id) as HTMLInputElement;

(async () => {
  const cfg = await getSettings();
  el("llm-base").value = cfg.llmBaseUrl;
  el("llm-key").value = cfg.llmApiKey;
  el("llm-model").value = cfg.llmModel;
  el("asr-base").value = cfg.asrBaseUrl;
  el("asr-key").value = cfg.asrApiKey;
  el("vault").value = cfg.obsidianVault;
})();

document.getElementById("save-btn")?.addEventListener("click", async () => {
  await saveSettings({
    llmBaseUrl: el("llm-base").value,
    llmApiKey: el("llm-key").value,
    llmModel: el("llm-model").value,
    asrBaseUrl: el("asr-base").value,
    asrApiKey: el("asr-key").value,
    obsidianVault: el("vault").value,
  });
  const st = document.getElementById("status");
  if (st) st.textContent = "✅ 已保存，打开 YouTube 视频即可使用！";
});
