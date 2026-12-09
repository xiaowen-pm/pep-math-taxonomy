# 验证记录与原型边界

验证日期：2026-12-09。环境：Windows + 本机 Chrome（Playwright 启动），Node 26.14.0。

## 数据审计

运行 `node scripts/audit-review-input.mjs`，成功生成 [data-audit.json](data-audit.json)。结果：169 条 topic、157 个不同 ID、237 条依赖、46 个聚类，20 个文件未通过现有 Schema。这里“脚本执行成功”不表示原始数据验证通过；发现的问题尚待后续数据修复 PR 处理。

## 原型功能

运行 `node scripts/verify-review-demo.mjs`，验证：

- 浏览器 context 设置 offline 后，以本地文件方式打开原型；观察到 0 个 HTTP/HTTPS 请求、0 个页面异常。
- 错误 k、b 组合不能完成任务；正确设计须配合正确概念解释才能完成。
- 完成关卡后记录 1 个完成项；刷新页面记录仍在。
- JSON 导出包含正确 topicKey 与 `needs-delayed-check`，没有伪称长期掌握。
- 1440px 电脑、820px 平板宽度、390px 窄屏宽度检查无横向溢出。
- 自动生成 4 张截图；首页和平板长页经过目视检查。它们是实际 HTML 渲染截图，不是第三方产品截图或 AI 生成的界面图。

## 复现

```sh
npm install --no-save --package-lock=false ajv@8.20.0 playwright@1.65.2
node scripts/audit-review-input.mjs
node scripts/verify-review-demo.mjs
```

浏览器验证默认使用 Windows 常见 Chrome 路径；其他安装位置用 `CHROME_PATH` 指向浏览器，或在非 Windows 环境安装 Playwright Chromium。运行原型本身无需这些依赖。

## 未实现/未验证

本 PR 是框架讨论与视觉交互验证，不包含生产 PWA、Service Worker、自动每周调度、六册课程运行时、自动内容更新、内容包验签、备份导入、跨设备自动同步、正式学生诊断或大模型。

首页的每周进度与路径为示例，不受实验完成记录驱动；成长页只记录一个演示关卡。浏览器 localStorage 是原型存储方式，正式设计采用事务化的本地事件存储。

未做真实 iPad/Android 触控测试、Safari 持久存储测试、断电恢复测试、正式无障碍审计、儿童学习效果研究或全部候选开源项目的安装测试。平板截图只证明该视口下的布局，不能替代真机验收。
