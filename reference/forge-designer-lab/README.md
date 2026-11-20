# forge-designer

Forge 表单设计器与流程设计器工作区（可嵌入组件库 + playground）。

> **转向草案（待裁决）**：建议本仓冻结为验证资产；通用产品主线迁 **`scorpio-designer`**（`@scorpio/*`）。  
> 见 [FREEZE.md](./FREEZE.md)、[docs/23-通用设计器转向决策.md](./docs/23-通用设计器转向决策.md)、讨论议题 `scorpio-designer/docs/03-开放讨论议题.md`。

## 快速开始

```bash
cd forge-designer
pnpm install
pnpm --filter forge-designer dev   # http://127.0.0.1:5175
```

或：

```bash
cd forge-designer/app && pnpm install && pnpm dev
```

## 质量门禁

```bash
cd forge-designer
pnpm check:contracts   # 契约 JSON ⊂ fixtures / 类型字面量
pnpm smoke             # fixtures + embed 导出面 + 回放帧
pnpm build:types       # form-schema / flow-schema / designer-core / flow-geometry
pnpm accept:geometry   # 氚云 vs Forge 正交折线并排（docs/21）
pnpm build:app         # playground 生产构建
pnpm quality           # contracts + smoke + types + geometry + build:app
```

## 包边界

| 包 | 职责 |
|---|---|
| `@forge/designer-core` | Registry、inject 键、History/Selection |
| `@forge/form-schema` / `@forge/flow-schema` | 类型冻结 |
| `@forge/flow-geometry` | 正交连线几何（TS） |
| `@forge/form-plugins` | 表单画布/货架/布局/Preview/Inspector/`createFormDesigner` |
| `@forge/flow-plugins` | FlowCanvas/NodeCatalog/回放/`createFlowDesigner` |
| `app/` | playground 装配：Designer 壳、widgets、schema/flowModel、embed |

源码经 Vite alias 直达；`pnpm build:types` 产出 `packages/*/dist` 声明供宿主引用。

## 嵌入其它项目

```js
import {
  ForgeFormDesigner,
  ForgeFlowDesigner,
  createDesignerRegistry,
  formRuntimeKey,
  flowRuntimeKey,
} from './app/src/embed'
```

宿主容器需 `height: 100%; min-height: 0`。表单须 `provide(formRuntimeKey, { CanvasField, Icon, createField, … })`。

- 扩展：[docs/18-扩展指南.md](docs/18-扩展指南.md)
- 装配：[docs/20-嵌入装配指南.md](docs/20-嵌入装配指南.md)
- 架构：[docs/17-设计器组件化架构方案.md](docs/17-设计器组件化架构方案.md)
- 并排验收：[docs/21-并排截图验收.md](docs/21-并排截图验收.md)
- 宿主集成与缺口：[docs/22-宿主集成能力与缺口.md](docs/22-宿主集成能力与缺口.md)
- 转向决策：[docs/23-通用设计器转向决策.md](docs/23-通用设计器转向决策.md)
- 可迁移资产：[docs/24-可迁移资产清单.md](docs/24-可迁移资产清单.md)

## 目录

| 路径 | 内容 |
|---|---|
| `DESIGN.md` | 视觉令牌 |
| `docs/` | 规范与架构（11 / 14 / 16 / 17–22） |
| `contract/` | 机器可读契约 |
| `fixtures/` | 表单 schema / 流程模型 / BPMN |
| `packages/` | 可嵌入官方包 |
| `app/` | playground |
| `scripts/` | `embed-smoke` / `check-contract-types` |

## 验收口径

1. `contract/form-field-props.json` 属性键
2. `contract/form-level-settings.json` 表单级设置
3. `contract/flow-node-props.json` 节点语义（含 `fillSheet` / `join`）
4. `contract/flow-settings.json` 流程设置
5. `fixtures/` 可被设计器打开；`pnpm smoke` 通过
