# 02 · form-schema v1

> 实现位置：`@scorpio/core` → `packages/core/src/schema/`（不再单独发包）。  
> 战略与编码规则已拍板；本文件描述数据形状。

## 设计目标

- **小**：官方只保证下列字段；行业扩展进 `props` / Plugin  
- **稳**：破坏性变更走 `schemaVersion` 大版本  
- **同契约**：设计器写出的 JSON = 渲染器读入的 JSON  

## 根对象（建议）

```ts
interface FormSchema {
  schemaVersion: 1
  /** 表单编码：随机不重复，生成后不可改。与控件 F 码不是一套逻辑 */
  code: string
  title?: string
  /** 控件序号计数器，供生成下一枚 F 码；删除不回退 */
  fieldSeq?: number
  /** 顶层字段树（含布局节点） */
  fields: FormFieldNode[]
  /** 表级规则：显隐 / 简单 linkage（一期） */
  rules?: FormRule[]
}
```

## 字段节点（建议）

```ts
interface FormFieldNode {
  code: string          // 控件编码，生成后不可改。主表填报键 / 日后物理列名
  type: string          // 'input' | 'column' | 宿主 Plugin type ...
  label?: string        // 唯一可改的显示名
  props?: Record<string, unknown>  // 控件私有，不进核心 breaking 面
  children?: FormFieldNode[]       // 布局 / 容器
  /** 设计时元数据；渲染器可忽略未知键 */
  meta?: Record<string, unknown>
}
```

## 一期官方 type（B3 已确认）

| type | 角色 |
|---|---|
| `input` `textarea` `number` `select` `date` `switch` | 录入 |
| `column` `tabs` | 布局 |

其余通用组件：宿主 Plugin，或后续版本再增加官方内置。业务控件不进核心。子表不在这一批 8 个里，作为后续官方内置。

## 表单编码 vs 控件编码（2026-11-20 已确认）

两套逻辑，不要混用：

| | 表单编码 `FormSchema.code` | 控件编码字段 `code` |
|---|---|---|
| 形态 | **随机不重复**（对齐氚云表单码，样本前缀如 `D00122578…`） | **`F` + 7 位数字** |
| 何时生成 | 创建表单时一次 | 拖入控件时 |
| 可否改 | 不可改 | 不可改；能改的只有 `label` |
| 用途 | 标识整张表 / 日后物理表名等 | 填报键、联动引用、物理列名 |

### 控件生成式

| 对象 | 规则 |
|---|---|
| 主表字段、多列、页签、子表列上的 `F` 段 | **同一套**表单级计数器，从 `F0000001` 起，删除不回收。主表与子表共用 |
| 子表列完整键 | **`{子表编码}.{Fxxxxxxx}`**（点号）。氚云样本：`D001225781f5f75ad584c2f88d5ba054fb0415e.F0000033`。左侧是子表对象编码（与表单编码同族的随机不重复码，不是 `F` 码）；右侧是全局控件序号 |

库不建物理表；宿主建表时：主表名 / 子表名取对象随机码，列名取完整键（主表列用 `F…`，子表列用 `子表码.F…` 或宿主再映射）。不设可编辑 `name`，不另设设计器 `id`。

## 规则（一期建议）

```ts
type FormRule =
  | { kind: 'visibility'; target: string; when: SimpleExpr }
  | { kind: 'linkage'; when: SimpleExpr; action: 'show' | 'hide' | 'set'; target: string; value?: unknown }
```

`SimpleExpr` 一期仅支持：`eq` / `neq` / `empty`（C3 已确认）：

```ts
| { operator: 'eq' | 'neq'; field: string; value: unknown }  // field=控件 code；value=比较字面量
| { operator: 'empty'; field: string }
```

求值：`rules` 数组顺序执行；同轮工作副本使前一条 `set` 对后续 `when` 可见。

完整公式 / Aviator / JSONLogic → [25-后续计划与延期项.md](../01-strategy/25-后续计划与延期项.md)。

## 明确不进 v1 核心

- `fillMap` / `refForm` / `refProp`（二期+ 插件或扩展字段）  
- 氚云增强属性全集  
- Flowable / 引擎绑定字段  

## 开放问题（讨论用）

见 [03-开放讨论议题.md](./03-开放讨论议题.md) §C 契约与数据。
