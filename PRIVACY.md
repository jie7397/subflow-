# Privacy Policy for SubFlow

*Last updated: December 2026*

## Summary (中文摘要)

**SubFlow** 是一款 **100% 纯本地运行（零开发者后端服务器）** 的浏览器扩展：
1. **不收集任何个人数据**：SubFlow 没有开发者服务器，不含任何埋点、统计分析或广告代码，不会收集、上传或出售您的浏览记录、账号信息或笔记内容。
2. **密钥与缓存仅存本地**：您填写的大模型 / 语音识别 API Key 仅存储在您本人浏览器的 `chrome.storage.local` 中；翻译生成的双语字幕与学习笔记仅缓存在您本人浏览器的 `IndexedDB` 与 `localStorage` 中。
3. **直连您指定的接口**：当您主动点击“生成双语字幕”、“语音识别”或向“随堂 AI 助教”提问时，扩展会从您的浏览器直接向**您自己配置的模型服务商接口**（如硅基流动 SiliconFlow、DeepSeek、OpenAI、Google Gemini 或本地 Ollama）发送字幕文本或音频切片以完成翻译与问答。

---

## English Version (For Chrome Web Store & Edge Add-ons Review)

### 1. Data Collection & Storage
**SubFlow operates completely serverless on the client side.** We do **not** operate any backend servers, and we do **not** collect, transmit, log, or sell any personal data, browsing history, analytics, or telemetry.

- **API Keys & Preferences**: Any API key or endpoint URL you enter is stored strictly locally on your device using `chrome.storage.local`.
- **Subtitles & Study Notes**: Generated bilingual transcripts, chapters, bookmarks, and notes are cached strictly locally in your browser's `IndexedDB` and `localStorage`.

### 2. Third-Party API Requests (Bring Your Own Key)
When you explicitly trigger subtitle translation, captionless speech recognition (ASR), or AI tutor Q&A on a YouTube video (`https://www.youtube.com/*`), your browser sends the video's transcript text or sliced audio directly to the **AI API provider endpoint that you configured** (e.g., SiliconFlow, DeepSeek, OpenAI, Google Gemini, Groq, or your local `localhost` inference server). These requests are governed by the privacy policy of your chosen API provider.

### 3. Permissions Justification
- **`storage`**: Used solely to save your API endpoint configuration and UI preferences locally in your browser.
- **`host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`)**: Required because SubFlow is a Bring-Your-Own-Key (BYOK) extension allowing users to connect to any OpenAI-compatible cloud provider or local LLM/Whisper server (`localhost`) from the Manifest V3 background service worker without CORS/CSP blockage.
- **Content Scripts on `https://www.youtube.com/*`**: Used solely to read video captions/playback timestamps and render the bilingual subtitle stage and companion study sidebar on YouTube watch pages.

### 4. Contact
For questions or open-source audits, please open an issue at: https://github.com/jie7397/subflow-
