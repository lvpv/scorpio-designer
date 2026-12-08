# 11 · 组件库适配 · Element Plus

> 设计器用 `@scorpio/designer-ui` 呈现；宿主若已装 Element Plus，可用同一份 form-schema 映射到 EP 组件。

## 包

`@scorpio/adapter-element-plus`

| API | 作用 |
|---|---|
| `epComponentForType(type)` | schema.type → `ElInput` / `ElDatePicker` …；布局/子表返回 `null` |
| `mapFieldToEpProps(node)` | 字段 props → EP 组件 props |
| `epDatePickerType(node)` | `props.picker` → EP `DatePicker.type` |
| `epOptionsFromNode(node)` | `props.options` → `{ label, value }[]` |
| `EpFieldRenderer`（子路径） | Vue 包装：`<component>` + 选项子节点 |

## 类型矩阵

| schema.type | EP | 备注 |
|---|---|---|
| `input` / `textarea` | `ElInput` | textarea → `type: 'textarea'` |
| `number` | `ElInputNumber` | |
| `select` | `ElSelect` + `ElOption` | 选项用 `epOptionsFromNode` |
| `date` / `dateRange` | `ElDatePicker` | `props.picker` ≡ EP `type` |
| `switch` | `ElSwitch` | |
| `radio` | `ElRadioGroup` | |
| `checkbox` | `ElCheckboxGroup` | |
| `address` | `ElCascader` | |
| `fileUpload` / `imageUpload` | `ElUpload` | image → `picture-card` |
| `color` | `ElColorPicker` | |
| `location` | `ElInput` | 只读占位；地图由宿主接 |
| `tabs` | `ElTabs` | 页签内容槽由宿主编排 |
| `groupTitle` / `description` / `column` / `subTable` | `null` | 布局/子表由宿主自渲染 |

人员/部门仍不进核心；适配层也不映射。

## 使用（宿主）

```ts
import {
  mapFieldToEpProps,
  epComponentForType,
  epOptionsFromNode,
} from '@scorpio/adapter-element-plus'
import EpFieldRenderer from '@scorpio/adapter-element-plus/EpFieldRenderer'

const name = epComponentForType(node.type) // 'ElDatePicker' | null
const epProps = mapFieldToEpProps(node)
const options = epOptionsFromNode(node)
```

```vue
<EpFieldRenderer
  :node="node"
  :model-value="values[node.code]"
  @update:model-value="values[node.code] = $event"
/>
```

`EpFieldRenderer` 以源码 `.vue` 导出，由宿主 Vite/Webpack 编译；需 peer 安装 `element-plus` + `vue`。

## 状态

- ✅ 映射表覆盖货架可映射类型（含 color / location / radio / checkbox）
- ✅ `EpFieldRenderer` 子路径导出
- 子表 Runtime 仍在 `@scorpio/form-designer`；宿主若用 EP 填子表，自行挂表格或复用设计器 Runtime
