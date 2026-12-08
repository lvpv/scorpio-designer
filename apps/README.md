# Scorpio 生产验证平台（前后端分离）

完整宿主，用于验证 `@scorpio/*` 设计器在真实产品中的接入。

## 技术栈

| 端 | 选型 | 说明 |
|---|---|---|
| 前端 | Vue 3 + Vite + Pinia + Vue Router | 对齐 `Forge-Lowode/scorpio-lowcode-design-web` |
| UI | 自研视觉 + `@scorpio/designer-ui` | 工作台/应用卡/时间线，避免「纯表格 CRUD」 |
| 设计器 | `@scorpio/form-designer` / `form-renderer` | 嵌入设计与填报 |
| 后端 | Hono + JSON 文件库 | 验证闭环；正式可换 **Java 21 + scorpio-framework** |

## 启动

```bash
# 根目录
pnpm install

# 终端 1：API
pnpm --filter @scorpio/platform-api dev
# → http://127.0.0.1:8787

# 终端 2：Web
pnpm --filter @scorpio/platform-web dev
# → http://127.0.0.1:5180
```

## 验证路径

1. 打开工作台 → 应用库  
2. 「打开设计器」改表单 → **保存 Schema**  
3. 「发起填报」提交 → 「动态」可见记录  

## 与 Forge-Lowode 的关系

- 本目录是 **Scorpio-Designer 仓内的生产验证宿主**  
- 企业级后端（Sa-Token / MyBatis / Flowable）继续落在 `Forge-Lowode/scorpio-framework`  
- 迁移时：API 契约 `/api/apps` `/api/entries` `/api/upload` 可直接映射到 Spring 控制器  
