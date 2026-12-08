# 人员多选 / 部门多选 · 接入手册

本目录是从表单设计器运行态选择器抽出的**独立包**。复制整个目录到任意 Vue 3 项目即可使用。样式和颜色都在 `org-picker.css` 里，不依赖设计器、`@scorpio/designer-ui`、图标库或第三方复选框。

源实现：`packages/designer-ui/src/primitives/SdOrgSelectPrimitive.vue`（人员多选 `userMulti`、部门多选 `deptMulti`）。设计器属性弹窗（选人范围、默认值弹层）不在本包内。

## 给接入 Agent 的做法

1. 把本目录原样复制到目标项目，例如 `src/components/org-multi-select/`。不要改类名，不要另引一套主题变量。
2. 目标项目只需 **Vue 3**。不要安装 `reka-ui`，不要引入 `SdIcon`、`SdCheckbox`、`SdFieldLabel`、`fieldAdapters`、`tokens.css`。
3. 页面里使用 `UserMultiSelect` 或 `DeptMultiSelect`，把组织树通过 `tree` 传入。
4. 样式由 `OrgMultiSelect.vue` 的 `<style src="./org-picker.css">` 自动带上。若目标构建器不处理 Vue 的 `style src`，在入口再写一行：

```ts
import '@/components/org-multi-select/org-picker.css'
```

5. 按下面的数据契约接真实部门/人员接口。接完用文末验收清单点一遍。

## 文件

| 文件 | 作用 |
|---|---|
| `UserMultiSelect.vue` | 人员多选。页面只引这个 |
| `DeptMultiSelect.vue` | 部门多选。页面只引这个 |
| `OrgMultiSelect.vue` | 共用下拉（触发器、面板、搜索、页签） |
| `OrgTree.vue` | 部门树 |
| `OrgCheck.vue` | 16×16 复选框 |
| `org-picker.css` | 全部尺寸与颜色 |
| `orgModel.ts` | 值类型、树过滤、范围裁剪 |
| `index.ts` | 导出 |

## 页面用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
import UserMultiSelect from '@/components/org-multi-select/UserMultiSelect.vue'
import DeptMultiSelect from '@/components/org-multi-select/DeptMultiSelect.vue'
import type { OrgEntity } from '@/components/org-multi-select/orgModel'

const users = ref<OrgEntity[]>([])
const depts = ref<OrgEntity[]>([])

/** 人员、部门可以是同一棵树。人员节点必须有 parentId = 所属部门 id。 */
const tree: OrgEntity[] = [
  {
    id: 'org-root',
    name: '总部',
    kind: 'dept',
    children: [
      {
        id: 'user-li',
        name: '李沁雨',
        kind: 'user',
        parentId: 'org-root',
        deptName: '总部',
      },
      {
        id: 'org-cj',
        name: '昌吉分局',
        kind: 'dept',
        parentId: 'org-root',
        children: [
          {
            id: 'user-zhang',
            name: '张三',
            kind: 'user',
            parentId: 'org-cj',
            deptName: '昌吉分局',
          },
          {
            id: 'user-li2',
            name: '李四',
            kind: 'user',
            parentId: 'org-cj',
            deptName: '昌吉分局',
          },
        ],
      },
    ],
  },
]
</script>

<template>
  <UserMultiSelect
    v-model="users"
    label="人员多选"
    :tree="tree"
    current-org-id="org-cj"
    placeholder="请选择"
  />
  <DeptMultiSelect
    v-model="depts"
    label="部门多选"
    :tree="tree"
    current-org-id="org-cj"
  />
</template>
```

异步拉树时不要传 `tree`，改传 `load`。打开时和挂载时都会调用：

```vue
<UserMultiSelect
  v-model="users"
  :load="() => api.listOrgTree()"
  :current-org-id="me.orgId"
