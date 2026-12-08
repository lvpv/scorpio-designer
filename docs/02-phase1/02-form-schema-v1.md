# 02 · form-schema v1

> 实现位置：`@scorpio/designer-core` → `packages/designer-core/src/schema/`（不再单独发包）。  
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

## 官方 type（B3 起步 6+2；2026-11-23 扩基础控件）

对标氚云「基础控件 / 布局控件」通用项 + Element Plus 对应组件；**人员 / 部门永不进核心**（宿主 Plugin）。

| type | 角色 | EP 对照 |
|---|---|---|
| `input` `textarea` `number` `switch` | 录入 | Input / InputNumber / Switch |
| `date`（`props.picker` ≡ EP `type`：date/datetime/month/year/week） | 日期 | DatePicker |
| `dateRange`（`props.picker`：daterange/datetimerange/monthrange/yearrange） | 日期范围 | DatePicker |
| `radio` `checkbox` `select` | 选项 | Radio / Checkbox / Select |
| `fileUpload` `imageUpload` | 上传 | Upload |
| `address` | 省市区(+详细) | Cascader |
| `location` | 位置（最小选点；地图宿主接） | — |
| `color` | 颜色 | — |
| `subTable` | 子表（对象码 D 族；值 = 行对象数组） | — |
| `groupTitle` `description` `column` `tabs` | 布局 | — |

**不进核心**：人员/部门（`userSelect` / `orgTreeSelect` 等）→ 宿主 Plugin。  
系统控件、关联表单等 → [25-后续计划](../01-strategy/25-后续计划与延期项.md)。子表见上表 `subTable`；EP 宿主映射见 [11-组件库适配-element-plus](./11-组件库适配-element-plus.md)。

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

库不建物理表；宿主建表时：主表名 / 子表名取对象随机码，列名取完整键（主表列用 `F…`，子表列用 `子表码.F…` 或宿主再映射）。不设可编辑 `name`，不另设设计器 `id`。操作步骤见下一节。

## 宿主建物理表（后端，2026-12-09）

设计器与渲染器只读写 **同一份 JSON**。前端保存表单后，**由后端**解析字段并建/改物理表。本库没有 DDL 生成器；`apps/platform-api` 只把 schema 存成 JSON，不能当建表实现。

### 时机

```
前端保存 FormSchema
  → 后端先校验并落设计元数据（schema JSON）
  → 发布或首次启用时：遍历 fields，生成 CREATE / ALTER
  → 填报写入真实列（业务值不要整袋只放 data_json）
```

保存草稿可以只存 JSON；**建表放在发布**（或宿主明确的「启用」）。变更只加列、只加宽，不 drop 已有列；删控件在元数据里标废弃，列保留。`fieldSeq` 删除不回收，列名不会复用，与「只增不减」一致。

### 名字

| Schema | 物理对象 |
|---|---|
| `FormSchema.code` | 主表名（`D` + hex） |
| 数据字段 `code`（`F#######`） | 主表列名 |
| `subTable` 节点的对象码（与表单 code 同族的 `D…`，不占 F 序号） | 子表表名 |
| 子表列 | 逻辑键 `{子表码}.{F…}`；MySQL 标识符含 `.` 时反引号，或映射成合法列名（如 `F0000033`）并在元数据记下映射 |
| `label` / `dataTitleField` | 仅显示/标题，不单独建列 |

表名、列名入库前做标识符白名单（字母数字下划线，或本库 `D`/`F` 形态），值一律参数绑定。

### 遍历

深度优先 `fields`（含 `children`）：

| 节点 | 动作 |
|---|---|
| `column` / `tabs` / `groupTitle` / `description` | 布局，跳过，不建列；继续看 `children` |
| `subTable` | 另建子表 + 指向主表的外键；列来自其子节点。运行时值是行数组，不塞进主表一列 |
| 其余录入 `type` | 主表一列，列名 = `code` |

建议每张业务表固定系统列（schema 通常不含）：`id`、`tenant_id`、`create_by`、`create_time`、`update_by`、`update_time`、`del_flag`、`version`。

### type → SQL（宿主约定，方言可调）

精度、长度、日期精度都在 **`props`**，不能只看 `type`。

| type | 建议 |
|---|---|
| `input` / `select` / `radio` / `dictSelect` / `color` / `seqNo` | `VARCHAR(n)`，`n` 取 `props.maxLength`，缺省自定上限 |
| `textarea` / `richText` | `TEXT` |
| `number` / `summary` / `formula` | `DECIMAL` 或整数；看 `props.precision` / `resultType` |
| `money` | `DECIMAL(p,s)`，默认识别 `props.precision`（常见 2） |
| `switch` | `TINYINT(1)` |
| `date` | `DATE` 或 `DATETIME`，看 `props.picker`（date / datetime / month / year / week） |
| `dateRange` | 起止两列，或一列 `JSON` |
| `checkbox` / `fileUpload` / `imageUpload` / `address` / `location` | `JSON`（数组或结构对象） |
| `createdBy` / `ownerDept` / `createdTime` / `modifiedTime` | 可映射系统审计列，不必再占业务 F 列（宿主定） |

`formula` / `summary` 可物化成列，也可只在运行时计算、不落库。

### 后端骨架

```text
ensurePhysicalTables(schema):
  validate(schema)                          // designer-core 同契约
  createTableIfAbsent(schema.code, 系统列)
  for node in walk(schema.fields):
    if layout(node.type): continue
    if node.type == subTable: ensureSubTable(node); continue
    addColumnIfAbsent(schema.code, node.code, sqlType(node))
```

再发布时与上一版已发布 schema diff：新 `code` → `ADD COLUMN`；类型只允许兼容加宽。回滚切版本指针，不删列。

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
