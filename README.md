# 人教版七年级数学上册知识图谱

基于 [withmarbleapp/os-taxonomy](https://github.com/withmarbleapp/os-taxonomy) 的数据结构，为**义务教育教科书·数学 七年级上册**（人民教育出版社2022版）构建的完整知识图谱。

> **版本:** `pep-math-7up-v1` · **知识点:** 64 · **依赖边:** 87 · **领域聚类:** 12

## 数据概览

| 指标 | 数量 |
|---|---:|
| 微知识点（topics） | 64 |
| 前置依赖边（dependencies） | 87 |
| 领域聚类（clusters） | 12 |
| 课程标准对齐（standards） | 14 |

### 按章节分布

| 章节 | 知识点 | 依赖边 |
|---|---:|---:|
| 第1章 有理数 | 24 | 42 |
| 第2章 整式的加减 | 10 | 17 |
| 第3章 一元一次方程 | 13 | 19 |
| 第4章 几何图形初步 | 17 | 20 |

### 按类型分布

| 类型 | 说明 | 数量 |
|---|---|---:|
| CONCEPTUAL | 概念理解类 | 34 |
| PROCEDURAL | 程序性计算类 | 27 |
| REPRESENTATIONAL | 表征/图示类 | 3 |

### 按领域分布

| 领域 | 知识点数 |
|---|---:|
| 有理数 | 24 |
| 一元一次方程 | 13 |
| 整式 | 10 |
| 角 | 7 |
| 几何图形 | 5 |
| 直线射线线段 | 5 |

## 覆盖章节

### 第一章 有理数
1.1 正数和负数 · 1.2 有理数（数轴、相反数、绝对值、大小比较） · 1.3 有理数的加减法 · 1.4 有理数的乘除法 · 1.5 有理数的乘方（科学记数法）

### 第二章 整式的加减
2.1 整式（用字母表示数、单项式、多项式） · 2.2 整式的加减（同类项、合并同类项、去括号）

### 第三章 一元一次方程
3.1 从算式到方程（方程概念、等式性质） · 3.2 解一元一次方程（一）（合并同类项与移项） · 3.3 解一元一次方程（二）（去括号与去分母） · 3.4 实际问题与一元一次方程

### 第四章 几何图形初步
4.1 几何图形（立体与平面、三视图、展开图、点线面体） · 4.2 直线、射线、线段 · 4.3 角（概念、度量、比较、角平分线、余角补角）

## 文件说明

| 文件 | 说明 | 大小 |
|---|---|---:|
| `data/topics.json` | 微知识点（图的节点） | 44,868 B |
| `data/dependencies.json` | 前置依赖边（有向无环图） | 15,204 B |
| `data/curriculum-standards.json` | 课程标准对齐 | 5,840 B |
| `data/clusters.json` | 领域聚类摘要 | 4,390 B |
| `data/manifest.json` | 统计数据与SHA-256校验 | 1,740 B |
| `visualization.html` | 交互式可视化 | — |
| `schema/` | JSON Schema（来自 os-taxonomy） | — |

## 使用方式

```js
import topics from './data/topics.json' with { type: 'json' };
import deps from './data/dependencies.json' with { type: 'json' };

const byId = new Map(topics.topics.map(t => [t.id, t]));

// 查找某知识点的所有前置
const prereqs = deps.dependencies
  .filter(d => d.topicId === 'mt_ch3_011')
  .map(d => byId.get(d.prerequisiteId).name);
// => ["用去括号解方程", "用去分母解方程"]

// 查找某知识点解锁的所有后续
const unlocks = deps.dependencies
  .filter(d => d.prerequisiteId === 'mt_ch2_007')
  .map(d => byId.get(d.topicId).name);
// => ["用合并同类项和移项解方程"]
```

## License

本知识图谱数据基于人教版教材内容整理，仅供学习研究使用。