/>
```

`load` 的返回值与 `tree` 相同。

## 组件 API

两个组件的属性一致，差别只有模式：人员多选固定 `mode="user"`，部门多选固定 `mode="dept"`，且都是多选。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `v-model` | `OrgEntity[]` 或 `string[]` | `null` | 见下方值 |
| `tree` | `OrgEntity[]` | — | 同步组织树。有值时不再调用 `load` |
| `load` | `() => Promise<OrgEntity[] \| null>` | — | 无 `tree` 时拉数 |
| `currentOrgId` | `string` | `''` | 当前用户部门 id。「我的部门」页签靠它 |
| `label` | `string` | — | 有值才渲染标签。不传则只渲染选择器 |
| `required` | `boolean` | `false` | 标签前红色 `*` |
| `placeholder` | `string` | `请选择` | |
| `clearable` | `boolean` | `true` | 芯片上的移除按钮 |
| `disabled` | `boolean` | `false` | 禁用底 `#f3f5f8` |
| `readonly` | `boolean` | `false` | 不可打开面板 |
| `size` | `'sm' \| 'md'` | `md` | `sm` 触发器高 28 |
| `valueAs` | `'entity' \| 'id'` | `entity` | `id` 时 v-model 为 `string[]` |
| `scopeIds` | `string[] \| null` | `null` | `null` 不限制。有 id 时只留这些部门/人员（含子孙，除非关掉下一行） |
| `scopeIncludeChildren` | `boolean` | `true` | 范围是否包含下级部门及人员 |
| `theme` | `'light' \| 'dark'` | 读 `<html data-sd-theme>` | 显式指定时优先 |

事件：`update:modelValue`、`change`（值与 v-model 相同）、`pick`（本次选中的 `OrgEntity[]`）。

### 值

默认 `valueAs="entity"`，多选回写：

```ts
type OrgEntity = {
  id: string
  name: string
  kind: 'user' | 'dept'
  parentId?: string | null
  children?: OrgEntity[]
  deptName?: string
  avatar?: string
}
```

只存 id 时设 `value-as="id"`，v-model 为 `string[]`。再次打开时组件用 `tree` 把 id 补回姓名；树里没有的 id 会直接把 id 当名字显示。提交给后端前自行映射成业务字段。

### 组织树约定

- 部门节点 `kind: 'dept'`，用 `children` 嵌套。
- 人员节点 `kind: 'user'`，放在所属部门的 `children` 里，并且 **`parentId` 等于该部门 id**。右侧名单只显示 `parentId === 当前点中的部门` 的人，不含子部门的人。
- 部门多选会忽略 `kind: 'user'` 的节点。
- 字母头像取姓名**最后一个字**（「李沁雨」显示「雨」）。有 `avatar` 字段时本包仍显示字母，不渲染图片。
- 根部门默认展开，更深层级默认收起。

「我的部门」页签：把 `currentOrgId` 设成当前用户的部门 id。未传时该页签为空。

## 交互（与设计器一致）

- 面板宽 **450px**，挂到 `document.body`，出现在触发器下方。点外部或按 Esc 关闭。
- 人员：左树 64% 选部门，右列 36% 选人。多选有「全选」（只全选当前右列）。
- 部门：整棵树勾选，没有右侧名单。
- 搜索：人员按姓名过滤右列；部门把命中项铺平成列表。
- 触发器里已选人员是蓝底字母芯片，已选部门是蓝底方块图标 + 名称。点芯片上的叉移除该项。

## 颜色

全部写在 `org-picker.css` 顶部的 `--op-*`。组件根节点和弹出层各自带一份，弹出层脱离父级后颜色仍然在。不要改成项目里别的 CSS 变量，除非整表一起换。

### 亮色（默认）

| 用途 | 变量 | 色值 |
|---|---|---|
| 面板 / 输入底 | `--op-bg` | `#ffffff` |
| 正文 | `--op-fg` | `#1f1f1f` |
| 占位、下拉箭头 | `--op-placeholder` | `#c7c7c7` |
| 次要文字（空态、芯片叉） | `--op-secondary` | `#6d6d6d` |
| 边框、页签下划线 | `--op-border` | `#dfdfdf` |
| 树和名单分隔线 | `--op-divider` | `#eff0f1` |
| 主色（悬停边框、页签、部门图标底、复选框选中） | `--op-primary` | `#107fff` |
| 主色上的图标/字 | `--op-primary-fg` | `#ffffff` |
| 树行悬停 | `--op-primary-soft` | `#f3f7ff` |
| 选中行底 | `--op-surface` | `#f7f8fa` |
| 行悬停、人员芯片底 | `--op-hover` | `#f2f3f5` |
| 禁用触发器底和边 | `--op-disabled-bg` | `#f3f5f8` |
| 必填星号 | `--op-danger` | `#ff5f5f` |
| 人员字母头像（亮暗相同，不跟主色走） | `--op-avatar` | `#107fff` |
| 滚动条滑块 | `--op-scroll` | `rgba(31, 31, 31, 0.25)` |
| 滚动条滑块悬停 | `--op-scroll-hover` | `rgba(31, 31, 31, 0.45)` |

