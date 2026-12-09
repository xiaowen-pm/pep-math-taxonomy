# 离线课题包格式 v1

平台 EXE 不编入数学题目。第一份内容位于 [junior-math-life-1.0.0.sjpack](../../content-packs/junior-math-life-1.0.0.sjpack)。文件是 UTF-8 JSON，后缀 `.sjpack`；开发者可复制结构制作后续包，经数学审核后导入。

```json
{
  "format": "shujing-pack",
  "schemaVersion": 1,
  "id": "example-topic",
  "version": "1.0.0",
  "title": "展示标题",
  "subject": "数学",
  "description": "说明覆盖范围",
  "author": "作者",
  "license": "此内容的授权说明",
  "curriculum": {
    "8": {
      "unit": "单元名",
      "label": "八年级 · 单元名",
      "tasks": []
    }
  },
  "repairs": {},
  "copy": {}
}
```

上例只展示外壳，空 tasks 不会通过校验。完整可导入示例见数学包。可执行校验定义在 [pack-format.js](demo/pack-format.js)，浏览器和 EXE 主机共用，避免客户端放行而服务器无校验。

## 必填约束

- ID：小写字母开头，只允许小写字母、数字、短横线，3—61 字符；版本为三个数字段，如 `1.0.1`。
- 当前年级键允许 `7`、`8`、`9`。可只包含某一个年级；每年级 1—3 个任务，即当前周目标。更多章节可拆成新包。
- 任务包含唯一 `id`、`title`、`goal`、`skill`、`scene`，1—5 个 `questions` 和一个 `delayed` 复测题。
- 每题包含 `ask`、2—6 个纯文字 `options`、零起始正确选项 `answer`、`hint`、`explain`。
- `repairs` 用 `年级:skill` 作为键，每个任务必须有对应的小型补强题。
- 最大文件 2 MB；字段长度与数组范围限制在校验代码中。

## 可选的线性函数组件

任务的 `lab` 可设为 `{type:"linear",title,intro,note,points,success,hint}`。`points` 是两个二维坐标，在当前画布支持的 0—4 范围内。校验器拒绝相同横坐标或滑块无法到达的参数。平台提供绘图、参数滑块和验证；坐标、情境、提示与模型边界来自课题包。

## 可更新的沟通话术

`copy` 支持 `firstError`、`repeatedError`、`initialPrompt`、`assistedComplete`、`independentComplete`、`returnWelcome`、`pauseMessage`。这些内容作为文本显示；可以因课题或年龄调整语气，无需更换 EXE。

话术应具体、诚实、非评判：指出可尝试的下一步，肯定寻求帮助与解释行为；不把错误说成正确，不使用羞辱、能力标签、虚假排名和过度催促。

## 发布与升级

修改内容后提高 `version`。相同 ID/版本但不同内容拒绝导入。版本并存、各自保存进度，当前没有自动跨版本映射。更新包并不会下载或执行任何代码；新的交互题型必须由平台实现并提升包格式能力。

当前没有内容签名、素材附件、视频和自由脚本支持。这是可审阅的有限内容包协议，不是任意程序安装器。生产发布前需新增内容审核记录、授权确认与签名验真。
