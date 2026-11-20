# 继续讨论 · 无缝衔接卡

> **触发语**：用户说「继续讨论」「继续」「接着上次」「接着讨论」等。  
> **动作**：加载本卡 + `AGENTS.md` + `docs/00-handoff/`，从「停在哪里」接着说，禁止让用户重复前因后果。

## 一句话现状

我们已认定：`forge-designer` 是氚云/Forge **验证仓**，不适合绞杀成通用 npm 库；正在新工作区 `Scorpio-Designer` 做通用设计器。  
**战略主链已收口；M0～M4 文档/工程齐；本地 git 已建**。npm publish **太早不做**；无 remote。M2 观感打磨后置（见 25）。  
**下一拍**：M2 体验打磨，或挑延期项；remote/publish 另议。禁止从 A1/A2 重开。

## 停在哪里（续聊起点）

**禁止从 A1/A2 重开。** A～F 主链与剩余默认项已收口；交付文档已齐。

| 状态 | 说明 |
|---|---|
| 已拍板 | A1–A3、B1–B4、C3–C4、D1–D2、E1、F4 + 默认项 C1/C2/C5/D3/D4/E2/E3/F1/F2/G1 → 见 `docs/01-strategy/26-已拍板摘要.md` |
| 已出设计 | **确定版架构** → `docs/02-phase1/06-确定版架构.md`；对照 05；细则 04 |
| 已出开工单 | M0～M4 → `docs/02-phase1/03-一期开工清单.md`（已按 06 修正） |
| **下一拍** | **M2 体验打磨**（见 25），或挑延期项；remote / npm publish 另议（publish 仍过早） |

完整议题表：`docs/03-open-questions/03-开放讨论议题.md`  
评估计划默认建议：`reference/plans/通用设计器方向评估_90a00b4f.plan.md`

## 续聊时 Agent 应立刻知道的硬事实

| 事实 | 说明 |
|---|---|
| 工作区 | `/Users/lvpb/Space/AISpace/Scorpio-Designer` |
| 验证参考 | `reference/forge-designer-lab/`（原 forge-admin 内 forge-designer） |
| 原 Forge 仓 | 仍保留副本；已加「迁出指针」，不再作为通用产品主线 |
| 文档状态 | 战略主链已拍板（见 23/26）；详细设计与开工清单已出；**未下令前不写大规模业务代码** |
| 目标 | 任意 Vue3 项目 npm/源码引入；可扩展；与 Forge/氚云品牌脱钩 |
| 评估结论 | 建议新仓 + 表单优先 + Headless/Adapter 第一天；流程二期 |
| 验证仓痛点 | Naive 写死、无一等公民 Renderer/Viewer、货架耦合 Forge createField、氚云对照污染 API（见 lab `docs/22`） |
| 可带走 | 正交几何思想、Plugin Registry、schema 分层经验、docs/22 作反例 DoD |
| 不带走 | 氚云像素全集、Forge runtime 假设、巨型 contract 对照 JSON |
| 原对话 | transcript `da190f18-b519-4a83-8f6d-c3067b456364`；用户原话见 `reference/conversation/` |

## 续聊开场模板（Agent 用）

> 战略主链已收口（见 26）。下一拍等你下令「开工」进 M0，或改某一条已拍板项。  
> **禁止从 A1/A2 重开。** 需要复述可说编号（如「复述 26」「复述 C4」）。

## 禁止

- 要求用户「再讲一遍为什么不做 forge-designer」
- **从 A1/A2 重开已收口的战略讨论**
- 未下令就开始大规模实现 packages
- 丢失 `docs/00-handoff` 与 `reference/conversation` 中的问题清单
