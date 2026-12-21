# SubFlow — 纯前端 AI 双语视频伴学浏览器插件 (Chrome / Edge)

**SubFlow** 是一款专为电脑端浏览器（**Chrome / Edge / Arc / Brave**，Manifest V3）打造的 **100% 纯前端（零后端服务器）** 开源 AI 视频伴学扩展。

无需部署任何后端服务，只需填入你自己的大模型 API Key（内置 **硅基流动免 VPN 一键预设**，同时兼容 DeepSeek / OpenAI / Gemini / 本地 Ollama 等接口），即可在桌面端 YouTube（`www.youtube.com`）直接挂载专业术语精校版中英双语字幕、无字幕视频语音识别、章节导览、随堂上下文 AI 助教，并一键导入 **Obsidian**。

---

## 核心特性

- **零后端即装即用**：字幕提取、智能合句、多路并发精翻与 `IndexedDB` 永久缓存全部在本地浏览器完成，看过的视频再次打开 **0 秒直出**。
- **桌面端无遮挡伴学布局**：
  - **视频正下方专属双语字幕台**：支持默认模式与剧场模式（Theater Mode），绝不遮挡技术课程 PPT 底部的公式与代码；进入全屏播放时自动切换为画面内毛玻璃悬浮双语字幕。
  - **右侧三合一伴学面板**：集成「双语字幕时间轴检索 & 单句循环精听」、「AI 章节导览」、「随堂 AI 助教 & 笔记」。
- **先智能合句，再自动领域精翻**：将 YouTube 零碎的滚动词块重新拼合为完整句子，自动识别视频所属学科领域（如大模型系统、量化金融、计算机体系结构等）提取术语表，保护专有名词不乱翻。
- **国内免代理一键预设（硅基流动）**：内置 `⚡ 硅基流动 (免VPN)` 预设按钮，自动在字幕批量翻译时关闭冗余思考模式（实测 `0.9s/批`，80 分钟长课成本不到 1～2 毛钱），并在随堂 AI 助教提问时保留深度思考。
- **无字幕生肉视频纯前端语音识别（ASR）**：遇到没有原生 CC 字幕的视频，在浏览器内通过 `Web Audio API` 切片（或实时捕获 `<video>` 音频流）直连语音识别接口（默认支持硅基流动免费 `FunAudioLLM/SenseVoiceSmall` 或 Groq / OpenAI Whisper），边识别边双语翻译。
- **一键导入 Obsidian**：支持下载结构化 `.md` 笔记、双语 `.srt` 字幕，或通过 `obsidian://new` 协议一键唤起本地 **Obsidian** 写入带时间戳跳转链接的学习笔记。

---

## 快速安装与试用（30 秒装好）

仓库的 [`dist/extension`](./dist/extension) 目录已内置最新编译产物，无需安装 Node.js 即可直接加载：

1. 点击本仓库右上角 **Code → Download ZIP** 解压到本地（或 `git clone https://github.com/jie7397/subflow-.git`）。
2. 打开 Chrome 地址栏输入 `chrome://extensions/`（Edge 输入 `edge://extensions/`），打开右上角 **开发者模式（Developer mode）**。
3. 点击左上角 **加载已解压的扩展程序（Load unpacked）**，选择仓库中的 **`dist/extension`** 文件夹。
4. 打开任意 YouTube 视频（如斯坦福 CS336 公开课），点击视频下方控制栏的 **`⚙️`**：
   - 点击 **`⚡ 硅基流动 (免VPN)`**（或其他服务商预设）；
   - 粘贴你的 API Key 并点 **保存设置**；
   - 点击 **`✨ 生成 AI 双语字幕`** 即可边看边翻！

---

## 本地构建与商店发布打包

工程仅依赖 `esbuild` 与 `typescript`，编译耗时 `< 0.2s`：

```bash
npm install
npm run typecheck
npm run package
```

运行 `npm run package` 后会自动生成：
- `dist/extension/` — 未压缩的 Manifest V3 扩展目录（供本地 `Load unpacked` 调试）
- `dist/subflow-chrome-extension.zip` — **商店发布专用压缩包**，可直接上传至：
  - **Chrome 应用商店开发者后台**：https://chrome.google.com/webstore/devconsole
  - **Microsoft Edge 加载项合作伙伴中心**：https://partner.microsoft.com/dashboard/microsoftedge/overview
- **商店审核必填隐私政策链接**：已内置 [`PRIVACY.md`](./PRIVACY.md)（提审时直接填写 `https://github.com/jie7397/subflow-/blob/main/PRIVACY.md` 即可，权限声明与理由均已按 Chrome Web Store 审核规范写好）。

---

## License

[MIT](./LICENSE)
