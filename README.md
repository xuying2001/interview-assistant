# 面试助手 · 桌面运维工程师

[打开桌面运维面试练习室](https://xuying2001.github.io/interview-assistant/)

在手机或电脑上上传招聘截图和简历，查看岗位匹配与风险提示。可以直接进行 HR 面、技术面、压力面、反问与谈薪练习，并在结束后逐题复盘。

## 练习规则

简单模式前三轮各自随机 4–10 题，每题最多追问 3 次。三轮累计满分依次为 50、70、90 分，达到 85% 才进下一轮。反问和谈薪各占 5 分。最终达到 90 分合格并解锁高难。成绩在复盘时展示。

## 数据和联网

- 图片识别和 PDF 解析在浏览器中进行，首次识别会下载模型。简历和练习记录按浏览器及站点保存，请注意共用设备的隐私。
- 岗位风险提示仅分析职位描述中的措辞。薪资和通勤默认展开，点击地图链接时才会把起终点交给地图服务。
- DeepSeek 默认关闭，只有自己手动输入密钥后才会启用。启用时浏览器直接请求官方服务，可能消耗个人额度，请先移除输入中的敏感内容。请勿将密钥提交到此仓库或 Issues。

## 部署到 EdgeOne Pages

在控制台关联本仓库的 `main` 分支，框架选 Other（其他）。根目录选仓库根目录，使用已提交的 [edgeone.json](edgeone.json)。不需要环境变量。更改设置后，用最新提交重新部署。

| 配置项 | 值 |
| --- | --- |
| 根目录 | `./` |
| 输出目录 | `site` |
| 安装命令 | `npm ci --prefix reader --ignore-scripts --no-audit --no-fund` |
| 构建命令 | `node prepare-site.mjs` |
| Node.js | 22 或 24 |

项目已经编译。发布入口是 `site/index.html`，它通过 `./assets/` 读取同目录下的脚本和样式。根目录的 `index.html` 仅在误发布整个仓库时跳到 `./site/`。请勿把 `site/index.html` 单独复制到仓库根目录，也不要手改带哈希的文件名。

构建脚本核对首页引用，并按 `reader/assets.sha256` 校验识别组件，将图片识别和 PDF 阅读所需文件放进 `site/reader/`。保留 `edgeone.json` 中的响应头规则。浏览器要求 `read-image.mjs` 和 `reader/*.mjs` 使用 JavaScript 类型，即使请求成功，返回 `application/octet-stream` 也会阻止解析。

如需[直接上传静态 ZIP](https://pages.edgeone.ai/zh/document/direct-upload)，在根目录依次运行以上安装和构建命令，再运行 `node prepare-site.mjs --direct`，压缩 `site/` **里面的文件**。此模式将仅含响应头的配置放进输出目录。请确保 ZIP 第一层包含 `index.html`、`assets/`、`reader/` 和 `edgeone.json`。请勿上传整个 Git 仓库或 `node_modules/`。

验收时从域名根地址打开首页，进入模拟面试后刷新 `/#2`。页面使用哈希路由，无需额外重写。若出现加载提示持续不消失，请确认对应版本的 JS 和 CSS 请求都返回 200，且返回内容与文件类型相符。参考 [EdgeOne 构建指南](https://pages.edgeone.ai/zh/document/build-guide) 和 [配置文件说明](https://pages.edgeone.ai/zh/document/edgeone-json)。

## GitHub Pages 发布

这里保存 GitHub Pages 使用的编译产物、识别组件版本清单和发布配置。发布时按锁定版本安装识别依赖并校验主要模型和运行文件的 SHA-256。第三方许可见 [third-party-notices.txt](site/third-party-notices.txt)。
