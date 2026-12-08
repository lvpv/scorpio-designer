# 继续讨论 · 无缝衔接卡

> **触发语**：用户说「继续讨论」「继续」「接着上次」「接着讨论」「jixu」等。  
> **动作**：加载本卡 + `AGENTS.md` + `docs/00-handoff/`，从「停在哪里」接着说，禁止让用户重复前因后果。

## 一句话现状

战略主链已收口（见 26）。表单 M0～M4 + P0/P1 已推进；流程二期主路径已齐。  
**主题底座**已定：`docs/02-phase1/09-主题与视觉规范.md` + `@scorpio/designer-ui` `--sd-*`（含暗色切换 + ThemeEditor）。  
自测入口：**`http://127.0.0.1:5173/`**（唯一端口，`strictPort`）。  
差距表：`docs/00-handoff/05-验证仓一对一差距全表.md`。

## 停在哪里（续聊起点）

| 状态 | 说明 |
|---|---|
| **刚落地** | 包名：`@scorpio/core`→`@scorpio/designer-core`，`@scorpio/ui`→`@scorpio/designer-ui`（目录 `packages/designer-*`）；让出短名给管理端 `@scorpio/ui` |
| 已拍板 | A～F → `docs/01-strategy/26-已拍板摘要.md` |
| 表单 | M0～M4 ✅；P0/P1 大部分 ✅；布局/折叠/拖宽 ✅ |
| 主题 | 主题编辑器 + 暗色切换 + `applyColorMode` / `SdConfigProvider` ✅ |
| **刚落地** | 组件收口（Switch/Upload/Radio/theme）+ 地址/位置图标区分 |
| **刚落地** | ①验收单测 ②子表列汇总 ③Select remote + 日期多选/季度 ④金额/字典/富文本/系统/公式/汇总 + `@scorpio/plugin-related-form` + 发布文档骨架 |
| **刚落地** | 氚云式公式编辑器：`SdFormulaEditorModal`（隐藏条件 / 计算公式双模式）+ PropEditor 接线 + `visibility.formula` 求值（成立则隐藏） |
| **刚落地** | 预览公式已通：`11→∑22`（SdFormula 优先吃 CanvasField 合并值；禁止 previewValues 回写钉死） |
| **刚落地** | 弹层再对齐：fx `bottom:130px`、左树 padding/hover、chip symbol、caret、tips 圆点、函数 tip |
| **刚落地** | 中栏 `editor-box` 结构收回；**完整复刻手册** `docs/02-phase1/15-公式编辑器完整复刻手册/` |
| **刚落地** | 错位再修（lead/chip 间距、tip circle、msg 裁切）+ 裸 token 分色 + collapse/hint 细态 |
| **刚落地** | **运算数类型校验**：`FormulaParamType`；`{创建人}="张三"` / `IF({创建人}=="测试",1,2)` 拦下；chip 与 `IF()` 行内居中；手册 `15` zip 已重打 |
| **刚落地** | 公式细节：联想标识符边界（数字不联想 / ASCII startsWith）；左树行高 32 去双 gap；组织 `kind=user\|dept` 图标+类型；playground 演示张三/李四 |
| **刚落地** | 组织树树形 + 左栏三分组贴顶/底；AND/OR 中缀；函数 `NAME()` 光标入括号 |
| **刚落地** | 隐藏条件：设计期不强制 bool，运行时 `!!` 转布尔 |
| **刚落地** | 固定默认值输入按控件类型对齐：日期跟 picker/format；数字/金额用数字控件；单行跟 format |
| **刚落地** | 手机号等 format：输入原语 parser 即时滤字 + 空→空也回写屏；汉字无法留在默认值/运行时框内 |
| **刚落地** | 隐藏条件面板：去掉依赖字段/编辑公式按钮；点预览开弹层 + 清除图标；界面去「氚云」字眼 |
| **刚落地** | 基础扩展控件：`rate` 评分（半星/清除/分数）+ `iconSelect` 图标选择（搜索/清除/候选集） |
| **刚落地** | 删除控件确认弹层（普通 / 数据标题需「我已知晓」）；表单属性可配置 `dataTitleField` |
| **刚落地** | P4 CM5 **评估草案**：一期建议不接（待裁决） |
| **刚落地** | 人员/部门：选人范围弹窗壳对齐氚云（640 居中、头尾 57、选区 84）；默认值改为「固定值」触发器 + 默认值弹窗（人员/部门 \| 动态参数→当前用户） |
| **刚落地** | 三端样式过一遍：画布 pad 12×24 / 标题 600·lh22·白底触发器；属性行 mt24 / 标签 lh20 / sm→32·14；填充区 attribute-explain 同行；禁用底 #f3f5f8；预览 org-panel 450 对齐 |
| **刚落地** | 全控件样式核对：input/select/date lh22；textarea h76；radio/check gap8；switch 关态 #c7c7c7·44×22；评分/级联设计态不灰；流水号白底占位色；系统字段 #c7c7c7；iconSelect/upload/location 对齐 |
| **跳过** | 描述编辑器工具栏裁剪（用户明确先不裁）；正式 npm publish（仍过早，见 docs/02-phase1/12） |
| **刚落地** | 暗色/定制主题收口：修 `--sd-color-disabled-bg` 自引用；货架分组标题/单复选/下拉 tag/颜色/组织触发器与弹窗/流水号系统字段/编码框/公式弹窗全面改走 `--sd-*`；暗色 placeholder 提到 0.45 |
| **刚落地** | 布局嵌套对齐氚云：`docs/02-phase1/16-布局控件嵌套规则-氚云对照.md`；页签可装子表/多列/描述；禁分组标题与嵌套页签；多列禁描述/分组；标签页 singleton；playground 已验子表入页签 / 分组拒入不丢 |
| **刚落地** | 计算公式/表达式入口对齐隐藏条件：点文本框开弹层 + 清除，去掉下方「编辑公式」按钮 |
| **刚落地** | ①默认值公式运行时求值 ②关联回填闭环 ③人员可见性（allowViewData / fillMap / pickRelatedRecord） |
| **刚落地（先到这）** | 窄屏/手机：标签强制顶部；多列/页签内/子表一行一组件；手机左右边距收紧（≤480 或设备=手机） |
| **刚落地** | 人员多选 / 部门多选独立接入包：`docs/kits/人员部门多选接入包.zip` |
| **刚落地** | 公式手册第 4～8 批回写并重打包：`docs/02-phase1/15-公式编辑器完整复刻手册.zip` |
| **刚落地** | ①分片上传进度（`createDemoChunkUpload` / `runChunkedUpload` + 列表进度条） |
| **刚落地** | ③规则依赖图脏传播（`compileRuleGraph` / `evaluateRulesIncremental`） |
| **刚落地** | ④ linkage 扩展：`copy` / `setFormula` |
| **刚落地** | 生产验证宿主：`apps/platform-web`（5180）+ `apps/platform-api`（8787）；见 `apps/README.md` |
| **下一步** | 平台能力加深（流程嵌入/权限/Spring 后端换接）+ 手感点名 + 全局性能扫描 |
| playground | `http://127.0.0.1:5173/` · 平台 `http://127.0.0.1:5180/` |

