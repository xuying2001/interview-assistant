# 面试助手 V3.1 · 游客版

[进入面试助手](https://xuying2001.github.io/interview-assistant/)

在页面标题旁切换桌面运维工程师或平面设计师。两个职业的档案、题库和进度分开保存。模拟面试采用一个自适应流程，系统会根据岗位、个人档案和当前回答逐步调整问题。

每轮 4–10 道主问题，随机追问 0–3 次。题量、追问和评分阈值集中在 `app/interview/policy.mjs`。前三轮按六维表现独立晋级，反问与谈薪作为第四轮单独记录。面试中不显示分数，结束后在复盘里查看评分、证据和下一步训练建议。

本机自动保存。换设备前请到个人中心打开存档管理，导出备份。此游客站不提供账号和云端服务。每次更新使用同一个地址和浏览器可继续读取该站点存档。

图片和 PDF 在设备上处理。模拟面试和智能分析需要手动输入自己的模型 API 配置，支持 DeepSeek 或其他 OpenAI 兼容接口。企业风险页面只整理公开风险线索、来源和核实问题。密钥只保留在页面内存，不进入存档和构建产物。不要上传或发布自己的备份和个人材料。

此仓库只包含编译后的网站和识别组件版本清单。推送到 main 后通过 GitHub Actions 校验识别资源并部署 Pages。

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
