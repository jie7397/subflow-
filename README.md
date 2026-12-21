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

> **为什么手机直接点 `.user.js` 链接只会出来一堆代码文本？**  
> 手机自带浏览器默认不识别脚本，且 GitHub `raw` 链接返回的是纯文本（`text/plain`）。需要先装一个免费的脚本扩展容器，并在容器里**通过链接导入**：

- **iPhone / iPad（Safari + Stay，实测最稳）**：
  1. 在 App Store 免费安装 **[Stay](https://apps.apple.com/app/stay-for-safari/id1591620171)**。
  2. 打开系统 **`设置 → App → Safari 浏览器 → 扩展 → Stay`**，开启 **允许扩展**（下方网页权限设为允许）。
  3. 复制下方脚本直链：
     ```text
     https://raw.githubusercontent.com/jie7397/subflow-/main/dist/subflow.user.js
     ```
  4. 打开手机桌面上的 **Stay App** → 点击右上角 **`+`** → 选择 **`从链接 (Link)`** → 粘贴上面的链接并点右上角 **`继续 / 创建`**。
     *(或者：在 Safari 打开上述代码文本页后，点击地址栏旁的扩展图标 🧩 → 点 **Stay** 即可识别并安装。)*
  5. 用 Safari 打开 `https://m.youtube.com` 任意视频，点视频下方的 **`⚙️`** 一键选「硅基流动」并粘贴 API Key 即可使用！

- **Android 手机**（注：安卓版 Chrome 官方不支持任何扩展，需换用以下任一浏览器）：
  - **Edge 手机版 / Firefox 手机版 / 狐猴浏览器（Lemur）**：先在浏览器扩展商店安装 **Tampermonkey（篡改猴）**，打开篡改猴面板 → **实用工具 → 从 URL 安装**，粘贴上方 `subflow.user.js` 直链点击安装；随后访问 `https://m.youtube.com` 即可。
  - **Via 浏览器 / X 浏览器**：进入浏览器 `设置 → 脚本 → 添加脚本（通过链接）`，粘贴上方直链即可生效。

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
