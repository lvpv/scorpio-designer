# 迁仓清单（2026-11-20）

## 迁入 Scorpio-Designer

| 来源 | 目标 |
|---|---|
| `forge-admin/forge-designer/**`（不含 node_modules/dist） | `reference/forge-designer-lab/` |
| `Forge-Lowode/scorpio-designer/docs/*` | `docs/01-strategy` / `02-phase1` / `03-open-questions` |
| `forge-designer/docs/23,24` + FREEZE | `docs/01-strategy/` |
| Cursor plan `通用设计器方向评估_90a00b4f.plan.md` | `reference/plans/` |
| transcript 用户原话 / compaction INDEX / segment 025–028 | `reference/conversation/` |
| 新写交接 | `AGENTS.md` `CONTINUE.md` `docs/00-handoff/` |

## 原位置处理

| 位置 | 处理 |
|---|---|
| `forge-admin/forge-designer` | **保留**源码副本 + `MOVED.md` 指针（未删除） |
| `Forge-Lowode/scorpio-designer` | **保留** + `MOVED.md` 指针（未删除） |

## 未迁（有意）

- `node_modules` / `dist` / `.vite`
- 完整 jsonl（过大）；路径见 `reference/conversation/TRANSCRIPT-SOURCE.md`
- compaction segment 000–024；以 lab docs + DESIGN 为准
