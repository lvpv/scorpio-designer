# Scorpio-Designer

面向任意 Vue3 项目的通用**表单设计器 + 渲染器**（`@scorpio/*`）。  
不绑定 Forge / 氚云；无 Naive / Element 依赖；视觉走 `--sd-*`。

战略摘要：[docs/01-strategy/26-已拍板摘要.md](./docs/01-strategy/26-已拍板摘要.md)  
架构确定版：[docs/02-phase1/06-确定版架构.md](./docs/02-phase1/06-确定版架构.md)  
延期项：[docs/01-strategy/25-后续计划与延期项.md](./docs/01-strategy/25-后续计划与延期项.md)

## 快速开始（本仓）

```bash
pnpm install
pnpm build
pnpm test
pnpm dev          # playground http://127.0.0.1:5173
```

## 包职责

| 包 | 说明 |
|---|---|
| `@scorpio/designer-core` | 最底层：`schema` + `registry` |
| `@scorpio/designer-ui` | 内置 6+2 + `--sd-*` + `createBuiltinPlugins()` |
| `@scorpio/form-designer` | 设计器壳 |
| `@scorpio/form-renderer` | 同 schema 渲染 / 校验 / 显隐 |

版本 **lockstep `0.1.0`**，见 [CHANGELOG.md](./CHANGELOG.md)、[07-版本与发布策略.md](./docs/02-phase1/07-版本与发布策略.md)。

---

## 嵌入：设计器

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { FormDesigner } from '@scorpio/form-designer'
import type { FormSchema } from '@scorpio/designer-core'
import '@scorpio/designer-ui/style.css'
import '@scorpio/form-designer/style.css'

const designerRef = ref<InstanceType<typeof FormDesigner> | null>(null)

function onSave(schema: FormSchema) {
  // 落库 / 交给渲染器
  console.log(JSON.stringify(schema))
}
</script>

<template>
  <FormDesigner ref="designerRef" style="height: 640px" @save="onSave" />
</template>
```

命令式：`designerRef.getSchema()` / `setSchema(s)` / `registerPlugin(p)` / `undo()` / `redo()`。

## 嵌入：渲染器

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { FormRenderer } from '@scorpio/form-renderer'
import type { FormSchema } from '@scorpio/designer-core'
import '@scorpio/designer-ui/style.css'
import '@scorpio/form-renderer/style.css'

defineProps<{ schema: FormSchema }>()
const formData = ref<Record<string, unknown>>({})
</script>

<template>
  <FormRenderer :schema="schema" v-model="formData" @submit="console.log" />
</template>
```

`useFormRenderer` 小面 API：`getValues` / `setValues` / `validate` / `reset` / `setHidden` / `setDisabled`。

## 扩展 Plugin（覆盖同 type）

```ts
import { createRegistry, type FieldPlugin } from '@scorpio/designer-core'
import { createBuiltinPlugins } from '@scorpio/designer-ui'
import { FormDesigner } from '@scorpio/form-designer'
import MyInput from './MyInput.vue'

const myInput: FieldPlugin = {
  type: 'input', // 覆盖官方 input
  shelf: { menu: 'main', title: '自定义单行', order: 10 },
  createDefault: () => ({
    type: 'input',
    label: '自定义',
    props: { required: false },
  }),
  component: MyInput,
  propEditors: ['label', 'required', 'placeholder', 'defaultValue', 'visibility'],
}

// 设计器 / 渲染器均可通过 props.plugins 传入；后注册覆盖先注册
```

业务控件（人员、部门、关联表单等）**不进核心**，用宿主 Plugin 或后续官方默认扩展包（见延期表 25 / C4）。

## 主题

覆盖 CSS 变量即可，例如：

```css
:root {
  --sd-color-primary: #0969da;
  --sd-radius: 6px;
  --sd-font-family: system-ui, sans-serif;
}
```

完整令牌见 `@scorpio/designer-ui` 的 `tokens.css`。

## 规则（一期）

```json
{
  "kind": "visibility",
  "target": "F0000002",
  "when": { "operator": "eq", "field": "F0000001", "value": "1" }
}
```

- `operator`：`eq` | `neq` | `empty`
- `rules` **数组顺序**执行；同轮工作副本，前一条 `set` 对后续 `when` 可见
- 公式引擎 / 依赖图 → [延期项 25](./docs/01-strategy/25-后续计划与延期项.md)

## 文档索引

| 路径 | 说明 |
|---|---|
| [CONTINUE.md](./CONTINUE.md) | 续聊卡 |
| [docs/02-phase1/03-一期开工清单.md](./docs/02-phase1/03-一期开工清单.md) | 里程碑清单 |
| [docs/02-phase1/02-form-schema-v1.md](./docs/02-phase1/02-form-schema-v1.md) | schema v1 |
| [docs/02-phase1/07-版本与发布策略.md](./docs/02-phase1/07-版本与发布策略.md) | 发版约定 |
| [reference/forge-designer-lab/](./reference/forge-designer-lab/) | 验证仓只读参考 |

## 当前进度

- ✅ M0～M3  
- ✅ M4 工程/文档就绪（**未** npm publish；认定过早）  
- ✅ 本地 git 仓库  

新对话说「继续讨论」即可接上；remote / publish 另议。
