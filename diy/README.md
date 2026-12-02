# 个人 DIY 线索板 · DIY Evidence Board

陈悦发起。把照片、手记和线索拼到一面板上，用红线串起来。

[打开编辑器](https://springfever618.github.io/diy/) · [下载框架 ZIP](https://springfever618.github.io/diy/evidence-board-kit.zip) · [English editor](https://springfever618.github.io/diy/?lang=en)

## 复用

下载 ZIP 解压，或将本目录的 `index.html`、`diy.css`、`diy.js` 和 `board-sound.js` 放在同一个目录，通过 GitHub Pages 或其他静态站点发布。无需构建、账号或服务器数据库。正式访问使用 HTTPS。本地可以运行 `python3 -m http.server` 后从浏览器打开对应目录。

更换页头署名和导航时，同时修改 `index.html` 与 `diy.js` 顶部的语言文本和链接。此目录的编辑器代码使用 MIT 许可。

上传的图片在浏览器中缩小并保存在该站点的 IndexedDB 草稿里。导出 JSON 会包含照片、底板、便签、位置和红线。将存档分享给别人后，对方可在编辑器中打开并继续编辑。敏感素材用「加密导出」生成 .eboard 文件，接收者须使用密码打开。浏览器里的自动保存草稿可从当前浏览器读取。

## Reuse

Copy `index.html`, `diy.css`, `diy.js` and `board-sound.js` into a single directory and serve them over HTTPS with GitHub Pages or any static host. No build, account or server-side storage is required. For local preview, run `python3 -m http.server` and open the directory in your browser.

The editor code in this directory is MIT licensed. Images stay in the browser’s IndexedDB draft. An exported JSON archive contains the backdrop, photos, notes, placement and threads, and can be reopened in another copy of the editor. Use encrypted export (.eboard) for password-protected sharing. Browser drafts are stored locally.

The portfolio uses an additional GitHub-authenticated wall publishing control. The standalone ZIP supports local editing and archives without access to the portfolio repository.

编辑时可以拖动纸张和图钉，调整纸张层级，再用红线连接任意两颗图钉。展墙版还可以先在工作桌放截图和作品链接，也可以回到三维房间，把桌上的纸直接拖到选定的展板。
