# SubFlow — 零后端 AI 双语视频伴学插件 (Desktop & Mobile)

**SubFlow** 是一款 **100% 纯前端运行（零服务器、零 Docker、零运行时第三方依赖）** 的开源 AI 视频伴学浏览器插件。

只需填入你自己的大模型 API Key（兼容 OpenAI / DeepSeek / Gemini / OpenRouter 等任意接口），即可在**电脑浏览器（`www.youtube.com`）**与**手机浏览器（`m.youtube.com`）**上直接挂载专业术语精校版中英双语字幕、无字幕视频流式语音识别、章节导览、随堂上下文 AI 助教，并一键写入电脑或手机上的 **Obsidian**。

---

## 核心特性

- **零服务器即装即用**：所有字幕提取、智能合句、多路并发精翻与 `IndexedDB` 永久缓存均在本地浏览器完成，看过的视频再次打开 **0 秒直出**。
- **电脑与手机双端自适应界面**：
  - **电脑端（`www.youtube.com`）**：视频画面正下方专属无遮挡双语字幕台（不遮挡课件底部的公式与代码，全屏播放时自动切换为画面内悬浮）+ 右侧三合一伴学面板。
  - **手机端（`m.youtube.com`）**：专为 iPhone Safari 与 Android 竖屏单手操作设计的紧凑字幕卡与触控滚动字幕列表，内置页内 `⚙️` 设置弹窗。
- **先智能合句，再自动领域精翻**：将零碎的滚动词块重新拼合为完整句子，并自动识别视频所属领域（如大模型系统、量化金融、生物医学等）保护专有名词不乱翻。
- **无字幕生肉视频纯前端语音识别（ASR）**：遇到没有原生 CC 字幕的视频，自动在浏览器内通过 `Web Audio API` 切片（或实时捕获 `<video>` 音频流）直连 Whisper 接口（如 Groq `whisper-large-v3-turbo` 或 OpenAI），边识别边双语翻译。
- **随堂 AI 助教 & 一键导入 Obsidian**：点击 `🤖 讲透` 自动结合当前播放位置前后 2 分钟的双语字幕上下文答疑；支持一键下载 `.md` 笔记、双语 `.srt` 字幕，或通过 `obsidian://new` 协议直接唤起桌面/手机 **Obsidian App** 创建带时间戳跳转链接的笔记。

---

## 快速安装（无需本地编译，开箱即用）

仓库的 [`dist/`](./dist) 目录已内置最新构建产物，无需安装 Node.js 即可直接使用：

### 1. 电脑端（Chrome / Edge / Brave / Arc）

1. 点击本仓库右上角 **Code → Download ZIP** 解压到本地（或 `git clone https://github.com/jie7397/subflow-.git`）。
2. 打开浏览器 `chrome://extensions/`（Edge 打开 `edge://extensions/`），开启右上角 **开发者模式（Developer mode）**。
3. 点击左上角 **加载已解压的扩展程序（Load unpacked）**，选择解压目录中的 **`dist/extension`** 文件夹。
4. 打开任意 YouTube 视频，点击视频下方控制栏的 **`⚙️`** 填入大模型 API Key 即可开始使用。

### 2. 手机端（iPhone / iPad Safari & Android）

- **iPhone / iPad（Safari 一键安装，推荐）**：
  1. 在 App Store 安装免费的开源脚本扩展 **[Stay](https://apps.apple.com/app/stay-for-safari/id1591620171)**（或 **Userscripts**），并在系统 `设置 → App → Safari → 扩展` 中开启权限。
  2. 在手机 Safari 中直接点击下方一键安装链接，在弹出的提示中点 **安装/创建**：
     👉 **[点击一键安装 SubFlow 手机/桌面通用脚本 (`subflow.user.js`)](https://raw.githubusercontent.com/jie7397/subflow-/main/dist/subflow.user.js)**
  3. 用手机 Safari 打开 `https://m.youtube.com` 任意视频，点视频下方的 **`⚙️`** 粘贴 API Key 即可躺着看双语课！
  *(备选：iOS 上也可使用 **Orion 浏览器** 直接加载 `dist/extension`。)*

- **Android 手机**：
  - 使用 **Edge 手机版**、**Firefox 手机版（装 Tampermonkey）** 或 **狐猴浏览器（Lemur）**，可直接加载 `dist/extension` 或点击上方 `subflow.user.js` 链接一键安装，访问 `https://m.youtube.com` 即可生效。

---

## 本地二次开发构建

工程仅包含 `esbuild` 与 `typescript` 两个开发期依赖，编译耗时 `< 0.2s`：

```bash
git clone https://github.com/jie7397/subflow-.git
cd subflow-
npm install
npm run typecheck
npm run build
```

构建后将同时更新：
- `dist/extension/` — 标准 Manifest V3 浏览器扩展
- `dist/subflow.user.js` — 单文件跨端 Userscript 脚本

---

## License

[MIT](./LICENSE)
