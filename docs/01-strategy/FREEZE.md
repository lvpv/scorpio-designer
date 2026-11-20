# forge-designer · 冻结政策（已确认 · 2026-11-20）

> 用户裁决 **A3 = 硬冻结**。对象是原验证仓 `forge-admin/forge-designer`（本仓 `reference/forge-designer-lab/` 为只读副本）。  
> 通用产品主线在 **`Scorpio-Designer`**。详见 [23-通用设计器转向决策.md](./23-通用设计器转向决策.md)。

## 允许

- 阻塞运行/构建的缺陷修复
- 文档勘误、链接修正
- 对照实验（氚云/Forge）的**只读**补充记录
- 为新仓迁移提供摘录说明（通用 API 只在 Scorpio-Designer 落地）

## 禁止

- 新功能、新控件、新流程节点产品能力
- 以「通用化 / npm 发布」为目标的重构
- 继续扩大氚云像素对齐或 Forge 专用耦合作为验收标准
- 在 `forge-designer` 里把 FormRenderer / UiAdapter / FlowViewer 做成产品交付

## 定位

方案验证实验室与对照参考：几何、插件模型、schema 经验、[docs/22](../../reference/forge-designer-lab/docs/22-宿主集成能力与缺口.md) 缺口清单。  
可迁移项见 [24-可迁移资产清单.md](./24-可迁移资产清单.md)。

## 新需求去向

一律在本工作区 **Scorpio-Designer** 推进，按该仓一期/二期里程碑推进。
