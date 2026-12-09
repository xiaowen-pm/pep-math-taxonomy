# 数境离线复习平台 · 当前交付 v0.3

更新：2026-12-10。已确认：仅初中七至九年级，以学校进度为主，穿插薄弱点补强，低压力、有具体鼓励和生活例子。

## 先看这些

- [最新产品文档](../../产品文档.md)：已实现功能、平台与内容边界、运行、数据保存与下一阶段。
- [课题包格式](content-pack-format.md)：独立数学课题包与后续离线内容扩展。
- [仿真学生使用测试](scenario-testing.md)：低兴趣角色的多模块路径及测试局限。
- [验证记录](verification.md)：14 条浏览器场景与 5 组真实 EXE 验证。
- [原始仓库审计](repository-audit.md) / [开源及产品调研](research.md)。

## 演示与交付

Windows 版本由平台 EXE 加独立的 `content-packs/junior-math-life-1.0.0.sjpack` 组成。增加同模板课题只需导入新包，不用重新打包 EXE。

也可直接打开 [demo/index.html](demo/index.html)，先导入上述课题包。纯 HTML 模式使用浏览器本地存储；EXE 模式保存到电脑用户目录。不要只下载 HTML 而遗漏同目录 JS/CSS。

数学包包含三个年级各一个单元样板，共 9 个任务、18 道主流程题、9 道复测题与 9 道针对性补强题。它不是完整六册课程。所有题目、提示、解释和任务话术提前生成，无在线 AI 调用。

![本周目标](assets/01-week-desktop.png)

![鼓励与补强](assets/05-scaffold.png)

![课题包](assets/07-pack-manager.png)

当前通过的是功能与流程模拟，尚未证明真实学生的长期兴趣和学习效果。[原框架](product-framework.md)与[架构规划](architecture.md)保留后续方向；与当前交付有差异时，以最新产品文档和验证记录为准。
