# 开源与产品调研：借鉴什么、复用什么

调研日期：2026-12-09。方法：按离线交付、数学交互、判题、复习调度、学生动力五类检索，读取项目仓库/README、官方产品说明及文档。下面是覆盖主要路线的候选集，**不是「互联网所有开源仓」的穷尽清单**。没有对所有项目实际部署或运行性能测试；「适配成本」是本项目的工程判断。

## 12 个公开源码项目或组件

源码可见不一定意味着全部内容可自由再分发。软件许可与课程/题目/图片许可分开判断。表内许可来自当日仓库元数据或 README，正式接入需锁定版本、审阅实际许可证和依赖清单。

| 项目与一手来源 | 可借鉴/复用能力 | 离线与平板适配判断 | 许可与维护观察 | 选择 |
|---|---|---|---|---|
| [Kolibri](https://github.com/learningequality/kolibri) / [离线说明](https://kolibri.readthedocs.io/en/latest/faq.html) | 本地内容库、练习、课程分发与学习记录 | 离线优先，适合本地设备/局域网教育；家庭独立平板部署需另评估 | MIT；仓库活跃；内容频道有独立授权 | 借鉴内容包与分发架构，不首选整个系统改造 |
| [Perseus](https://github.com/Khan/perseus) | 数学题呈现、交互与评分 | 可作为本地打包的前端题目引擎候选；需测试中文输入、体积、资源依赖 | MIT；README 明确不接受外部 issue/PR | 做 10 道样题适配验证后决定，不等同于获得 Khan 题库 |
| [Numbas](https://github.com/numbas/Numbas) | 参数化数学测评，浏览器运行的测试 | 编译器需 Python；生成结果在浏览器运行，适合离线活动包备选 | Apache-2.0；内容版权属于作者 | 适合复杂参数题备选；不搬入整套考试式界面 |
| [STACK](https://github.com/maths/moodle-qtype_stack) | 代数答案检查与反馈体系 | Moodle/服务端路线与纯本地平板核心较远 | GPL-3.0；需评估服务栈与分发要求 | 学习判题理念，首版不集成 |
| [JSXGraph](https://github.com/jsxgraph/jsxgraph) | 几何、函数图象、多点触控 | 纯 JS，可本地加载，README 支持多点触控 | README 明确 LGPL 或 MIT 双许可；API 元数据只显示 LGPL | **优先验证**函数/几何交互组件，采用确认后的 MIT 路径 |
| [MathLive](https://github.com/arnog/mathlive) | 数学表达式输入、虚拟键盘 | 可本地打包；需验证触摸键盘遮挡与中文读屏 | MIT；输入组件不是完整判题系统 | **优先验证**，评分另设模块 |
| [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | 间隔复习调度 | TS，可本地执行，不必依赖云端 | MIT；近期有维护 | 仅用于事实/规则回忆的调度候选；不把记忆概率当数学掌握度 |
| [Anki](https://github.com/ankitects/anki) | 离线复习、记录和调度体验 | 是应用体系，不宜直接套为数学实验室 | GitHub 许可元数据为 NOASSERTION，需查各部分 LICENSE | 借鉴复习与导出体验，不复用整套应用 |
| [Mathigon textbooks](https://github.com/mathigon/textbooks) | 互动章节、渐进问题、情境中的解释 | 有本地 Node 开发流程；依赖 studio 等库 | README 为 All rights reserved，不应视作自由课程库 | **仅作体验研究**；不能直接复制课程、图形或品牌 |
| [PhET graphing-lines](https://github.com/phetsims/graphing-lines) | 斜率、截距、图象联动 | 适合研究数学操作设计 | README 已声明此旧仓不再维护，迁往当时未公开 monorepo；未 archived 不代表仍维护 | **不选为首版工程底座**，参考玩法，另核内容授权 |
| [GeoGebra](https://github.com/geogebra/geogebra) / [官方许可](https://www.geogebra.org/license) | 动态几何、图形、探索任务 | 产品有多端工具；完整内嵌/离线资源与许可需验证 | 代码与非代码材料、商业使用条件应分开评估 | 体验标杆；首版偏向更小的 JSXGraph |
| [Dexie](https://github.com/dexie/Dexie.js) | IndexedDB 的事务与查询封装 | 适合浏览器本地学习记录；存储仍受浏览器策略影响 | Apache-2.0；仓库活跃 | **优先验证**本地存储；同步服务并非离线学习必需 |

截至检索时，以上 12 个仓库 API 的 archived 均为 false；PhET 的 README 却明确停止旧仓维护。因此本方案不以星数、最后提交时间或 archived 标记单独判定可维护性。

### 首选组合与替代路线

首选自有轻量客户端 + JSXGraph + MathLive + Dexie，复习调度先采用可解释规则，后试验 ts-fsrs；Perseus/Numbas 通过小样验证后选其一或继续使用自有有限题型。选择标准依次为：离线完整性、数学正确性、平板操作、内容制作成本、体积与维护。

若未来变为学校局域网批量部署，重新比较 Kolibri 整体集成；若重点变成复杂符号测评，重新比较 Numbas/STACK。当前目标是学生自主短时复习，首版不引入完整 LMS。

## 8 个产品/体验体系

这里观察公开功能设计，不把产品宣传当成已验证的学习效果，也不假设其全部功能离线可用。

| 产品 / 官方来源 | 核心机制 | 转换为我们的设计 | 限制与不采用部分 |
|---|---|---|---|
| [Brilliant：交互](https://brilliant.org/help/features/how-do-i-use-interactives-on-brilliant/) / [学习路径](https://brilliant.org/help/features/) | 在操作与问题反馈中学习，路径中设置练习检查 | 预测 → 动手 → 观察 → 解释 → 换情境复测 | 不照搬课程；在线 tutor 不能作为离线核心依赖 |
| [DragonBox Algebra 12+](https://www.dragonbox.com/products/algebra-12) | 把代数规则融入游戏动作 | 等式两边同时操作的「天平机关」，再映射到书面解题 | 必须安排符号题迁移；避免只学会游戏规则 |
| [Khan Academy Mastery Challenges](https://support.khanacademy.org/hc/en-us/articles/360037494231-What-are-Mastery-Challenges) | 混合多个技能的挑战、持续检验 | 周末混合挑战、跨天验证、知识点证据卡 | 不以刷题数量、积分替代理解；不是现成中国课标包 |
| [Amplify Classroom（原 Desmos Classroom）](https://classroom.amplify.com/) | 可定制数学活动和课堂探索 | 函数/图形探索任务，把预测与解释留在同一画布 | 教师组织的课堂活动需改造成可独立完成流程；不假设可离线内嵌 |
| [Polypad](https://polypad.amplify.com/p) | 多种数学教具与自由探索 | 代数块、几何拼接、从操作到表示 | 免费访问不等于开放再分发；自有任务控制工具数量 |
| [GeoGebra](https://www.geogebra.org/) | 动态数学对象、参数联动 | 拖动几何点找不变量，再区分猜想与证明 | 通用工具自由度大，首版需任务化，不能让学生迷失在工具栏 |
| [IXL Diagnostic](https://www.ixl.com/diagnostic) | 诊断后推荐具体下一技能 | 以少量问题生成可解释的下一步，并随学习更新 | 我们的短诊断不是它的完整诊断替代；不承诺短时间测准整个初中 |
| [Prodigy](https://www.prodigygame.com/main-en/teachers/) | 冒险框架、数学练习和教师报告 | 参考长线世界进展与任务反馈 | 产品范围不完整覆盖九年级；不采用商业奖励驱动、排行榜或游戏时长主导指标 |

## 从调研得到的产品取舍

1. **兴趣首先来自做成一件事。** 用函数让路线经过两点，用全等条件修复图形，用概率模拟检验直觉；数学操作直接推动任务。
2. **每次探索必须落回表达。** 说明「为什么」，再做一道脱离故事情境的变式。游戏成功和数学迁移分别记录。
3. **新鲜感与复习兼容。** 同一知识点换场景和表征，不能只重做原题记答案。
4. **学生有选择，但计划能收敛。** 可选主题、时长、先做哪项；保留少量到期回顾与清晰结束点。
5. **离线先实现确定性能力。** 审核过的解释、分步提示、有限题型判定和调度全部本地运行；AI 后置。

以上是设计假设，效果需要试点验证。调研未覆盖所有中文商业学习机的封闭系统，也未获得其内部算法或内容授权；下一阶段可在同一评价表下补充真实设备体验。
