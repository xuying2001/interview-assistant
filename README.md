# 面试助手 V3.1

移动端中文求职模拟器，支持桌面运维工程师和平面设计师。[公开体验 V3.1](https://xuying2001.github.io/interview-assistant/)。本目录是私有源码，包含部署脚本和回归测试。

**使用、升级、发布与回滚请读 [V2 交付与配置](V2-交付与配置.md)。**

## 运行

建议 Node.js 24，最低 22.13。Windows PowerShell 执行以下命令。

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run build
.\preview.cmd
```

[打开本机练习室](http://localhost:47219/)。也可以运行 `npm run dev` 做界面开发。企业查询使用 `server.mjs` 或独立后端，Vite 开发服务器不提供该接口。

## 练习流程

1. 在标题旁切换职业，粘贴 JD 或上传截图，个人中心可上传简历、核对档案和准备项目案例。
2. 简单和高难从第一天就能选择。每轮随机 4–10 道主问题，0–3 次追问。简单模式不限时，高难默认思考 15 秒、回答 75 秒。
3. 单题合并主答与全部追问，按六项计分。前三轮累计满分 50、70、90，简单与高难分别按 85% 和 90% 晋级。反问、谈薪各 5 分。完整场 90 分记为优秀通关。跳过不计分，全跳无法晋级。
4. 复盘查看原话、依据与改答建议，可重练低分题。反问和谈薪是第四轮独立记录，不生成随机录用剧情。回答中发现的经历事实先待确认，表达问题会自动沉淀到个人档案。
5. 本机自动保存，云档仅在用户确认后传输。模拟面试和智能分析需要用户在当前页面输入自己的 API。支持 DeepSeek 及其他 OpenAI 兼容接口，密钥不写入存档或构建产物。

## 代码入口

| 位置 | 用途 |
| --- | --- |
| `app/Studio.jsx`、`app/Local.jsx`、`app/vault.mjs` | 启动、旧档迁移、职业隔离与草稿恢复 |
| `app/Cloud.jsx`、`app/archive.mjs`、`supabase/migrations/` | 可选账号、文件和云档、历史版本 |
| `app/bank.mjs`、`app/design.mjs`、`app/prep.mjs` | 独立题库、职责词典与追问 |
| `app/game.mjs`、`app/rounds.mjs`、`app/world.mjs` | 顺序、计时、晋级、事件和薪资预算 |
| `app/consult.mjs`、`app/converse.mjs`、`app/rubric.mjs` | 最小化上下文、模型响应校验和本机评分 |
| `app/Hub.jsx`、`api/search.js` | 初筛、备战、成长与公司查询 |
| `scripts/pages.mjs` | 生成游客版公开构建，包含 GitHub Actions 配置 |

不要提交个人简历、截图、导出的 JSON、真实环境变量、密码或密钥。不要把源码推送到公开的游客版仓库。

- 识别使用 [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) 的中文模型，通过 [Guten OCR 模型包](https://github.com/gutenye/ocr) 加载，并采用 [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 和 [PDF.js](https://github.com/mozilla/pdf.js)。上海地铁站点见[数据快照来源](https://github.com/madneal/subway-shanghai/blob/master/src/data/raw/amap-draw.json)。线路变化以实际运营为准。插图信息见 ARTWORK.md。

## 题库与评估参考

题目和追问按练习情境编写。服务台、反问及谈薪参考[帮助台面试问题](https://www.indeed.com/career-advice/interviewing/help-desk-interview-questions)、[北师大求职面试资料](https://career.bnuzh.edu.cn/web/index/article-detail?id=189)、[学信网谈薪建议](https://xz.chsi.com.cn/xz/zyts/202311/20231113/2293165054.html)及[伯克利大学职业中心](https://www.career.berkeley.edu/find-opportunities/negotiating-offers/negotiate/)。

现场排障和专项训练可对照 [Windows 客户端网络](https://learn.microsoft.com/zh-cn/troubleshoot/windows-client/networking/set-up-your-small-business-network)、[DNS 客户端故障排查](https://learn.microsoft.com/zh-cn/windows-server/networking/dns/troubleshoot/troubleshoot-dns-client)、[Google SRE 事件响应](https://cloud.google.com/blog/products/gcp/incident-management-at-google-adventures-in-sre-land)、[Kubernetes 内存资源](https://kubernetes.io/zh-cn/docs/tasks/configure-pod-container/assign-memory-resource/)、[Prometheus 标签](https://prometheus.io/docs/practices/naming/)和 [Nginx 上游模块](https://nginx.org/en/docs/http/ngx_http_upstream_module.html)。
打印问题参考 [Microsoft Learn 打印故障排查](https://learn.microsoft.com/zh-cn/troubleshoot/windows-server/printing/troubleshoot-printer-guidance)。浏览器朗读参考 [MDN SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/speak)。
