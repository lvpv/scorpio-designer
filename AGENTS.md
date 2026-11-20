# Scorpio-Designer · Agent 必读入口

> 本目录是**通用设计器**唯一工作区。  
> 用户若说 **「继续讨论」** / **「继续」** / **「接着上次」**：立即执行下方流程，禁止要求用户复述历史。

## 「继续讨论」标准流程（必须）

1. 读本文件全文  
2. 读 [CONTINUE.md](./CONTINUE.md)  
3. 读 [docs/00-handoff/README.md](./docs/00-handoff/README.md) 并按其中顺序加载交接文档  
4. 读 [docs/03-open-questions/03-开放讨论议题.md](./docs/03-open-questions/03-开放讨论议题.md)  
5. 用一句话确认当前卡点（战略讨论未拍板 / 待用户裁决），然后**从上次停顿点接着讨论**，不要重开话题、不要让用户重复背景  

## 本仓是什么

面向任意 Vue3 项目的通用表单/流程设计器（建议 npm `@scorpio/*`）。  
验证实现参考仓在 `reference/forge-designer-lab/`（自原 `forge-admin/forge-designer` 迁入，**不含** node_modules）。

## 当前阶段（截至迁仓日 2026-11-20）

- **正在做**：战略讨论与范围裁决（文档草案已齐，**决策未拍板**）  
- **不该做**：在未裁决前大规模写业务代码；在 forge-admin 里继续扩设计器功能  
- **用户明确要求**：信息不丢、新对话无缝衔接；文档落地 ≠ 已拍板  

## 目录地图

| 路径 | 内容 |
|---|---|
| `docs/00-handoff/` | **前因后果、讨论纪要、能力结论、续聊指针**（最高优先） |
| `docs/01-strategy/` | 定位、转向决策草案、冻结提案、迁移资产清单 |
| `docs/02-phase1/` | 一期实施计划、form-schema v1 草案 |
| `docs/01-strategy/25-*.md` | **延期项总表**（讨论中「留到后面」必须写入） |
| `docs/03-open-questions/` | 开放讨论议题 A～G（不止原 6 项） |
| `reference/forge-designer-lab/` | 验证期完整源码+docs（只读参考） |
| `reference/plans/` | 评估计划原文 |
| `reference/conversation/` | 用户原话摘录、compaction 索引与后期片段 |
| `packages/` | 新产品包骨架（待裁决后实现） |

## 原则

- 用户裁决优先于文档「倾向」  
- 禁止从 `forge-designer-lab` 整目录复制改名当通用 API  
- 不擅自 git push  
- 裁决结果回写 `docs/01-strategy/23-*.md` 状态表  

## 原对话来源

见 `reference/conversation/TRANSCRIPT-SOURCE.md`（Cursor transcript `da190f18-…`）。
