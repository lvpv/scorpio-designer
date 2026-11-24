# 继续讨论 · 无缝衔接卡

> **触发语**：用户说「继续讨论」「继续」「接着上次」「接着讨论」「jixu」等。  
> **动作**：加载本卡 + `AGENTS.md` + `docs/00-handoff/`，从「停在哪里」接着说，禁止让用户重复前因后果。

## 一句话现状

战略主链已收口（见 26）。表单 M0～M4 + P0/P1 已推进；流程二期主路径已齐。  
**主题底座**已定：`docs/02-phase1/09-主题与视觉规范.md` + `@scorpio/ui` `--sd-*`（含暗色切换 + ThemeEditor）。  
自测入口：**`http://127.0.0.1:5173/`**（唯一端口，`strictPort`）。  
差距表：`docs/00-handoff/05-验证仓一对一差距全表.md`。

## 停在哪里（续聊起点）

| 状态 | 说明 |
|---|---|
| 已拍板 | A～F → `docs/01-strategy/26-已拍板摘要.md` |
| 表单 | M0～M4 ✅；P0/P1 大部分 ✅；布局/折叠/拖宽 ✅ |
| 主题 | 主题编辑器 + 暗色切换 + `applyColorMode` / `SdConfigProvider` ✅ |
| **刚落地** | **地址**：`filterable` 默认开（Cascader 面板搜索） |
| **刚落地** | **宿主适配器**：`FormDesigner` / `FormRenderer` 支持 `:field-adapters`；playground 演示 `pickLocation` + `previewFile`（非图片新开页） |
| **刚落地** | **`theme.components` 扩面**：Input/Select/Switch/DatePicker 读 `--sd-comp-*`；ThemeEditor 新增「组件」页（持久化） |
| **刚自测** | 见本轮浏览器冒烟（地址可搜索 + 主题组件页 + 位置适配） |
| **下一步** | ① 按控件继续加深（数字/日期细节、描述编辑器裁剪） ② Pagination 等再接 `--sd-comp-*` ③ 子表汇总/人员可见性（延期项） |
| playground | `http://127.0.0.1:5173/` |

## 已对齐（相对 docs/13 + lab 源码）

- 画布：红端口/绿锚/红辅助线、工具栏左下、正交折线、条件虚线、端口拖线、折点、端点改附着、标签拖、框选、Shift/Ctrl 加减选、else→抄送拦截
- 货架：指针拖入 + 跟手幽灵；落点=节点中心（实测宽高）
- 属性：基础=参与者 chip+权限矩阵；高级=双列按钮/齿轮/多人文案/流转规则/通知/限时
- 弹层：参与者 640 五 Tab（函数二级）；组织树内置 OrgTreeView，宿主可 `:org-tree` / `:catalog` 注入
- 回放：Pulse + EdgeFlow 圆点滑行 + 边 flowed/flowing/pending
- viewer

## 仍可加深（验收时可点名）

- D10 控件皮肤：面板已对齐 `.sd-control` 观感；更深 Naive 级细节可再点
- AI 审批 / 钉钉：流程设置已有模式/触发/自定义文案；更深宿主对接另议
- 附件：playground 已演示 `previewFile`；正式在线预览服务由宿主对接
- `theme.components`：Button/Input/Select/Switch/DatePicker 已接；其余按需

## 禁止

- 从 A1/A2 重开  
- 把 Flowable 节点枚举写进 flow-schema 必选枚举（type 仍自由字符串；氚云模板仅在 props/defaults）  
- 丢失 handoff / 25 / 二期提纲  
- 随意换 playground 端口（固定 5173）
