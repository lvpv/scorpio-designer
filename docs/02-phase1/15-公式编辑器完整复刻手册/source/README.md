# source/ · 自洽复刻源码

配合上级 `00-完整复刻手册.md` 使用。

## 安装

1. 整目录复制到目标项目，例如 `src/formula/`
2. 确保 Vue 3 可用；无需 `@scorpio/*`
3. 可选：把 `ui/formula-tokens.css` 引入全局

## 入口

| 用途 | 文件 |
|---|---|
| 手册 | 上级 `00-完整复刻手册.md`（第 4～8 批在 §16） |
| 设计期弹层 | `ui/SdFormulaEditorModal.vue` |
| 壳层颜色 | `ui/formula-tokens.css`（组件已引入；含亮色与暗色） |
| 三个入口 | `ui/formula-entry.css` + `integration/PropEditor.formula.snippet.ts` |
| 只读结果 | `ui/SdFormula.vue` |
| 核心 API | `core/index.ts` |
| 预览重算 | `integration/previewValidate.ts` |
| 渲染器默认值 | `integration/defaults.ts` |
| 隐藏规则 | `integration/evaluateRules.ts` |
| 属性面板 | `integration/PropEditor.formula.snippet.ts` |

## 引用约束

本目录内禁止依赖 `@scorpio/*`。自检：

```bash
rg "@scorpio/" .
```

应无匹配（注释里提到仓库路径除外）。