### 暗色

给组件传 `theme="dark"`，或在 `<html data-sd-theme="dark">` 上标记。打开面板时会读一次 `document.documentElement.dataset.sdTheme`。

| 变量 | 暗色值 |
|---|---|
| `--op-bg` / `--op-surface` | `#141414` |
| `--op-fg` | `rgba(255, 255, 255, 0.88)` |
| `--op-placeholder` | `rgba(255, 255, 255, 0.45)` |
| `--op-secondary` | `rgba(255, 255, 255, 0.65)` |
| `--op-border` | `#424242` |
| `--op-divider` | `#303030` |
| `--op-primary` | `#3c7eff` |
| `--op-primary-soft` | `rgba(60, 126, 255, 0.18)` |
| `--op-hover` | `rgba(255, 255, 255, 0.08)` |
| `--op-disabled-bg` | `rgba(255, 255, 255, 0.08)` |
| `--op-danger` | `#ff4d4f` |
| `--op-scroll` | `rgba(255, 255, 255, 0.28)` |
| `--op-avatar` | `#107fff`（不变） |

### 尺寸（不要改类名去“对齐别的输入框”）

| 部位 | 数值 |
|---|---|
| 触发器 | 高 32，左右 11，上下 4，圆角 6，字号 14，行高 22 |
| 小尺寸触发器 | 高 28，字号 13 |
| 标签 | 14 / 字重 600 / 行高 22，与控件间距 4 |
| 必填星 | `#ff5f5f` |
| 芯片 | 字号 12，行高 20，圆角 4，底 `#f2f3f5`，头像 20×20 圆角 4 |
| 面板 | 450×（搜索 + 页签 46 + 主体 360），阴影三层见 css |
| 搜索框 | 高 32，圆角 6，边 `#dfdfdf`，聚焦边 `#107fff` |
| 页签选中 | 字色 `#107fff`，底边 2px |
| 人员行 | 多选上下 6、左右 12，最小高 34 |
| 复选框 | 16×16，圆角 2，未选边 `#dfdfdf`，选中底 `#107fff` 白勾 |
| 树行 | 高 32，左内边距 10，每层缩进 18，展开钮宽 28，三角 12 |
| 树悬停 | `#f3f7ff` |
| 树选中 | `#f7f8fa` |
| 字体 | `-apple-system` / `PingFang SC` / `Microsoft YaHei` |

面板阴影（亮色）：

```css
box-shadow:
  0 6px 16px -8px rgba(0, 0, 0, 0.08),
  0 10px 28px 0 rgba(0, 0, 0, 0.05),
  0 12px 48px 16px rgba(0, 0, 0, 0.03);
```

## 不要做的事

- 不要从 Scorpio 设计器复制 `SdIcon.vue`、`icons/registry.ts`、`SdCheckbox.vue`、`shadcn/Checkbox.vue`。图标已是内联 SVG，复选框是 `OrgCheck.vue`。
- 不要 `import '@scorpio/designer-ui/style.css'` 来补颜色。缺类名就说明复制丢了 `org-picker.css`。
- 不要把设计器的「选择范围弹窗」「默认值弹窗」一起搬过来。运行时范围只用 `scopeIds`。
- 人员若没有 `parentId`，左树能看到部门，右列不会出现这个人。

## 验收清单

- [ ] 人员多选：点开下面板 450 宽，左部门右人员，勾选后触发器出现蓝字头像芯片，叉可删除。
- [ ] 点「全选」只选中当前部门右列，再点取消这些人选中。
- [ ] 切换左树部门，右列换成该部门直属人员。
- [ ] 搜索框能按姓名过滤。
- [ ] 「我的部门(选人员)」只出现 `currentOrgId` 那一棵。
- [ ] 部门多选：全宽树，勾选后芯片是蓝底方框图标 + 部门名。
- [ ] 空数据时右侧或树下显示「暂无人员」或「暂无部门」，颜色 `#6d6d6d`。
- [ ] 禁用时触发器底 `#f3f5f8`，不能打开。
- [ ] `theme="dark"` 时面板底 `#141414`，边框 `#424242`，主色 `#3c7eff`，字母头像仍是 `#107fff`。
- [ ] 目标项目依赖里没有为这个组件新增 `reka-ui` 或图标包。