## 已对齐（相对 docs/13 + lab 源码）

- 画布：红端口/绿锚/红辅助线、工具栏左下、正交折线、条件虚线、端口拖线、折点、端点改附着、标签拖、框选、Shift/Ctrl 加减选、else→抄送拦截
- 货架：指针拖入 + 跟手幽灵；落点=节点中心（实测宽高）
- 属性：基础=参与者 chip+权限矩阵；高级=双列按钮/齿轮/多人文案/流转规则/通知/限时
- 弹层：参与者 640 五 Tab（函数二级）；组织树内置 OrgTreeView，宿主可 `:org-tree` / `:catalog` 注入
- 回放：Pulse + EdgeFlow 圆点滑行 + 边 flowed/flowing/pending
- viewer

## 仍可加深（验收时可点名）

| 优先级 | 项 | 说明 |
|---|---|---|
| 进行中 | **生产验证平台加深** | `apps/platform-*` 已通设计→保存→填报；待：流程设计嵌入、权限、Spring 换接 |
| 高 | **手感残留点名修** | playground / 平台扫一遍，按你点名改 |
| 中 | D10 控件皮肤更深 | Naive 级细节按需 |
| 低 | 附件正式预览服务 / 钉钉 / AI | 宿主对接 |
| 低 | `theme.components` 余量 | 按需 |
| 后置 | npm publish / 文档站 | 仍过早（见 12） |
| 跳过 | 描述编辑器工具栏裁剪 | 先不裁 |
| 一期不接 | P4 CM5 | 待另裁 |

已完成：分片上传进度 · 规则依赖图 · linkage copy/setFormula · 窄屏紧凑布局 · platform 宿主骨架}

## 禁止

- 从 A1/A2 重开  
- 把 Flowable 节点枚举写进 flow-schema 必选枚举（type 仍自由字符串；氚云模板仅在 props/defaults）  
- 丢失 handoff / 25 / 二期提纲  
- 随意换 playground 端口（固定 5173）
