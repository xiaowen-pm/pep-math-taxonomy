# 验证记录 · v0.3

日期：2026-12-10。Windows x64、Node 26.14.0、本机 Chrome，由 Playwright 操作。截图是真实 UI 渲染结果。

## 学生多流程测试

`node scripts/simulate-review-journeys.mjs`：14 条场景通过。覆盖首次进入、连续错误、提示与技能补强、暂停与跨日恢复、任务重复奖励去重、函数实验与变式、主题持久化、周完成休息、新周与旧周复测、受助复测重试、三年级草稿隔离、导出、触摸与窄屏、损坏记录保护和不可写存储。所有 context 设置 offline，0 个 HTTP/HTTPS 请求、0 个页面异常。

浏览器时钟从 2026-12-09 起推进，仅模拟时间条件，未伪装为实际经过一周的学生实验。见 [结果 JSON](scenario-results.json)。

## 真正 EXE 与课题包测试

`node scripts/verify-desktop.mjs`：5 组场景通过。直接启动生成的 EXE，独立测试目录中不带默认内容包；无包导入页、坏 JSON、错误答案索引拒绝、正常包加载、重复包、同版本冲突、新版本并存、内容隔离与纯文本显示、无令牌写入拒绝、JSON 导出均通过。

两次完全退出并重新启动，换用全新浏览器 context 和随机本机端口，仍可恢复磁盘上的任务草稿、帮助记录、课题包选择、完成状态与奖励。测试阻断全部非回环网络访问，0 个外部页面请求、0 个页面异常。见 [结果 JSON](desktop-results.json)。

额外运行不带 `--no-open` 的 EXE，确认实际自动打开一个使用独立配置目录的 Edge 应用窗口；随后正常关闭测试实例。此项验证启动集成，页面功能仍由上述浏览器场景测试覆盖。

## 数据审计

已有源知识图谱的审计结论未改变：169 条 topic、157 个不同 ID、237 条依赖、46 个聚类；20 个文件不符合仓库现有 Schema。当前样板包使用独立的明确题目数据，没有自动采信这些有歧义的依赖。

## 复现

```sh
npm install --no-save --package-lock=false ajv@8.20.0 playwright@1.65.2
node scripts/simulate-review-journeys.mjs
node scripts/build-desktop.mjs
node scripts/verify-desktop.mjs
```

Windows 默认 Chrome 路径可用 `CHROME_PATH` 覆盖。运行 EXE 本身不需安装测试依赖。构建使用 Node SEA，EXE 为未签名 Windows x64 样板构建。

## 没有验证的内容

未进行真实学生 4 周试用、真实 iPad/Android 验收、完整无障碍审计、突然断电测试或全部教材内容审核。测试运行通畅不能证明学生必然喜欢、主动回访或成绩提升。当前仅包含有限样板任务；课题包支持的数据类型与题型有明确上限。
