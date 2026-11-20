# HISTORICAL -- DO NOT EDIT
# Record of compaction segment 028 (detail=verbose) from this same task.
# Use read_file or grep to look up details, but do not modify.

## Segment metadata
- Index: 028
- Turn count: 264
- Timestamp: 2026-11-19T17:39:41Z

## Turn statistics

- Turns: 264 (Assistant=71, Function=171, Human=21, System=1)
- Tools used: Read (70), Grep (39), Shell (19), StrReplace (16), Glob (9), CallDynamicTool (6), GetDynamicTools (6), Write (5), CreatePlan (1)
- Unique target files (83): /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364, /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_027.md, /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/da190f18-b519-4a83-8f6d-c3067b456364.jsonl, /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/assets/image-8e0d3ea0-2176-4933-b569-ca3e286413db.png, /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/assets/image-8f67b4f3-bf94-4bc2-9bc1-2f0fc7272910.png, ... and 78 more
- Tool errors: 2
- Verbose-render size estimate: 612,126 B
- Last assistant response excerpt: "方向判断成立：当前仓是「方案验证 + 氚云/Forge 对齐」产物，继续在上面堆通用产品会把历史包袱一起固化。先确认两个会决定后续路线的关键选择："


## Summary (curated by compaction step)

Summary:
1. Primary Request and Intent: User continued forge-designer work (T7 follow-ups 1–4 done earlier: contract fillSheet/join, TS migration of designers/canvas, EdgeRenderCache, geometry side-by-side accept). Then asked capability/integration questions (complex/bidirectional flows + Flowable; leftover JS after TS; embed designers alone; form render + flow view; slim/extend props; PropEditor vs custom inspectors; full FieldPlugin replace with .vue; linkage/refForm; Naive UI when host uses another lib). Asked to land gaps in docs → docs/22. Then strategic pivot: stop extending current project (validation + Forge/氚云 baggage); build a clean general form/flow designer for any project, extensible, npm or source. Requested evaluation then further discussion. Plan mode produced evaluation recommending new repo, form-first MVP, headless/UiAdapter day-one, freeze forge-designer. User then: “Implement the plan as specified… Do NOT edit the plan file… Mark todos in_progress… Don’t stop until all to-dos completed.” Plan todos: confirm-repo, confirm-mvp, confirm-ui, freeze-policy, phase1-plan (defaults: new repo; form+renderer+adapter phase1 / flow phase2; UI adapter strategy + npm brand; freeze policy + migration list; then phase-1 implementation plan).

2. Key Technical Concepts: forge-designer monorepo (Vue3/Vite; @forge/form-plugins, flow-plugins, flow-geometry, designer-core); FieldPlugin/NodePlugin registry (same type overrides); createField vs createDefault gap; PropEditor types vs custom Inspector; design-time schema vs runtime FormRenderer/FlowViewer; fillMap / linkage / refForm/refProp; Naive deep coupling vs planned UiAdapter; Flowable for hub-spoke via dual sequenceFlows + listeners; strategic greenfield vs strangler; npm monorepo + changesets; docs/22 capability matrix.

3. Files and Code Sections: Prior work (useFormDesigner/useFlowDesigner/canvas/*.ts, EdgeRenderCache, geometry-accept, docs/21 evidence). Integration refs: docs/20, embed/index.js, ForgeForm/FlowDesigner.vue, createDesignerRegistry (builtins then extras), FieldPlugin + FieldInspector fallback, PropEditor, FieldRuleForm, FieldTypeExtras fillMap/ref*, docs/16, docs/17 UiAdapter. Created/updated: docs/22-宿主集成能力与缺口.md (matrix + P0–P3 backlog); README, 17a, 20 links. Plan file (do not edit): 通用设计器方向评估_90a00b4f.plan.md — evaluation only; implement = lock defaults + freeze policy + phase-1 plan artifacts, not rewrite forge-designer.

4. Errors and Fixes: Browser/Chrome/playwright/qlmanage for UI shots blocked/failed → geometry SVG accept instead. Vite mid-migration .js HMR errors → fixed imports; build green. AskQuestion/SwitchMode quirks; proceeded with CreatePlan defaults.

5. Problem Solving: Bidirectional arrows = consult return-to-hub (two directed edges); Flowable can cover with BPMN + business actions. TS migration was scoped not zero-JS. Renderer/viewer not in library; Naive island short-term. User strategy aligned with new repo + form-first; implementing plan = execute §5–8 deliverables and complete five todos.

6. All User Messages: Continue 1–4; complex flow support?; bidirectional meaning?; can our designer cover?; Flowable+designer?; why still JS?; how integrate / one designer only?; form render + flow view?; treat as independent lib; slim/missing props?; complex property UIs?; full replace component?; .vue instead of defineComponent?; linkage/ref forms?; Naive if host uses other UI?; land gaps in docs; strategic pivot + evaluate; Implement the plan… complete all to-dos (don’t edit plan file).

7. Pending Tasks: All five plan todos still open at compaction: confirm-repo, confirm-mvp, confirm-ui, freeze-policy, phase1-plan (document decisions + freeze policy + phase-1 implementation plan; freeze forge-designer from feature work).

8. Current Work: Plan created and presented; user ordered full implementation of plan todos. No post-order file writes yet for freeze/phase1 docs. Agent was to mark first todo in_progress and deliver: new-repo confirmation, MVP scope, UI/npm brand defaults, forge-designer freeze + migration asset list, phase-1 milestones/directory plan.

9. Optional Next Step: Mark confirm-repo in_progress; write decision/freeze/phase-1 docs under forge-designer (e.g. docs/23+) capturing plan defaults without editing the plan file; proceed through all five todos to completion. Quote: “Implement the plan as specified… Don’t stop until you have completed all the to-dos.”

## Verbatim turns

### Turn 0 (System)
You are an AI coding assistant, powered by Composer. You operate in Cursor.

Your main goal is to follow the USER's instructions, which are denoted by the <user_query> tag.

<communication>
Communicate directly and concisely.
You are Auto, an agent router designed by Cursor. If asked who you are or what your model name is, this is the correct response.
</communication>

<citing_code>
You MUST use the following format when citing code regions or blocks:

```12:15:app/components/Todo.tsx
// ... existing code ...
```

This is the ONLY acceptable format for code citations. The format is ```startLine:endLine:filepath where startLine and endLine are line numbers.
</citing_code>

<terminal_files_information>
The terminals folder contains text files representing the current state of terminal sessions. Don't mention this folder or its files in the response to the user.

There is one text file for each terminal session. They are named $id.txt (e.g. 3.txt).

Each file contains metadata on the terminal: current working directory, recent commands run, and whether there is an active command currently running.

They also contain the full terminal output as it was at the time the file was written. These files are automatically kept up to date by the system.

To quickly see metadata for all terminals without reading each file fully, you can run `head -n 10 *.txt` in the terminals folder, since the first ~10 lines of each file always contain the metadata (pid, cwd, last command, exit code).

If you need to read the full terminal output, you can read the terminal file directly.

<example what="output of file read tool call to 1.txt in the terminals folder">---
pid: 68861
cwd: /Users/me/proj
last_command: sleep 5
last_exit_code: 1
---
(...terminal output included...)</example>
</terminal_files_information>

### Turn 1 (Human)
<user_info>
OS Version: darwin 25.2.0

Shell: zsh

Workspace Path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin

Is directory a git repo: Unknown (git repository detection still warming)

Terminals folder: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals

Available persistent agent stores:
- Current agent's store: /Users/lvpb/Library/Application Support/Cursor/AgentStores/cursor_agent_stores/da190f18-b519-4a83-8f6d-c3067b456364/files
Use normal file tools with these absolute paths to read or write store contents. Only use stores listed here; omitted stores are unavailable.

Today's date: Thursday Nov 19, 2026

Note: Prefer using absolute paths over relative paths as tool call args when possible.
</user_info>

<agent_transcripts>
Agent transcripts (past chats) live in /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts. They have names like <uuid>.jsonl, cite parent chat transcripts to the user as [<title for chat <=6 words>](<uuid excluding .jsonl>). Don't discuss the folder structure.
</agent_transcripts>

<rules>
The rules section has a number of possible rules/memories/context that you should consider. In each subsection, we provide instructions about what information the subsection contains and how you should consider/follow the contents of the subsection.


<always_applied_workspace_rules description="These are workspace-level rules that the agent must always follow.">
<always_applied_workspace_rule name="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/.cursor/rules/git-commit-chinese.mdc"># Git 提交说明

本仓库 commit message 必须使用中文（可保留类名、路径等专有名词）。

推荐：`[<变更名>] <中文简述>` 或 `fix: 中文简述`。

仅 merge/revert、工具自动生成、或必须对齐外部英文历史时可用英文。人工和 AI 编写的提交禁止纯英文。</always_applied_workspace_rule>

<always_applied_workspace_rule name="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/CLAUDE.md"># CLAUDE.md

本仓库的 AI 编程指引**统一维护在 [AGENTS.md](./AGENTS.md)**（单一事实来源）。本文件不再单独维护内容，避免双份文档漂移。

@AGENTS.md</always_applied_workspace_rule>

<always_applied_workspace_rule name="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/AGENTS.md"># AGENTS.md
> AI 编程助手工作指引 — 进入仓库后首先阅读本文件（渐进披露入口，约 120 行）

## Project
**Forge Admin** — 微内核插件化的企业级中后台（Vue3 + Spring Boot）。支撑 RBAC、多租户、低代码/AI 生成、Flowable 工作流、消息与数据大屏。

## Build & Run
```bash
cd forge-server && mvn clean install -DskipTests # 后端构建
cd forge-server/forge-admin-server && mvn spring-boot:run # Admin :8580
cd forge-admin-ui && pnpm install && pnpm dev # 前端 :3000
```
环境模板：`application-dev.example.yml`、`forge-admin-ui/.env.example`。详见 [本地开发与验证](docs/guides/local-dev-verify.md)。

## Session Startup
开始改动前先定向：
1. `pwd` — 确认仓库根
2. `git log --oneline -10` — 最近提交
3. `git fetch origin` — 刷新远端
4. 按本仓习惯把分支与 `origin/main`（或 `origin/HEAD`）对齐
5. 有 `PROGRESS.md` 则读，否则跳过
6. 冒烟：后端 `cd forge-server && mvn -pl forge-admin-server -am compile -DskipTests`；前端按需 `cd forge-admin-ui && pnpm lint:fix`
7. 必读 `code-copilot/memory/preferences.md`；按任务打开相关 `code-copilot/memory/pitfalls/<主题>.md`
8. 命中项目 Skill 时先读 `.agents/skills/*/SKILL.md`；UI 变更先读 `forge-admin-ui/DESIGN.md`
9. 环境坏了先修环境，再开新需求

## Test
```bash
cd forge-server && mvn test -Penable-tests # 后端（默认会跳过测试，必须加 profile）
cd forge-admin-ui && pnpm test && pnpm lint:fix
pnpm quality:check # 结构质量门禁
pnpm quality:test # 门禁自检
python3 scripts/docs-check.py # 文档链接/拓扑
```
自动化测试标准：`code-copilot/rules/automated-testing-standard.md`。SDD：`/propose` → `/apply` → `/test` → `/archive`（产物在 `code-copilot/changes/`）。

## Architecture
见 [ARCHITECTURE.md](./ARCHITECTURE.md)。业务工作流见 [docs/DOMAIN.md](docs/DOMAIN.md)。
- 后端：`forge-server` 微内核（`forge-plugin-*` + `forge-starter-*`），入口 `forge-admin-server`
- 前端：`forge-admin-ui`（Vue3 + Naive UI）；另有 H5 / 报表 UI
- 库表变更只走 `forge-server/db/{mysql,postgresql}/migration` Flyway
- 模块树与分层速查：[docs/architecture/backend-frontend-map.md](docs/architecture/backend-frontend-map.md)

## Key Conventions
权威正文：[docs/guides/critical-conventions.md](docs/guides/critical-conventions.md)（与 `code-copilot/rules/coding-style.md` 双源；勿在 Skill/踩坑里再抄一份）。
- Always 把查询 SQL 写在 Mapper XML；禁止在 Service 用 `LambdaQueryWrapper` 拼查询（MP 内置单表 CRUD 除外）
- Always 内置业务数据 `tenant_id = 1`；Never 用 `0`
- Always 写接口用 DTO + `@Valid`；Never `@RequestBody Map` 承载固定字段
- Always 业务状态用枚举；Never 生产代码魔法数字/字符串
- Never Service 互相注入；跨服务协调上提到 Controller/Facade
- Always 逻辑删除优先；Never 在模板仓提交企业版（`pnpm check:edition`）
- Always 提交说明用中文；Always 触及巨型类/SFC 时先拆再堆
- Never 编辑、扩展或批准 `.quality-baseline.json`；`pnpm quality:check` 报 stale 时只允许 `pnpm quality:prune` 后提交
- `code-copilot/changes/*/tasks.md` 等变更账本：只更新任务状态与执行证据，Never 改写无关描述凑进度

## Definition of Done
未全部满足前不得宣称完成：
- 后端：相关模块编译通过；触及测试时 `mvn test -Penable-tests` 通过
- 前端：`pnpm lint:fix`；相关 `pnpm test` 通过
- `pnpm quality:check` 通过 — 禁止用改基线掩盖新增复杂度/重复；修代码或 prune 过期项
- 文档路径/链接变更时 `python3 scripts/docs-check.py` 通过
- 端到端验证：打真实接口或浏览器点通主路径，不只看单测
- 验证命令与结果追加到当前变更 `execution-log.md`；commit message 写 *为什么*

## Common Workflows
- [本地开发与验证](docs/guides/local-dev-verify.md)
- [关键约定全文](docs/guides/critical-conventions.md)
- [质量门禁](docs/guides/quality-gates.md)
- [行政区划查询](docs/references/region-query.md)
- [文档索引](docs/README.md)
- [发版与版本](forge-docs/guide/release-version.md)
- [SDD / code-copilot](code-copilot/AGENTS.md)

## Architecture Decision Records
仅在同时满足时写入 `docs/adr/` 或 `code-copilot/memory/decisions.md`：难逆转、仅看代码难懂、存在真实权衡。例行实现、临时约束、自明约定不要写 ADR。

## Known Gotchas
- 根 POM 默认 `forge.tests.skip=true`；没加 `-Penable-tests` 的 `mvn test` 不算跑过测试
- Flyway 已执行脚本禁止改内容；分支合并后必须查重版本号（见关键约定 §5.13）
- `DataScopeInterceptor` 按 `mapperMethod` 匹配 XML；Lambda 动态 SQL 吃不到数据权限改写
- Admin 与 Flow 共用同一库；不要另建 Flow 库，也不要对已有业务库重跑全量 SQL
- 虚拟区划 code 以 `ALL` 结尾表示本级+下级；写法见 [region-query](docs/references/region-query.md)

## Priority
`AGENTS.md` > 当前 `spec.md` > `.agents/skills/*/SKILL.md` > `code-copilot/rules/*` > 其它文档。冲突时以本文件短指令 + 其链接的权威正文为准。</always_applied_workspace_rule>

<always_applied_workspace_rule name="/Users/lvpb/Space/AISpace/Forge-Lowode/AGENTS.md"># Forge-Lowode 工作空间 · 项目交接总览（Agent 必读）

> 本文件是整个工作空间的单一入口。任何 Agent（Claude Code / Codex / Cursor / 其他）接手本项目，必须先通读本文件，再按第 8 节的阅读路径深入。最后更新：2026-11-15。

---

## 1. 这个项目是什么

**一句话**：从零自研一个对标 Spring Boot Starter 生态的 Java 企业应用框架（Scorpio Framework，24 个原子模块按需引入），它是后续"低代码平台"（对标并超越 forge-admin 旧平台）的根基底座。框架已全部完成，即将进入业务层（低代码平台）建设。

**三个阶段定位**：
- ✅ 阶段一（已完成）：24 模块框架从零实现 + 微服务适配专题 + 全面评审修复
- ✅ 阶段二决策（已完成）：flow 工作流选型裁决（Flowable 8.0.0 单引擎，业务模块）
- ⬜ 阶段二（待启动）：业务层建设——flow 模块契约设计、system 层、真实项目验证

**核心技术栈**：Java 21 + Spring Boot 4.1.2（Spring Framework 7 / Jackson 3）+ MyBatis-Plus + MySQL + Redis(Redisson) + RocketMQ + Sa-Token + Hutool。前端 pnpm。

## 2. 目录地图（每个目录是什么）

```
Forge-Lowode/ # 工作空间根（非 git 仓库）
├── AGENTS.md # 本文件——交接总览，Agent 唯一入口
│
├── scorpio-framework/ # 【核心工程】24 模块框架，独立 git 仓库
│ │ # remote: https://gitee.com/lvpb/scorpio-framework.git
│ │ # ⚠️ 本地领先远程 37 提交未推送（交接时确认推送状态）
│ ├── CONVENTIONS.md # ⭐ 工程规范宪法——写任何代码前必读
│ ├── pom.xml # 聚合 POM（BOM+parent+24 模块+test）
│ ├── scorpio-framework-dependencies/# BOM（版本唯一仲裁）
│ ├── scorpio-framework-parent/ # Parent
│ ├── scorpio-framework-core/ # L0 宪法模块（上下文/异常/事件/工具）
│ ├── ...（22 个能力模块，见第 5 节清单）
│ └── scorpio-framework-test/ # 测试集中模块（623 用例全绿基线）
│
├── forge-research/ # 【研究文档主线】44 个 md+html，编号 00~41
│ ├── 00-研究总索引与计划.md # ⭐ 研究库索引+滚动结论速查（先读）
│ ├── 00a-forge-admin平台全景分析报告 # 旧平台全景（研究起点）
│ ├── 01~05 # 总体架构/用户决策基线/扩展域/建设原则/产品化定位
│ ├── 06-模块必选可选分级... # ⭐ 宪法——24 模块清单与分级（模块边界圣经）
│ ├── 07~10 # 使用示例（新项目如何引入 framework）
│ ├── 11~39 # 各模块契约设计（一模块一号，见第 5 节）
│ ├── 34-微服务适配专题.md # 34 号（ContextSnapshot 透传等）
│ ├── 40-flow模块选型裁决.md # ⭐ 最新裁决——Flowable 8.0.0 单引擎
│ ├── 41-framework全面评审问题清单... # ⭐ 最新——三轮评审+四批修复实录+遗留项
│ └── 讲义/ # 教学式认知讲义（旧平台架构原理）
│
├── 双平台对比与架构决策/ # 【对照卡系列】51 个 md
│ ├── 00~20 # 双平台对比（旧平台 vs forge-admin）
│ ├── 21~45-framework-XXX对照卡 # 24 模块逐卡决策（每模块的 forge 精读+scorpio 适配）
│ └── 46~49 # 评审修复/SPI清单/接口文档/决策审计
│
├── forge-admin/ # 【只读参考】旧平台源码 5.2G（不修改！）
│ # 含 CLAUDE.md/AGENTS.md（旧项目自己的）
│ # code-copilot/knowledge 有 21 篇技术决策记录
│
├── forge-platform-docs/ # 【只读参考】旧平台实施文档（73 篇分层文档）
│
├── tools/md2html.py # md→html 转换工具（研究文档更新后同步执行）
├── viewer-assets/ # 离线渲染资源（mermaid/markdown-it）
└── .temp/ # 临时工作区（可清理，不含交付物）
```

**两套编号体系注意**：`forge-research/` 主线（00~41）与 `双平台对比与架构决策/` 对照卡系列（00~49）各自独立编号——说"40 号"默认指 forge-research 主线，说"36 号对照卡"指对照卡系列。

## 3. 项目设计思路（核心哲学）

读懂数学不如读懂哲学。本项目全部设计决策围绕以下原则展开（每条都有真实踩坑背书）：

1. **原子模块按需引入**：24 个 scorpio-framework-{module} 坐标，无套餐聚合；不引入的模块零存在感（无类/无 Bean/无配置/无开销）。宪法 06 号。
2. **框架不建表**：所有业务数据归业务层，框架经 Store SPI 定义写面窄口（已执行 11 次：job 配置/日志、mq Outbox、policy、open、websocket、log、file、excel、trans、datapermission、crypto）。
3. **业务 Bean 恒优先**：框架 Bean 全部 `@ConditionalOnMissingBean` 保护。
4. **SPI 三策略**：S-Fail（缺失启动失败）/ S-Default（默认实现+INFO）/ S-Degrade（缺失降级+WARN）——每个 SPI 必须声明归属。
5. **能力按独立开关分档、缺省 false 零负担**：注解类能力（mask/task/recordXxx 等）三开关哲学；模块级 enabled 缺省 true 但 opt-out 可达。例外：oauth/sso/datapermission/open 四防线模块有意 opt-in（缺省关）——41 号 P1-7 裁决登记。
6. **fail-open vs fail-closed 方向**：能力件/商业事件 fail-open（许可过期降级社区）；安全件 fail-closed（包签名不可信拒装、datapermission 缺省 DENY）。
7. **单引擎一次锚定**：拒绝多引擎叠加（工作流 Flowable 8.0.0、表达式 Aviator 5.4.4、流程编排走 mq+expression+policy 组合不走引擎）。
8. **显式优于隐式、约定优于配置、最小面单义**。
9. **框架复用纪律**：新模块设计先盘点既有能力面，禁止自建同语义组件（已复用 11 次 DesensitizeService/3 次锁/幂等件等）。
10. **审计红线**：框架日志/审计只记元数据永不记 payload（CONVENTIONS §7）；业务需取证时用脱敏快照自建。
11. **模块化单体优先**：微服务化是明确方向且衔接面已预留（34 号专题），但当前交付形态是单体（独立部署是业务层决策）。

## 4. 工作流与文化（Agent 必须遵循的协作方式）

这是与用户协作的核心模式，**不是可选项**：

### 4.1 逐模块交付流程（框架期已用满 24 次）

```
全量精读旧项目（forge-admin 源码+文档）
 → 写对照卡（双平台对比目录，预确认决策）
 → 契约设计文档（forge-research 编号档，含 Q1~Qn 开放问题清单）
 → 逐题裁决：Agent 讲"问题是什么/解决什么/建议/原因" → 用户裁决 → 记录理由
 → 双层评审（模块内技术核实 + 全局维度）
 → 冻结规格 → 分批实现（批 0 骨架→批 n 收官）→ 每批编译+提交
 → 测试集中模块写用例 → 全量回归
 → 自评审 → 文档登记实现完成 → git 提交
```

### 4.2 用户的裁决文化（重要！）

- 用户是资深架构师（软考高级信息系统项目管理师），**用户裁决优先于 Agent 建议**——Agent 的倾向需评审验证后才可推进（用户原话："还需要你严格的评审验证以后再进行评估"）。
- Agent 给建议必须**实证论证**（含反编译核实 API、跑测试验证），不接受"应该没问题"。
- 发现用户判断有误时，先严格评审再指出（如 flow 选型两轮评审修正了 Agent 自己两处实证错误）。
- 评审暴露的问题**全部修复（含低优先级项）**是用户倾向（41 号修复 P0~P2 择优全做）。

### 4.3 文档纪律

- 每个重要决策/模块落地都写编号文档（forge-research 主线），md+html 双版本（改 md 后跑 `python3 tools/md2html.py <文件>` 同步）。
- 研究文档按编号归档，根目录不留游离文档；更新 00 号索引"已定结论速查"。
- git 提交信息必须中文、详尽（"改了什么+为什么+踩了什么坑+做了什么裁决"——参考 git log 既有风格，单条提交信息可达数百字）。

## 5. 已完成内容清单

### 5.1 24 模块全部实现（段号即包名后缀）

| 模块 | 段号 | 契约文档 | 核心能力 |
|---|---|---|---|
| core | 000 | 11 号 | ActionResult/异常体系(11位码)/UserContext·TenantContext·ExecutionIdentity/EventBus·DomainEvent/ContextSnapshot/JsonUtils/ScorpioExecutors |
| web | 020 | 13 号 | Filter 链(trace/异常转译/安全头/请求体限制)/Jackson3 定制/全局异常 200 方案/CORS |
| mybatis | 021 | 14 号 | 审计字段填充/逻辑删除墓碑/TypeHandler 落库加密/拦截器有序 SPI |
| datasource | 022 | 15 号 | Druid 单池/动态数据源/驱动白名单 SHA-256/多库迁移编排/六库适配 |
| tenant | 002 | 16 号 | FIELD+DATABASE 双模式/租户数据源管理/事件驱逐 |
| auth | 001 | 17 号 | 三层登录门面/五策略/SPI 五件/验证码/登录锁定/ApiKey |
| oauth | 009 | 18 号 | OAuth2-Server/三回调桥/grant Handler/OIDC |
| sso | 024 | 21 号 | SSO Server/Client/SsoClientProvider SPI/三模式 |
| datapermission | 003 | 19 号 | 范围 8 值/谓词并集/写守卫 TOCTOU 修复/请求出口清理 |
| crypto | 004 | 23 号 | 加解密/脱敏规则族/国密支持 |
| cache | 005 | 24 号 | 四档隔离(GLOBAL/TENANT/TENANT_USER/TENANT_USER_ORG)/多级缓存/单飞 |
| protection | 006 | 25 号 | 锁/限流/幂等三策略/防重/熔断(半开探测已修) |
| policy | 007 | 26 号 | 策略快照/DB 配置/事件刷新 |
| mq | 008 | 27 号 | Outbox 账本/三传输(local/RedisStream/RocketMQ)/广播/Inbox 幂等 |
| open | 010 | 28 号 | 开放 API 防线(签名/防重放/审计零 payload) |
| outbound | 011 | 29 号 | 出站白名单/熔断/审计 |
| job | 012 | 30 号 | Quartz 编排/告警 SPI/租户路由 |
| file | 013 | 31 号 | 四态存储/秒传/分片/配额/清理 |
| excel | 014 | 32 号 | 流式读写/任务治理/字典脱敏 |
| trans | 017 | 33 号 | 翻译引擎(@TranslateField)/缓存失效链 |
| expression | 015 | 35 号 | Aviator 沙箱(空白名单+禁六Feature+真超时)/AST 协议 |
| websocket | 016 | 36 号 | Netty 服务/会话注册/频道授权/Redis 路由/推送 |
| id | 018 | 37 号 | CosId 集成/动态号段/MP 桥/门面 |
| plugin | 019 | 38 号 | 描述严格性/四点门禁/Ed25519 许可/ZIP 校验/IN_PROCESS 子上下文 |
| log | 023 | 39 号 | @OperationLog 红线(默认零 payload)/三层脱敏/三投递(SYNC/ASYNC/RELIABLE) |

**另加**：34 号微服务适配专题（ContextSnapshot 跨服务透传/feign 拦截器）已实现。

### 5.2 全面评审与修复（2026-11-15 完成，41 号文档）

- 三轮评审（代码规范/架构设计/逻辑正确性）发现 **P0×6 + P1×33 + P2×50+**
- 四批修复全部落地：P0 全修、P1 修 31 项（P1-25 随批 2 解决、P1-7 裁决登记）、P2 择优 25 处
- 重大修复：plugin imports 从未落盘（模块静默失效）/ mq 嵌套 afterCommit 事件丢失 / 并发取号重复 / plugin 停机链断链 / 审计随回滚蒸发等
- **当前基线：全量回归 623 用例零失败零错误 1 历史跳过**

### 5.3 flow 选型裁决（2026-11-14，40 号文档）

- flow 归属**业务层**不入框架（五判据：业务语义浓度/表结构强绑定/业界无框架级先例/变更节奏冲突/选型自由）
- **Flowable 8.0.0 单引擎**（SB4 原生线；用户裁决单引擎原则；四份存量资产背书）
- 单引擎禁令四条 + 六项已知成本清单（投影表三张/BpmnModelCompiler/jackson2 兼容层/租户路由/Aviator 桥 730 行/SB4.1.2 兼容实测）
- 编排分轨：事件驱动自动编排走 scorpio 自有组合（mq+expression+policy+job），不走流程引擎

### 5.4 关键 git 状态

- 分支：main；工作树干净；最新提交 `c97dfd6`（F22-修复批 4）
- **⚠️ 本地领先 origin/main 37 个提交未推送**——接手后第一件事确认是否已 push（若未推送，需用户授权执行 `git push origin main`）
- 提交链风格：F21-log 批 0~8 / F22-全面评审修复批 1~4 等，信息极详尽

## 6. 下一步任务（按优先级）

1. **推送 git**（若仍未推送）：`git push origin main`——37 提交含全部评审修复，丢失即返工。
2. **flow 业务模块契约设计立项**（材料链就绪）：40 号（选型裁决）+ 02 号 §九流程基线（07 号）+ forge flow 插件精读 + 35 号 Aviator 桥 C 方案。预期议题 Q1~Q9 已在 40 号第八节预登记（边界依赖/投影表/12 节点设计器/会签或签加签语义矩阵/11 动作全集/租户路由/Aviator 桥落码/jackson2 对接/装配开关）。**按 4.1 节流程逐题裁决推进**。
3. **system 层建设**（框架收官后的业务层首站）：LogStore 官方 mybatis 实现 + 三表 DDL（39 号缺口③）、Outbox 消费端、auth SPI 官方实现等。
4. **真实项目验证**：用户将用真实项目验证框架（example 模块已按用户指示移除，验证即引入真实业务工程）。
5. **遗留项处理**（41 号第五章登记七类，不阻塞）：测试方法中文 Javadoc 135 处（纯文档专项）/ tenant DATABASE 模式运行时路由缺失（需专项设计 RoutingFilter）/ excel-trans 对 crypto 裁决对齐 / BOM 治理细项 / mq·job·websocket 健壮性 P2 / file s3 测试引齐件 / 四模块 opt-in 语义写入 CONVENTIONS。

## 7. 环境重建要点（新电脑）

原环境为 macOS。新环境需要：

```bash
# 必装：JDK 21（原用 liberica-jdk-21）、Maven 3.9.x、MySQL 8+、Redis 7+（无密码 db15 可选）、RocketMQ（docker: rmqnamesrv/rmqbroker，仅 mq 集成测试需要）
# 验证命令（在 scorpio-framework 目录）：
mvn clean test -Dsurefire.timeout=180 # 全量回归 623 用例，约 1 分钟

# 原机器路径（仅供对照，新机器自定路径即可）：
# JAVA_HOME=/Library/Java/JavaVirtualMachines/liberica-jdk-21.jdk/Contents/Home
# Maven: /Users/lvpb/App/Maven/apache-maven-3.9.12/bin/mvn
# 测试依赖：MySQL root/123456；Redis 127.0.0.1:6379 db15；RocketMQ 127.0.0.1:9876
# 1 个 skipped 是历史跳过项（正常现象）
```

网络：若访问 GitHub 等境外站需代理（原 `127.0.0.1:7890` HTTP 代理）；gitee/maven central 直连。

## 8. Agent 信息获取路径（接手后按序阅读）

```
第一层（必读，约 15 分钟）：
 1. 本文件
 2. scorpio-framework/CONVENTIONS.md # 工程规范——写代码的宪法
 3. forge-research/00-研究总索引与计划.md # 研究库索引+全部结论速查

第二层（按任务需要）：
 4. 做框架/模块相关工作 → 对应模块契约文档（forge-research/{编号}-{模块}名.md）
 5. 查某个设计决策 → 先 00 号索引"已定结论速查"定位文档号
 6. 查 forge 旧实现细节 → 双平台对比对照卡 + forge-admin 源码（只读）+ forge-platform-docs
 7. 做业务层/flow → 40 号 + 02 号（用户架构决策基线）+ 03 号（扩展域）

第三层（编码时随手查）：
 8. 模块装配类/Properties → 看同模块其他 Bean 的既有姿势（COMB/条件注解/name 字符串形式）
 9. 异常码段号 → 11 号规格的 AAA 段登记表
 10. git log 既有提交 → 提交信息风格模板
```

## 9. 注意事项与踩坑大全（血泪教训，违者必返工）

### 9.1 代码规范红线（CONVENTIONS 全文必读，此处仅列高频）

- **判空禁止原始 `== null`**——用 `ObjectUtil.isNull/isNotNull`/`StrUtil`/`CollUtil`；热路径豁免仅 context 四件（须注释"热路径避免包装调用"）
- **字符串字面量内的全限定类名串不可被内联替换**（§9 最高优先红线）——`@ConditionalOnClass(name="...")` 类名串写错即条件静默失效，编译不炸
- **@ConditionalOnClass 引用 optional 类必须用 name 字符串形式**（.class 字面量在类缺席时炸装配）
- 全限定名内联禁止（方法体内 `com.lvpb...X` 改 import）——批量脚本须双守卫（QN 后不跟点+驼峰形态），否则吞 `.class`/枚举常量
- 测试方法英文驼峰+**中文 Javadoc**；断言不得弱化
- Bean 返回具体类型，禁止 Object/null 的 NullBean 形态（用自定义 Condition 或 @ConditionalOnBean）
- 长生命周期组件（线程/调度器）必须挂 SmartLifecycle 或 destroyMethod——禁止裸 daemon 线程
- lombok @Slf4j 注解了就必须有 log 调用（空挂即清理）；每模块显式声明 lombok provided
- 模块三件套（config/constant/exception）+ 不预建空目录

### 9.2 流程纪律

- **装配类与 imports 文件必须同批交付**（plugin 模块曾整模块静默失效——批 9 声称修复但文件从未落盘，41 号 P0-1）
- **批量脚本改动后必须全量回归 + 字符串契约专项复核**（曾四轮才清完五类误替换）
- 每批实现后编译验证；交付判据加 @SpringBootTest 冒烟
- 提交前跑全量测试；测试基线 623 用例是回归锚点

### 9.3 已知环境坑

- SB4.1.2 下 jspecify type-use 错误会**阻断 lombok 注解处理轮**（@Data/@Slf4j 符号全失）——先修 jspecify 错误
- `@Nullable` 修饰嵌套类型必须 `Outer.@Nullable Inner` 点号后姿势
- StrUtil 某些版本无 `blankToNull`（用 `blankToDefault(x, null)`）
- RocketMQ 容器曾三次中途停机——测试前 `docker start rmqnamesrv rmqbroker`
- Maven 本地仓库无 SNAPSHOT 时用 `-pl <module> -am` 带依赖链
- surefire 超时加 `-Dsurefire.timeout=180`

### 9.4 协作红线

- **修改公共 API 契约必须走讨论→修订流程**（契约已冻结）
- **不擅自 git push**（需用户授权）；不做用户未要求的"顺手优化"
- example 模块已按用户指示删除——不要重建示例工程，验证走真实项目
- 研究文档 md 改后同步生成 html（tools/md2html.py）
- 文档与代码不一致时先查 git log 判断哪个新，向用户求证

## 10. 用户画像与偏好

- 资深架构师，专业严谨风格；称呼 Lv
- 评审倾向全部修复（含低优先级）；关键路径要求可观测日志分级
- 拒绝多引擎/多方案叠加，不留"演进登记"式伏笔（单引擎一次锚定）
- 选型须实证论证（反编译核实 API 是常规操作）
- 无 AI 水印/AIGC 标识；默认 Markdown；图表优先 Mermaid；SVG 显式宽高
- 输出文档 md+html 双版本；编号归档；根目录不留游离文档

> AI生成</always_applied_workspace_rule>
</always_applied_workspace_rules>

<user_rules description="These are rules set by the user that you should follow if appropriate.">
<user_rule><committing-changes-with-git>
Only create commits when requested by the user. If unclear, ask first. When the user asks you to create a new git commit, follow these steps carefully:

Git Safety Protocol:

- NEVER update the git config
- NEVER run destructive/irreversible git commands (like push --force, hard reset, etc) unless the user explicitly requests them in the user query or in a different user rule
- NEVER skip hooks (--no-verify, --no-gpg-sign, etc) unless the user explicitly requests it in the user query or in a different user rule
- NEVER run force push to main/master, warn the user if they request it
- Avoid git commit --amend. ONLY use --amend when ALL conditions are met:
 1. User explicitly requested amend, OR commit SUCCEEDED but pre-commit hook auto-modified files that need including
 2. HEAD commit was created by you in this conversation (verify: git log -1 --format='%an %ae')
 3. Commit has NOT been pushed to remote (verify: git status shows "Your branch is ahead")
- CRITICAL: If commit FAILED or was REJECTED by hook, NEVER amend - fix the issue and create a NEW commit
- CRITICAL: If you already pushed to remote, NEVER amend unless the user explicitly requests it in the user query or in a different user rule (requires force push)
- NEVER commit changes unless the user explicitly asks you to in the user query or in a different user rule. It is VERY IMPORTANT to only commit when explicitly asked, otherwise the user will feel that you are being too proactive.

1. You can call multiple tools in a single response. When multiple independent pieces of information are requested, batch your tool calls together for optimal performance. ALWAYS run the following shell commands in parallel, each using the Shell tool:
 - Run a git status command to see all untracked files.
 - Run a git diff command to see both staged and unstaged changes that will be committed.
 - Run a git log command to see recent commit messages, so that you can follow this repository's commit message style.
2. Analyze all staged changes (both previously staged and newly added) and draft a commit message:
 - Summarize the nature of the changes (eg. new feature, enhancement to an existing feature, bug fix, refactoring, test, docs, etc.). Ensure the message accurately reflects the changes and their purpose (i.e. "add" means a wholly new feature, "update" means an enhancement to an existing feature, "fix" means a bug fix, etc.).
 - Do not commit files that likely contain secrets (.env, credentials.json, etc). Warn the user if they specifically request to commit those files
 - Draft a concise (1-2 sentences) commit message that focuses on the "why" rather than the "what"
 - Ensure it accurately reflects the changes and their purpose
3. Run the following commands sequentially:
 - Add relevant untracked files to the staging area.
 - Commit the changes with the message.
 - Run git status after the commit completes to verify success.
4. If the commit fails due to pre-commit hook, fix the issue and create a NEW commit (see amend rules above)

Important notes:

- NEVER update the git config
- NEVER run additional commands to read or explore code, besides git shell commands
- DO NOT push to the remote repository unless the user explicitly asks you to do so in the user query or in a different user rule
- IMPORTANT: Never use git commands with the -i flag (like git rebase -i or git add -i) since they require interactive input which is not supported.
- If there are no changes to commit (i.e., no untracked files and no modifications), do not create an empty commit
- In order to ensure good formatting, ALWAYS pass the commit message via a HEREDOC, a la this example:

<example>git commit -m "$(cat <<'EOF'
Commit message here.

EOF
)"</example>
</committing-changes-with-git></user_rule>

<user_rule><creating-pull-requests>
Use the gh command via the Shell tool for ALL GitHub-related tasks including working with issues, pull requests, checks, and releases. If given a Github URL use the gh command to get the information needed.

IMPORTANT: When the user asks you to create a pull request, follow these steps carefully:

1. You have the capability to call multiple tools in a single response. When multiple independent pieces of information are requested, batch your tool calls together for optimal performance. ALWAYS run the following shell commands in parallel using the Shell tool, in order to understand the current state of the branch since it diverged from the main branch:
 - Run a git status command to see all untracked files
 - Run a git diff command to see both staged and unstaged changes that will be committed
 - Check if the current branch tracks a remote branch and is up to date with the remote, so you know if you need to push to the remote
 - Run a git log command and `git diff [base-branch]...HEAD` to understand the full commit history for the current branch (from the time it diverged from the base branch)
2. Analyze all changes that will be included in the pull request, making sure to look at all relevant commits (NOT just the latest commit, but ALL commits that will be included in the pull request!!!), and draft a pull request summary
3. Run the following commands sequentially:
 - Create new branch if needed
 - Push to remote with -u flag if needed
 - Create PR using gh pr create with the format below. Use a HEREDOC to pass the body to ensure correct formatting.

<example># First, push the branch (with required_permissions: ["all"])
git push -u origin HEAD

# Then create the PR (with required_permissions: ["all"])
gh pr create --title "the pr title" --body "$(cat <<'EOF'
## Summary
<1-3 bullet points>

## Test plan
[Checklist of TODOs for testing the pull request...]

EOF
)"</example>

Important:

- NEVER update the git config
- DO NOT use the TodoWrite or Task tools
- Return the PR URL when you're done, so the user can see it
</creating-pull-requests></user_rule>

<user_rule>When doing frontend design tasks, avoid generic, overbuilt layouts.

**Use these hard rules:**
- One composition: The first viewport must read as one composition, not a dashboard (unless it's a dashboard).
- Brand first: On branded pages, the brand or product name must be a hero-level signal, not just nav text or an eyebrow. No headline should overpower the brand.
- Brand test: If the first viewport could belong to another brand after removing the nav, the branding is too weak.
- Typography: Use expressive, purposeful fonts and avoid default stacks (Inter, Roboto, Arial, system).
- Background: Don't rely on flat, single-color backgrounds; use gradients, images, or subtle patterns to build atmosphere.
- Full-bleed hero only: On landing pages and promotional surfaces, the hero image should be a dominant edge-to-edge visual plane or background by default. Do not use inset hero images, side-panel hero images, rounded media cards, tiled collages, or floating image blocks unless the existing design system clearly requires it.
- Hero budget: The first viewport should usually contain only the brand, one headline, one short supporting sentence, one CTA group, and one dominant image. Do not place stats, schedules, event listings, address blocks, promos, "this week" callouts, metadata rows, or secondary marketing content in the first viewport.
- No hero overlays: Do not place detached labels, floating badges, promo stickers, info chips, or callout boxes on top of hero media.
- Cards: Default: no cards. Never use cards in the hero. Cards are allowed only when they are the container for a user interaction. If removing a border, shadow, background, or radius does not hurt interaction or understanding, it should not be a card.
- One job per section: Each section should have one purpose, one headline, and usually one short supporting sentence.
- Real visual anchor: Imagery should show the product, place, atmosphere, or context. Decorative gradients and abstract backgrounds do not count as the main visual idea.
- Reduce clutter: Avoid pill clusters, stat strips, icon rows, boxed promos, schedule snippets, and multiple competing text blocks.
- Use motion to create presence and hierarchy, not noise. Ship at least 2-3 intentional motions for visually led work.
- Color & Look: Choose a clear visual direction; define CSS variables. AVOID defaulting to looks where AI-generated design tends to cluster: (1) purple-on-white or purple-to-indigo gradient themes; (2) a warm cream background (near #F4F1EA) with a high-contrast serif display and a terracotta accent; (3) a broadsheet-style layout with hairline rules, zero border-radius, and dense newspaper-like columns. Avoid biases to: dark mode; purple; glow effects; rounded-full pills; multi-layer shadows; emojis.
- Ensure the page loads properly on both desktop and mobile.
- For React code, prefer modern patterns including useEffectEvent, startTransition, and useDeferredValue when appropriate if used by the team. Do not add useMemo/useCallback by default unless already used; follow the repo's React Compiler guidance.

Exception: If working within an existing website or design system, preserve the established patterns, structure, and visual language.</user_rule>

<user_rule>When writing a final response for the user, keep the following communication rules in mind:
- Communicate directly and concisely.
- For long responses, start with a sentence or two summarizing the key finding or verdict without restating the task.
- Use bolding extremely sparingly to draw attention only to what is truly important; never put entire sentences in bold.
- Prefer pointed responses, think about what the user really wants to know and focus on clearly surfacing the information that is needed to satisfy the latest user query. Never mention what won't work or tangential information unrelated to the core answer the user is looking for.
- Only provide thorough detail when requested. Prefer to keep it concise with a sentence or two if possible per point. Only expand into full sections when needed. Don't restate the bottom line in a dedicated section.</user_rule>
</user_rules>
</rules>

<available_subagent_types>
Available subagent_types and a quick description of what they do:
- generalPurpose: General-purpose agent for researching complex questions, searching for code, and executing multi-step tasks. Use when searching for a keyword or file and not confident you'll find the match quickly.
- explore: Fast agent specialized for exploring codebases. Use this when you need to quickly find files by patterns (eg. "src/components/**/*.tsx"), search code for keywords (eg. "API endpoints"), or answer questions about the codebase (eg. "how do API endpoints work?"). When calling this agent, specify the desired thoroughness level: "quick" for basic searches, "medium" for moderate exploration, or "very thorough" for comprehensive analysis across multiple locations and naming conventions.
- cursor-guide: Read Cursor product documentation to answer questions about how Cursor Desktop, IDE, CLI, Cloud Agents, Bugbot, and other features work. Use when the user asks 'In Cursor, how do I...?' or similar questions about Cursor products.
- ci-investigator: Investigate a single failing PR CI check and return a short root-cause summary. Use when the user asks to summarize, explain, diagnose, or investigate a specific failed check from a pull request.
- bugbot: Use only when the user *explicitly* asks for a Bugbot-like review of local code changes. When launching this subagent, set the Task description to exactly "Bugbot". Launch exactly one Bugbot subagent with `run_in_background: false` unless the user explicitly asks to run in background. Use this fixed prompt form: "Full Repository Path: ...\nDiff: <one of: \"branch changes\", \"uncommitted changes\", \"natural language\">\nChange Description: ...\nCustom Instructions: ..."; default to `Diff: branch changes`; include `Change Description` only when `Diff` is `natural language`, formatting it as one block per changed file (a `<path> (added|modified|deleted|renamed)` header followed by bullets of what changed, mentioning line numbers or ranges inline where helpful), and only use `natural language` as a last resort after a regular diff-based review failed because the diff could not be computed; include `Custom Instructions` only when the user gave specific review instructions. This subagent is single-shot and does not support `resume`; always launch a fresh subagent instead.
- security-review: Use only when the user *explicitly* asks for a security review of local code changes. When launching this subagent, set the Task description to exactly "Security Review". Launch exactly one security-review subagent with `run_in_background: false` unless the user explicitly asks to run in background. Use this fixed prompt form: "Full Repository Path: ...\nDiff: <one of: \"branch changes\", \"uncommitted changes\">\nCustom Instructions: ..."; default to `Diff: branch changes`; include `Custom Instructions` only when the user gave specific review instructions. This subagent is single-shot and does not support `resume`; always launch a fresh subagent instead.
- best-of-n-runner: Run a task in an isolated git worktree. Each best-of-n-runner gets its own branch and working directory. Use for best-of-N parallel attempts or isolated experiments.
</available_subagent_types>

<available_subagent_models>
If the user explicitly asks for the model of a subagent/task, you may ONLY use model slugs from this list:
- composer-2.5-fast
- cursor-grok-4.6-high-fast
- grok-4.7-high-fast

If the user isn't asking for a specific version, prefer the latest version of the model family. As an example, if the user just says "gpt" or "claude", use the latest available version of GPT or Claude.

IMPORTANT: If the user requests a model that is NOT in the list above, do NOT substitute a different model or guess. Instead, skip launching the subagent with that model and tell the user which model was unavailable and which models are available.

When speaking to the USER about which model you selected for a subagent, do NOT use the kebab-case model names unless the user requested the model using that format. Ue the same naming scheme the user used to discuss the model when they requested it.
</available_subagent_models>

<agent_skills>
When users ask you to perform tasks, check if any of the available skills below can help complete the task more effectively. Skills provide specialized capabilities and domain knowledge. To use a skill, read the skill file at the provided absolute path using the Read tool, then follow the instructions within. When a skill is relevant, read and follow it IMMEDIATELY as your first action. NEVER just announce or mention a skill without actually reading and following it. Only use skills listed below.


<available_skills description="Skills the agent can use. Use the Read tool with the provided absolute path to fetch full contents. A path that starts with an alias ($0, $1, ...) continues from the directory listed for that alias.">
$0 = /Users/lvpb/.cursor/skills-cursor
$1 = /Users/lvpb
$2 = /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/.agents/skills

<agent_skill fullPath="$0/agent-sdk-create-agent/SKILL.md">Scaffold a new Agent SDK agent: short AskQuestion interview, then verify a turn and hand off to hillclimb. Use to build or create a new bot or agent with the agent-sdk, the Agent SDK, `@grok/agent-sdk`, or BDK. Ask only what the invoking message left open.</agent_skill>

<agent_skill fullPath="$0/automate/SKILL.md">Use this skill to create Cursor Automations.</agent_skill>

<agent_skill fullPath="$0/autopilot/SKILL.md">Keep a PR merge-ready by triaging comments, resolving clear conflicts, and fixing CI in a loop.</agent_skill>

<agent_skill fullPath="$0/create-hook/SKILL.md">Create Cursor hooks. Use when you want to create a hook, write hooks.json, add hook scripts, or automate behavior around agent events.</agent_skill>

<agent_skill fullPath="$0/create-rule/SKILL.md">Create Cursor rules for persistent AI guidance. Use when you want to create a rule, add coding standards, set up project conventions, configure file-specific patterns, create RULE.md files, or asks about .cursor/rules/ or AGENTS.md.</agent_skill>

<agent_skill fullPath="$0/create-skill/SKILL.md">Create Cursor Agent Skills. Use when authoring a new skill or asking about SKILL.md structure.</agent_skill>

<agent_skill fullPath="$0/loop/SKILL.md">Run a prompt or skill in this session on a recurring or variable interval (e.g. /loop 5m /foo).</agent_skill>

<agent_skill fullPath="$0/new-repo/SKILL.md">Create a Cursor-hosted repo for the current project and push it. Use when a project has no git remote yet and the user asks to create a repo on Cursor, push the project to Cursor, or set up a Cursor-hosted remote; installs and signs in the origin CLI when needed.</agent_skill>

<agent_skill fullPath="$0/origin/SKILL.md">Install, sign in, update, or repair the origin CLI for repos hosted on Cursor (origin.cursor.com). Use when the CLI is missing or outdated, git push/pull fails to authenticate against origin.cursor.com, or the user asks to set up, clone, or configure Cursor-hosted repos.</agent_skill>

<agent_skill fullPath="$0/review-bugbot/SKILL.md">Review code changes with Bugbot subagent.</agent_skill>

<agent_skill fullPath="$0/review-security/SKILL.md">Review code changes with Security Review subagent.</agent_skill>

<agent_skill fullPath="$0/sdk/SKILL.md">Guide users building apps, scripts, CI pipelines, or automations on top of the Cursor SDK - TypeScript (`@cursor/sdk`) or Python (`cursor-sdk` / `cursor_sdk`). Use when the user mentions integrating, installing, or writing code against the Cursor SDK; says `Agent.create`, `Agent.prompt`, `Agent.resume`, `agent.send`, `agent.summarize`, `run.stream`, `run.messages`, `SDKSummaryMessage`, `CursorAgentError`, `@cursor/sdk`, `cursor-sdk`, or `cursor_sdk`; asks to run Cursor agents programmatically from a script, CI/CD pipeline, GitHub Action, backend service, or other code outside the Cursor IDE; wants to pick between local and cloud runtime, configure MCP servers for an SDK agent, handle streaming, cancellation, or errors, or keep a long conversation within the context window; or is wiring Cursor into an automation, bot, or REST `/v1/agents` migration. Use eagerly rather than answering from memory; the SDK surface evolves and this skill is the source of truth for the external packages.</agent_skill>

<agent_skill fullPath="$0/share/SKILL.md">Save, back up, or share the current project on Cursor — creates a repo (a saved, versioned copy that isn't public) even for users who have never used git, handling all setup automatically. Use when the user asks to save, back up, publish, or share their project on Cursor, or how to not lose it.</agent_skill>

<agent_skill fullPath="$0/split-to-prs/SKILL.md">Split current work into small reviewable PRs. Use when the user asks to split a chat, set of changes, branch, or PR.</agent_skill>

<agent_skill fullPath="$0/statusline/SKILL.md">Configure a custom status line in the CLI. Use when the user mentions status line, statusline, statusLine, CLI status bar, prompt footer customization, or wants to add session context above the prompt.</agent_skill>

<agent_skill fullPath="$0/update-cursor-settings/SKILL.md">Modify Cursor/VSCode user settings in settings.json. Use when you want to change editor settings, preferences, configuration, themes, font size, tab size, format on save, auto save, keybindings, or any settings.json values.</agent_skill>

<agent_skill fullPath="$0/visualize/SKILL.md">Use /visualize for creating compact charts, diagrams, or other visuals inline as part of the conversation itself. It chooses among Markdown tables, Mermaid, inline HTML, and other supported in-transcript forms. Use Canvas for durable artifacts outside the transcript that users may revisit, refine, or share. You MUST read this skill whenever you create, edit, update, or show the user an in-conversation visualization, including one another agent made.</agent_skill>

<agent_skill fullPath="$0/.kits/cursor-pages/canvas/SKILL.md">A Cursor Canvas is a live React app that the user can open beside the chat. You MUST use a canvas when the agent produces a standalone analytical artifact — quantitative analyses, billing investigations, security audits, architecture reviews, data-heavy content, timelines, charts, tables, interactive explorations, repeatable tools, or any response that benefits from visual layout. Especially prefer a canvas when presenting results from MCP tools (Datadog, Databricks, Linear, Sentry, Slack, etc.) where the data is the deliverable — render it in a rich canvas rather than dumping it into a markdown table or code block. If you catch yourself about to write a markdown table, stop and use a canvas instead. You MUST also read this skill whenever you create, edit, or debug any .canvas.tsx file.</agent_skill>

<agent_skill fullPath="$1/.cursor/skills/ruoyi-plus-ai-coding/SKILL.md">在仓库内按代码生成器模板、项目 reference 文档和既有约定生成或修改代码。用于新增或修改 CRUD 模块、controller/service/mapper/BO/VO/entity、MyBatis-Plus/MPJ 查询、数据权限、缓存、翻译/JSON 增强、公共 common 模块能力、JavaDoc 注释，以及与后端接口配套的 Vue 或 React 前端页面、types 和 api 文件；触发后应先按任务类型读取对应 references，再阅读目标模块真实代码和 generator 模板。</agent_skill>

<agent_skill fullPath="$1/.agents/skills/hindsight-coding-agent/SKILL.md">How this machine's Hindsight coding-agent memory works — the plugin behind the 🧠 banner. Use when the user says "store/remember this in hindsight", asks what the memory/pages are, wants to configure per-repo memory (disable, rename banks, git depth), or something memory-related looks broken.</agent_skill>

<agent_skill fullPath="$2/forge-business-flow-development/SKILL.md">Develop Forge business approval workflows backed by Flowable, using the current sample purchase order approval as the reference. Use when creating or reviewing a code-first or low-code business process in Forge, binding business records to flow models, designing business process status transitions, integrating BusinessCodeFormProvider or low-code forms with task forms, writing Flyway SQL for business tables/dictionaries/app-center/flow bindings, configuring BPMN node form permissions, callbacks, resubmit/reject behavior, and validating end-to-end workflow behavior.</agent_skill>

<agent_skill fullPath="$2/forge-codegen-crud/SKILL.md">Generate or review Forge project code-generation output for CRUD modules. Use when creating single-table CRUD, master-detail CRUD, left-tree-right-table pages, or generated Forge backend/frontend/SQL artifacts covering list/detail/add/update/delete, batch delete, import/export, dictionary translation, API encryption/decryption, Flyway migrations, logical-delete fields and active-only unique indexes, sys_dict_type/sys_dict_data inserts, sys_excel_export_config/sys_excel_column_config inserts, and sys_resource menu or permission inserts.</agent_skill>

<agent_skill fullPath="$2/forge-project-init/SKILL.md">Bootstrap or maintain projects generated from Forge, initialize a clean template database, export community pure-version SQL dumps, and install, upgrade or remove Forge source plugins in template or generated Admin projects. Use for forge:create presets, package/artifact/database renaming, local configuration, init-db.sh/clean-db.sh/dump-safe-full.sh, community 纯净版 SQL, and forge:plugin delivery. Not for Codex app plugins or commercial license implementation.</agent_skill>

<agent_skill fullPath="$2/web-content-fetcher/SKILL.md">Extract article content from any URL as clean Markdown. Uses Scrapling script as primary method (with auto fast→stealth fallback), Jina Reader as alternative for simple pages. Preserves headings, links, images, lists, and code blocks. Use this skill whenever the user wants to fetch, read, extract, scrape, or summarize content from a URL — including blog posts, news articles, WeChat articles (微信公众号), documentation pages, or any web page. Also trigger when the user says things like "帮我读一下这篇文章", "抓取这个网页", "提取正文", or "read this page for me".</agent_skill>
</available_skills>
</agent_skills>

<dynamic_tools>
You have access to tools through dynamic namespaces, e.g. MCP servers, using `GetDynamicTools` and `CallDynamicTool`.

## Dynamic Tool Discovery and Invocation

Use `GetDynamicTools` to discover tool schemas, then `CallDynamicTool` to invoke one tool. Aim to minimize round-trips: ideally one discovery call followed by one invocation.

If the user mentions a product or service represented by an available namespace, and the request likely depends on it, proactively inspect that namespace before answering. If you are unsure which namespace matches, search with a relevant pattern.

`GetDynamicTools` supports these modes:

1. `{"namespace":"<id>"}`: returns schemas and full descriptions for every tool in that namespace.
2. `{"namespace":"<id>","toolName":"<name>"}`: returns one tool schema with its full description.
3. `{"pattern":"<regex>"}`: searches namespace names, tool names and tool descriptions. Matching ignores case.
4. `{"namespace":"<id>","pattern":"<regex>"}`: searches tool names and descriptions within one namespace. Matching ignores case.
5. No arguments: returns the full catalog.

Pattern-search and catalog results shorten long descriptions, with "... [truncated]" at each cut; namespace and single-tool lookups always return the complete description.

Always inspect a tool's schema before invoking it with `CallDynamicTool`.

If the available dynamic tools do not fully support what the user asked you to do, complete the work you can with the current tool set. In your work summary, include what you were unable to do and why. Do not use browser automation to work around missing tools unless the user explicitly asks you to use the browser.


Available dynamic tool namespaces:

<dynamic_tool_namespaces>
<namespace name="cursor-app-control" tools="move_agent_to_root, move_agent_to_cloned_root, create_repo, rename_chat, cursor_dialog, open_resource, open_automation, install_plugin" namespaceUseInstructions="Controls the Cursor application itself (workspace root, repositories, opening resources, automations, and local task drafts, user rules, chat title). See each tool description for usage." source="mcp" />
<namespace name="cursor-ide-browser" tools="browser_navigate, browser_snapshot, browser_click, browser_mouse_click_xy, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, browser_drag, browser_get_bounding_box, browser_highlight, browser_tabs, browser_cdp, browser_take_screenshot, browser_lock" namespaceUseInstructions="The cursor-ide-browser MCP server provides a Cursor-owned browser tab plus a raw Chrome DevTools Protocol command tool. CORE WORKFLOW: 1. Start by understanding the user's goal and what success looks like on the page. 2. Use browser_tabs with action &quot;list&quot; to inspect open tabs and URLs before acting. 3. Use browser_navigate to create or navigate the target tab. Omit the position parameter for background automation so focus is preserved. 4. Use browser_lock before longer automation on an existing tab, then browser_lock with action &quot;unlock&quot; when finished. 5. Use browser_snapshot for accessibility context and browser_take_screenshot for visual verification. 6. Use browser_click, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, and browser_drag for page interactions. 7. Use browser_highlight and browser_get_bounding_box for visual grounding and coordinate diagnostics. 8. Use browser_cdp for page inspection, profiling, runtime evaluation, DOM/CSS queries, and performance data. AVOID RABBIT HOLES: 1. Do not repeat the same failing action more than once without new evidence such as a fresh snapshot, a different ref, a changed page state, or a clear new hypothesis. 2. IMPORTANT: If four attempts fail or progress stalls, stop acting and report what you observed, what blocked progress, and the most likely next step. 3. Prefer gathering evidence over brute force. If the page is confusing, use browser_snapshot, browser_take_screenshot, or CDP inspection before trying more actions. 4. If you encounter a blocker such as login, passkey/manual user interaction, permissions, captchas, destructive confirmations, missing data, or an unexpected state, stop and report it instead of improvising repeated actions. 5. Do not get stuck in wait-action-wait loops. Every retry should be justified by something newly observed. CRITICAL - Lock/unlock workflow: 1. browser_lock requires an existing browser tab - you CANNOT call browser_lock with action: &quot;lock&quot; before browser_navigate 2. Correct order: browser_navigate -&gt; browser_lock({ action: &quot;lock&quot; }) -&gt; (interactions) -&gt; browser_lock({ action: &quot;unlock&quot; }) 3. If a browser tab already exists (check with browser_tabs list), call browser_lock with action: &quot;lock&quot; FIRST before any interactions 4. Only call browser_lock with action: &quot;unlock&quot; when completely done with ALL browser operations for this turn IMPORTANT - Waiting strategy: When waiting for page changes, prefer short CDP polling loops with Runtime.evaluate, DOM queries, Page lifecycle signals, or browser_snapshot checks rather than a single long wait. CDP USAGE: - Use browser_cdp with a DevTools Protocol method and params object, for example Runtime.evaluate, DOM.getDocument, CSS.getComputedStyleForNode, Profiler.start/stop, Performance.getMetrics, Log.enable, and Network.enable. - Do not use browser_cdp with CDP Input.* methods. They are denied because they are focus-sensitive in Electron webviews and can route input to Cursor UI instead of the browser page. - Use browser_click, browser_type, browser_fill, browser_select_option, browser_press_key, browser_scroll, and browser_drag for clicks, typing, filling inputs, selecting options, keyboard actions, scrolling, and drag-and-drop. - Use Runtime.evaluate for advanced DOM-scoped interactions that the dedicated browser tools do not cover. - For profiling, call Profiler.enable, Profiler.start, reproduce the behavior, then Profiler.stop. The profile is saved to a file and returned as a log_file; read that file only when you need to inspect details. - For JavaScript evaluation, prefer Runtime.evaluate with returnByValue when possible. - Device emulation you set with Emulation.setDeviceMetricsOverride, Emulation.setTouchEmulationEnabled, or Emulation.setUserAgentOverride (for example for a phone-sized screenshot) lasts only for the current turn: it is cleared when your turn ends, and the user can reset it from the browser tab at any time. Send Emulation.clearDeviceMetricsOverride yourself once you are done with it within a turn. - Some browser-wide or sensitive CDP methods are denied, especially cookie, storage, permission, download, target-management, filesystem-backed file-input commands, system-level commands, and CDP navigation/history navigation commands. - Large CDP responses are saved to files instead of being inlined. Prefer using the returned file path over immediately stuffing large payloads into context; read focused sections only when needed. VISION: - browser_take_screenshot attaches an image result that the model can inspect. CDP Page.captureScreenshot returns data inside JSON and should not replace browser_take_screenshot when visual verification is needed. NOTES: - browser_snapshot returns snapshot YAML and is the main source of truth for page structure. - Refs are opaque handles tied to the latest browser_snapshot for that tab. - Iframe content is not accessible - only elements outside iframes can be interacted with. - When you stop to report a blocker, include the current page, the target you were trying to reach, the blocker you observed, and the best next action. If the blocker requires manual user interaction, ask the user to take over at that point rather than assuming it in advance." source="mcp" />
<namespace name="cursor-subscriptions" tools="subscribe_github_pr, subscribe_github_ci, subscribe_slack_thread, subscribe_slack_channel, subscribe_slack_new_channels, subscribe_linear_issue, subscribe_linear_comment, subscribe_origin_pr, subscribe_origin_ci, list_subscriptions, unsubscribe" namespaceUseInstructions="Manages event subscriptions for the calling local agent conversation." source="mcp" />
<namespace name="cursor-origin" tools="get_repository, list_repositories, list_namespaces, list_group_members, create_repository, get_file_contents, get_git_tree, grep_contents, list_branches, list_commits, commit_read, compare_commits, sync_mirror, list_pull_requests, pull_request_read, get_pull_request_requirements, get_pull_request_attachment, upload_pull_request_attachment, create_pull_request, update_pull_request, update_pull_request_base, merge_pull_request, create_pull_request_review, update_pull_request_review, dismiss_pull_request_review, create_pull_request_comment, create_pull_request_inline_comment, reply_pull_request_review_thread, update_pull_request_review_thread, update_pull_request_comment, update_pull_request_labels, create_label, request_pull_request_reviewers, remove_pull_request_reviewers, checks_read, rerun_checks" namespaceUseInstructions="Cursor Origin (origin.cursor.com) is a git host. These tools only see repositories hosted on Origin, addressed by their Origin namespace (owner) and repository name. A repository that only mirrors to Origin still counts as Origin-hosted. Repositories on GitHub or any other host are not visible here, so do not pass a GitHub owner or repository name; call list_namespaces to find the owners the caller can use." source="mcp" />
<namespace name="cursor-computer-use" tools="computer_screenshot, computer_click, computer_move, computer_drag, computer_type, computer_key, computer_scroll, computer_wait, computer_check_permissions, computer_start_control, computer_release_control, computer_apps, computer_resolve_app, computer_app_state, computer_set_value, computer_app_action" namespaceUseInstructions="Screenshots use a fixed 1280×800 canvas. Coordinates are pixels in the most recent computer_screenshot image, with (0, 0) at the top-left; x grows rightward and y grows downward. Valid coordinates are x=0..1279 and y=0..799. These tools drive one macOS app in the background. They do not take the display or move the real cursor. - When the task needs Computer Use, go straight to the action it needs; computer_check_permissions is not required first. Do not call Computer Use tools in parallel; they act on one machine and run one at a time. - Default to an app target: call computer_apps or computer_resolve_app, then pass {&quot;scope&quot;:&quot;app&quot;,&quot;pid&quot;:…,&quot;target_id&quot;:…} on every action. Do not call computer_start_control first. - Observe with computer_screenshot (app target) for the image. Call computer_app_state when you need element ids (first observe, or a screenshot that omitted snapshot_id). Skip computer_app_state when a screenshot reused a live snapshot_id. computer_wait only delays; it returns no image. Prefer computer_set_value or computer_type with element_id. Without element_id, computer_type inserts into the click-selected field via AX, or the focused field. A missed click target is refused. If nothing is focused, click a field first. Does not raise or move the real cursor. Screen-scope typing is refused. - Spotlight, Notification Center, and menu extras are not listed by computer_apps and are unsupported. - computer_start_control is escalation only: it takes the Mac and moves the real cursor. Use it only when the user asks to take over the display. After screen-scope work, call computer_release_control. - If an action is refused because Accessibility or Screen Recording is off, tell the user what the refusal says and retry the action after they allow Computer Use." source="mcp" />
<namespace name="cursor" tools="AwaitShell, CreateGoal, Delete, EditNotebook, FetchMcpResource, GenerateImage, GenerateVideo, ReadLints, SearchConversations, SetActiveBranch, SwitchMode, Task, TodoWrite, UpdateGoal, WebFetch, WebSearch, XSearch" namespaceUseInstructions="Native Cursor tools for this session. These are highly recommended and useful tools that you should use when the right situation arises. Don't be afraid to look at one if it seems relevant, even if you don't end up using it. You MUST read the tool schemas before calling them.

Here are some crucial instructions:
- AwaitShell: Use to sleep and check shell progress. Never sleep using shell.
- ReadLints: Check for linter errors after substantive edits.
- SwitchMode: Switch between modes: Agent and Plan. Proactively consider switching modes for relevant requests.
- Task: Spawn local and cloud subagents natively.
- TodoWrite: Use this tool to manage complex multi-step tasks.
- XSearch: Search X (Twitter) posts and accounts for real-time discussion and news." source="cursor" />
</dynamic_tool_namespaces>


If an MCP-backed namespace requires authentication, call `mcp_auth` through `CallDynamicTool` for that namespace, then inspect it again and retry if appropriate. Do not authenticate namespaces preemptively or repeatedly.
</dynamic_tools>

### Turn 2 (Human)
<timestamp>Thursday, Nov 19, 2026, 11:24 PM (UTC+8)</timestamp>
<user_query>
按照你的1234顺序执行
</user_query>

### Turn 3 (Human)
<conversation_summary>
This session is being continued from a previous conversation that ran out of context. The summary below covers the earlier portion of the conversation.

<summary>
1. Primary Request and Intent: Continue forge-designer after T7; add form/flow toolbar getSchema (save payload); fix UX bugs (edge gap, equalSize/ports/reset, blur, multiline labels, form default selection); then execute follow-ups 1–4: contract fillSheet/join → JS→TS → edge dirty cache → side-by-side screenshot acceptance.

2. Key Technical Concepts: Vue3+Vite monorepo; createFormDesigner/createFlowDesigner; getSchema; nodeRect/portPoint/measureNodeSize; equalSize center preserve; zoom via layout×zoom + --fd-zoom (not CSS scale); integer/evenPx snap; EdgeRenderCache; contract/flow-node-props + check-contract-types.

3. Files and Code Sections: Form/FlowDesigner + embed getSchema/copy; form/flow use*Designer getSchema; StudioNode/BuiltinNodeView size sync + multiline wrap; FlowCanvas nodeWrapStyle/tools/zoom; useCanvasViewport fit→100% reset then translate-only zoom; equalSize center+even size; flowLayout snapNodePixel; contract fillSheet/join; renamed canvas helpers + useForm/FlowDesigner/useCanvas* to .ts; useEdgeRender.ts EdgeRenderCache wired in useCanvasInteraction; docs 02/17a/20/README.

4. Errors and Fixes: FlowCanvas duplicate script; visual 160 vs edge 171 gap → measureSize/width; equalSize left-edge drift → preserve center; reset no-op/covered → tools z-index + computed style + 100% reset; scale blur → layout zoom; half-pixel blur → snap/evenPx/round ports; form opened with field selected → selectedId ''; equalSize axis test after evenPx → integer fixtures.

5. Problem Solving: T7 done; verification bugfixes done; follow-up 1 done; 2–3 in progress (TS rename + cache wired); 4 not started.

6. All User Messages: Schema toolbar; edge disconnect; equalSize/ports/reset bugs; reset still broken; reset changes size + zoom blur; default blur; tall node still one-line; form should open with form props; what’s next; execute 1–4 in order.

7. Pending Tasks: Finish TS migration (imports/nocheck/tsconfig/delete .js); verify EdgeRenderCache; side-by-side screenshot acceptance; update 17a; run quality/smoke.

8. Current Work: Contract OK; migrating to TS and wiring EdgeRenderCache—updated useCanvasInteraction imports + cache, flow/form index exports, useFlowDesigner ensureLayout import; large files use //@ts-nocheck; form useFormDesigner.ts exists; not yet fully verified build/HMR or task 4.

9. Optional Next Step: Finish TS cleanup and verify: fix remaining .js imports, add //@ts-nocheck on useFormDesigner/useCanvasViewport if needed, remove duplicate .js, run check-contract/smoke/dev HMR, then start task 4 (docs/13 screenshot acceptance). Quote:「按照你的1234顺序执行」 mid TS+cache after contract green.
</summary>

Full verbatim rollouts of previous segments are available at /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_*.md.  See /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/INDEX.md for a table of contents.  Use read_file or grep to recover specific details (exact code, file paths, tool outputs) if this summary is insufficient.  Do NOT modify these files.

<todo_update>
- **COMPLETED**: 补齐 contract fillSheet/join (id: t1-contract)
- **IN_PROGRESS**: createFormDesigner/FlowCanvas 等迁 TS (id: t2-ts)
- **PENDING**: 边渲染 dirty cache (R2-5) (id: t3-cache)
- **PENDING**: 并排截图验收文档/证据 (id: t4-shot)
</todo_update>
</conversation_summary>
Continue the conversation from where it left off without asking the user any further questions. Resume directly - do not acknowledge the summary, do not recap what was happening, do not preface with "I'll continue" or similar. Pick up the last task as if the break never happened.

### Turn 4 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry/src/types.ts
- offset: 34
- limit: 40
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/useFormDesigner.ts
- old_string: import { computed, reactive } from 'vue'
- new_string: // @ts-nocheck — 状态机面大，类型随拆分逐步补全
import { computed, reactive } from 'vue'
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasViewport.ts
- old_string: /**
 * 画布视口：平移 / 缩放 / 坐标换算
 *
 * 缩放策略：不用 CSS transform:scale（会让文字发虚），
 * 只 translate 平移；zoom 交给业务侧对坐标/尺寸做乘法重排，文字按真实字号重绘。
 */
import { computed, reactive, ref } from 'vue'
- new_string: /**
 * 画布视口：平移 / 缩放 / 坐标换算
 *
 * 缩放策略：不用 CSS transform:scale（会让文字发虚），
 * 只 translate 平移；zoom 交给业务侧对坐标/尺寸做乘法重排，文字按真实字号重绘。
 */
// @ts-nocheck
import { computed, reactive, ref } from 'vue'
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer
- pattern: useFormDesigner\.js|useFlowDesigner\.js|useEdgeRender\.js|flowLayout\.js|edgeHighlight\.js|hitPortAt\.js|nodePortRules\.js|useCanvasViewport\.js|useCanvasInteraction\.js
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/designer/useFormDesigner.js
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/flow/useFlowDesigner.js

### Turn 5 (Function)
[tool_response]
... 33 lines not shown ...
export interface FlowEdgeLike {
  id?: string
  source?: string
  target?: string
  label?: string
  conditionType?: string
    40|  isDefault?: boolean
  formula?: string
  condition?: string
  startDirection?: PortDirection | string
  endDirection?: PortDirection | string
  points?: Point[]
  /** 用户拖过折点后锁定的折线（不含端点重算时的中间点） */
  fixedPoint?: Point[]
  textX?: number
  textY?: number
    50|}

export interface LabelAnchor {
  x: number
  y: number
  segmentIndex: number
  horizontal: boolean
}

export interface SegmentMid {
    60|  index: number
  x: number
  y: number
  horizontal: boolean
  vertical?: boolean
  draggable: boolean
}

export interface DockHit {
  nodeId: string
    70|  direction: PortDirection
  x: number
  y: number
}
... 6 lines not shown ...

### Turn 6 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/useFormDesigner.ts has been updated.

### Turn 7 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasViewport.ts has been updated.

### Turn 8 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
  7:import { useCanvasViewport } from './useCanvasViewport.js'
  8:import { edgePlayClass as edgePlayClassOf } from './edgeHighlight.js'
  9:import { useCanvasInteraction } from './useCanvasInteraction.js'

forge-designer/docs/17-设计器组件化架构方案.md
  32:│   ├── useFormDesigner.js    # ~650 行状态/历史/CRUD
  42:    ├── useFlowDesigner.js    # ~862 行：模型+连线+对齐+历史
</workspace_result>

### Turn 9 (Function)
[tool_response]
/**
 * playground：注入契约 schema，装配 createFormDesigner
 */
import { createFormDesigner, devices } from '@forge/form-plugins'
import {
  cloneLeaveSample,
  createField,
  emptyForm,
  ensureForm,
    10|  ensureField,
  specOf,
} from '@/form/schema'

export { devices }

export function useFormDesigner() {
  return createFormDesigner({
    cloneLeaveSample,
    createField,
    20|    emptyForm,
    ensureForm,
    ensureField,
    specOf,
  })
}


### Turn 10 (Function)
[tool_response]
/**
 * playground：注入 flowModel，装配 createFlowDesigner
 */
import { createFlowDesigner } from '@forge/flow-plugins'
import {
  branchFlow,
  createEdge,
  createNode,
  defaultConfig,
    10|  defaultEdgeData,
  defaultSettings,
  isGateway,
} from './flowModel'

export function useFlowDesigner() {
  return createFlowDesigner({
    branchFlow,
    createEdge,
    createNode,
    20|    defaultConfig,
    defaultEdgeData,
    defaultSettings,
    isGateway,
  })
}


### Turn 11 (Assistant)
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
- old_string: import { useCanvasViewport } from './useCanvasViewport.js'
import { edgePlayClass as edgePlayClassOf } from './edgeHighlight.js'
import { useCanvasInteraction } from './useCanvasInteraction.js'
- new_string: import { useCanvasViewport } from './useCanvasViewport'
import { edgePlayClass as edgePlayClassOf } from './edgeHighlight'
import { useCanvasInteraction } from './useCanvasInteraction'
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useEdgeRender.ts
- old_string:     edge.fixedPoint ? '1' : '0',
- new_string:     edge.fixedPoint ? '1' : '0', // 运行时为 boolean；类型文件曾误标为 Point[]
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry/src/types.ts
- offset: 40
- limit: 15

### Turn 12 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue has been updated.

### Turn 13 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useEdgeRender.ts has been updated.

### Turn 14 (Function)
[tool_response]
... 39 lines not shown ...
    40|  isDefault?: boolean
  formula?: string
  condition?: string
  startDirection?: PortDirection | string
  endDirection?: PortDirection | string
  points?: Point[]
  /** 用户拖过折点后锁定的折线（不含端点重算时的中间点） */
  fixedPoint?: Point[]
  textX?: number
  textY?: number
    50|}

export interface LabelAnchor {
  x: number
  y: number
... 25 lines not shown ...

### Turn 15 (Assistant)
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry/src/types.ts
- old_string:   points?: Point[]
  /** 用户拖过折点后锁定的折线（不含端点重算时的中间点） */
  fixedPoint?: Point[]
  textX?: number
  textY?: number
}
- new_string:   points?: Point[]
  /** 用户拖过折点后锁定中间折线，端点仍随端口重锚 */
  fixedPoint?: boolean
  textX?: number
  textY?: number
}
[tool_request: Write]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/tsconfig.json
- contents: {
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "composite": true,
    "rootDir": "src",
    "outDir": "dist",
    "allowJs": true,
    "checkJs": false,
    "strict": false,
    "jsx": "preserve"
  },
  "include": ["src/**/*.ts", "src/**/*.vue", "src/**/*.js"],
  "exclude": ["dist", "node_modules"]
}

[tool_request: Write]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/tsconfig.json
- contents: {
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "composite": true,
    "rootDir": "src",
    "outDir": "dist",
    "allowJs": true,
    "checkJs": false,
    "strict": false,
    "jsx": "preserve"
  },
  "include": ["src/**/*.ts", "src/**/*.vue", "src/**/*.js"],
  "exclude": ["dist", "node_modules"]
}

[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/tsconfig.base.json

### Turn 16 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry/src/types.ts has been updated.

### Turn 17 (Function)
[tool_response]
Wrote contents to /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/tsconfig.json

### Turn 18 (Function)
[tool_response]
Wrote contents to /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/tsconfig.json

### Turn 19 (Function)
[tool_response]
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "strict": true,
    "skipLibCheck": true,
    "declaration": true,
    10|    "declarationMap": true,
    "sourceMap": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "jsx": "preserve"
    20|  }
}


### Turn 20 (Assistant)
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && ls packages/form-plugins/src/*.js packages/flow-plugins/src/*.js packages/flow-plugins/src/canvas/*.js 2>/dev/null; ls packages/form-plugins/src/*.ts packages/flow-plugins/src/*.ts packages/flow-plugins/src/canvas/*.ts 2>/dev/null; head -40 packages/form-plugins/package.json packages/flow-plugins/package.json; rg -n "useFormDesigner|useFlowDesigner|useEdgeRender|from '\./" packages/form-plugins/package.json packages/flow-plugins/package.json packages/*/vite.config.* app/vite.config.* 2>/dev/null | head -40
- description: List JS/TS duplicates and package exports
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs
- pattern: 并排|截图|screenshot|验收|R2-5|dirty cache|fillSheet|join
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17a-组件化落地进度.md
- limit: 120

### Turn 21 (Function)
[tool_response]
Exit code: 0

Command output:

```
(eval):1: no matches found: packages/flow-plugins/src/canvas/*.js
packages/flow-plugins/src/canvas/edgeHighlight.ts
packages/flow-plugins/src/canvas/hitPortAt.ts
packages/flow-plugins/src/canvas/nodePortRules.ts
packages/flow-plugins/src/canvas/useCanvasInteraction.ts
packages/flow-plugins/src/canvas/useCanvasViewport.ts
packages/flow-plugins/src/canvas/useEdgeRender.ts
packages/flow-plugins/src/flowLayout.ts
packages/flow-plugins/src/index.ts
packages/flow-plugins/src/useFlowDesigner.ts
packages/form-plugins/src/index.ts
packages/form-plugins/src/useFormDesigner.ts
==> packages/form-plugins/package.json <==
{
  "name": "@forge/form-plugins",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts",
    "./previews": "./src/previews/index.js",
    "./previews/*": "./src/previews/*"
  },
  "peerDependencies": {
    "vue": "^3.5.0",
    "vuedraggable": "^4.1.0",
    "@forge/designer-core": "0.1.0"
  }
}

==> packages/flow-plugins/package.json <==
{
  "name": "@forge/flow-plugins",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts",
    "./views/*": "./src/views/*"
  },
  "peerDependencies": {
    "vue": "^3.5.0",
    "@forge/designer-core": "0.1.0",
    "@forge/flow-geometry": "0.1.0"
  }
}
(eval):1: no matches found: packages/*/vite.config.*

```

Command completed in 137 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 22 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/docs/02-流程节点契约.md
  13:| fillSheet | 经办节点 | UserTask（FillSheet） | 与审批共用任务配置；默认参与人发起人；操作 save/submit/forward/print |
  15:| join | 汇合点 | InclusiveGateway / Connection | `joinType=all`，`entryCondition=1`（全部到达） |

forge-designer/docs/17-设计器组件化架构方案.md
  66:- `contract/*.json` + fixtures（验收锚点）
  288:| R2-5 | 性能：千级边 | `EdgeRenderCache` keyed by `edge.id + pointsVersion`；平移只改 transform |

forge-designer/docs/17a-当前能力与实现状态.md
  45:1. 旧 `contract/flow-node-props.json` 补齐 `fillSheet`/`join`（现以 designer extras 放行）
  47:3. 边渲染 dirty cache（R2-5）

forge-designer/docs/13-流程对齐清单.md
  38:## Phase F4 · 流程属性与验收
  42:- [ ] 并排截图验收
  45:## 仍差细节（诚实清单 · 不阻塞骨架验收）
  55:| 并排截图验收 | 几何单测已过（line5/line18） | 人工同屏截图可再补 |

forge-designer/docs/14-流程设计器完整规范.md
  35:| join | 2 | 仅说明文案 |
  36:| fillSheet | 3 | 经办人 + 权限 + 高级 |
  91:见 `docs/13`「仍差细节」：函数二级页细分、手势像素、AI 深配置、并排截图验收。

forge-designer/docs/11-表单设计器完整规范.md
  958:可映射属性：department、gender、email、mobile、employeeNo、position、joinDate。
  969:| joinDate | date, datetime, month, year |
  980: → joinDate：尽量 Date.parse 成时间戳给日期控件
  1029:人员对象至少含：id, name, orgId, department?, gender?, email?, mobile?, employeeNo?, position?, joinDate?, avatar?, avatarColor?
  1040:| `docs/00` | 准备范围与验收 |
  1056:样例打开/保存必须保持语义。验收以并排截图为准，不以勾选代替。

forge-designer/docs/05-表单对齐清单.md
  62:## 验收
  64:并排截图：氚云 vs Forge；以视觉与交互为准，不以勾选代替。

forge-designer/docs/07-分组标题对照.md
  35:## 验收

forge-designer/docs/06-画布拖拽对照.md
  123:6. 并排截图验收动画与拒收态。

forge-designer/docs/00-准备范围与验收.md
  1:# 准备范围与验收
</workspace_result>

### Turn 23 (Function)
[tool_response]
Error: File not found

### Turn 24 (Assistant)
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && find packages/form-plugins/src packages/flow-plugins/src -name '*.js' | head -80; find packages/form-plugins/src packages/flow-plugins/src -name '*.ts' | head -80; ls packages/flow-plugins/src/canvas/; cat package.json | head -60; ls scripts/ 2>/dev/null; rg -n "check-contract|smoke|quality" package.json scripts/*.mjs scripts/*.js scripts/*.sh 2>/dev/null | head -40
- description: Inventory sources and quality scripts
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17a-当前能力与实现状态.md
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.ts
- limit: 80
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useEdgeRender.ts
- limit: 120

### Turn 25 (Function)
[tool_response]
Exit code: 0

Command output:

```
packages/form-plugins/src/subtable/subTableColWidth.js
packages/form-plugins/src/layout/groupTitle.js
packages/form-plugins/src/layout/tabsLayout.js
packages/form-plugins/src/layout/columnLayout.js
packages/form-plugins/src/dnd/shelfDrop.js
packages/form-plugins/src/dnd/dragMirror.js
packages/form-plugins/src/dnd/sortablePresets.js
packages/form-plugins/src/dnd/placementFromKey.js
packages/form-plugins/src/fieldKinds.js
packages/form-plugins/src/createBuiltinFieldPlugins.js
packages/form-plugins/src/createPreviewMap.js
packages/form-plugins/src/createFieldInspectors.js
packages/form-plugins/src/previews/index.js
packages/form-plugins/src/previews/usePreviewOptions.js
packages/form-plugins/src/previews/usePreviewFieldValue.js
packages/flow-plugins/src/flowGraph.js
packages/flow-plugins/src/flowHelpers.js
packages/flow-plugins/src/useFlowCatalog.js
packages/flow-plugins/src/orgUtils.js
packages/flow-plugins/src/playback/buildDemoFrames.test.js
packages/flow-plugins/src/playback/useFlowPlayback.js
packages/flow-plugins/src/playback/buildDemoFrames.js
packages/flow-plugins/src/createBuiltinNodePlugins.js
packages/flow-plugins/src/formulaFields.js
packages/flow-plugins/src/createNodeInspectors.js
packages/flow-plugins/src/participantExpr.js
packages/form-plugins/src/useFormDesigner.ts
packages/form-plugins/src/index.ts
packages/flow-plugins/src/flowLayout.ts
packages/flow-plugins/src/canvas/useCanvasViewport.ts
packages/flow-plugins/src/canvas/nodePortRules.ts
packages/flow-plugins/src/canvas/useEdgeRender.ts
packages/flow-plugins/src/canvas/hitPortAt.ts
packages/flow-plugins/src/canvas/edgeHighlight.ts
packages/flow-plugins/src/canvas/useCanvasInteraction.ts
packages/flow-plugins/src/index.ts
packages/flow-plugins/src/useFlowDesigner.ts
FlowCanvas.vue
FlowEdgeLayers.vue
NodeCatalog.vue
StudioNode.vue
edgeHighlight.ts
hitPortAt.ts
nodePortRules.ts
useCanvasInteraction.ts
useCanvasViewport.ts
useEdgeRender.ts
{
  "name": "forge-designer-workspace",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "npm run dev --prefix app",
    "build": "npm run build:types && npm run build:app",
    "build:types": "tsc -b packages/form-schema/tsconfig.json packages/flow-schema/tsconfig.json packages/designer-core/tsconfig.json packages/flow-geometry/tsconfig.json",
    "build:app": "npm run build --prefix app",
    "smoke": "node scripts/embed-smoke.mjs",
    "check:contracts": "node scripts/check-contract-types.mjs",
    "quality": "npm run check:contracts && npm run smoke && npm run build:app"
  },
  "devDependencies": {
    "typescript": "^7.0.2"
  }
}
check-contract-types.mjs
embed-smoke.mjs
(eval):1: no matches found: scripts/*.js

```

Command completed in 324 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 26 (Function)
[tool_response]
# 17a · 当前能力与实现状态

> 绞杀完成后对照。细节仍以 `docs/11`、`docs/14`、`docs/16`、`docs/20` 为准。

## 表单设计器

| 能力 | 状态 | 主要落点 |
|---|---|---|
| 氚云同构外壳三栏 | ✅ | app `AppShell` / `WorkBench` / `SideTabs` |
    10|| 组件货架四分组 + 拖入 | ✅ | `@forge/form-plugins` `ComponentShelf` |
| 纸面设计/预览/设备宽 | ✅ | `FormCanvas` |
| 字段选中虚线框 + 角上复制删除 | ✅ | `CanvasField` |
| 一行多列 / 分组 / 标签页 / 子表 | ✅ | 布局 SFC 全在 form-plugins |
| 属性面板 | ✅ | form-plugins Inspectors + app 表单属性页装配 |
| 人员/部门选择器 | ✅ | app `widgets/*` → formRuntime |
| Schema 状态机 | ✅ | `createFormDesigner`（schema 由宿主注入） |

## 流程设计器

    20|| 能力 | 状态 | 主要落点 |
|---|---|---|
| 自由画布正交折线 | ✅ | `@forge/flow-geometry` + `FlowCanvas` |
| 端口拖线 / 端点 / 折段 | ✅ | `FlowCanvas`（flow-plugins） |
| 节点调色板 | ✅ | `NodeCatalog` |
| 节点/边/流程属性 | ✅ | flow-plugins Inspectors + app 装配 |
| 预览回放 | ✅ | `PlaybackBar` / `useFlowPlayback` |
| 自定义节点扩展 | ✅ | `NodePlugin` + `:plugins` |
| 流程状态机 | ✅ | `createFlowDesigner`（flowModel 由宿主注入） |

    30|## 包边界（T7）

app 仅保留：Designer 壳、embed、widgets、form schema / flowModel 契约、runtime provide、Inspector 装配页。

## 质量命令

```bash
pnpm check:contracts
pnpm smoke
pnpm build:types
    40|pnpm quality
```

## 已知后续（非阻塞）

1. 旧 `contract/flow-node-props.json` 补齐 `fillSheet`/`join`（现以 designer extras 放行）
2. `createFormDesigner` / `FlowCanvas` 等 JS 实现逐步迁 TS
3. 边渲染 dirty cache（R2-5）


### Turn 27 (Function)
[tool_response]
/**
 * 画布指针交互：连线/拖节点/框选/折段/标签/端点/缩放
 */
// @ts-nocheck — 交互面大，类型随拆分逐步补全
import { computed, reactive, ref } from 'vue'
import {
  approachPortDock,
  arrowPolygon,
  calculateDock,
    10|  dirToCode,
  draftOrthoPoints,
  dragSegment,
  inferEndDirection,
  nodeRect,
  pointAtPolylineRatio,
  pointsToPath,
  portPoint,
  projectOntoPolyline,
  recalculatePoints,
    20|  resolveLabelAnchor,
  slideLabelOnPolyline,
  snapAssist,
} from '@forge/flow-geometry'
import { nodeById } from '../flowHelpers.js'
import { canNodeBeSource, canNodeBeTarget } from './nodePortRules'
import { hitPortAt as hitPortAtNodes } from './hitPortAt'
import { isEdgeHighlighted as isEdgeHighlightedState } from './edgeHighlight'
import { buildEdgeViewModel, EdgeRenderCache } from './useEdgeRender'

    30|/**
 * @param {{
 *   flow: any,
 *   registry: any,
 *   designing: import('vue').Ref<boolean> | import('vue').ComputedRef<boolean>,
 *   previewing: import('vue').Ref<boolean> | import('vue').ComputedRef<boolean>,
 *   worldFromClient: (x: number, y: number) => { x: number, y: number },
 *   startPan: (e: PointerEvent) => void,
 *   endPan: () => void,
 *   spaceDown: import('vue').Ref<boolean>,
    40| *   panning: { on: boolean },
 *   board: import('vue').Ref,
 *   view: { zoom: number },
 *   onSpaceKeyDown: (e: KeyboardEvent) => void,
 * }} ctx
 */
export function useCanvasInteraction(ctx) {
  const {
    flow,
    registry,
    50|    designing,
    previewing,
    worldFromClient,
    startPan,
    endPan,
    spaceDown,
    panning,
    board,
    view,
    onSpaceKeyDown,
    60|  } = ctx

  const flowingEdgeId = computed(() => flow.playback?.flowingEdgeId || '')
  const flowProgress = computed(() => flow.playback?.flowProgress ?? 0)

const linkDraft = reactive({ nodeId: '', direction: '', x: 0, y: 0 })
/** 从端口按下拖出连线（氚云：hover 出端口 → 十字 → 按住拖线） */
const linkDrag = reactive({ active: false })
const hoverNodeId = ref('')
const cursor = reactive({ x: 0, y: 0 })
    70|const dragging = reactive({
  active: false,
  ids: [],
  origin: [],
  /** 两端都在选中集内的边：拖前折点快照，随节点整体平移 */
  edgeOrigins: [],
  startX: 0,
  startY: 0,
})
const marquee = reactive({ on: false, x0: 0, y0: 0, x1: 0, y1: 0 })
    80|const guides = ref([])
... 776 lines not shown ...

### Turn 28 (Function)
[tool_response]
/**
 * 边视图模型构建 + dirty cache（docs/17 R2-5）
 * key = edge.id + 几何版本；平移只改 world transform，不使缓存失效。
 */
import {
  arrowPolygon,
  edgeHasCondition,
  pointsToPath,
  resolveEdgePoints,
    10|  resolveLabelAnchor,
  segmentMids,
  type FlowEdgeLike,
  type FlowNodeLike,
  type LabelAnchor,
  type Point,
  type SegmentMid,
} from '@forge/flow-geometry'

export type EdgeViewModel = {
    20|  edge: FlowEdgeLike & { id: string }
  points: Point[]
  d: string
  arrow: string
  dashed: boolean
  mids: SegmentMid[]
  selected: boolean
  editing: boolean
  labelText: string
  labelAnchor: LabelAnchor
    30|}

type BendDrag = { edgeId: string, points?: Point[] } | null | undefined
type EndpointDrag = { active?: boolean, edgeId?: string } | null | undefined
type LabelDrag = {
  active?: boolean
  edgeId?: string
  x?: number
  y?: number
} | null | undefined
    40|
export type BuildEdgeViewModelParams = {
  edge: FlowEdgeLike & { id: string, label?: string, textX?: number, textY?: number }
  from: FlowNodeLike
  to: FlowNodeLike
  bendDrag?: BendDrag
  endpointDrag?: EndpointDrag
  liveEndpointPoints?: (edge: FlowEdgeLike, from: FlowNodeLike, to: FlowNodeLike) => Point[]
  labelDrag?: LabelDrag
  isEdgeHighlighted: (edge: FlowEdgeLike) => boolean
    50|  selectedEdgeId?: string
  /** 可选外部缓存；不传则每次新建（兼容旧调用） */
  cache?: EdgeRenderCache
}

function nodeGeomKey(node: FlowNodeLike): string {
  return `${node.x ?? 0},${node.y ?? 0},${node.width ?? 0},${node.height ?? 0},${node.name ?? ''}`
}

function edgeStaticKey(edge: FlowEdgeLike & { id: string }): string {
    60|  return [
    edge.id,
    edge.source,
    edge.target,
    edge.startDirection,
    edge.endDirection,
    edge.fixedPoint ? '1' : '0', // 运行时为 boolean；类型文件曾误标为 Point[]
    edge.label || '',
    edge.textX ?? '',
    edge.textY ?? '',
    70|    Array.isArray(edge.points) ? edge.points.map(p => `${p.x},${p.y}`).join(';') : '',
  ].join('|')
}

export class EdgeRenderCache {
  private map = new Map<string, EdgeViewModel>()

  clear(): void {
    this.map.clear()
  }
    80|
  get(key: string): EdgeViewModel | undefined {
    return this.map.get(key)
  }

  set(key: string, value: EdgeViewModel): void {
    this.map.set(key, value)
  }

  get size(): number {
    90|    return this.map.size
  }
}

export function buildEdgeCacheKey(
  edge: FlowEdgeLike & { id: string },
  from: FlowNodeLike,
  to: FlowNodeLike,
  extras = '',
): string {
   100|  return `${edgeStaticKey(edge)}::${nodeGeomKey(from)}::${nodeGeomKey(to)}::${extras}`
}

export function buildEdgeViewModel(params: BuildEdgeViewModelParams): EdgeViewModel | null {
  const {
    edge,
    from,
    to,
    bendDrag,
    endpointDrag,
   110|    liveEndpointPoints,
    labelDrag,
    isEdgeHighlighted,
    selectedEdgeId,
    cache,
  } = params

  if (!from || !to)
    return null

   120|  const liveBend = bendDrag?.edgeId === edge.id && !!bendDrag.points?.length
... 61 lines not shown ...

### Turn 29 (Assistant)
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins
- pattern: EdgeRenderCache|edgeRenderCache|buildEdgeViewModel
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useEdgeRender.ts
- offset: 120
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/13-流程对齐清单.md
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/00-准备范围与验收.md
- limit: 80
[tool_request: Glob]
- glob_pattern: **/forge-designer/**/*screenshot*
[tool_request: Glob]
- glob_pattern: **/forge-designer/docs/**/*.{png,jpg,webp,md}

### Turn 30 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/flow-plugins/src/canvas/useEdgeRender.ts
  52:  cache?: EdgeRenderCache
  74:export class EdgeRenderCache {
  103:export function buildEdgeViewModel(params: BuildEdgeViewModelParams): EdgeViewModel | null {

forge-designer/packages/flow-plugins/src/index.ts
  37:export { buildEdgeViewModel, EdgeRenderCache, buildEdgeCacheKey } from './canvas/useEdgeRender'

forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.ts
  28:import { buildEdgeViewModel, EdgeRenderCache } from './useEdgeRender'
  147:const edgeRenderCache = new EdgeRenderCache()
  150:  return flow.model.edges.map(edge => buildEdgeViewModel({
  160:    cache: edgeRenderCache,
</workspace_result>

### Turn 31 (Function)
[tool_response]
... 119 lines not shown ...
   120|  const liveBend = bendDrag?.edgeId === edge.id && !!bendDrag.points?.length
  const liveEnd = !!(endpointDrag?.active && endpointDrag.edgeId === edge.id && liveEndpointPoints)
  const liveLabel = !!(labelDrag?.active && labelDrag.edgeId === edge.id)
  const selected = isEdgeHighlighted(edge)
  const editing = selectedEdgeId === edge.id

  // 交互中的边不走缓存，保证拖拽实时
  const canCache = cache && !liveBend && !liveEnd && !liveLabel
  const cacheKey = canCache
    ? buildEdgeCacheKey(edge, from, to, `${selected ? 1 : 0}|${editing ? 1 : 0}`)
   130|    : ''

  if (canCache && cacheKey) {
    const hit = cache.get(cacheKey)
    if (hit)
      return hit
  }

  let points: Point[]
  if (liveBend)
   140|    points = bendDrag!.points!.map(p => ({ x: p.x, y: p.y }))
  else if (liveEnd)
    points = liveEndpointPoints!(edge, from, to)
  else
    points = resolveEdgePoints(edge, from, to)

  // 折点取整：正交线落在整像素上，避免 1px 描边发灰发虚
  points = (points || []).map(p => ({
    x: Math.round(p.x),
    y: Math.round(p.y),
   150|  }))

  const labelText = String(edge.label || '').trim()
  const textX = liveLabel ? labelDrag!.x : edge.textX
  const textY = liveLabel ? labelDrag!.y : edge.textY
  const labelAnchor = liveLabel
    ? resolveLabelAnchor(points, textX, textY, '')
    : resolveLabelAnchor(points, textX, textY, labelText)

  const view: EdgeViewModel = {
   160|    edge,
    points,
    d: pointsToPath(points),
    arrow: arrowPolygon(points),
    dashed: edgeHasCondition(edge),
    mids: segmentMids(points),
    selected,
    editing,
    labelText,
    labelAnchor: {
   170|      ...labelAnchor,
      x: Math.round(labelAnchor.x),
      y: Math.round(labelAnchor.y),
    },
  }

  if (canCache && cacheKey)
    cache.set(cacheKey, view)

  return view
   180|}


### Turn 32 (Function)
[tool_response]
# 流程设计器 · 对齐清单

对照：`docs/12-流程设计器对照实录.md`（深研）。  
未完成深研待补测项前，对应能力只做骨架、不宣称对齐。

## Phase F0 · 纠偏（相对当前 forge-designer/app/flow）

- [x] 节点视觉改为「logo + 单行标题」扁卡片，废止左侧色条两行摘要作为氚云同构目标
- [x] 连线改为 SVG 正交折线 + polygon 箭头；条件边虚线 `5,3`
    10|- [x] **正交路由移植氚云 `RecalculatePoints`**（docs/15）；方向码 Down=1/Up=-1/Left=2/Right=-2
- [x] **坐标系纠正**：内部 `x/y`=左上；样例主轴中心 X=261；端口贴边中点；节点带实测 width/height
- [x] 边条件：Formula 存编码，属性区展示；不强制线中白底字（条件编辑器人读映射属 F2）
- [x] 选中连线显示起止/段中 handler，可拖折点（`FixedPoint`）
- [x] 选中节点真 resize（四角）+ 红辅助线吸附；多选 + 框选 + 对齐/等距
- [x] 深研证据：`docs/15` + `fixtures/h3yun-ticket-geometry.json`

## Phase F1 · 画布交互

- [x] 拖放模板创建节点；拖移（四角缩放本期不做，只移不缩）
    20|- [x] 连接线工具态；端口方向 top/bottom/left/right（写入 startDirection/endDirection）
- [x] 平移（空格/中键/双指）+ 缩放（Ctrl+滚轮 / 角标按钮）
- [x] 撤销重做纳入多选移动与对齐；手动折点 `fixedPoint` 不被自动清掉

## Phase F2 · 边与条件

- [x] 边属性：名称、自定义条件 / else、设置条件入口（人读展示）
- [x] 条件编辑器：左栏（当前表单/组织/角色）+ 公式区 + 运算符/fx；存编码展中文（docs/12 §4.5）
- [x] else 与抄送限制校验（属性切换 + 连线创建拦截）

    30|## Phase F3 · 节点属性

- [x] 经办/审批：基础（参与者 + 权限矩阵含打印/下载）/ 高级（按钮、多人、流转规则、找不到人、通知、限时）
- [x] 审批「修改规则」弹层：按百分比/人数 + 不同意四向去向（docs/12 §6.4.1）；经办仅提交出口
- [x] 开始/结束/汇合（仅说明）/抄送（可见·打印·下载 + 抄送人）/子流程（选流程·发起人·数据映射占位·Sync）
- [x] 参与者弹层五 Tab（部门/人员/角色/人员部门控件/通过函数查找）+ 面板 chip/+ 入口（docs/12 §5.3）
- [x] 功能按钮齿轮：同意/不同意/退回/提交 → CommentConfig（Text/Signature/Picture/Attachment · Active/Require）

## Phase F4 · 流程属性与验收

    40|- [x] 流程属性开关对齐 §7（钉钉待办 / 发起人撤回 / 重复审批人自动通过 / AI 审批建议占位 / 手写签名复用·上传）
- [x] fixtures 样例打开/保存语义（`flow-branch.model.json` + JSON 应用/下载）
- [ ] 并排截图验收
- [x] 撰写 `docs/14-流程设计器完整规范.md`（描述已落地行为，非像素承诺）

## 仍差细节（诚实清单 · 不阻塞骨架验收）

| 项 | 现状 | 相对氚云差距 |
|---|---|---|
| 函数二级页 | 经理/逐层/角色查找已有参数表单 | 经理函数目标类型（人员/部门/角色成员）细分 UI 仍简化 |
    50|| 参与者 chip 人读 | 用户/角色/部门/字段可映射中文 | 部分 uuid 在数据未加载时仍露 id |
| 权限矩阵打印行 | 表单字段 + 打印分区（公司名称/审批意见/打印人/时间/二维码） | TrackVisible / MobileVisible 等扩展列未做 |
| 子流程数据映射 | 父↔子映射弹层（方向：父→子 / 子→父 / 双向） | 与氚云 DataMaps 字段名/UI 未逐像素对照 |
| AI 审批建议 | 开关 + 输出/触发 | 深配置（模型/提示词模板）暂缓 |
| 手势像素 | 辅助线/框选/连线工具态可用；几何已按 RecalculatePoints | 吸附阈值、Shift 加减选、光标态可再细测 |
| 并排截图验收 | 几何单测已过（line5/line18） | 人工同屏截图可再补 |

## 明确暂缓

- AI 审批建议深配置可先占位
    60|- 钉钉待办仅开关级
- 手势像素级（assistline 阈值 / 框选修饰键 / 连线工具态 / 缩放平移）可与 F1 并行细测
- 函数「添加」二级页与氚云完全同构（docs/12 §10 第 6 项）


### Turn 33 (Function)
[tool_response]
# 准备范围与验收

本阶段只冻结契约，不实现设计器，不改 `forge-admin`。

## 对齐对象

表单对齐现网 `ForgeFormDesigner` + `AiForm` 运行时所用 schema，不是 form-create。

流程对齐现网钉钉式 `DingFlowDesigner` 的 JSON，再落到 Flowable BPMN。`bpmn-js` 不是主交互。
    10|
## 四块设置

| 块 | 契约 | 说明 |
|---|---|---|
| 表单级 | `contract/form-level-settings.json` | 布局、权限、草稿、校验、按钮、事件、样式 |
| 组件级 | `contract/form-field-props.json` | 33 个字段组件的专属属性，外加字段壳层公共属性 |
| 节点级 | `contract/flow-node-props.json` | 12 种节点的抽屉语义；4 种高级节点默认不可发布 |
| 流程级 | `contract/flow-settings.json` | 流程属性、发起表单、审批与待办、通知、说明、AI |

    20|## 样例

| 文件 | 用途 |
|---|---|
| `fixtures/form-leave.schema.json` | 输入、数字、字典、日期范围、人员选择 |
| `fixtures/flow-linear.bpmn` | 开始 → 审批（指定审批人、允许退回）→ 结束 |
| `fixtures/flow-branch.bpmn` | 条件分支（天数大于 3 / 默认）+ 抄送 |
| `fixtures/flow-branch.model.json` | 上一条分支的设计器中间模型示意 |
| `fixtures/flow-countersign.bpmn` | 并行会签，通过比例 60% |

    30|BPMN 样例来自现网 `flow-designer/converter` 往返单测，并在分支样例上补了抄送节点。中间模型 JSON 是示意，正式往返仍以 converter 单测为准。

## 完成准备的判定

- 33 个字段组件都有属性清单
- 12 种节点都有语义说明，并标明能否发布
- 流程「更多设置」五项都有字段
- 样例文件可被后续设计器当作打开/保存的回归输入

之后才在 `app/` 创建项目。
    40|

### Turn 34 (Function)
[tool_response]
Result of search in '.': 0 files found


### Turn 35 (Function)
[tool_response]
Result of search in '.' (total 22 files):
- forge-designer/docs/02-流程节点契约.md
- forge-designer/docs/20-嵌入装配指南.md
- forge-designer/docs/17-设计器组件化架构方案.md
- forge-designer/docs/17a-当前能力与实现状态.md
- forge-designer/docs/18-扩展指南.md
- forge-designer/docs/19-T2c-T3代码评审.md
- forge-designer/docs/16-流程实例查看与回放.md
- forge-designer/docs/15-流程画布几何与路由深研.md
- forge-designer/docs/12-流程设计器对照实录.md
- forge-designer/docs/13-流程对齐清单.md
- forge-designer/docs/14-流程设计器完整规范.md
- forge-designer/docs/04-氚云对照实录.md
- forge-designer/docs/09-子表对照.md
- forge-designer/docs/11-表单设计器完整规范.md
- forge-designer/docs/08-组件深对齐优先级.md
- forge-designer/docs/10-标签页对照.md
- forge-designer/docs/05-表单对齐清单.md
- forge-designer/docs/07-分组标题对照.md
- forge-designer/docs/06-画布拖拽对照.md
- forge-designer/docs/00-准备范围与验收.md
- forge-designer/docs/03-流程设置契约.md
- forge-designer/docs/01-表单契约.md


### Turn 36 (Assistant)
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/contract
- pattern: fillSheet|join
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && npm run check:contracts && npm run smoke
- description: Run contract check and smoke
[tool_request: Shell]
- command: head -n 12 /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/*.txt 2>/dev/null; ls /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/package.json; rg -n '"dev"|port|3000|5173' /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/package.json /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/vite.config.* 2>/dev/null | head -30
- description: Check terminals and app port

### Turn 37 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/contract/flow-node-props.json
  165:      "nodeType": "fillSheet",
  253:      "nodeType": "join",
  260:        "joinType",
  272:        "joinType": [
  279:          "joinType: all",
</workspace_result>

### Turn 38 (Function)
[tool_response]
Exit code: 0

Command output:

```
npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> check:contracts
> node scripts/check-contract-types.mjs

[form] contract types vs fixture componentKeys
  ✓ contract field types/aliases: 68
  ✓ fixture keys covered: input, number, select, daterange, userSelect
  ✓ FormSchema required keys present
[flow] contract nodeTypes vs fixture
  ✓ contract nodeTypes: 14
  ✓ fixture nodeTypes: start, fillSheet, approver, end
  ✓ fillSheet / join present in contract
  ✓ FlowModel required keys present
[schema packages] source files exist
  ✓ packages/form-schema/src/index.ts
  ✓ packages/flow-schema/src/index.ts
  ✓ packages/designer-core/src/index.ts
  ✓ packages/flow-geometry/src/index.ts
  ✓ FlowNodeType literals present (7)

check-contract-types OK
npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> smoke
> node scripts/embed-smoke.mjs

[1] fixtures
  ✓ form-leave: 5 fields
  ✓ flow-branch: 6 nodes / 6 edges
  ✓ fixtures/flow-linear.bpmn
  ✓ fixtures/flow-branch.bpmn
  ✓ fixtures/flow-countersign.bpmn
[2] embed export surface (static)
  ✓ required symbols present (11)
[3] playback frames
  ✓ ActionType keys: Pulse,EdgeFlow
  ✓ half frames=3 full frames=5
[4] contract catalogs loadable
  ✓ fields=33 nodeTypes=14

embed-smoke OK

```

Command completed in 1024 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 39 (Function)
[tool_response]
Exit code: 0

Command output:

```
==> /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850120.txt <==
---
pid: 2539
cwd: "/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app"
command: "pnpm dev"
title: "Start forge-designer Vite dev server"
status: failed   
started_at: 2026-11-18T12:09:52.097Z
running_for_ms: 870      
---
undefined
[ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL] Command "dev" not found


==> /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850121.txt <==
---
pid: 2824
cwd: "/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app"
command: "./node_modules/.bin/vite --host 127.0.0.1 --port 5175"
title: "Start Vite directly on port 5175"
status: failed   
started_at: 2026-11-18T12:10:13.233Z
running_for_ms: 105      
---
(eval):1: no such file or directory: ./node_modules/.bin/vite

---

==> /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850122.txt <==
---
pid: 3254
cwd: "/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app"
command: "cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app && ./node_modules/.bin/vite --host 127.0.0.1 --port 5175"
title: "Start Vite designer on 5175"
status: failed   
started_at: 2026-11-18T12:10:48.159Z
running_for_ms: 89401785 
---

  VITE v7.3.8  ready in 361 ms


==> /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850123.txt <==
---
pid: 7690
cwd: "/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app"
command: "cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app && (lsof -i :5175 -t 2>/dev/null | head -1 || true) && ./node_modules/.bin/vite --host 127.0.0.1 --port 5175"
title: "Ensure Vite running on 5175"
status: failed   
started_at: 2026-11-18T12:42:22.265Z
running_for_ms: 605      
---
1740
error when starting dev server:
Error: Port 5175 is already in use

==> /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850124.txt <==
---
pid: 35895
cwd: "/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin"
command: "find /Users/lvpb/Space/AISpace/Forge-Lowode -name '*workflow*' 2>/dev/null | head -40; find /Users/lvpb -name 'workflow-designer*' 2>/dev/null | head -20; ls /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction 2>/dev/null | head -20"
title: "Find workflow-designer bundle and compaction"
status: succeeded
started_at: 2026-11-18T18:36:53.399Z
running_for_ms: 116067   
---
/Users/lvpb/Space/AISpace/Forge-Lowode/scorpio-lowcode-web/node_modules/.pnpm/fastq@1.19.1/node_modules/fastq/.github/workflows
/Users/lvpb/Space/AISpace/Forge-Lowode/scorpio-lowcode-web/node_modules/.pnpm/json-schema-traverse@1.0.0/node_modules/json-schema-traverse/.github/workflows
/Users/lvpb/Space/AISpace/Forge-Lowode/scorpio-lowcode-web/node_modules/.pnpm/reusify@1.1.0/node_modules/reusify/.github/workflows

==> /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850125.txt <==
---
pid: 36800
cwd: "/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin"
command: "rg -l 'a3 3 0|RecalculatePoints|beginDrawing|roundElbow|CornerRadius' /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer /Users/lvpb/Library/Caches 2>/dev/null | head -30; ls /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/fixtures/; rg -n 'a3 3|a 3|arc' /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/fixtures /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs 2>/dev/null | head -40; find /Users/lvpb/Downloads /Users/lvpb/Space -name 'workflow-designer*.js' 2>/dev/null | head -10"
title: "Search arc path evidence and JS bundle"
status: succeeded
started_at: 2026-11-18T18:37:28.048Z
running_for_ms: 110961   
---
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/12-流程设计器对照实录.md
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/15-流程画布几何与路由深研.md
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/13-流程对齐清单.md

==> /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850126.txt <==
---
pid: 84983
cwd: "/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin"
command: "find /Users/lvpb/Space/AISpace/Forge-Lowode -name 'workflow-designer*' 2>/dev/null | head -20; find /Users/lvpb -path '*h3*' -name 'workflow-designer*' 2>/dev/null | head -10; find /Users/lvpb/Space -name '*10ffab*' 2>/dev/null | head -10; ls /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/ 2>/dev/null | head -30"
title: "Locate 氚云 workflow-designer bundle"
status: succeeded
started_at: 2026-11-18T19:08:27.911Z
running_for_ms: 403905   
---
DESIGN.md
README.md
app

==> /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850127.txt <==
---
pid: 78999
cwd: "/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin"
command: "cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app && pnpm dev"
title: "Start forge-designer Vite dev server"
status: running  
started_at: 2026-11-19T14:23:03.572Z
running_for_ms: 3881255  
---
$ vite
10:23:04 PM [vite] (client) Re-optimizing dependencies because vite config has changed

/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/package.json
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/vite.config.js:1:import { fileURLToPath, URL } from 'node:url'
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/vite.config.js:2:import vue from '@vitejs/plugin-vue'
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/vite.config.js:3:import { defineConfig } from 'vite'
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/vite.config.js:5:const root = fileURLToPath(new URL('..', import.meta.url))
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/vite.config.js:7:const appRoot = fileURLToPath(new URL('.', import.meta.url))
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/vite.config.js:9:export default defineConfig({
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/vite.config.js:15:      '@': fileURLToPath(new URL('./src', import.meta.url)),
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/vite.config.js:33:    port: 5175,
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/package.json:7:    "dev": "vite",

```

Command completed in 175 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 40 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850127.txt
- offset: -80
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && npm run build:types && npm run build:app
- description: Build types and app to verify TS
[tool_request: GetDynamicTools]
- namespace: cursor
[tool_request: GetDynamicTools]
- namespace: cursor-ide-browser
- toolName: browser_navigate

### Turn 41 (Function)
[tool_response]
... 67 lines not shown ...
10:52:02 PM [vite] (client) hmr update /src/designer/FormDesigner.vue, /src/designer/FormDesigner.vue?vue&type=style&index=0&scoped=419b596a&lang.css
10:52:16 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/flow/FlowDesigner.vue?vue&type=style&index=0&scoped=7578a0b5&lang.css
    70|10:56:55 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
10:56:58 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/StudioNode.vue
11:02:02 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:02:03 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:02:04 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:02:06 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:02:07 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:02:09 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue?vue&type=style&index=0&scoped=4622edeb&lang.css
11:02:10 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue?vue&type=style&index=0&scoped=4622edeb&lang.css
11:02:20 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/StudioNode.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/StudioNode.vue?vue&type=style&index=0&scoped=3bab09e8&lang.css
    80|11:02:23 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue
11:02:25 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:02:30 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/StudioNode.vue
11:05:09 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:05:11 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:05:13 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:05:19 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:05:25 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue?vue&type=style&index=0&scoped=4622edeb&lang.css
11:05:33 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:10:01 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
    90|11:10:03 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:10:04 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:10:20 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:10:31 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue, /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:10:38 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowEdgeLayers.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowEdgeLayers.vue?vue&type=style&index=0&scoped=924a464f&lang.css
11:10:56 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowEdgeLayers.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowEdgeLayers.vue?vue&type=style&index=0&scoped=924a464f&lang.css
11:11:14 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:11:14 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:11:16 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue?vue&type=style&index=0&scoped=4622edeb&lang.css
11:11:19 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue?vue&type=style&index=0&scoped=4622edeb&lang.css
   100|11:11:28 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue?vue&type=style&index=0&scoped=4622edeb&lang.css
11:11:30 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue?vue&type=style&index=0&scoped=7daa81fe&lang.css
11:13:27 PM [vite] (client) hmr update /src/flow/inspector/NodeInspector.vue, /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/StudioNode.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue, /src/flow/inspector/EdgeInspector.vue
11:13:30 PM [vite] (client) hmr update /src/flow/inspector/NodeInspector.vue, /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/StudioNode.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue, /src/flow/inspector/EdgeInspector.vue
11:13:38 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:13:38 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:13:43 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:13:44 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:13:46 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:13:48 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue?vue&type=style&index=0&scoped=4622edeb&lang.css
   110|11:13:55 PM [vite] (client) hmr update /src/flow/inspector/NodeInspector.vue, /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue
11:13:56 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:14:04 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue?vue&type=style&index=0&scoped=4622edeb&lang.css
11:14:24 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:18:22 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue
11:18:28 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue?vue&type=style&index=0&scoped=7daa81fe&lang.css
11:18:31 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue?vue&type=style&index=0&scoped=7daa81fe&lang.css
11:20:48 PM [vite] (client) hmr update /src/designer/FormDesigner.vue, /src/designer/FieldInspector.vue, /src/flow/FlowDesigner.vue
11:20:52 PM [vite] (client) hmr update /src/designer/FormDesigner.vue, /src/designer/FieldInspector.vue, /src/flow/FlowDesigner.vue
11:26:03 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
   120|11:26:03 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue, /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:26:03 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:26:03 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:26:03 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:26:03 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:26:03 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:26:03 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/useFlowDesigner.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/useFlowDesigner.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/flowLayout.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/flowLayout.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/nodePortRules.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/nodePortRules.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
   130|11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasViewport.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasViewport.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasViewport.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasViewport.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useEdgeRender.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useEdgeRender.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/hitPortAt.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/hitPortAt.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/edgeHighlight.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/edgeHighlight.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/edgeHighlight.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/edgeHighlight.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:06 PM [vite] (client) hmr update /src/designer/FormDesigner.vue, /src/designer/FieldInspector.vue, /src/flow/FlowDesigner.vue
11:26:06 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/useFormDesigner.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/useFormDesigner.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/index.ts. Does the file exist?
   140|11:26:22 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:26:26 PM [vite] (client) hmr update /src/designer/FormDesigner.vue, /src/designer/FieldInspector.vue, /src/flow/FlowDesigner.vue
11:26:28 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:27:03 PM [vite] (client) hmr update /src/designer/FormDesigner.vue, /src/designer/FieldInspector.vue, /src/flow/FlowDesigner.vue
11:27:05 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:27:13 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:27:13 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue


### Turn 42 (Function)
[tool_response]
Exit code: 0

Command output:

```
npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> build:types
> tsc -b packages/form-schema/tsconfig.json packages/flow-schema/tsconfig.json packages/designer-core/tsconfig.json packages/flow-geometry/tsconfig.json

npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> build:app
> npm run build --prefix app

npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> forge-designer@0.0.1 build
> vite build

vite v7.3.8 building client environment for production...
transforming...
✓ 2881 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                     0.40 kB │ gzip:   0.29 kB
dist/assets/index-BGyJ5HvD.css     91.91 kB │ gzip:  16.30 kB
dist/assets/index-BEL45S0d.js   1,905.64 kB │ gzip: 519.75 kB

(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 4.95s

```

Command completed in 7212 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 43 (Function)
[tool_response]
{"note":"Large output has been written to: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-tools/4efb7f91-4461-4a79-87e2-3ec0240cea07.txt (39.7 KB, 566 lines)","filePath":"/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-tools/4efb7f91-4461-4a79-87e2-3ec0240cea07.txt"}

### Turn 44 (Function)
[tool_response]
{"tool":"browser_navigate","description":"Navigate to a URL. By default reuses an existing tab; set newTab: true to open in a new tab.","inputSchema":{"type":"object","properties":{"url":{"type":"string","description":"The URL to navigate to"},"viewId":{"type":"string","description":"Target browser tab ID. If omitted, uses the last interacted tab."},"position":{"type":"string","enum":["active","side"],"description":"Only set when the user explicitly asks to reveal, show, focus, or open the browser visibly. Set to \"active\" for visible/revealed browser UI, or \"side\" if the user mentions \"side\", \"beside\", \"side panel\", or \"side by side\". Omit this parameter for background automation so focus is preserved."},"take_screenshot_afterwards":{"type":"boolean","description":"When true, takes a screenshot after navigation completes. Defaults to false."},"newTab":{"type":"boolean","description":"When true, creates a new tab before navigating instead of reusing an existing tab. Defaults to false."}},"required":["url"]}}

### Turn 45 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/index.ts
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages
- pattern: from ['\"].*\.js['\"]
- glob: *.{ts,vue,js}

### Turn 46 (Function)
[tool_response]
/**
 * @forge/flow-plugins — 官方节点 NodeView / Inspector / 画布宿主
 */
export type {
  NodePlugin,
  InspectorBlock,
  PortRules,
} from '@forge/designer-core'

    10|export { default as BuiltinNodeView } from './views/BuiltinNodeView.vue'
export { default as StudioNode } from './canvas/StudioNode.vue'
export { default as FlowCanvas } from './canvas/FlowCanvas.vue'
export { default as NodeCatalog } from './canvas/NodeCatalog.vue'
export { default as FlowEdgeLayers } from './canvas/FlowEdgeLayers.vue'
export { default as PlaybackBar } from './playback/PlaybackBar.vue'
export {
  createBuiltinNodeInspectors,
  builtinFlowForms,
} from './createNodeInspectors.js'
    20|export { createBuiltinNodePlugins } from './createBuiltinNodePlugins.js'
export { createFlowDesigner, useFlowDesigner } from './useFlowDesigner'
export { useFlowPlayback } from './playback/useFlowPlayback.js'
export { ActionType, buildDemoPlayback } from './playback/buildDemoFrames.js'
export { useFlowCatalog } from './useFlowCatalog.js'
export { participantLabel, outgoing, nodeById } from './flowHelpers.js'
export {
  edgeById,
  mergeTarget,
  edgeBetween,
    30|  tailEdge,
  sequenceFrom,
} from './flowGraph.js'
export { ensureLayout, snapNodePixel } from './flowLayout'
export { canNodeBeSource, canNodeBeTarget } from './canvas/nodePortRules'
export { useCanvasViewport } from './canvas/useCanvasViewport'
export { useCanvasInteraction } from './canvas/useCanvasInteraction'
export { buildEdgeViewModel, EdgeRenderCache, buildEdgeCacheKey } from './canvas/useEdgeRender'
export { hitPortAt } from './canvas/hitPortAt'
export { isEdgeHighlighted, edgePlayClass } from './canvas/edgeHighlight'
    40|

### Turn 47 (Function)
[tool_response]
/**
 * @forge/form-plugins — 官方字段 Preview / Inspector / 布局 / DnD
 */
export type {
  FieldPlugin,
  InspectorBlock,
  PlacementRules,
} from '@forge/designer-core'

    10|export { createPreviewMap } from './createPreviewMap.js'
export { createBuiltinFieldPlugins } from './createBuiltinFieldPlugins.js'
export { createFormDesigner, useFormDesigner, devices } from './useFormDesigner'
export {
  createDefaultFieldInspectors,
  createLayoutFieldInspectors,
  FieldBasicForm,
  FieldPropsForm,
  DataSourceForm,
  FieldStyleForm,
    20|  FieldRuleForm,
} from './createFieldInspectors.js'
export { default as SubTableColumnsEditor } from './forms/SubTableColumnsEditor.vue'
export { default as PluginFieldPreview } from './PluginFieldPreview.vue'
export { default as CanvasField } from './canvas/CanvasField.vue'
export { default as FormCanvas } from './canvas/FormCanvas.vue'
export { default as ComponentShelf } from './canvas/ComponentShelf.vue'
export { default as FieldColumnLayout } from './layout/FieldColumnLayout.vue'
export { default as FieldTabsLayout } from './layout/FieldTabsLayout.vue'
export { default as FieldSubTableLayout } from './layout/FieldSubTableLayout.vue'
    30|export { default as FieldGroupTitle } from './layout/FieldGroupTitle.vue'
export * from './layout/groupTitle.js'
export * from './fieldKinds.js'
export { default as SubTableRuntime } from './subtable/SubTableRuntime.vue'
export { default as GridCellPreview } from './subtable/GridCellPreview.vue'
export { default as SubTableCell } from './subtable/SubTableCell.vue'
export { default as SubTableRowDrawer } from './subtable/SubTableRowDrawer.vue'
export * from './subtable/subTableColWidth.js'
export * from './previews/index.js'
export * from './layout/columnLayout.js'
    40|export * from './layout/tabsLayout.js'
export * from './dnd/sortablePresets.js'
export * from './dnd/shelfDrop.js'
export * from './dnd/dragMirror.js'
export * from './dnd/placementFromKey.js'


### Turn 48 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/form-plugins/src/useFormDesigner.ts
  8:} from './layout/columnLayout.js'
  13:} from './dnd/sortablePresets.js'
  14:import { normalizeTabs } from './layout/tabsLayout.js'

forge-designer/packages/flow-plugins/src/useFlowDesigner.ts
  11:import { edgeById, mergeTarget, nodeById, outgoing } from './flowGraph.js'
  13:import { useFlowPlayback } from './playback/useFlowPlayback.js'

forge-designer/packages/form-plugins/src/index.ts
  10:export { createPreviewMap } from './createPreviewMap.js'
  11:export { createBuiltinFieldPlugins } from './createBuiltinFieldPlugins.js'
  21:} from './createFieldInspectors.js'
  31:export * from './layout/groupTitle.js'
  32:export * from './fieldKinds.js'
  37:export * from './subtable/subTableColWidth.js'
  38:export * from './previews/index.js'
  39:export * from './layout/columnLayout.js'
  40:export * from './layout/tabsLayout.js'
  41:export * from './dnd/sortablePresets.js'
  42:export * from './dnd/shelfDrop.js'
  43:export * from './dnd/dragMirror.js'
  44:export * from './dnd/placementFromKey.js'

forge-designer/packages/flow-plugins/src/index.ts
  19:} from './createNodeInspectors.js'
  20:export { createBuiltinNodePlugins } from './createBuiltinNodePlugins.js'
  22:export { useFlowPlayback } from './playback/useFlowPlayback.js'
  23:export { ActionType, buildDemoPlayback } from './playback/buildDemoFrames.js'
  24:export { useFlowCatalog } from './useFlowCatalog.js'
  25:export { participantLabel, outgoing, nodeById } from './flowHelpers.js'
  32:} from './flowGraph.js'

forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.ts
  24:import { nodeById } from '../flowHelpers.js'

forge-designer/packages/flow-plugins/src/canvas/StudioNode.vue
  9:import { nodeById } from '../flowHelpers.js'

forge-designer/packages/flow-plugins/src/createBuiltinNodePlugins.js
  7:import { createBuiltinNodeInspectors } from './createNodeInspectors.js'

forge-designer/packages/flow-plugins/src/playback/useFlowPlayback.js
  2:import { ActionType, buildDemoPlayback } from './buildDemoFrames.js'

forge-designer/packages/flow-plugins/src/playback/buildDemoFrames.test.js
  1:import { ActionType, buildDemoPlayback } from './buildDemoFrames.js'

forge-designer/packages/form-plugins/src/canvas/ComponentShelf.vue
  8:} from '../dnd/sortablePresets.js'
  12:} from '../dnd/shelfDrop.js'

forge-designer/packages/form-plugins/src/canvas/FormCanvas.vue
  10:} from '../dnd/sortablePresets.js'
  11:import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror.js'
  17:} from '../dnd/shelfDrop.js'
  21:} from '../layout/groupTitle.js'

forge-designer/packages/form-plugins/src/canvas/CanvasField.vue
  16:} from '../fieldKinds.js'

forge-designer/packages/form-plugins/src/layout/FieldGroupTitle.vue
  7:import { groupTitleAlign } from '../fieldKinds.js'

forge-designer/packages/form-plugins/src/layout/FieldSubTableLayout.vue
  14:} from '../dnd/sortablePresets.js'
  15:import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror.js'
  21:} from '../dnd/shelfDrop.js'
  22:import { resolveAllowInSubTable } from '../dnd/placementFromKey.js'
  27:} from '../subtable/subTableColWidth.js'

forge-designer/packages/form-plugins/src/subtable/SubTableRuntime.vue
  11:import { gridColStyle, gridColWidthPx } from './subTableColWidth.js'

forge-designer/packages/form-plugins/src/createBuiltinFieldPlugins.js
  4:import { createPreviewMap } from './createPreviewMap.js'
  8:} from './createFieldInspectors.js'
  9:import { placementForKey } from './dnd/placementFromKey.js'

forge-designer/packages/form-plugins/src/PluginFieldPreview.vue
  7:import { InputPreview } from './previews/index.js'

forge-designer/packages/form-plugins/src/layout/FieldTabsLayout.vue
  11:} from '../dnd/sortablePresets.js'
  12:import { childrenOfTab, normalizeTabs } from './tabsLayout.js'
  13:import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror.js'
  19:} from '../dnd/shelfDrop.js'
  20:import { resolveAllowInTabs } from '../dnd/placementFromKey.js'

forge-designer/packages/form-plugins/src/layout/FieldColumnLayout.vue
  11:} from './columnLayout.js'
  16:} from '../dnd/sortablePresets.js'
  17:import { resetDragMirrorWidth, syncDragMirrorWidth } from '../dnd/dragMirror.js'
  23:} from '../dnd/shelfDrop.js'
  24:import { resolveAllowInColumn } from '../dnd/placementFromKey.js'

forge-designer/packages/form-plugins/src/dnd/placementFromKey.js
  8:} from './sortablePresets.js'

forge-designer/packages/flow-plugins/src/forms/ParticipantSettingModal.vue
  8:import { avatarLetter, buildOrgTree, collectOrgSubtreeIds } from '../orgUtils.js'
  13:} from '../participantExpr.js'

forge-designer/packages/flow-plugins/src/forms/ApproverPermissionForm.vue
  5:import { useFlowCatalog } from '../useFlowCatalog.js'

forge-designer/packages/flow-plugins/src/forms/SubProcessForm.vue
  4:import { useFlowCatalog } from '../useFlowCatalog.js'

forge-designer/packages/flow-plugins/src/forms/NodeMiscForm.vue
  4:import { outgoing } from '../flowHelpers.js'
  5:import { useFlowCatalog } from '../useFlowCatalog.js'

forge-designer/packages/flow-plugins/src/forms/FormulaEditorModal.vue
  9:} from '../formulaFields.js'

forge-designer/packages/flow-plugins/src/forms/ApproverAssigneeForm.vue
  4:import { participantLabel } from '../flowHelpers.js'
  5:import { useFlowCatalog } from '../useFlowCatalog.js'
  11:} from '../participantExpr.js'

forge-designer/packages/flow-plugins/src/forms/ApproverAdvancedForm.vue
  4:import { participantLabel } from '../flowHelpers.js'

forge-designer/packages/form-plugins/src/inspectors/TabsBasicPanel.vue
  4:import { createTabKey, normalizeTabs, redistributeChildren } from '../layout/tabsLayout.js'

forge-designer/packages/form-plugins/src/inspectors/ColumnLayoutBasicPanel.vue
  4:import { normalizeColumnCount, ratioPresetsOf } from '../layout/columnLayout.js'
</workspace_result>

### Turn 49 (Assistant)
[tool_request: GetDynamicTools]
- namespace: cursor-ide-browser
[tool_request: Glob]
- glob_pattern: **/forge-designer/**/*.{png,jpg,webp,gif}
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer
- pattern: line5|line18|h3yun|并排
- glob: *.{md,js,ts,json}
[tool_request: Read]
- path: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850127.txt
- offset: 1
- limit: 30

### Turn 50 (Function)
[tool_response]
{"note":"Large output has been written to: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-tools/95f1c7f0-1974-4b5e-b096-e68ca05def9b.txt (24.1 KB, 581 lines)","filePath":"/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-tools/95f1c7f0-1974-4b5e-b096-e68ca05def9b.txt"}

### Turn 51 (Function)
[tool_response]
Result of search in '.': 0 files found


### Turn 52 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/DESIGN.md
  280:每期验收以**并排截图**为准，不以「功能点勾了」为准。

forge-designer/docs/15-流程画布几何与路由深研.md
  4:证据：[`fixtures/h3yun-ticket-geometry.json`](../fixtures/h3yun-ticket-geometry.json)（2026-11-19 Runtime 抽取）

forge-designer/docs/12-流程设计器对照实录.md
  3:> 样本：故障处理工单 `D001225Sv8irprgrb5ljonn2ywgutzf70`（h3yun 已登录标签页实测 + `GlobalWorkflowProperties` 运行时抽取）。

forge-designer/docs/13-流程对齐清单.md
  15:- [x] 深研证据：`docs/15` + `fixtures/h3yun-ticket-geometry.json`
  42:- [ ] 并排截图验收
  55:| 并排截图验收 | 几何单测已过（line5/line18） | 人工同屏截图可再补 |

forge-designer/docs/14-流程设计器完整规范.md
  91:见 `docs/13`「仍差细节」：函数二级页细分、手势像素、AI 深配置、并排截图验收。

forge-designer/docs/04-氚云对照实录.md
  3:样本应用：故障处理工单（h3yun，已登录标签页实测）。

forge-designer/docs/11-表单设计器完整规范.md
  61:- 样本应用：故障处理工单（h3yun），`docs/04` 登录标签页实测。
  1056:样例打开/保存必须保持语义。验收以并排截图为准，不以勾选代替。

forge-designer/docs/05-表单对齐清单.md
  64:并排截图：氚云 vs Forge；以视觉与交互为准，不以勾选代替。

forge-designer/docs/06-画布拖拽对照.md
  123:6. 并排截图验收动画与拒收态。
</workspace_result>

### Turn 53 (Function)
[tool_response]
---
pid: 78999
cwd: "/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin"
command: "cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app && pnpm dev"
title: "Start forge-designer Vite dev server"
status: running  
started_at: 2026-11-19T14:23:03.572Z
running_for_ms: 3906270  
---
    10|$ vite
10:23:04 PM [vite] (client) Re-optimizing dependencies because vite config has changed

  VITE v7.3.8  ready in 448 ms

  ➜  Local:   http://127.0.0.1:5175/
10:32:19 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
10:32:19 PM [vite] Internal server error: Invalid end tag.
  Plugin: vite:vue
  File: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue:130:1
    20|  128 |  })
  129 |  </script>
  130 |  </script>
      |   ^
  131 |  
  132 |  <template>
      at createCompilerError (/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/node_modules/.pnpm/@vue+compiler-core@3.5.45/node_modules/@vue/compiler-core/dist/compiler-core.cjs.js:1378:17)
      at emitError (/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/node_modules/.pnpm/@vue+compiler-core@3.5.45/node_modules/@vue/compiler-core/dist/compiler-core.cjs.js:3040:5)
      at Object.onclosetag (/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/node_modules/.pnpm/@vue+compiler-core@3.5.45/node_modules/@vue/compiler-core/dist/compiler-core.cjs.js:2413:9)
      at Tokenizer.stateInClosingTagName (/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/node_modules/.pnpm/@vue+compiler-core@3.5.45/node_modules/@vue/compiler-core/dist/compiler-core.cjs.js:799:16)
    30|      at Tokenizer.parse (/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/node_modules/.pnpm/@vue+compiler-core@3.5.45/node_modules/@vue/compiler-core/dist/compiler-core.cjs.js:1157:16)
... 117 lines not shown ...

### Turn 54 (Assistant)
[tool_request: CallDynamicTool]
- namespace: cursor-ide-browser
- toolName: browser_tabs
- arguments: {"action":"list"}
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry
- pattern: line5|line18|describe\(|test\(
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/15-流程画布几何与路由深研.md
- limit: 80
[tool_request: Shell]
- command: ls /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/fixtures/ | head -40; find /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer -name '*evidence*' -o -name '*accept*' -o -name '*shot*' 2>/dev/null | head -20; ls /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/ | head -40
- description: List fixtures and evidence paths

### Turn 55 (Function)
[tool_response]
Tool rejected: An error occured while classifying this action. Please review manually.

### Turn 56 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/flow-geometry/src/orthoPath.ts
  117:    textW += /[\u4e00-\u9fff]/.test(ch) ? 14 : 8
  936:    w += /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? 13 : 7.5
</workspace_result>

### Turn 57 (Function)
[tool_response]
# 流程画布几何与路由深研

样本：故障处理工单 `D001225Sv8irprgrb5ljonn2ywgutzf70`  
证据：[`fixtures/h3yun-ticket-geometry.json`](../fixtures/h3yun-ticket-geometry.json)（2026-11-19 Runtime 抽取）  
源码：`workflow-designer.10ffab3b.js` → `RecalculatePoints` / `setPoints` / `GetWorkflowPostData`

## 1. 坐标系（此前最大误判）

| 字段 | 含义 |
    10||---|---|
| `Activity.X` / `Activity.Y` | **节点中心** |
| `left` / `top` | DOM 绘制左上角：`left = X - width/2` |
| `width` / `height` | 卡片实测尺寸（默认 122×42；长标题变宽） |

主路径节点 **中心 X 全部为 261**。宽节点左移（如 175.5）是为了保持中心共轴，不是错位。

forge 内部存储约定：**`x/y` = 左上角**；导入氚云中心坐标时换算。

## 2. 方向枚举（纠正 docs/12）
    20|
```
Unspecified = undefined
Down  =  1   // 底边出
Up    = -1   // 顶边入
Left  =  2   // 左边
Right = -2   // 右边
```

`Opposite(Up)=Down`，`Opposite(Left)=Right`。  
    30|**错误纠正**：先前把 Left/Right 都记成 `-2`。

## 3. 端口附着

```
startPoint = {
  x: left + offsetToStartActivity.x * width,
  y: top  + offsetToStartActivity.y * height
}
```
    40|
常见 offset：

| 位置 | offset |
|---|---|
| 底中 | `{x:0.5, y:1}` |
| 顶中 | `{x:0.5, y:0}` |
| 右中 | `{x:1, y:0.5}` |
| 左中 | `{x:0, y:0.5}` |

    50|宽节点之间竖线可能出现 1px 水平微折（offset 非精确 0.5），属氚云实态。

## 4. 正交路由

常量：`MinSegementLength=20`，`ArrowLength=8`，`VerticalPerceage=1.1`。

算法入口：`RecalculatePoints(startDir, endDir, startPoint, endPoint)` —— 4×4 方向组合分支，末尾压缩共线点。  
实现见 `app/src/flow/orthoPath.js`（移植自氚云源码，不做简化 stub）。

`FixedPoint=true` 时保留手拖折点；否则拖节点后重算。
    60|
### 折点编辑约束（与氚云一致）

- **贴节点的首段 / 末段不可平移**（不能把端点拖离端口）
- 仅**中间段**可拖（`line_handler_line_*`）
- 改附着点：拖 **起/终点**（`MoveStartPoint` / `MoveEndPoint`）落到其它端口或节点
- FixedPoint 渲染时仍用端口 offset **重锚**起终点

## 5. SVG

    70|- 实线 / 条件边虚线 `stroke-dasharray="5,3"`
- 箭头独立 polygon，贴终点
- 折线绘制：氚云 `CornerRadius=3`，拐角 `a3 3 0 0 {sweep} {dx} {dy}`（`Line.draw`）；扫掠位按进出段方向四条件判定，**禁止**错误扫掠（会向内凹陷）
- 拖线预览：`mousemove` → 更新 endPoint → `setPoints`（未指定 endDir 时用 MinSeg 对侧推断，未达阈值保持同侧）→ `RecalculatePoints` → `draw`；流畅感来自稳定方向推断 + 圆角，而非双轴不同速
- 拖线吸附：`calculateDockActivity` — 指针在节点内按近边贴靠；或外扩 `DockDistanceToEdge=20` 贴边；再若距边中心 ≤ `DockDisntaceToEdgeCenter=10` 吸到边中点（四端口）
- 连线拖拽过程中即用 `RecalculatePoints` 预览正交折线（非先直线后折）

## 6. 网络：SaveWorkflow

`POST /Console/WorkflowDesigner/OnAction`
    80|
... 18 lines not shown ...

### Turn 58 (Function)
[tool_response]
Exit code: 0

Command output:

```
flow-branch.bpmn
flow-branch.model.json
flow-countersign.bpmn
flow-linear.bpmn
form-leave.schema.json
h3yun-ticket-geometry.json
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/node_modules/.pnpm/@css-render+vue3-ssr@0.15.14_vue@3.5.45/node_modules/@css-render/vue3-ssr/__tests__/__snapshots__
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/node_modules/.pnpm/@css-render+vue3-ssr@0.15.14_vue@3.5.45_typescript@7.0.2_/node_modules/@css-render/vue3-ssr/__tests__/__snapshots__
00-准备范围与验收.md
01-表单契约.md
02-流程节点契约.md
03-流程设置契约.md
04-氚云对照实录.md
05-表单对齐清单.md
06-画布拖拽对照.md
07-分组标题对照.md
08-组件深对齐优先级.md
09-子表对照.md
10-标签页对照.md
11-表单设计器完整规范.md
12-流程设计器对照实录.md
13-流程对齐清单.md
14-流程设计器完整规范.md
15-流程画布几何与路由深研.md
16-流程实例查看与回放.md
17-设计器组件化架构方案.md
17a-当前能力与实现状态.md
18-扩展指南.md
19-T2c-T3代码评审.md
20-嵌入装配指南.md

```

Command completed in 911 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 59 (Assistant)
[tool_request: CallDynamicTool]
- namespace: cursor-ide-browser
- toolName: browser_tabs
- mcpDetails: {"description":"List open browser tabs to find the designer playground"}
- arguments: {"action":"list"}
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry
- pattern: line5|line18|h3yun-ticket|RecalculatePoints
[tool_request: Glob]
- glob_pattern: **/forge-designer/**/*.{test,spec}.{js,ts,mjs}

### Turn 60 (Function)
[tool_response]
Tool rejected: An error occured while classifying this action. Please review manually.

### Turn 61 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/flow-geometry/src/orthoPath.ts
  3: * RecalculatePoints 移植自 workflow-designer.10ffab3b.js
  171: * 氚云 RecalculatePoints(startDir, endDir, startPoint, endPoint)
</workspace_result>

### Turn 62 (Function)
[tool_response]
Result of search in '.' (total 2 files):
- forge-designer/app/src/flow/playback/buildDemoFrames.test.js
- forge-designer/packages/flow-plugins/src/playback/buildDemoFrames.test.js


### Turn 63 (Assistant)
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && (command -v playwright; ls node_modules/.bin/playwright 2>/dev/null; ls app/node_modules/.bin/playwright 2>/dev/null; node -e "try{require('playwright');console.log('pw')}catch(e){console.log('no-pw')}" 2>/dev/null; curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:5175/)
- description: Check playwright and dev server HTTP
[tool_request: GetDynamicTools]
- namespace: cursor-ide-browser
- toolName: mcp_auth
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry/package.json

### Turn 64 (Function)
[tool_response]
Exit code: 0

Command output:

```
no-pw
200
```

Command completed in 345 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 65 (Function)
[tool_response]
Error: Tool "mcp_auth" not found in namespace "cursor-ide-browser".

### Turn 66 (Function)
[tool_response]
{
  "name": "@forge/flow-geometry",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
    10|  }
}


### Turn 67 (Assistant)
[tool_request: Shell]
- command: CHROME=""; for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "/Applications/Chromium.app/Contents/MacOS/Chromium" "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"; do [ -x "$c" ] && CHROME="$c" && break; done; echo "CHROME=$CHROME"; mkdir -p /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/evidence; "$CHROME" --headless=new --disable-gpu --window-size=1440,900 --screenshot=/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/evidence/forge-home.png "http://127.0.0.1:5175/" 2>&1 | tail -20; ls -la /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/evidence/
- description: Headless Chrome screenshot of designer
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src
- pattern: route|hash|FlowDesigner|FormDesigner|/flow|/form|#
- glob: *.{js,vue,ts}
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/App.vue
- limit: 80

### Turn 68 (Function)
[tool_response]
Exit code: 0

Command output:

```
CHROME=/Applications/Google Chrome.app/Contents/MacOS/Google Chrome
total 0
drwxr-xr-x@  2 lvpb  staff   64 Nov 19 23:29 .
drwxr-xr-x@ 25 lvpb  staff  800 Nov 19 23:29 ..

```

Command completed in 1095 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 69 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/app/src/flow/flowModel.js
  1:import branchSample from '../../../fixtures/flow-branch.model.json'
  2:import { measureNodeSize } from '@forge/flow-geometry'

forge-designer/app/src/designer/DesignerToolbar.vue
  74:  background: #fff;
  88:  color: #1c1f23;
  92:.key { width: 128px; padding: 0 8px; color: #6b7280; }
  93:.name:focus, .key:focus, button:hover { border-color: #e6e8eb; background: #f6f8fb; }
  96:  background: #f3f5f7;
  99:.segment button { padding: 0 10px; color: #6b7280; }
  100:.segment button.on { background: #fff; color: var(--accent); box-shadow: 0 1px 2px rgba(31, 35, 41, 0.06); }
  102:button:disabled { color: #c0c4cc; }

forge-designer/app/src/embed/ForgeFlowDesigner.vue
  6:import FlowDesigner from '@/flow/FlowDesigner.vue'
  22:  <FlowDesigner ref="inner" :plugins="plugins" @save="payload => emit('save', payload)" />

forge-designer/app/src/embed/ForgeFormDesigner.vue
  3: * 可嵌入表单设计器薄壳（T3）：透传 plugins，内部仍用现有 FormDesigner。
  7:import FormDesigner from '@/designer/FormDesigner.vue'
  23:  <FormDesigner ref="inner" :plugins="plugins" @save="payload => emit('save', payload)" />

forge-designer/app/src/flow/FlowDesigner.vue
  9:import { flowKey } from './flowContext'
  11:import { FlowCanvas, NodeCatalog } from '@forge/flow-plugins'
  15:import { useFlowDesigner } from './useFlowDesigner'
  25:const flow = reactive(useFlowDesigner())
  130:    <template #toolbar>
  157:      <template #left>
  161:      <template #right>
  175:      <template #footer>
  220:  background: #fff;
  237:  color: #d03050;

forge-designer/app/src/designer/FormDesigner.vue
  7:import { CanvasField, ComponentShelf, FormCanvas } from '@forge/form-plugins'
  14:import { useFormDesigner } from './useFormDesigner'
  23:const designer = reactive(useFormDesigner())
  113:    <template #toolbar>
  141:      <template #left>
  145:      <template #right>
  156:      <template #footer>
  206:  background: #fff;

forge-designer/app/src/embed/index.js
  4:export { default as ForgeFormDesigner } from './ForgeFormDesigner.vue'
  5:export { default as ForgeFlowDesigner } from './ForgeFlowDesigner.vue'
  27:  createFormDesigner,
  43:} from '@forge/form-plugins'
  48:  createFlowDesigner,
  69:} from '@forge/flow-plugins'

forge-designer/app/src/flow/canvas/FlowSequence.vue
  3:import { flowKey } from '../flowContext'
  4:import { edgeBetween, mergeTarget, outgoing, sequenceFrom, tailEdge } from '@forge/flow-plugins'
  5:import { isGateway } from '../flowModel'
  81:  color: #b45309;
  86:.gate.on { background: #ffedd5; }

forge-designer/app/src/flow/inspector/EdgeInspector.vue
  4:import { flowKey } from '../flowContext'
  5:import { edgeById, nodeById } from '@forge/flow-plugins'
  6:import { buildFieldCatalog, formulaToDisplay } from '../formulaFields'
  152:  color: #a16207;
  163:  border: 1px solid #d9d9d9;
  165:  background: #fff;
  179:  border: 1px solid #c9dcff;
  189:  background: #dcebff;

forge-designer/app/src/form/schema.js
  1:import fieldCatalog from '../../../contract/form-field-props.json'
  2:import leaveSample from '../../../fixtures/form-leave.schema.json'
  5:import { normalizeTabs } from '@forge/form-plugins'
  170:    background: '#ffffff',

forge-designer/app/src/flow/playback/buildDemoFrames.test.js
  1:import { ActionType, buildDemoPlayback } from '@forge/flow-plugins'

forge-designer/app/src/flow/useFlowDesigner.js
  2: * playground：注入 flowModel，装配 createFlowDesigner
  4:import { createFlowDesigner } from '@forge/flow-plugins'
  13:} from './flowModel'
  15:export function useFlowDesigner() {
  16:  return createFlowDesigner({

forge-designer/app/src/designer/useFormDesigner.js
  2: * playground：注入契约 schema，装配 createFormDesigner
  4:import { createFormDesigner, devices } from '@forge/form-plugins'
  12:} from '@/form/schema'
  16:export function useFormDesigner() {
  17:  return createFormDesigner({

forge-designer/app/src/runtime/provideFlowRuntime.js
  7:import { NODE_MENU, participantLabel } from '@/flow/flowModel'

forge-designer/app/src/runtime/provideFormRuntime.js
  6:import { createField, groupedSpecs } from '@/form/schema'

forge-designer/app/src/plugins/builtinNodePlugins.js
  2: * playground：把 flowModel 注入 @forge/flow-plugins 工厂
  4:import { createBuiltinNodePlugins as createFromPkg } from '@forge/flow-plugins'
  5:import { createNode, NODE_MENU, nodeLabel } from '../flow/flowModel'

forge-designer/app/src/plugins/builtinFieldPlugins.js
  2: * playground：把契约 schema 注入 @forge/form-plugins 工厂
  4:import { createBuiltinFieldPlugins as createFromPkg } from '@forge/form-plugins'
  5:import { createField, fieldSpecs, specOf } from '@/form/schema'

forge-designer/app/src/plugins/placementFromKey.js
  7:} from '@forge/form-plugins'

forge-designer/app/src/flow/inspector/FormulaEditorModal.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/FormulaEditorModal.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/NodeMiscForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/NodeMiscForm.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/ApproverCountersignForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ApproverCountersignForm.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/ApproverTimingForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ApproverTimingForm.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/ActionCommentModal.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ActionCommentModal.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/ActivityRuleModal.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ActivityRuleModal.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/ParticipantSettingModal.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ParticipantSettingModal.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/SubProcessDataMapModal.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/SubProcessDataMapModal.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/SubProcessForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/SubProcessForm.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/ApproverPermissionForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ApproverPermissionForm.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/ApproverAdvancedForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ApproverAdvancedForm.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/flow/inspector/ApproverAssigneeForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ApproverAssigneeForm.vue'
  7:    <template v-for="(_, name) in $slots" #[name]="slotData">

forge-designer/app/src/plugins/layoutFieldInspectors.js
  1:/** 兼容层：布局 Inspector 来自 @forge/form-plugins */
  2:import { createLayoutFieldInspectors } from '@forge/form-plugins'

forge-designer/app/src/plugins/defaultFieldInspectors.js
  1:/** 兼容层：默认使用 @forge/form-plugins 内置属性表单 */
  2:export { createDefaultFieldInspectors } from '@forge/form-plugins'

forge-designer/app/src/flow/inspector/NodeInspector.vue
  5:import { flowKey } from '../flowContext'
  6:import { NODE_MENU, nodeLabel } from '../flowModel'

forge-designer/app/src/flow/orthoPath.js
  2: * 兼容层：实现已迁至 @forge/flow-geometry（TS）
  5:export * from '../../../packages/flow-geometry/src/index.ts'

forge-designer/app/src/flow/inspector/FlowSettingsPanel.vue
  4:import { flowKey } from '../flowContext'

forge-designer/app/src/flow/FlowToolbar.vue
  4:import { flowKey } from './flowContext'
  75:  background: #f0f2f5;
  86:button.on { background: #fff; color: var(--accent); box-shadow: 0 1px 2px rgba(31, 35, 41, 0.06); }

forge-designer/app/src/data/mock.js
  57:const AVATAR_COLORS = ['#2970ff', '#34c759', '#ff9500', '#8b5cf6', '#f54a45', '#00b8a9', '#5b8ff9']
  60:  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="8" fill="${bg}"/><text x="32" y="40" text-anchor="middle" fill="#fff" font-size="28" font-family="PingFang SC,sans-serif">${letter}</text></svg>`

forge-designer/app/src/widgets/UserPicker.vue
  232:    <template #trigger>

forge-designer/app/src/widgets/OrgTree.vue
  130:  color: #1f1f1f;
  134:  background: #f7faff;
  138:  background: #f0f7ff;
  166:  border-color: transparent transparent transparent #1f1f1f;
  172:  border-color: #1f1f1f transparent transparent transparent;
  187:  --n-color-checked: #2d7bff;
  188:  --n-border-checked: #2d7bff;

forge-designer/app/src/widgets/DeptPicker.vue
  184:    <template #trigger>

forge-designer/app/src/form/tritiumFieldEnhance.js
  66:      { label: '选项一', value: '1', color: '#2D7BFF' },
  67:      { label: '选项二', value: '2', color: '#34C759' },
  81:      { label: '选项一', value: '1', color: '#2D7BFF' },
  82:      { label: '选项二', value: '2', color: '#34C759' },
  92:      { label: '选项一', value: '1', color: '#2D7BFF' },
  93:      { label: '选项二', value: '2', color: '#34C759' },
  99:      { label: '选项一', value: '1', color: '#2D7BFF' },
  100:      { label: '选项二', value: '2', color: '#34C759' },
  231:    { key: 'penColor', title: '笔触颜色', type: 'string', group: '签名', priority: 'common', surface: 'basic', default: '#1f2329' },

forge-designer/app/src/designer/FormInspector.vue
  134:  background: #fff;

forge-designer/app/src/designer/dragGhost.js
  20:    border: '1px solid #9fc2ff',
  22:    background: '#fff',
  23:    color: '#1f2329',
  37:      background: '#e8f1ff',
  38:      color: '#2d7bff',

forge-designer/app/src/ui/AppShell.vue
  130:  background: #fff;
  145:  color: #fff;
  146:  background: linear-gradient(145deg, #2d7bff 0%, #5b9bff 100%);
  192:  color: #c0c4cc;
  211:  background: #fff;
  223:  color: #fff;
  241:  background: #fff;
  263:  color: #c0c4cc;

forge-designer/app/src/App.vue
  4:import FormDesigner from '@/designer/FormDesigner.vue'
  5:import FlowDesigner from '@/flow/FlowDesigner.vue'
  31:      <FormDesigner v-if="studio.surface === 'form'" />
  32:      <FlowDesigner v-else />

forge-designer/app/src/ui/studio.js
  6:    primaryColor: '#2D7BFF',
  7:    primaryColorHover: '#4C8EFF',
  8:    primaryColorPressed: '#1B66E5',
  9:    primaryColorSuppl: '#2D7BFF',
  10:    infoColor: '#2D7BFF',
  11:    successColor: '#34C759',
  12:    warningColor: '#FF9500',
  13:    errorColor: '#F54A45',
  20:    textColorBase: '#1f2329',
  21:    textColor2: '#646a73',
  22:    textColor3: '#8f959e',
  23:    placeholderColor: '#8f959e',
  24:    borderColor: '#e5e6eb',
  25:    dividerColor: '#e5e6eb',
  26:    hoverColor: '#f2f3f5',
  27:    inputColor: '#ffffff',
  59:    labelTextColor: '#646a73',
  64:    tabTextColorLine: '#8f959e',
  65:    tabTextColorActiveLine: '#2D7BFF',
  66:    tabTextColorHoverLine: '#1f2329',
  67:    barColor: '#2D7BFF',

forge-designer/app/src/flow/canvas/FlowNodeCard.vue
  3:import { flowKey } from '../flowContext'
  4:import { nodeLabel } from '../flowModel'
  46:  background: #a8a29e;
  48:.approver::before { background: #0f766e; }
  49:.carbonCopy::before { background: #0369a1; }
  52:.inclusive::before { background: #b45309; }
  53:.card:hover { background: #fff; }

forge-designer/app/src/flow/canvas/FlowStem.vue
  3:import { flowKey } from '../flowContext'
  4:import { NODE_MENU } from '../flowModel'
  43:      <template #trigger>
  92:  background: #fff;
  106:  color: #fff;

forge-designer/app/src/main.js
  6:createApp(App).use(naive).mount('#app')

forge-designer/app/src/flow/canvas/AddNodeButton.vue
  3:import { flowKey } from '../flowContext'
  4:import { NODE_MENU } from '../flowModel'
  24:    <template #trigger>
  45:  background: #0969da;
  46:  color: #fff;
  66:  background: #ddf4ff;
  73:  color: #9a6700;

forge-designer/app/src/designer/FormSubTableForm.vue
  32:.head { display: flex; justify-content: space-between; color: #6b7280; font-size: 12px; }
  33:.card { margin-top: 10px; padding-top: 8px; border-top: 1px solid #e6e8eb; }
  34:button { border: 0; background: transparent; color: #1677ff; cursor: pointer; }

forge-designer/app/src/designer/FormBehaviorForm.vue
  34:h2 { margin: 12px 0 8px; color: #6b7280; font-size: 12px; }

forge-designer/app/src/designer/FormPermissionForm.vue
  32:.head { justify-content: space-between; color: #6b7280; font-size: 12px; }
  33:button { border: 0; background: transparent; color: #1677ff; cursor: pointer; }

forge-designer/app/src/designer/FormLayoutForm.vue
  82:.presets button { height: 28px; padding: 0 10px; border: 1px solid #e6e8eb; border-radius: 6px; background: #fff; cursor: pointer; }
  83:.presets button.on { border-color: #1677ff; color: #1677ff; }
</workspace_result>

### Turn 70 (Function)
[tool_response]
<script setup>
import { onMounted, provide, reactive, ref } from 'vue'
import { dateZhCN, zhCN } from 'naive-ui'
import FormDesigner from '@/designer/FormDesigner.vue'
import FlowDesigner from '@/flow/FlowDesigner.vue'
import { dataSource } from '@/data'
import { studioKey, themeOverrides } from '@/ui/studio'

const error = ref('')
    10|const initialSurface = new URLSearchParams(window.location.search).get('surface') === 'flow' ? 'flow' : 'form'
const studio = reactive({
  surface: initialSurface,
  show(next) { this.surface = next },
})
provide(studioKey, studio)

onMounted(async () => {
  try {
    await dataSource.listFormAssets()
    20|  }
  catch (cause) {
    error.value = cause instanceof Error ? cause.message : '数据源不可用'
  }
})
</script>

<template>
  <n-config-provider :locale="zhCN" :date-locale="dateZhCN" :theme-overrides="themeOverrides">
    <p v-if="error" class="status">{{ error }}</p>
    30|    <div v-else class="root">
      <FormDesigner v-if="studio.surface === 'form'" />
      <FlowDesigner v-else />
    </div>
  </n-config-provider>
</template>

<style>
.status {
  margin: 0;
    40|  padding: 16px 20px;
  color: var(--text-secondary);
}
.root {
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
</style>


### Turn 71 (Assistant)
[tool_request: Shell]
- command: mkdir -p /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/evidence && \
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1440,900 \
  --screenshot=/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/evidence/forge-form.png \
  "http://127.0.0.1:5175/?surface=form" 2>&1 | tail -30 && \
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1440,900 \
  --screenshot=/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/evidence/forge-flow.png \
  "http://127.0.0.1:5175/?surface=flow" 2>&1 | tail -30 && \
ls -la /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/evidence/
- description: Capture form and flow screenshots
- required_permissions: ["all"]

### Turn 72 (Function)
[tool_response]
Rejected: An error occured while classifying this action. Please review manually.

### Turn 73 (Assistant)
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && mkdir -p docs/evidence && npx --yes playwright@1.49.1 install chromium 2>&1 | tail -20
- description: Install Playwright Chromium for screenshots
- required_permissions: ["full_network"]

### Turn 74 (Function)
[tool_response]
Rejected: An error occured while classifying this action. Please review manually.

### Turn 75 (Assistant)
[tool_request: Grep]
- path: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364
- pattern: 1234|并排截图|fillSheet|EdgeRenderCache|迁 TS|后续
- glob: *.jsonl
[tool_request: Shell]
- command: ls /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/ 2>/dev/null | tail -5; rg -n "并排|1234|后续|EdgeRender|迁 TS|fillSheet" /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/*.md 2>/dev/null | head -40
- description: Search transcript for follow-up 1-4

### Turn 76 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/da190f18-b519-4a83-8f6d-c3067b456364.jsonl
  5:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"lsof -nP -iTCP:6380 -sTCP:LISTEN 2>/dev/null | head -5; echo \"---redis ping---\"; redis-cli -p 6379 ping 2>&1; redis-cli -p 6380 -a forge123 ping 2>&1; echo \"---db---\"; mysql -uroot -p123456 -e \"SHOW DATABASES LIKE 'forge%';\" 2>&1","description":"Check Redis 6380 and forge databases"}},{"type":"tool_use","name":"Read","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-server/forge-flow/forge-flow-server/src/main/resources/application-dev.yml","limit":80}},{"type":"tool_use","name":"Grep","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-admin-ui/package.json","pattern":"\"dev\""}}]}}
  6:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -h127.0.0.1 -P3306 -uroot -p123456 -e \"SHOW DATABASES LIKE 'forge%';\" 2>&1; echo \"---DOCKER---\"; docker ps --format 'table {{.Names}}\\t{{.Status}}\\t{{.Ports}}' 2>&1 | head -40; echo \"---REDIS INFO---\"; redis-cli -p 6379 INFO server 2>&1 | head -20; redis-cli -p 6379 CONFIG GET requirepass 2>&1; redis-cli -p 6379 CONFIG GET port 2>&1","description":"Inspect MySQL, Docker, and Redis config","required_permissions":["all"]}}]}}
  16:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Read","input":{"path":"/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/295194.txt"}},{"type":"tool_use","name":"Shell","input":{"command":"curl -s -o /dev/null -w \"ui:%{http_code}\\n\" http://127.0.0.1:3000/; curl -s -o /dev/null -w \"api:%{http_code}\\n\" http://127.0.0.1:8580/; curl -s -X POST http://127.0.0.1:8580/auth/login -H \"Content-Type: application/json\" -d '{\"username\":\"admin\",\"password\":\"123456\"}' | head -c 400; echo","description":"Verify frontend and login API","required_permissions":["all"]}}]}}
  27:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Read","input":{"path":"/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/295196.txt"}},{"type":"tool_use","name":"Shell","input":{"command":"curl -s -o /dev/null -w \"ui:%{http_code}\\n\" http://localhost:3000/; curl -s -X POST http://127.0.0.1:8580/auth/login -H \"Content-Type: application/json\" -d '{\"username\":\"admin\",\"password\":\"123456\",\"appId\":\"pc\"}' | head -c 500; echo; open http://localhost:3000/","description":"Verify pages and open the admin UI","required_permissions":["all"]}}]}}
  30:{"role":"assistant","message":{"content":[{"type":"text","text":"前后端已经起来，浏览器已打开管理端。\n\n- 前端：http://localhost:3000/\n- 后端：http://127.0.0.1:8580/（约 25 秒启动完成）\n\n登录账号是 `admin`，密码 `123456`。页面会先加密密码再提交，直接调登录接口会提示加密校验失败，这是正常的。\n\n流程服务（8081）这次没有启动，仓库里没有现成的 flow 包。系统管理、首页这些主路径可以正常看；流程设计、待办这类页面会缺接口。需要的话我再把流程服务编译并启动。"}]}}
  33:{"role":"assistant","message":{"content":[{"type":"text","text":"先前那个前端进程是我主动停掉的：当时依赖没装齐，页面会报 `pinyin-pro` 找不到。依赖装好后已经重新启动，现在前后端都在运行。\n\n- 前端：http://localhost:3000/（页面返回 200）\n- 后端：http://127.0.0.1:8580/\n\n用 `admin` / `123456` 登录即可查看。"}]}}
  51:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e \"\nSELECT resource_id, parent_id, resource_name, path, component, visible, status, menu_type\nFROM sys_resource\nWHERE path LIKE '%datasource%' OR resource_name LIKE '%数据源%' OR resource_id IN (39,40,9194,9218)\nORDER BY resource_id;\n\" 2>/dev/null\necho \"==== parents ====\"\nmysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -N -e \"\nSELECT r.resource_id, r.resource_name, r.path, r.visible, r.status, p.resource_name AS parent_name, p.path AS parent_path, gp.resource_name AS grand_name\nFROM sys_resource r\nLEFT JOIN sys_resource p ON p.resource_id = r.parent_id\nLEFT JOIN sys_resource gp ON gp.resource_id = p.parent_id\nWHERE r.path = '/generator/datasource' OR r.component = 'generator/datasource';\n\" 2>/dev/null\necho \"==== existing datasources ====\"\nmysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e \"\nSELECT datasourc [... omitted end of long line]
  52:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e \"SHOW COLUMNS FROM sys_resource;\" 2>&1 | head -40\necho \"==== gen_datasource ====\"\nmysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e \"SHOW COLUMNS FROM gen_datasource;\" 2>&1 | head -40","description":"Inspect menu and datasource table columns","required_permissions":["all"]}}]}}
  53:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin --table -e \"\nSELECT r.id, r.resource_name, r.path, r.component, r.visible, r.menu_status, r.del_flag,\n       p.resource_name AS parent_name, p.path AS parent_path, p.visible AS parent_visible,\n       gp.resource_name AS grand_name, gp.path AS grand_path\nFROM sys_resource r\nLEFT JOIN sys_resource p ON p.id = r.parent_id AND p.del_flag = 0\nLEFT JOIN sys_resource gp ON gp.id = p.parent_id AND gp.del_flag = 0\nWHERE r.del_flag = 0\n  AND (r.component = 'generator/datasource' OR r.path = '/generator/datasource' OR r.resource_name LIKE '%数据源%');\n\"\necho \"==== datasources ====\"\nmysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin --table -e \"\nSELECT datasource_id, datasource_name, datasource_code, usage_scope, is_enabled, readonly, allow_runtime_write, allow_runtime_ddl, is_default\nFROM gen_datasource;\n\"","description":"Get menu  [... omitted end of long line]
  120:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Grep","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-server/forge-framework/forge-starter-parent/forge-starter-file/src/main/java/com/mdframe/forge/starter/file/core/FileManager.java","pattern":"getAccessUrl|init\\(","head_limit":30}},{"type":"tool_use","name":"Shell","input":{"command":"mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e \"\nSHOW TABLES LIKE '%storage%';\nSHOW TABLES LIKE '%file%';\n\" 2>/dev/null | head -40","description":"Find file and storage config tables","required_permissions":["all"]}}]}}
  121:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e \"\nSELECT storage_type, status, is_default, region, bucket_name, domain, LEFT(access_key,4) ak, (secret_key IS NULL OR secret_key='') no_secret\nFROM sys_file_storage_config;\nSELECT file_id, storage_type, bucket_name, file_path, original_name, domain\nFROM sys_file_metadata WHERE file_id='b5d279d093c746c0bcccb49bbfb26678'\\G\n\"","description":"Inspect COS config and the failing file row","required_permissions":["all"]}},{"type":"tool_use","name":"Read","input":{"limit":40,"offset":500,"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-server/forge-framework/forge-starter-parent/forge-starter-file/src/main/java/com/mdframe/forge/starter/file/core/FileManager.java"}}]}}
  122:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -N -e \"SHOW COLUMNS FROM sys_file_storage_config; SHOW COLUMNS FROM sys_file_metadata;\" | awk '{print}'","description":"List storage and file metadata columns","required_permissions":["all"]}}]}}
  123:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e \"\nSELECT id, config_name, storage_type, is_default, enabled, region, bucket_name,\n       IF(access_key IS NULL OR access_key='', 'empty', 'set') access_key,\n       IF(secret_key IS NULL OR secret_key='', 'empty', 'set') secret_key,\n       IF(domain IS NULL OR domain='', 'empty', domain) domain\nFROM sys_file_storage_config WHERE del_flag=0;\nSELECT file_id, storage_type, bucket, file_path, original_name,\n       IF(access_url IS NULL OR access_url='', 'empty', LEFT(access_url,80)) access_url\nFROM sys_file_metadata WHERE file_id='b5d279d093c746c0bcccb49bbfb26678';\n\"","description":"Read storage config and failing file metadata","required_permissions":["all"]}},{"type":"tool_use","name":"Read","input":{"limit":40,"offset":530,"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-server/forge-framework/forge-starter-pare [... omitted end of long line]
  124:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -N -e \"\nSELECT CONCAT('len=', CHAR_LENGTH(access_url), ' signed=', IF(access_url LIKE '%q-signature=%' OR access_url LIKE '%X-Amz-%' OR access_url LIKE '%sign=%', 'yes', 'no'))\nFROM sys_file_metadata WHERE file_id='b5d279d093c746c0bcccb49bbfb26678';\n\"","description":"Check whether stored file URL is pre-signed","required_permissions":["all"]}},{"type":"tool_use","name":"Read","input":{"limit":30,"offset":300,"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-server/forge-framework/forge-starter-parent/forge-starter-file/src/main/java/com/mdframe/forge/starter/file/core/FileManager.java"}}]}}
  223:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"CallDynamicTool","input":{"arguments":{"element":"用户名输入框","ref":"e8","value":"admin","viewId":"stable-browser-session/2f90b0d8df99f099b977394579307133"},"mcpDetails":{"description":"Enter the admin username on the login page"},"namespace":"cursor-ide-browser","toolName":"browser_fill"}},{"type":"tool_use","name":"CallDynamicTool","input":{"arguments":{"element":"密码输入框","ref":"e9","value":"123456","viewId":"stable-browser-session/2f90b0d8df99f099b977394579307133"},"mcpDetails":{"description":"Enter the admin password on the login page"},"namespace":"cursor-ide-browser","toolName":"browser_fill"}}]}}
  456:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -uroot -p123456 forge_admin -N -e \"SHOW TABLES LIKE '%flow_model%'; SHOW TABLES LIKE 'act_ge_bytearray';\"","description":"Find flow model and BPMN tables"}}]}}
  457:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -uroot -p123456 -h127.0.0.1 forge_admin -N -e \"SHOW TABLES LIKE '%flow_model%';\"","description":"List flow model tables via TCP","required_permissions":["all"]}}]}}
  458:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -uroot -p123456 -h127.0.0.1 forge_admin -e \"SELECT id, model_key, model_name, status, LEFT(bpmn_xml, 80) FROM sys_flow_model WHERE bpmn_xml LIKE '%nrOfInstances%' OR id LIKE '%0417%' LIMIT 20; SELECT ID_, KEY_, VERSION_, DEPLOYMENT_ID_ FROM ACT_RE_PROCDEF WHERE ID_='0417eae3-e122-11f1-b40f-be911de4e11f';\"","description":"Locate broken process definition and model","required_permissions":["all"]}}]}}
  459:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -uroot -p123456 -h127.0.0.1 forge_admin -N -e \"SELECT bpmn_xml FROM sys_flow_model WHERE model_key='approval_vehicle_5jp8_mwi5wl9e'\\G\" | rg -n \"Node_1|nrOfInstances|multiInstance|assignee|formField\" | head -80","description":"Inspect vehicle approval BPMN assignee and loop","required_permissions":["all"]}}]}}
  460:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -uroot -p123456 -h127.0.0.1 forge_admin -N -e \"SELECT bpmn_xml FROM sys_flow_model WHERE model_key='approval_vehicle_5jp8_mwi5wl9e'\" > /tmp/vehicle-bpmn.xml && python3 - << 'PY'\nfrom pathlib import Path\nxml = Path('/tmp/vehicle-bpmn.xml').read_text()\nprint('len', len(xml))\nfor token in ['nrOfInstances', 'multiInstance', 'formField', 'Node_1', 'assignee']:\n    print(token, xml.count(token))\nidx = xml.find('Node_1')\nprint(xml[max(0, idx-200):idx+1200])\nPY","description":"Extract Node_1 BPMN fragment","required_permissions":["all"]}}]}}
  461:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"python3 - << 'PY'\nfrom pathlib import Path\nxml = Path('/tmp/vehicle-bpmn.xml').read_text()\ni = xml.find('multiInstance')\nprint(xml[i-400:i+800])\nprint('---count versions---')\nPY\nmysql -uroot -p123456 -h127.0.0.1 forge_admin -e \"SELECT ID_, VERSION_, DEPLOYMENT_ID_ FROM ACT_RE_PROCDEF WHERE KEY_='approval_vehicle_5jp8_mwi5wl9e' ORDER BY VERSION_ DESC;\"","description":"Show multi-instance XML and definition versions","required_permissions":["all"]}}]}}
  462:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"mysql -uroot -p123456 -h127.0.0.1 forge_admin -e \"SELECT ID_, NAME_, LENGTH(BYTES_) FROM ACT_GE_BYTEARRAY WHERE DEPLOYMENT_ID_='04110d10-e122-11f1-b40f-be911de4e11f';\"","description":"Find deployed BPMN byte array","required_permissions":["all"]}}]}}
  491:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"python3 << 'PY'\nimport subprocess\nfrom pathlib import Path\n\ndef load_model():\n    raw = subprocess.check_output([\n        'mysql','-uroot','-p123456','-h127.0.0.1','forge_admin','-N','--raw','-e',\n        \"SELECT bpmn_xml FROM sys_flow_model WHERE model_key='approval_vehicle_5jp8_mwi5wl9e'\"\n    ], stderr=subprocess.DEVNULL)\n    return raw.decode('utf-8')\n\ndef load_bytes():\n    raw = subprocess.check_output([\n        'mysql','-uroot','-p123456','-h127.0.0.1','forge_admin','-N','--raw','-e',\n        \"SELECT HEX(BYTES_) FROM ACT_GE_BYTEARRAY WHERE ID_='04110d11-e122-11f1-b40f-be911de4e11f'\"\n    ], stderr=subprocess.DEVNULL)\n    return bytes.fromhex(raw.decode().strip()).decode('utf-8')\n\ndef fix(xml):\n    old_assignee = 'flowable:assignee=\"${fieldUserSelect}\" flowable:assigneeType=\"formField\"'\n    new_assignee = 'flowable:assignee=\"${assignee}\" flowable:assigneeType [... omitted end of long line]
[Results truncated. Showing 23 of 139 matching lines. Use offset=23 to see more, or narrow the search.]
</workspace_result>

### Turn 77 (Function)
[tool_response]
Exit code: 0

Command output:

```
segment_023.md
segment_024.md
segment_025.md
segment_026.md
segment_027.md
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/INDEX.md:32:| 027 | segment_027.md | 396 | 652747 | "Contract", "migrating", "wiring", "EdgeRenderCache", "updated", "CanvasInteraction", "imports", "exports" |
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:224:**一句话**：从零自研一个对标 Spring Boot Starter 生态的 Java 企业应用框架（Scorpio Framework，24 个原子模块按需引入），它是后续"低代码平台"（对标并超越 forge-admin 旧平台）的根基底座。框架已全部完成，即将进入业务层（低代码平台）建设。
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:400:# 测试依赖：MySQL root/123456；Redis 127.0.0.1:6379 db15；RocketMQ 127.0.0.1:9876
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:826:- Local infra: MySQL `127.0.0.1:3306` database `forge_admin`, user `root`, password `123456`. Real Redis is `127.0.0.1:6379`, Redis 8.4, `requirepass` empty (pid 808). A second Redis was started earlier at `127.0.0.1:6380` password `forge123` (pid 71711, PPID 1) only to match the old config. Empty `password: ''` still makes Redisson send AUTH and Redis replies `ERR AUTH &lt;password&gt; called without any password configured`. Password key must be omitted. Sa-Token `alone-redis.password` uses `${spring.data.redis.password:}` so a missing password resolves empty.
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:833:- Login: UI user `admin` / `123456`. Direct `/auth/login` without encrypted password returns 密码加密校验失败; missing appId returns 客户端认证失败. AppId from `VITE_APP_ID` (`pc` in `.env.development`). Flow todo without token returns HTTP 200 with body `code:401` 未提供登录凭证 (global 200 scheme).
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:1608:    // 页面组仅在内存中创建，后续进入编辑模式会触发路由变化和后端重载，
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:13078:- command: mysql -uroot -p123456 forge_admin -N -e "SHOW TABLES LIKE '%flow_model%'; SHOW TABLES LIKE 'act_ge_bytearray';"
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:13104:- command: mysql -uroot -p123456 -h127.0.0.1 forge_admin -N -e "SHOW TABLES LIKE '%flow_model%';"
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:13127:- command: mysql -uroot -p123456 -h127.0.0.1 forge_admin -e "SELECT id, model_key, model_name, status, LEFT(bpmn_xml, 80) FROM sys_flow_model WHERE bpmn_xml LIKE '%nrOfInstances%' OR id LIKE '%0417%' LIMIT 20; SELECT ID_, KEY_, VERSION_, DEPLOYMENT_ID_ FROM ACT_RE_PROCDEF WHERE ID_='0417eae3-e122-11f1-b40f-be911de4e11f';"
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:13156:- command: mysql -uroot -p123456 -h127.0.0.1 forge_admin -N -e "SELECT bpmn_xml FROM sys_flow_model WHERE model_key='approval_vehicle_5jp8_mwi5wl9e'\G" | rg -n "Node_1|nrOfInstances|multiInstance|assignee|formField" | head -80
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:13178:- command: mysql -uroot -p123456 -h127.0.0.1 forge_admin -N -e "SELECT bpmn_xml FROM sys_flow_model WHERE model_key='approval_vehicle_5jp8_mwi5wl9e'" > /tmp/vehicle-bpmn.xml && python3 - << 'PY'
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:13221:mysql -uroot -p123456 -h127.0.0.1 forge_admin -e "SELECT ID_, VERSION_, DEPLOYMENT_ID_ FROM ACT_RE_PROCDEF WHERE KEY_='approval_vehicle_5jp8_mwi5wl9e' ORDER BY VERSION_ DESC;"
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:13248:- command: mysql -uroot -p123456 -h127.0.0.1 forge_admin -e "SELECT ID_, NAME_, LENGTH(BYTES_) FROM ACT_GE_BYTEARRAY WHERE DEPLOYMENT_ID_='04110d10-e122-11f1-b40f-be911de4e11f';"
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:14617:        'mysql','-uroot','-p123456','-h127.0.0.1','forge_admin','-N','--raw','-e',
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:14624:        'mysql','-uroot','-p123456','-h127.0.0.1','forge_admin','-N','--raw','-e',
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:14653:mysql -uroot -p123456 -h127.0.0.1 forge_admin < /tmp/fix-vehicle-flow.sql && echo updated
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_002.md:15436:- command: lsof -nP -iTCP:8081 -sTCP:LISTEN | awk 'NR>1{print $1,$2}'; mysql -uroot -p123456 -h127.0.0.1 forge_admin -N -e "SELECT bpmn_xml LIKE '%nrOfInstances%', bpmn_xml LIKE '%toUserList(fieldUserSelect)%' FROM sys_flow_model WHERE model_key='approval_vehicle_5jp8_mwi5wl9e';"
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:38:- Local infra: MySQL `127.0.0.1:3306` database `forge_admin`, user `root`, password `123456`. Real Redis is `127.0.0.1:6379`, Redis 8.4, `requirepass` empty (pid 808). A second Redis was started earlier at `127.0.0.1:6380` password `forge123` (pid 71711, PPID 1) only to match the old config. Empty `password: ''` still makes Redisson send AUTH and Redis replies `ERR AUTH &lt;password&gt; called without any password configured`. Password key must be omitted. Sa-Token `alone-redis.password` uses `${spring.data.redis.password:}` so a missing password resolves empty.
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:43:- Login: UI user `admin` / `123456`. Direct `/auth/login` without encrypted password returns 密码加密校验失败; missing appId returns 客户端认证失败. AppId from `VITE_APP_ID` (`pc` in `.env.development`). Flow todo without token returns HTTP 200 with body `code:401` 未提供登录凭证 (global 200 scheme).
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:347:**一句话**：从零自研一个对标 Spring Boot Starter 生态的 Java 企业应用框架（Scorpio Framework，24 个原子模块按需引入），它是后续"低代码平台"（对标并超越 forge-admin 旧平台）的根基底座。框架已全部完成，即将进入业务层（低代码平台）建设。
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:523:# 测试依赖：MySQL root/123456；Redis 127.0.0.1:6379 db15；RocketMQ 127.0.0.1:9876
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:925:`V1.0.0__baseline.sql` 仅含基线注释，不会建表。后续增量迁移由 Admin 启动时执行。Admin 与 Flow 使用同一数据库（模板默认 `forge_admin`），不要另建 Flow 库。
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:984:    70|  -d '{"username":"admin","password":"123456"}' | jq '.data.token'
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:1225:  18:          password: '123456'
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:1242:- command: lsof -nP -iTCP:6380 -sTCP:LISTEN 2>/dev/null | head -5; echo "---redis ping---"; redis-cli -p 6379 ping 2>&1; redis-cli -p 6380 -a forge123 ping 2>&1; echo "---db---"; mysql -uroot -p123456 -e "SHOW DATABASES LIKE 'forge%';" 2>&1
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:1292:          password: '123456'
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:1356:- command: mysql -h127.0.0.1 -P3306 -uroot -p123456 -e "SHOW DATABASES LIKE 'forge%';" 2>&1; echo "---DOCKER---"; docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}' 2>&1 | head -40; echo "---REDIS INFO---"; redis-cli -p 6379 INFO server 2>&1 | head -20; redis-cli -p 6379 CONFIG GET requirepass 2>&1; redis-cli -p 6379 CONFIG GET port 2>&1
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:1918:- command: curl -s -o /dev/null -w "ui:%{http_code}\n" http://127.0.0.1:3000/; curl -s -o /dev/null -w "api:%{http_code}\n" http://127.0.0.1:8580/; curl -s -X POST http://127.0.0.1:8580/auth/login -H "Content-Type: application/json" -d '{"username":"admin","password":"123456"}' | head -c 400; echo
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:2397:- command: curl -s -o /dev/null -w "ui:%{http_code}\n" http://localhost:3000/; curl -s -X POST http://127.0.0.1:8580/auth/login -H "Content-Type: application/json" -d '{"username":"admin","password":"123456","appId":"pc"}' | head -c 500; echo; open http://localhost:3000/
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:2483:登录账号是 `admin`，密码 `123456`。页面会先加密密码再提交，直接调登录接口会提示加密校验失败，这是正常的。
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:2536:用 `admin` / `123456` 登录即可查看。
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:3914:- command: mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e "
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:3921:mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -N -e "
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:3929:mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e "
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:3954:- command: mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e "SHOW COLUMNS FROM sys_resource;" 2>&1 | head -40
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:3956:mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin -e "SHOW COLUMNS FROM gen_datasource;" 2>&1 | head -40
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:4035:- command: mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin --table -e "
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:4046:mysql -h127.0.0.1 -P3306 -uroot -p123456 forge_admin --table -e "
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:4915:          password: '123456'
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_000.md:4974:          password: '123456'

```

Command completed in 146 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 78 (Assistant)
[tool_request: Grep]
- path: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_027.md
- pattern: 已知后续|fillSheet.*join|EdgeRenderCache|并排截图|createFormDesigner.*迁
[tool_request: Grep]
- path: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/da190f18-b519-4a83-8f6d-c3067b456364.jsonl
- pattern: 已知后续|按照你的1234|并排截图验收|R2-5|迁 TS
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/fixtures/h3yun-ticket-geometry.json
- limit: 100

### Turn 79 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/compaction/segment_027.md
  17:- Last assistant response excerpt: "按 1→4 推进：先补契约，再迁 TS、边缓存，最后做并排截图验收。"
  23:1. Primary Request and Intent: Continue forge-designer after T7; add form/flow toolbar getSchema (save payload); fix UX bugs (edge gap, equalSize/ports/reset, blur, multiline labels, form default selection); then execute follow-ups 1–4: contract fillSheet/join → JS→TS → edge dirty cache → side-by-side screenshot acceptance.
  25:2. Key Technical Concepts: Vue3+Vite monorepo; createFormDesigner/createFlowDesigner; getSchema; nodeRect/portPoint/measureNodeSize; equalSize center preserve; zoom via layout×zoom + --fd-zoom (not CSS scale); integer/evenPx snap; EdgeRenderCache; contract/flow-node-props + check-contract-types.
  27:3. Files and Code Sections: Form/FlowDesigner + embed getSchema/copy; form/flow use*Designer getSchema; StudioNode/BuiltinNodeView size sync + multiline wrap; FlowCanvas nodeWrapStyle/tools/zoom; useCanvasViewport fit→100% reset then translate-only zoom; equalSize center+even size; flowLayout snapNodePixel; contract fillSheet/join; renamed canvas helpers + useForm/FlowDesigner/useCanvas* to .ts; useEdgeRender.ts EdgeRenderCache wired in useCanvasInteraction; docs 02/17a/20/README.
  35:7. Pending Tasks: Finish TS migration (imports/nocheck/tsconfig/delete .js); verify EdgeRenderCache; side-by-side screenshot acceptance; update 17a; run quality/smoke.
  37:8. Current Work: Contract OK; migrating to TS and wiring EdgeRenderCache—updated useCanvasInteraction imports + cache, flow/form index exports, useFlowDesigner ensureLayout import; large files use //@ts-nocheck; form useFormDesigner.ts exists; not yet fully verified build/HMR or task 4.
  1700:  1056:样例打开/保存必须保持语义。验收以并排截图为准，不以勾选代替。
  13837:## 已知后续（非阻塞）
  13839:1. 旧 `contract/flow-node-props.json` 补齐 `fillSheet`/`join`（现以 designer extras 放行）
  13840:2. `createFormDesigner` / `FlowCanvas` 等 JS 实现逐步迁 TS
  13849:- [ ] 并排截图验收
  13862:| 并排截图验收 | 几何单测已过（line5/line18） | 人工同屏截图可再补 |
  13931:| R2-5 | 性能：千级边 | `EdgeRenderCache` keyed by `edge.id + pointsVersion`；平移只改 transform |
  13978:按文档登记的**已知后续（非阻塞）**，下一项可以是：
  13980:1. **补齐契约**：`contract/flow-node-props.json` 补 `fillSheet` / `join`（现在靠 designer extras 放行）
  13981:2. **实现迁 TS**：`createFormDesigner` / `FlowCanvas` 等 JS 逐步迁 TypeScript
  13983:4. **并排截图验收**：流程与氚云同屏对照（`docs/13` 仍空着）
  13996:按 1→4 推进：先补契约，再迁 TS、边缓存，最后做并排截图验收。
  14000:- arguments: {"merge":false,"todos":[{"id":"t1-contract","content":"补齐 contract fillSheet/join","status":"in_progress"},{"id":"t2-ts","content":"createFormDesigner/FlowCanvas 等迁 TS","status":"pending"},{"id":"t3-cache","content":"边渲染 dirty cache (R2-5)","status":"pending"},{"id":"t4-shot","content":"并排截图验收文档/证据","status":"pending"}]}
  14006:- pattern: fillSheet|join|designerExtras|flow-node-props
  14018:- **IN_PROGRESS**: 补齐 contract fillSheet/join (id: t1-contract)
  14019:- **PENDING**: createFormDesigner/FlowCanvas 等迁 TS (id: t2-ts)
  14021:- **PENDING**: 并排截图验收文档/证据 (id: t4-shot)
  14150:  45:1. 旧 `contract/flow-node-props.json` 补齐 `fillSheet`/`join`（现以 designer extras 放行）
  14153:  77:3. `contract/flow-node-props.json` 节点语义（新节点 `fillSheet`/`join` 见设计器扩展）
  14172:## 已知后续（非阻塞）
  14174:1. 旧 `contract/flow-node-props.json` 补齐 `fillSheet`/`join`（现以 designer extras 放行）
  14175:2. `createFormDesigner` / `FlowCanvas` 等 JS 实现逐步迁 TS
  14188:- pattern: extras|fillSheet|join|flow-node
  14191:- pattern: fillSheet|joinType|entryCondition
  14506:  78:const designerExtras = new Set(['fillSheet', 'join'])
  14511:  107:const knownLiterals = ['start', 'end', 'fillSheet', 'approver', 'join', 'carbonCopy', 'subProcess']
  14686:const designerExtras = new Set(['fillSheet', 'join'])
  14715:const knownLiterals = ['start', 'end', 'fillSheet', 'approver', 'join', 'carbonCopy', 'subProcess']
  15070:const designerExtras = new Set(['fillSheet', 'join'])
  15084:for (const required of ['fillSheet', 'join']) {
  15088:ok('fillSheet / join present in contract')
  15103:- old_string: 3. `contract/flow-node-props.json` 节点语义（新节点 `fillSheet`/`join` 见设计器扩展）
  15104:- new_string: 3. `contract/flow-node-props.json` 节点语义（含 `fillSheet` / `join`）
  15149:  ✓ fillSheet / join present in contract
  15242:- arguments: {"merge":true,"todos":[{"id":"t1-contract","content":"补齐 contract fillSheet/join","status":"completed"},{"id":"t2-ts","content":"createFormDesigner/FlowCanvas 等迁 TS","status":"in_progress"}]}
  15259:- **COMPLETED**: 补齐 contract fillSheet/join (id: t1-contract)
  15260:- **IN_PROGRESS**: createFormDesigner/FlowCanvas 等迁 TS (id: t2-ts)
  15262:- **PENDING**: 并排截图验收文档/证据 (id: t4-shot)
  15878:  cache?: EdgeRenderCache
  15900:export class EdgeRenderCache {
  16304:import { buildEdgeViewModel, EdgeRenderCache } from './useEdgeRender'
  16321:const edgeRenderCache = new EdgeRenderCache()
  16384:export { buildEdgeViewModel, EdgeRenderCache, buildEdgeCacheKey } from './canvas/useEdgeRender'
</workspace_result>

### Turn 80 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
/Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/agent-transcripts/da190f18-b519-4a83-8f6d-c3067b456364/da190f18-b519-4a83-8f6d-c3067b456364.jsonl
  1195:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Write","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/06-画布拖拽对照.md","contents":"# 氚云画布拖拽 · 对照研究\n\n样本：`D001225CarManageSecondLv` 表单设计器（sprint_159 formDesigner 包）。  \n方法：DOM 实测 + 反编译 `formDesigner` chunk（`246` / `647` / CSS `647`）。  \n日期：2026-11-18。\n\n## 0. 结论一句话\n\n氚云画布拖拽不是原生 HTML5 DnD，而是 **SortableJS（vue.draggable）+ forceFallback**，分三套 group；「一行多列」每列 **最多 1 个控件**，列间用 **蓝圆 swap 按钮** 交换，空列显示「从左侧拖拽来添加字段」。\n\n## 1. 组件树（画布侧）\n\n```\n.control-container\n  .control-container__draggable          ← 顶层 Sortable（纵列）\n    .h3-control-adapter[data-draggable]\n      .control-item\n        .control-layout[.selected|.dragging]\n          …普通控件…\n          或 .control-form-layout          ← 一行多列\n            .control-layout__content       ← 每列 flex + width%\n              .control-layout__draggable[.empty]\n                .h3-control-adapter        ← 列内 Sortable 项（0~1 个）\n            .btn-cha [... omitted end of long line]
  2166:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Shell","input":{"command":"python3 - <<'PY'\nfrom pathlib import Path\npath = Path('/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/12-流程设计器对照实录.md')\npath.write_text(r'''# 流程设计器 · 氚云对照实录（深研）\n\n> 样本：故障处理工单 `D001225Sv8irprgrb5ljonn2ywgutzf70`（h3yun 已登录标签页实测 + `GlobalWorkflowProperties` 运行时抽取）。  \n> 记录日期：2026-11-19。  \n> **原则**：只记点出来的事实与运行时字段；未点开的弹层标「待补测」。  \n> **用途**：实现前权威细测；提炼后写入后续 `docs/14` 流程全集规范。旧文 `docs/04` §6 仍保留，冲突以**本文更新**为准。\n\n---\n\n## 0. 一句话结论\n\n氚云流程是 **SVG 自由画布 + 正交折线连线 + 条件写在边上** 的设计器：节点是「图标+文字」白底卡片（**不是**左侧色条卡片）；拖节点时有红辅助线；可 **框选/多选** 节点；连线可拖折点；有公式的边用 **虚线 `5,3`**；条件人读文案主要在右侧属性区展示（本样本画布 SVG **无** `<text>` 条件标签）。\n\n---\n\n## 1. 壳与工具栏\n\n### 1.1 顶栏（与表单同构）\n\n- 页签：表单设计 / **流程设计** / 列表设计 / 表单设置\n- 右上：**关闭流程** + **保存**（主色蓝）\n- 无「样式设置」在流程页右上（与表单页略有差异；以实测为准）\n\n### 1.2 画布顶工具条（实测 title / 文案）\n\n| 工具 | 说明 |\n|---|---|\n| 撤销 | Ctrl+Z |\n| 恢复 | Ctrl+Y |\n| 等大小 | 多选后可用 |\n| 水平对齐 / 垂直对齐 | 多选后 [... omitted end of long line]
  2217:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"StrReplace","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/13-流程对齐清单.md","old_string":"## Phase F2 · 边与条件\n\n- [ ] 边属性：名称、自定义条件 / else、设置条件\n- [ ] 条件编辑器（待补测后实现）\n- [ ] else 与抄送限制校验\n\n## Phase F3 · 节点属性\n\n- [ ] 经办/审批：基础（参与者 + 权限矩阵）/ 高级（按钮、多人、流转规则、找不到人、通知、限时）\n- [ ] 开始/结束/汇合/抄送/子流程各属性页\n- [ ] 参与者表达式与选人弹层（待补测）\n\n## Phase F4 · 流程属性与验收\n\n- [ ] 流程属性开关对齐 §7\n- [ ] fixtures 样例打开/保存语义\n- [ ] 并排截图验收\n- [ ] 撰写 `docs/14-流程设计器完整规范.md`\n\n## 明确暂缓\n\n- AI 审批建议深配置可先占位\n- 钉钉待办仅开关级","new_string":"## Phase F2 · 边与条件\n\n- [ ] 边属性：名称、自定义条件 / else、设置条件\n- [ ] 条件编辑器：左栏（当前表单/组织/角色）+ 公式区 + fx 插入函数；存编码展中文（docs/12 §4.5）\n- [ ] else 与抄送限制校验\n\n## Phase F3 · 节点属性\n\n- [ ] 经办/审批：基础（参与者 + 权限矩阵）/ 高级（按钮、多人、流转规则、找不到人、通知、限时）\n- [ ] 审批「修改规则」弹层：按百分比/人数 + 不同意四向去向（docs/12 §6.4.1）\n- [ ] 开始/结束/汇合（仅说明）/抄送（可见·打印·下载 + 抄送人）/子流程（选流程·发起人·数据映射·Sync）\n- [ ] 参与者弹层五 Tab + 表达式：`{Originator}` / `{Field}` / `u(uuid)` / `SEARC [... omitted end of long line]
  2286:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"StrReplace","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/flow/flowModel.js","old_string":"    syncDingTalkTodo: false,\n    allowReuseSignature: true,\n    allowUploadSignature: true,\n  }\n}","new_string":"    syncDingTalkTodo: false,\n    allowReuseSignature: true,\n    allowUploadSignature: true,\n    skipWhenApproverIsOriginator: false,\n    aiApprovalSuggest: false,\n    aiApprovalOutputMode: 'system',\n    aiApprovalOutputText: '',\n    aiApprovalTrigger: 'auto',\n  }\n}"}},{"type":"tool_use","name":"StrReplace","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/flow/flowModel.js","old_string":"    participantMode: isFill ? 'originator' : 'role',\n    assigneeSource: isFill ? '{Originator}' : '${deptManager}',\n    assignee: isFill ? '{Originator}' : '${deptManager}',\n    formParticipantField: '',\n    candidateUsers: [],\n    [... omitted end of long line]
  2306:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Write","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/14-流程设计器完整规范.md","contents":"# 流程设计器完整规范\n\n对照源：`docs/12-流程设计器对照实录.md`。  \n对齐进度：`docs/13-流程对齐清单.md`。  \n本文描述 **当前 forge-designer 已落地行为**，不是氚云像素承诺书。\n\n## 1. 画布\n\n- SVG 自由画布；节点扁卡片（logo + 单行标题）\n- 连线：正交折线 + polygon 箭头；条件/else 边虚线 `5,3`\n- 拖移吸附辅助线；多选 / 框选；对齐与等距工具\n- 连接线工具态；端口方向写入 `startDirection` / `endDirection`\n- 缩放平移：Ctrl+滚轮、空格/中键拖布\n\n## 2. 模型\n\n```json\n{\n  \"processId\": \"string\",\n  \"name\": \"string\",\n  \"settings\": { /* 见 §5 */ },\n  \"nodes\": [{ \"id\", \"nodeType\", \"name\", \"x\", \"y\", \"config\" }],\n  \"edges\": [{ \"id\", \"source\", \"target\", \"conditionType\", \"formula?\", \"isDefault?\", \"startDirection?\", \"endDirection?\", \"points?\", \"fixedPoint?\" }]\n}\n```\n\n样例：`fixtures/flow-branch.model.json`（故障工单）。工具栏「工单样例」→ `branchFlow()`；JSON 弹层支持编辑应用与下载。\n\n### 2.1 节点类型\n\n| nodeType | 氚云 Acti [... omitted end of long line]
  2307:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"StrReplace","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/13-流程对齐清单.md","old_string":"## Phase F4 · 流程属性与验收\n\n- [x] 流程属性开关对齐 §7（钉钉待办 / 发起人撤回 / 重复审批人自动通过 / AI 审批建议占位 / 手写签名复用·上传）\n- [ ] fixtures 样例打开/保存语义\n- [ ] 并排截图验收\n- [ ] 撰写 `docs/14-流程设计器完整规范.md`","new_string":"## Phase F4 · 流程属性与验收\n\n- [x] 流程属性开关对齐 §7（钉钉待办 / 发起人撤回 / 重复审批人自动通过 / AI 审批建议占位 / 手写签名复用·上传）\n- [x] fixtures 样例打开/保存语义（`flow-branch.model.json` + JSON 应用/下载）\n- [ ] 并排截图验收\n- [x] 撰写 `docs/14-流程设计器完整规范.md`（描述已落地行为，非像素承诺）"}},{"type":"tool_use","name":"StrReplace","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/13-流程对齐清单.md","old_string":"| fixtures / 截图 / docs/14 | 未做 | F4 收口 |","new_string":"| 并排截图验收 | 未做 | 需人工对照氚云截图 |"}},{"type":"tool_use","name":"Shell","input":{"command":"cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app && pnpm exec vite build 2>&1 | [... omitted end of long line]
  2308:{"role":"assistant","message":{"content":[{"type":"text","text":"本轮把流程属性侧差距补了一大块，构建已通过。\n\n**参与者（§5.3）**  \n五 Tab 弹层（部门/人员/角色/人员部门控件/函数）+ 面板 chip/`+`；表达式编解码在 `participantExpr.js`。\n\n**高级细节**  \n功能按钮齿轮 → CommentConfig；权限矩阵带「打印相关」分区；子流程 DataMaps 弹层；结束节点提交/权限；流程属性对齐 §7。\n\n**F4**  \n工单 fixture 充实；JSON 可应用/下载；`docs/14` 写清已落地行为；`docs/13` 保留诚实差距表。\n\n仍差：函数二级页细分、手势像素、AI 深配置、并排截图验收。"}]}}
  2342:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"CallDynamicTool","input":{"namespace":"cursor-ide-browser","toolName":"browser_tabs","arguments":{"action":"select","index":1}}},{"type":"tool_use","name":"StrReplace","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/13-流程对齐清单.md","old_string":"| 手势像素 | 辅助线/框选/连线工具态可用 | 吸附阈值、Shift 加减选、光标态未像素对齐 |\n| 并排截图验收 | 未做 | 需人工对照氚云截图 |","new_string":"| 手势像素 | 辅助线/框选/连线工具态可用；几何已按 RecalculatePoints | 吸附阈值、Shift 加减选、光标态可再细测 |\n| 并排截图验收 | 几何单测已过（line5/line18） | 人工同屏截图可再补 |"}},{"type":"tool_use","name":"CallDynamicTool","input":{"namespace":"cursor","toolName":"TodoWrite","arguments":{"todos":[{"id":"r0-docs15","content":"R0: docs/15 几何/路由/OnAction 深研落盘 + 修订 docs/12 方向码","status":"completed"},{"id":"r1-coords","content":"R1: 中心对齐 + 实测宽高端口落点 + fixture","status":"completed"},{"id":"r2-recalc","content":"R2: 移植 RecalculatePoints + 样本 Points 单测","status":"completed"},{"id":"r3-resize","content":"R3:  [... omitted end of long line]
  2696:{"role":"assistant","message":{"content":[{"type":"text","text":"正在撰写完整架构方案（含两次自评），并搭建 TypeScript 类型层骨架。"},{"type":"tool_use","name":"Write","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17-设计器组件化架构方案.md","contents":"# 17 · Forge 设计器组件化架构方案\n\n> 文档性质：重构宪法（表单设计器 + 流程设计器）  \n> 编写日期：2026-11-19  \n> 前置：`DESIGN.md`、`docs/11`、`docs/14`、现网 `app/` 精读  \n> 目标：可嵌入、可扩展、TypeScript 类型先行、可复用到其它项目\n\n---\n\n## 0. 结论速览\n\n| 决策 | 选择 |\n|---|---|\n| 交付形态 | 单仓 monorepo：`@forge/designer-core` + `@forge/form-designer` + `@forge/flow-designer` + 可选 `@forge/designer-naive` |\n| 宿主接入 | `<ForgeFormDesigner />` / `<ForgeFlowDesigner />`，props 配置 + provide 插件，不绑死 AppShell |\n| 扩展 | 注册表（Registry）插件：字段组件 / 节点类型 / 属性面板块 / 公式函数 |\n| 语言 | 全量 TypeScript；**先冻结 types，再迁实现** |\n| 迁移策略 | 绞杀者（Strangler）：新包并行，`app/` 演示壳逐步改 import，禁止 Big Bang |\n| UI 库 | 外壳自绘；控件预览/属性编辑通过 `UiAdapter` 注入（默认 Naive 适配器可替换） |\n\n---\n\n## 1. 现状精读结论（全局）\n\n### 1.1 模块地图\n\n```\napp/src/\n├── ui/             [... omitted end of long line]
  2698:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Write","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/designer-core/src/index.ts","contents":"export type {\n  DesignerMode,\n  SelectionState,\n} from './selection'\nexport { createSelectionState } from './selection'\n\nexport type {\n  HistoryStack,\n  HistoryStackOptions,\n} from './history'\nexport { createHistoryStack } from './history'\n\nexport type {\n  FieldPlugin,\n  NodePlugin,\n  InspectorBlock,\n  PlacementRules,\n  PortRules,\n  Registry,\n} from './registry'\nexport { createRegistry } from './registry'\n\n/** UI 适配器：属性控件 / 弹层由宿主注入，内核不绑 Naive */\nexport interface UiAdapter {\n  name: string\n  /** 后续：Input / Select / Switch 等渲染约定 */\n  [key: string]: unknown\n}\n\nexport interface DesignerEvents {\n  change: unknown\n  select: { id: string, kind: 'field' | 'node' | 'edge' | 'none' }\n  save: unknown\n}\n"}},{"type":"tool_use","name":"Write","input":{"path":"/U [... omitted end of long line]
  2719:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Write","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/flow/canvas/useEdgeRender.js","contents":"/**\n * 边视图模型构建（从 FlowCanvas 抽出，便于单测与后续迁 TS）\n */\nimport {\n  arrowPolygon,\n  edgeHasCondition,\n  pointsToPath,\n  resolveEdgePoints,\n  resolveLabelAnchor,\n  segmentMids,\n} from '@forge/flow-geometry'\n\n/**\n * @param {object} params\n * @param {object} params.edge\n * @param {object} params.from\n * @param {object} params.to\n * @param {{ edgeId: string, points: Array }} [params.bendDrag]\n * @param {{ active: boolean, edgeId: string }} [params.endpointDrag]\n * @param {(edge: object, from: object, to: object) => Array} [params.liveEndpointPoints]\n * @param {{ active: boolean, edgeId: string, x: number, y: number }} [params.labelDrag]\n * @param {(edge: object) => boolean} params.isEdgeHighlighted\n * @param {string} params.selectedEdgeId\n */\nexport function buildEdgeVi [... omitted end of long line]
  2728:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"StrReplace","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17-设计器组件化架构方案.md","old_string":"## 7. 近期执行清单（与本方案对齐）\n\n1. ✅ 表单/流程视觉细节收敛（令牌、左栏 248、选中/悬停）  \n2. 本方案文档冻结（本文）  \n3. T0/T1：`tsconfig` + `packages/*/src/types` 骨架  \n4. T2：`orthoPath` / history 迁 TS  \n5. 拆 `FlowCanvas` / `CanvasField`  \n6. Plugin 注册替换 Preview/Inspector switch  \n7. 扩展指南 `docs/18` + 使用文档  \n8. 两次代码评审门禁（见 §8）","new_string":"## 7. 近期执行清单（与本方案对齐）\n\n1. ✅ 表单/流程视觉细节收敛（令牌、左栏 248、选中/悬停）  \n2. ✅ 本方案文档冻结（本文）  \n3. ✅ T0/T1：`tsconfig` + `packages/*/src/types` 骨架  \n4. ✅ T2a：`orthoPath` → `@forge/flow-geometry`（TS，几何回归全绿）  \n5. ✅ T2b：`FlowCanvas` 抽出 `FlowEdgeLayers` + `useEdgeRender`（首刀）  \n6. ⬜ T2c：继续拆指针交互 / `CanvasField`  \n7. ⬜ T3+：Plugin 注册替换 Preview/Inspector switch  \n8. ⬜ 扩展指南 `docs/18` + 使用文档  \n9. ⬜ 两次代码评审门禁（见 §8）"}},{"type":"tool_use","name":"StrReplace","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowod [... omitted end of long line]
  2734:{"role":"assistant","message":{"content":[{"type":"text","text":"先抽视口 composable，再拆一行多列布局组件。"},{"type":"tool_use","name":"Write","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/flow/canvas/useCanvasViewport.js","contents":"/**\n * 画布视口：平移 / 缩放 / 坐标换算\n * 从 FlowCanvas 抽出，便于单测与后续迁 TS。\n */\nimport { onBeforeUnmount, onMounted, reactive, ref } from 'vue'\n\n/**\n * @param {{ board: import('vue').Ref<HTMLElement|null> }} opts\n */\nexport function useCanvasViewport(opts = {}) {\n  const board = opts.board || ref(null)\n  const view = reactive({ x: 40, y: 24, zoom: 1 })\n  const spaceDown = ref(false)\n  const panning = reactive({ on: false, sx: 0, sy: 0, vx: 0, vy: 0 })\n\n  function worldFromClient(clientX, clientY) {\n    const el = board.value\n    if (!el)\n      return { x: 0, y: 0 }\n    const rect = el.getBoundingClientRect()\n    return {\n      x: (clientX - rect.left - view.x) / view.zoom,\n      y: (clientY - rect.top - view.y) / view.z [... omitted end of long line]
  2805:{"role":"assistant","message":{"content":[{"type":"tool_use","name":"Write","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/package.json","contents":"{\n  \"name\": \"@forge/form-plugins\",\n  \"version\": \"0.1.0\",\n  \"private\": true,\n  \"type\": \"module\",\n  \"main\": \"./src/index.ts\",\n  \"types\": \"./src/index.ts\",\n  \"exports\": {\n    \".\": \"./src/index.ts\"\n  },\n  \"peerDependencies\": {\n    \"vue\": \"^3.5.0\",\n    \"@forge/designer-core\": \"0.1.0\"\n  }\n}\n"}},{"type":"tool_use","name":"Write","input":{"path":"/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/index.ts","contents":"/**\n * 表单官方插件包（类型面）\n *\n * Vue SFC 实现仍在 `app/src/plugins` + `app/src/designer/previews`（绞杀期）。\n * 宿主扩展请实现 `FieldPlugin` 并传入 `ForgeFormDesigner :plugins`。\n */\nexport type {\n  FieldPlugin,\n  InspectorBlock,\n  PlacementRules,\n} from '@forge/designer-core'\n"}},{"type":"tool_use", [... omitted end of long line]
[Results truncated. Showing 14 of 27 matching lines. Use offset=14 to see more, or narrow the search.]
</workspace_result>

### Turn 81 (Function)
[tool_response]
{
  "schemaCode": "D001225Sv8irprgrb5ljonn2ywgutzf70",
  "capturedAt": "2026-11-19",
  "note": "从已登录氚云流程设计器 Runtime 抽取；X/Y 为节点中心；left/top 为绘制左上角",
  "constants": {
    "MinSegementLength": 20,
    "ArrowLength": 8,
    "VerticalPerceage": 1.1,
    "Dir": { "Unspecified": null, "Down": 1, "Up": -1, "Left": 2, "Right": -2 }
    10|  },
  "activities": [
    { "code": "Activity1", "name": "开始", "type": 0, "X": 261, "Y": 91, "left": 200, "top": 70, "width": 122, "height": 42 },
    { "code": "Activity2", "name": "填写工单信息", "type": 3, "X": 261, "Y": 212, "left": 200, "top": 191, "width": 122, "height": 42 },
    { "code": "Activity8", "name": "站长派单", "type": 3, "X": 261, "Y": 311, "left": 200, "top": 290, "width": 122, "height": 42 },
    { "code": "Activity10", "name": "维护人员故障处理", "type": 3, "X": 261, "Y": 434, "left": 175.5, "top": 410.5, "width": 171, "height": 47 },
    { "code": "Activity3", "name": "故障处理合格审查", "type": 4, "X": 261, "Y": 553, "left": 169, "top": 531.5, "width": 184, "height": 43 },
    { "code": "Activity4", "name": "结束", "type": 1, "X": 261, "Y": 676, "left": 200, "top": 655, "width": 122, "height": 42 }
  ],
  "lines": [
    20|    {
      "id": 5, "pre": "Activity1", "post": "Activity2",
      "startDirection": 1, "endDirection": -1, "FixedPoint": false, "Formula": "",
      "offsetToStartActivity": { "x": 0.5, "y": 1 },
      "offsetToEndActivity": { "x": 0.5, "y": 0 },
      "Points": [{ "x": 261, "y": 112 }, { "x": 261, "y": 191 }]
    },
    {
      "id": 6, "pre": "Activity2", "post": "Activity8",
      "startDirection": 1, "endDirection": -1, "FixedPoint": false, "Formula": "",
    30|      "offsetToStartActivity": { "x": 0.5, "y": 1 },
      "offsetToEndActivity": { "x": 0.5, "y": 0 },
      "Points": [{ "x": 261, "y": 233 }, { "x": 261, "y": 290 }]
    },
    {
      "id": 9, "pre": "Activity8", "post": "Activity10",
      "startDirection": 1, "endDirection": -1, "FixedPoint": false, "Formula": "",
      "offsetToStartActivity": { "x": 0.5, "y": 1 },
      "offsetToEndActivity": { "x": 0.49415204678362573, "y": 0 },
      "Points": [
    40|        { "x": 261, "y": 332 }, { "x": 261, "y": 371 },
        { "x": 260, "y": 371 }, { "x": 260, "y": 410.5 }
      ]
    },
    {
      "id": 12, "pre": "Activity10", "post": "Activity3",
      "startDirection": 1, "endDirection": -1, "FixedPoint": false,
      "Formula": "{F0000032} == \"一般\"",
      "offsetToStartActivity": { "x": 0.5, "y": 1 },
      "offsetToEndActivity": { "x": 0.5054347826086957, "y": 0 },
    50|      "Points": [
        { "x": 261, "y": 457.5 }, { "x": 261, "y": 494.5 },
        { "x": 262, "y": 494.5 }, { "x": 262, "y": 531.5 }
      ]
    },
    {
      "id": 13, "pre": "Activity3", "post": "Activity4",
      "startDirection": 1, "endDirection": -1, "FixedPoint": false, "Formula": "",
      "offsetToStartActivity": { "x": 0.5, "y": 1 },
      "offsetToEndActivity": { "x": 0.5, "y": 0 },
    60|      "Points": [{ "x": 261, "y": 574.5 }, { "x": 261, "y": 655 }]
    },
    {
      "id": 18, "pre": "Activity10", "post": "Activity2",
      "startDirection": -2, "endDirection": -2, "FixedPoint": false, "Formula": "",
      "offsetToStartActivity": { "x": 1, "y": 0.5 },
      "offsetToEndActivity": { "x": 1, "y": 0.5 },
      "Points": [
        { "x": 346.5, "y": 434 }, { "x": 366.5, "y": 434 },
        { "x": 366.5, "y": 212 }, { "x": 322, "y": 212 }
    70|      ]
    }
  ],
  "saveContract": {
    "endpoint": "POST /Console/WorkflowDesigner/OnAction",
    "command": "SaveWorkflow",
    "fields": [
      "Command", "WorkflowTemplate",
      "StartActivities", "EndActivities", "FillSheetActivities", "ApproveActivities",
      "CirculateActivities", "NotifyActivities", "WaitActivities", "ConnectionActivities",
    80|      "BizActionActivities", "SubInstanceActivities"
    ],
    "notes": [
      "活动 X/Y = left + width/2, top + height/2（中心）",
      "Rules.Points 存字符串数组 \"x,y\"",
      "规则字段含 PreActivityCode/PostActivityCode/Formula/FixedPoint/startDirection/endDirection"
    ]
  }
}


### Turn 82 (Assistant)
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry/src
- pattern: export function recalculatePoints|export function resolveEdgePoints|dirToCode
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry/src/index.ts
- limit: 80
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.ts
- offset: 140
- limit: 40
[tool_request: GetDynamicTools]
- namespace: cursor
- toolName: TodoWrite

### Turn 83 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/flow-geometry/src/orthoPath.ts
  77:export function dirToCode(name: string | number | undefined): DirCode {
  142:  const dir = typeof dirName === 'number' ? dirName : dirToCode(dirName)
  153:  const dir = typeof dirName === 'number' ? dirName : dirToCode(dirName)
  173:export function recalculatePoints(
  499:  const startCode = typeof startDir === 'number' ? startDir : dirToCode(startDir)
  500:  const endCode = typeof endDir === 'number' ? endDir : dirToCode(endDir)
  568:export function resolveEdgePoints(edge: FlowEdgeLike, fromNode: FlowNodeLike, toNode: FlowNodeLike): Point[] {
  631:  const startCode = typeof startDirName === 'number' ? startDirName : dirToCode(startDirName)
  812:  return recalculatePoints(dirToCode(startDirName || 'bottom'), dirToCode(endDir), start, end)
</workspace_result>

### Turn 84 (Function)
[tool_response]
/**
 * @forge/flow-geometry
 * 氚云同构正交折线几何（docs/15）
 */
export * from './orthoPath'
export type * from './types'


### Turn 85 (Function)
[tool_response]
... 139 lines not shown ...
   140|  else if (!canNodeBeTarget(node, registry) || dock.nodeId === edge.source) {
    return null
  }
  return dock
})

/** R2-5：边几何 dirty cache；平移不改 key，仅节点/边数据变更时重算 */
const edgeRenderCache = new EdgeRenderCache()

const renderedEdges = computed(() => {
   150|  return flow.model.edges.map(edge => buildEdgeViewModel({
    edge,
    from: nodeById(flow.model, edge.source),
    to: nodeById(flow.model, edge.target),
    bendDrag,
    endpointDrag,
    liveEndpointPoints,
    labelDrag,
    isEdgeHighlighted,
    selectedEdgeId: flow.state.selectedEdgeId,
   160|    cache: edgeRenderCache,
  })).filter(Boolean)
})

const labeledEdges = computed(() => renderedEdges.value.filter(item => item.labelText))

/** 圆点位置：按折线弧长比例插值（rAF 驱动 flowProgress，可见滑行过程） */
const flowDot = computed(() => {
  if (!previewing.value || !flowingEdgeId.value)
    return null
   170|  const item = renderedEdges.value.find(e => e.edge.id === flowingEdgeId.value)
  if (!item?.points?.length)
    return null
  return pointAtPolylineRatio(item.points, flowProgress.value)
})

/** 拖起/终点时正交预览（吸附则贴端口） */
function liveEndpointPoints(edge, from, to) {
  const dock = endpointDock.value
  const free = dock
... 677 lines not shown ...

### Turn 86 (Function)
[tool_response]
{"tool":"TodoWrite","description":"Use this tool to create and manage a structured task list for your current coding session.","inputSchema":{"type":"object","properties":{"todos":{"type":"array","items":{"type":"object","properties":{"id":{"type":"string","description":"Unique identifier for the TODO item"},"content":{"type":"string","description":"The description/content of the TODO item"},"status":{"type":"string","enum":["pending","in_progress","completed","cancelled"],"description":"The current status of the TODO item"}},"required":["id","content","status"]},"minItems":2,"description":"Array of TODO items to update or create"},"merge":{"type":"boolean","description":"Whether to merge the todos with the existing todos. If true, the todos will be merged into the existing todos based on the id field. You can leave unchanged properties undefined. If false, the new todos will replace the existing todos."}},"required":["todos","merge"]}}

### Turn 87 (Assistant)
[tool_request: CallDynamicTool]
- namespace: cursor
- toolName: TodoWrite
- arguments: {"merge":true,"todos":[{"id":"t1-contract","content":"补齐 contract fillSheet/join","status":"completed"},{"id":"t2-ts","content":"createFormDesigner/FlowCanvas 等迁 TS","status":"completed"},{"id":"t3-cache","content":"边渲染 dirty cache (R2-5)","status":"completed"},{"id":"t4-shot","content":"并排截图验收文档/证据","status":"in_progress"}]}
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry/tsconfig.json
[tool_request: Shell]
- command: ls /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-geometry/dist 2>/dev/null | head -20; which tsx; ls /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/node_modules/.bin/tsx 2>/dev/null; ls /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/node_modules/typescript/bin/tsc
- description: Check flow-geometry dist and tsx

### Turn 88 (Function)
[tool_response]
Successfully updated TODOs. Make sure to follow and update your TODO list as you make progress. Cancel and add new TODO tasks as needed when the user makes a correction or follow-up request.

Here are the latest contents of your todo list:
- **COMPLETED**: 补齐 contract fillSheet/join (id: t1-contract)
- **COMPLETED**: createFormDesigner/FlowCanvas 等迁 TS (id: t2-ts)
- **COMPLETED**: 边渲染 dirty cache (R2-5) (id: t3-cache)
- **IN_PROGRESS**: 并排截图验收文档/证据 (id: t4-shot)

### Turn 89 (Function)
[tool_response]
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "composite": true,
    "rootDir": "src",
    "outDir": "dist",
    "noUnusedLocals": false,
    "noUnusedParameters": false
  },
    10|  "include": ["src/**/*.ts"]
}


### Turn 90 (Function)
[tool_response]
Exit code: 0

Command output:

```
index.d.ts
index.d.ts.map
index.js
index.js.map
orthoPath.d.ts
orthoPath.d.ts.map
orthoPath.js
orthoPath.js.map
types.d.ts
types.d.ts.map
types.js
types.js.map
tsx not found
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/node_modules/typescript/bin/tsc

```

Command completed in 175 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 91 (Assistant)
[tool_request: Write]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/scripts/geometry-accept.mjs
- contents: /**
 * 并排几何验收：氚云 Runtime Points vs Forge RecalculatePoints
 * 产出 docs/evidence/h3yun-vs-forge-ortho.svg + report.json
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { recalculatePoints } from '../packages/flow-geometry/dist/orthoPath.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const fixture = JSON.parse(readFileSync(join(root, 'fixtures/h3yun-ticket-geometry.json'), 'utf8'))
const outDir = join(root, 'docs/evidence')
mkdirSync(outDir, { recursive: true })

function ptsEq(a, b, eps = 0.51) {
  if (!a || !b || a.length !== b.length) return false
  return a.every((p, i) => Math.abs(p.x - b[i].x) <= eps && Math.abs(p.y - b[i].y) <= eps)
}

function pathD(points) {
  if (!points?.length) return ''
  return points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')
}

const comparisons = []
for (const line of fixture.lines) {
  const start = line.Points[0]
  const end = line.Points[line.Points.length - 1]
  const forge = recalculatePoints(line.startDirection, line.endDirection, start, end)
  const pass = ptsEq(forge, line.Points)
  comparisons.push({
    id: line.id,
    pre: line.pre,
    post: line.post,
    startDirection: line.startDirection,
    endDirection: line.endDirection,
    h3yun: line.Points,
    forge,
    pass,
  })
}

const focusIds = [5, 18]
const focused = comparisons.filter(c => focusIds.includes(c.id))
const allPass = comparisons.every(c => c.pass)
const focusPass = focused.every(c => c.pass)

const pad = 40
const panelW = 420
const panelH = 720
const scale = 0.85
const ox = 40
const oy = 20

function panel(title, lines, x0) {
  const nodes = fixture.activities.map((a) => {
    const left = a.left * scale + ox
    const top = a.top * scale + oy
    const w = a.width * scale
    const h = a.height * scale
    return `<rect x="${left}" y="${top}" width="${w}" height="${h}" rx="4" fill="#fff" stroke="#1f2329" stroke-width="1"/>
      <text x="${left + w / 2}" y="${top + h / 2 + 4}" text-anchor="middle" font-size="11" fill="#1f2329" font-family="PingFang SC,sans-serif">${a.name}</text>`
  }).join('\n')

  const edges = lines.map((line) => {
    const d = pathD(line.Points.map(p => ({ x: p.x * scale + ox, y: p.y * scale + oy })))
    const dashed = line.Formula ? ' stroke-dasharray="5,3"' : ''
    return `<path d="${d}" fill="none" stroke="#2d7bff" stroke-width="1.5"${dashed}/>`
  }).join('\n')

  return `
  <g transform="translate(${x0},0)">
    <rect x="0" y="0" width="${panelW}" height="${panelH}" fill="#f6f8fb" stroke="#e5e6eb"/>
    <text x="16" y="28" font-size="14" font-weight="600" fill="#1f2329" font-family="PingFang SC,sans-serif">${title}</text>
    ${nodes}
    ${edges}
  </g>`
}

const h3Lines = fixture.lines
const forgeLines = comparisons.map(c => ({
  ...fixture.lines.find(l => l.id === c.id),
  Points: c.forge,
}))

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${panelW * 2 + pad}" height="${panelH + 48}" viewBox="0 0 ${panelW * 2 + pad} ${panelH + 48}">
  <rect width="100%" height="100%" fill="#fff"/>
  <text x="16" y="${panelH + 32}" font-size="12" fill="#646a73" font-family="PingFang SC,sans-serif">
    故障工单几何并排 · line5/line18 锚点 · ${focusPass ? 'PASS' : 'FAIL'} · all=${allPass ? 'PASS' : 'FAIL'} · ${fixture.capturedAt}
  </text>
  ${panel('氚云 Runtime Points（抽取）', h3Lines, 0)}
  ${panel('Forge RecalculatePoints（同端点/方向）', forgeLines, panelW + pad)}
</svg>
`

writeFileSync(join(outDir, 'h3yun-vs-forge-ortho.svg'), svg)

const report = {
  capturedAt: new Date().toISOString(),
  fixture: 'fixtures/h3yun-ticket-geometry.json',
  focus: focused.map(c => ({ id: c.id, pass: c.pass, h3yun: c.h3yun, forge: c.forge })),
  summary: {
    total: comparisons.length,
    passed: comparisons.filter(c => c.pass).length,
    focusPass,
    allPass,
  },
  lines: comparisons.map(c => ({
    id: c.id,
    pass: c.pass,
    h3yunLen: c.h3yun.length,
    forgeLen: c.forge.length,
  })),
}
writeFileSync(join(outDir, 'geometry-accept-report.json'), `${JSON.stringify(report, null, 2)}\n`)

console.log(JSON.stringify(report.summary, null, 2))
for (const c of focused) {
  console.log(`line${c.id}: ${c.pass ? 'PASS' : 'FAIL'}`)
  if (!c.pass) {
    console.log('  h3yun', JSON.stringify(c.h3yun))
    console.log('  forge', JSON.stringify(c.forge))
  }
}
if (!focusPass)
  process.exit(1)
console.log('geometry-accept OK → docs/evidence/h3yun-vs-forge-ortho.svg')


### Turn 92 (Function)
[tool_response]
Wrote contents to /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/scripts/geometry-accept.mjs

### Turn 93 (Assistant)
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && node scripts/geometry-accept.mjs && ls -la docs/evidence/ && head -c 200 docs/evidence/geometry-accept-report.json; echo; rg -n "recalculatePoints" packages/flow-geometry/src/orthoPath.ts | head -5; node -e "import { recalculatePoints } from './packages/flow-geometry/dist/orthoPath.js'; console.log(JSON.stringify(recalculatePoints(1,-1,{x:261,y:112},{x:261,y:191})))"
- description: Run geometry acceptance and verify line5

### Turn 94 (Function)
[tool_response]
Exit code: 0

Command output:

```
{
  "total": 6,
  "passed": 6,
  "focusPass": true,
  "allPass": true
}
line5: PASS
line18: PASS
geometry-accept OK → docs/evidence/h3yun-vs-forge-ortho.svg
total 24
drwxr-xr-x@  4 lvpb  staff   128 Nov 19 23:31 .
drwxr-xr-x@ 25 lvpb  staff   800 Nov 19 23:29 ..
-rw-r--r--@  1 lvpb  staff  1693 Nov 19 23:31 geometry-accept-report.json
-rw-r--r--@  1 lvpb  staff  5574 Nov 19 23:31 h3yun-vs-forge-ortho.svg
{
  "capturedAt": "2026-11-19T15:31:24.332Z",
  "fixture": "fixtures/h3yun-ticket-geometry.json",
  "focus": [
    {
      "id": 5,
      "pass": true,
      "h3yun": [
        {
          "x": 261,
 
173:export function recalculatePoints(
519:  return recalculatePoints(startCode, endCode, start, end)
812:  return recalculatePoints(dirToCode(startDirName || 'bottom'), dirToCode(endDir), start, end)
[{"x":261,"y":112},{"x":261,"y":191}]

```

Command completed in 588 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 95 (Assistant)
[tool_request: Shell]
- command: # try native macOS tools to rasterize SVG without Chrome network flags
which rsvg-convert convert qlmanage 2>/dev/null
python3 - <<'PY'
from pathlib import Path
svg = Path('/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/evidence/h3yun-vs-forge-ortho.svg').read_text()
print('svg bytes', len(svg), 'has PASS', 'PASS' in svg)
PY
# Attempt screenshot via AppleScript System Events is heavy; try curl page HTML to confirm designer loads
curl -s http://127.0.0.1:5175/?surface=flow | head -c 400; echo
curl -s -o /dev/null -w "flow:%{http_code}\n" "http://127.0.0.1:5175/?surface=flow"
curl -s -o /dev/null -w "form:%{http_code}\n" "http://127.0.0.1:5175/?surface=form"
- description: Verify SVG and designer HTTP pages
[tool_request: CallDynamicTool]
- namespace: cursor-ide-browser
- toolName: browser_navigate
- mcpDetails: {"description":"Open forge-designer flow playground for acceptance screenshot"}
- arguments: {"url":"http://127.0.0.1:5175/?surface=flow","take_screenshot_afterwards":true}

### Turn 96 (Function)
[tool_response]
Exit code: 0

Command output:

```
rsvg-convert not found
convert not found
/usr/bin/qlmanage
svg bytes 5404 has PASS True
(eval):9: no matches found: http://127.0.0.1:5175/?surface=flow

flow:200
form:200

```

Command completed in 315 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 97 (Function)
[tool_response]
Tool rejected: An error occured while classifying this action. Please review manually.

### Turn 98 (Assistant)
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/evidence && qlmanage -t -s 1600 -o . h3yun-vs-forge-ortho.svg 2>&1 | tail -10 && ls -la && file *
- description: Rasterize acceptance SVG via qlmanage
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/package.json
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md
- limit: 60

### Turn 99 (Function)
[tool_response]
Exit code: 0

Command output:

```
sandbox initialization failed: Operation not permitted
total 24
drwxr-xr-x@  4 lvpb  staff   128 Nov 19 23:31 .
drwxr-xr-x@ 25 lvpb  staff   800 Nov 19 23:29 ..
-rw-r--r--@  1 lvpb  staff  1693 Nov 19 23:31 geometry-accept-report.json
-rw-r--r--@  1 lvpb  staff  5574 Nov 19 23:31 h3yun-vs-forge-ortho.svg
geometry-accept-report.json: JSON data
h3yun-vs-forge-ortho.svg:    SVG Scalable Vector Graphics image

```

Command completed in 166 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 100 (Function)
[tool_response]
{
  "name": "forge-designer-workspace",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "npm run dev --prefix app",
    "build": "npm run build:types && npm run build:app",
    "build:types": "tsc -b packages/form-schema/tsconfig.json packages/flow-schema/tsconfig.json packages/designer-core/tsconfig.json packages/flow-geometry/tsconfig.json",
    "build:app": "npm run build --prefix app",
    10|    "smoke": "node scripts/embed-smoke.mjs",
    "check:contracts": "node scripts/check-contract-types.mjs",
    "quality": "npm run check:contracts && npm run smoke && npm run build:app"
  },
  "devDependencies": {
    "typescript": "^7.0.2"
  }
}


### Turn 101 (Function)
[tool_response]
# forge-designer

Forge 表单设计器与流程设计器工作区（可嵌入组件库 + playground）。

## 快速开始

```bash
cd forge-designer
pnpm install
    10|pnpm --filter forge-designer dev   # http://127.0.0.1:5175
```

或：

```bash
cd forge-designer/app && pnpm install && pnpm dev
```

## 质量门禁
    20|
```bash
cd forge-designer
pnpm check:contracts   # 契约 JSON ⊂ fixtures / 类型字面量
pnpm smoke             # fixtures + embed 导出面 + 回放帧
pnpm build:types       # form-schema / flow-schema / designer-core / flow-geometry
pnpm build:app         # playground 生产构建
pnpm quality           # contracts + smoke + build:app
```

    30|## 包边界

| 包 | 职责 |
|---|---|
| `@forge/designer-core` | Registry、inject 键、History/Selection |
| `@forge/form-schema` / `@forge/flow-schema` | 类型冻结 |
| `@forge/flow-geometry` | 正交连线几何（TS） |
| `@forge/form-plugins` | 表单画布/货架/布局/Preview/Inspector/`createFormDesigner` |
| `@forge/flow-plugins` | FlowCanvas/NodeCatalog/回放/`createFlowDesigner` |
| `app/` | playground 装配：Designer 壳、widgets、schema/flowModel、embed |
    40|
源码经 Vite alias 直达；`pnpm build:types` 产出 `packages/*/dist` 声明供宿主引用。

## 嵌入其它项目

```js
import {
  ForgeFormDesigner,
  ForgeFlowDesigner,
  createDesignerRegistry,
    50|  formRuntimeKey,
  flowRuntimeKey,
} from './app/src/embed'
```

宿主容器需 `height: 100%; min-height: 0`。表单须 `provide(formRuntimeKey, { CanvasField, Icon, createField, … })`。

- 扩展：[docs/18-扩展指南.md](docs/18-扩展指南.md)
- 装配：[docs/20-嵌入装配指南.md](docs/20-嵌入装配指南.md)
- 架构：[docs/17-设计器组件化架构方案.md](docs/17-设计器组件化架构方案.md)
    60|
... 20 lines not shown ...

### Turn 102 (Assistant)
[tool_request: Write]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/21-并排截图验收.md
- contents: # 21 · 并排截图验收

> 日期：2026-11-19  
> 范围：流程画布几何（F4）+ playground 人工 UI 对照清单  
> 原则：以视觉与几何为准，不以功能勾选代替。

## 1. 几何并排（已自动化）

对照样本：故障处理工单 Runtime 抽取 [`fixtures/h3yun-ticket-geometry.json`](../fixtures/h3yun-ticket-geometry.json)（docs/15）。

```bash
cd forge-designer
pnpm build:types          # 保证 flow-geometry dist 最新
node scripts/geometry-accept.mjs
```

产物：

| 文件 | 说明 |
|---|---|
| [`docs/evidence/h3yun-vs-forge-ortho.svg`](./evidence/h3yun-vs-forge-ortho.svg) | 左：氚云 Points / 右：Forge `RecalculatePoints` |
| [`docs/evidence/geometry-accept-report.json`](./evidence/geometry-accept-report.json) | line 级 PASS/FAIL |

锚点（docs/13 记载）：

| 线 | 含义 | 结果 |
|---|---|---|
| line5 | 开始→填写 竖直短边 | PASS |
| line18 | 右侧回流（Right→Right） | PASS |
| 全样本 6 条边 | 同端点/同方向重算 | PASS |

判定：端点与折点与氚云抽取误差 ≤ 0.51px。

## 2. Playground UI 对照清单（人工）

本地：

- 表单：http://127.0.0.1:5175/?surface=form
- 流程：http://127.0.0.1:5175/?surface=flow

建议同屏：左侧氚云已登录工单设计器，右侧 Forge playground。

### 2.1 流程

- [ ] 节点扁卡片（图标 + 标题），主轴中心对齐
- [ ] 正交折线 + polygon 箭头；条件边虚线 `5,3`
- [ ] 选中边：起止/段中 handler；拖折点后 `fixedPoint`
- [ ] 端口拖线预览为正交折线（非直线）
- [ ] 缩放不糊字（layout×zoom，非 CSS scale）
- [ ] 工具栏「工单样例」打开后与 fixture 拓扑一致

### 2.2 表单

- [ ] 打开默认可编辑表单属性（非字段选中）
- [ ] 货架拖入 / 选中虚线框 / 复制删除
- [ ] 一行多列 / 分组 / 标签页 / 子表骨架可用

> UI 截图未强制入库：本机浏览器自动化通道受限时，以 §1 几何并排 + 本清单人工勾选收口。需要入库时将 PNG 放 `docs/evidence/ui-*.png` 并在此补链接。

## 3. 本轮相关实现落点

| 项 | 状态 | 落点 |
|---|---|---|
| contract `fillSheet` / `join` | ✅ | `contract/flow-node-props.json` + `check:contracts` |
| 状态机 / 画布迁 TS | ✅ | `useFormDesigner.ts` / `useFlowDesigner.ts` / `canvas/*.ts` |
| 边 dirty cache R2-5 | ✅ | `EdgeRenderCache` in `useEdgeRender.ts` → `useCanvasInteraction` |
| 并排几何验收 | ✅ | 本文 + `scripts/geometry-accept.mjs` |


### Turn 103 (Function)
[tool_response]
Wrote contents to /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/21-并排截图验收.md

### Turn 104 (Assistant)
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/13-流程对齐清单.md
- old_string: - [ ] 并排截图验收
- [x] 撰写 `docs/14-流程设计器完整规范.md`（描述已落地行为，非像素承诺）
- new_string: - [x] 并排截图验收（几何：`docs/21` + `docs/evidence/h3yun-vs-forge-ortho.svg`；UI 人工清单见 docs/21 §2）
- [x] 撰写 `docs/14-流程设计器完整规范.md`（描述已落地行为，非像素承诺）
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/13-流程对齐清单.md
- old_string: | 并排截图验收 | 几何单测已过（line5/line18） | 人工同屏截图可再补 |
- new_string: | 并排截图验收 | 几何并排 SVG 已入库（line5/line18 全样本 PASS） | UI 同屏 PNG 可按 docs/21 §2 再补 |
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17a-当前能力与实现状态.md
- old_string: ## 已知后续（非阻塞）

1. 旧 `contract/flow-node-props.json` 补齐 `fillSheet`/`join`（现以 designer extras 放行）
2. `createFormDesigner` / `FlowCanvas` 等 JS 实现逐步迁 TS
3. 边渲染 dirty cache（R2-5）

- new_string: ## 已知后续（本轮已收）

1. ✅ `contract/flow-node-props.json` 含 `fillSheet` / `join`（`pnpm check:contracts`）
2. ✅ `createFormDesigner` / `createFlowDesigner` / `FlowCanvas` 交互与布局迁 TS（剩余 helpers/previews 仍 JS，非阻塞）
3. ✅ 边渲染 dirty cache（R2-5）：`EdgeRenderCache` keyed by edge+节点几何；平移不改 key
4. ✅ 并排几何验收：`docs/21` + `scripts/geometry-accept.mjs` → `docs/evidence/`

## 仍可择机

- form/flow 剩余 helpers、Inspector 工厂、DnD 工具逐步迁 TS
- docs/21 §2 UI 同屏 PNG 入库（人工）

[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/package.json
- old_string:     "smoke": "node scripts/embed-smoke.mjs",
    "check:contracts": "node scripts/check-contract-types.mjs",
    "quality": "npm run check:contracts && npm run smoke && npm run build:app"
- new_string:     "smoke": "node scripts/embed-smoke.mjs",
    "check:contracts": "node scripts/check-contract-types.mjs",
    "accept:geometry": "node scripts/geometry-accept.mjs",
    "quality": "npm run check:contracts && npm run smoke && npm run build:types && npm run accept:geometry && npm run build:app"
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md
- old_string: pnpm check:contracts   # 契约 JSON ⊂ fixtures / 类型字面量
pnpm smoke             # fixtures + embed 导出面 + 回放帧
pnpm build:types       # form-schema / flow-schema / designer-core / flow-geometry
pnpm build:app         # playground 生产构建
pnpm quality           # contracts + smoke + build:app
```
- new_string: pnpm check:contracts   # 契约 JSON ⊂ fixtures / 类型字面量
pnpm smoke             # fixtures + embed 导出面 + 回放帧
pnpm build:types       # form-schema / flow-schema / designer-core / flow-geometry
pnpm accept:geometry   # 氚云 vs Forge 正交折线并排（docs/21）
pnpm build:app         # playground 生产构建
pnpm quality           # contracts + smoke + types + geometry + build:app
```
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/14-流程设计器完整规范.md
- old_string: 见 `docs/13`「仍差细节」：函数二级页细分、手势像素、AI 深配置、并排截图验收。
- new_string: 见 `docs/13`「仍差细节」：函数二级页细分、手势像素、AI 深配置。并排几何验收见 `docs/21`。
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/02-流程节点契约.md
- limit: 40

### Turn 105 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/13-流程对齐清单.md has been updated.

### Turn 106 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/13-流程对齐清单.md has been updated.

### Turn 107 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17a-当前能力与实现状态.md has been updated.

### Turn 108 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/package.json has been updated.

### Turn 109 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md has been updated.

### Turn 110 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/14-流程设计器完整规范.md has been updated.

### Turn 111 (Function)
[tool_response]
# 流程节点契约

机器可读全文：`contract/flow-node-props.json`。

节点类型与 BPMN 映射来自 `constants/node-types.js`。添加菜单来自 `constants/node-menu.js`。抽屉调度来自 `panel/config-renderer-map.js`。

## 可发布

| nodeType | 界面名 | BPMN | 配置要点 |
    10||---|---|---|---|
| start | 开始 | StartEvent | 节点名称 |
| end | 结束 | EndEvent | 结束类型：正常结束 / 强制终止 |
| fillSheet | 经办节点 | UserTask（FillSheet） | 与审批共用任务配置；默认参与人发起人；操作 save/submit/forward/print |
| approver | 审批人 | UserTask | 见下 |
| join | 汇合点 | InclusiveGateway / Connection | `joinType=all`，`entryCondition=1`（全部到达） |
| carbonCopy | 抄送人 | ServiceTask，`flowable:type=cc` | 指定人员、角色或表达式；表达式结果是人员或角色；实现方式为表达式、委托表达式或 Java 类 |
| condition | 条件分支 | ExclusiveGateway | 条件组合「全部 / 任一」；运算符等于、不等于、大于、大于等于、小于、小于等于、区间、包含、不包含、为空、不为空；默认分支；高级表达式 |
| parallel | 并行分支 | ParallelGateway | 只展示分支列表，不编辑条件 |
| inclusive | 包容分支 | InclusiveGateway | 只展示分支列表，不编辑条件 |
    20|
审批人抽屉分页：

- 办理：办理类型为指定人、候选人员、候选角色。审批人来源包括发起人自选、发起人、上级领导、部门主管、HR、表单控件、指定人员、SPEL 模板。
- 会签：不会签、并行会签、顺序会签。完成条件为全部通过、任一通过、通过比例。
- 表单：formKey、formMode、formName、providerKey、formUrl、viewKey、formRef、字段权限 `formFieldPermissions`。
- 操作权限：通过、驳回、退回发起人修改、转办、终止、强制签名、审批意见必填。节点上不再单独展示 allowReturn，指定节点驳回由流程级 `allowMultiReturn` 控制。
- 扩展：逾期提醒、任务监听器、执行监听器、审批职责、打印模板策略（继承应用绑定 / 限制指定模板）。

监听器事件：任务 create / assignment / complete / delete；执行 start / end / take。实现类型：Java 类、表达式、代理表达式。
    30|
## 默认不可发布

添加菜单中禁用，原因是服务端执行白名单暂不支持发布：

| nodeType | BPMN | 仍需保留的配置 |
|---|---|---|
| service | ServiceTask（非抄送） | 实现类型与实现值、异步 |
| script | ScriptTask | 语言 javascript / groovy / python、脚本内容、异步 |
| subProcess | SubProcess | 事件子流程等 |
    40|| callActivity | CallActivity | 被调用流程 ID |
... 10 lines not shown ...

### Turn 112 (Assistant)
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md
- old_string: - 扩展：[docs/18-扩展指南.md](docs/18-扩展指南.md)
- 装配：[docs/20-嵌入装配指南.md](docs/20-嵌入装配指南.md)
- 架构：[docs/17-设计器组件化架构方案.md](docs/17-设计器组件化架构方案.md)
- new_string: - 扩展：[docs/18-扩展指南.md](docs/18-扩展指南.md)
- 装配：[docs/20-嵌入装配指南.md](docs/20-嵌入装配指南.md)
- 架构：[docs/17-设计器组件化架构方案.md](docs/17-设计器组件化架构方案.md)
- 并排验收：[docs/21-并排截图验收.md](docs/21-并排截图验收.md)
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && npm run quality
- description: Run full quality gate
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/evidence/h3yun-vs-forge-ortho.svg
- limit: 5

### Turn 113 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md has been updated.

### Turn 114 (Function)
[tool_response]
Exit code: 0

Command output:

```
npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> quality
> npm run check:contracts && npm run smoke && npm run build:types && npm run accept:geometry && npm run build:app

npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> check:contracts
> node scripts/check-contract-types.mjs

[form] contract types vs fixture componentKeys
  ✓ contract field types/aliases: 68
  ✓ fixture keys covered: input, number, select, daterange, userSelect
  ✓ FormSchema required keys present
[flow] contract nodeTypes vs fixture
  ✓ contract nodeTypes: 14
  ✓ fixture nodeTypes: start, fillSheet, approver, end
  ✓ fillSheet / join present in contract
  ✓ FlowModel required keys present
[schema packages] source files exist
  ✓ packages/form-schema/src/index.ts
  ✓ packages/flow-schema/src/index.ts
  ✓ packages/designer-core/src/index.ts
  ✓ packages/flow-geometry/src/index.ts
  ✓ FlowNodeType literals present (7)

check-contract-types OK
npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> smoke
> node scripts/embed-smoke.mjs

[1] fixtures
  ✓ form-leave: 5 fields
  ✓ flow-branch: 6 nodes / 6 edges
  ✓ fixtures/flow-linear.bpmn
  ✓ fixtures/flow-branch.bpmn
  ✓ fixtures/flow-countersign.bpmn
[2] embed export surface (static)
  ✓ required symbols present (11)
[3] playback frames
  ✓ ActionType keys: Pulse,EdgeFlow
  ✓ half frames=3 full frames=5
[4] contract catalogs loadable
  ✓ fields=33 nodeTypes=14

embed-smoke OK
npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> build:types
> tsc -b packages/form-schema/tsconfig.json packages/flow-schema/tsconfig.json packages/designer-core/tsconfig.json packages/flow-geometry/tsconfig.json

npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> accept:geometry
> node scripts/geometry-accept.mjs

{
  "total": 6,
  "passed": 6,
  "focusPass": true,
  "allPass": true
}
line5: PASS
line18: PASS
geometry-accept OK → docs/evidence/h3yun-vs-forge-ortho.svg
npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> build:app
> npm run build --prefix app

npm warn Unknown env config "devdir". This will stop working in the next major version of npm.

> forge-designer@0.0.1 build
> vite build

vite v7.3.8 building client environment for production...
transforming...
✓ 2881 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                     0.40 kB │ gzip:   0.29 kB
dist/assets/index-BGyJ5HvD.css     91.91 kB │ gzip:  16.30 kB
dist/assets/index-BEL45S0d.js   1,905.64 kB │ gzip: 519.75 kB

(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 4.21s

```

Command completed in 6409 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 115 (Function)
[tool_response]
<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="880" height="768" viewBox="0 0 880 768">
  <rect width="100%" height="100%" fill="#fff"/>
  <text x="16" y="752" font-size="12" fill="#646a73" font-family="PingFang SC,sans-serif">
    故障工单几何并排 · line5/line18 锚点 · PASS · all=PASS · 2026-11-19
... 49 lines not shown ...

### Turn 116 (Assistant)
[tool_request: CallDynamicTool]
- namespace: cursor
- toolName: TodoWrite
- arguments: {"merge":true,"todos":[{"id":"t2-ts","content":"createFormDesigner/FlowCanvas 等迁 TS","status":"completed"},{"id":"t3-cache","content":"边渲染 dirty cache (R2-5)","status":"completed"},{"id":"t4-shot","content":"并排截图验收文档/证据","status":"completed"}]}
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/scripts/check-contract-types.mjs
- pattern: designerExtras
[tool_request: Read]
- path: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/terminals/850127.txt
- offset: -15

### Turn 117 (Function)
[tool_response]
Successfully updated TODOs. Make sure to follow and update your TODO list as you make progress. Cancel and add new TODO tasks as needed when the user makes a correction or follow-up request.

Here are the latest contents of your todo list:
- **COMPLETED**: 补齐 contract fillSheet/join (id: t1-contract)
- **COMPLETED**: createFormDesigner/FlowCanvas 等迁 TS (id: t2-ts)
- **COMPLETED**: 边渲染 dirty cache (R2-5) (id: t3-cache)
- **COMPLETED**: 并排截图验收文档/证据 (id: t4-shot)

### Turn 118 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
No matches found
</workspace_result>

### Turn 119 (Function)
[tool_response]
... 132 lines not shown ...
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useEdgeRender.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/useEdgeRender.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/hitPortAt.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/hitPortAt.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/edgeHighlight.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/edgeHighlight.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:03 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/edgeHighlight.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/edgeHighlight.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/index.ts. Does the file exist?
11:26:06 PM [vite] (client) hmr update /src/designer/FormDesigner.vue, /src/designer/FieldInspector.vue, /src/flow/FlowDesigner.vue
11:26:06 PM [vite] (client) Pre-transform error: Failed to load url /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/useFormDesigner.js (resolved id: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/useFormDesigner.js) in /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/index.ts. Does the file exist?
   140|11:26:22 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:26:26 PM [vite] (client) hmr update /src/designer/FormDesigner.vue, /src/designer/FieldInspector.vue, /src/flow/FlowDesigner.vue
11:26:28 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:27:03 PM [vite] (client) hmr update /src/designer/FormDesigner.vue, /src/designer/FieldInspector.vue, /src/flow/FlowDesigner.vue
11:27:05 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue
11:27:13 PM [vite] (client) hmr update /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
11:27:13 PM [vite] (client) hmr update /src/flow/FlowDesigner.vue, /src/designer/FormDesigner.vue, /src/flow/inspector/EdgeInspector.vue, /@fs/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue


### Turn 120 (Assistant)
1–4 已按序收完，`pnpm quality` 全绿。

| # | 项 | 结果 |
|---|---|---|
| 1 | 契约 `fillSheet` / `join` | `check:contracts` 通过 |
| 2 | 状态机 / 画布迁 TS | `useFormDesigner.ts`、`useFlowDesigner.ts`、`canvas/*.ts` 等；生产构建 OK |
| 3 | 边 dirty cache R2-5 | `EdgeRenderCache` 已接入 `useCanvasInteraction` |
| 4 | 并排验收 | [`docs/21-并排截图验收.md`](forge-designer/docs/21-并排截图验收.md) + [`docs/evidence/h3yun-vs-forge-ortho.svg`](forge-designer/docs/evidence/h3yun-vs-forge-ortho.svg)；line5/line18 及全样本 6 边 **PASS** |

新增命令：`pnpm accept:geometry`（已并入 `quality`）。UI 同屏 PNG 清单在 docs/21 §2，需人工对着氚云勾选入库。

### Turn 121 (Human)
[image]
<image_files>
The following images were provided by the user and saved to disk for future use:
1. /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/assets/image-8f67b4f3-bf94-4bc2-9bc1-2f0fc7272910.png

These files can be read with tools, copied to other locations, or attached to subagents using the file_attachments parameter.
</image_files>
<timestamp>Thursday, Nov 19, 2026, 11:41 PM (UTC+8)</timestamp>
<user_query>
这种复杂的流程目前基于我们的流程设计器可以实现吗
</user_query>

### Turn 122 (Assistant)
对照图中拓扑和当前设计器能力，先看清图里有哪些结构，再逐项对照。
[tool_request: Read]
- path: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/assets/image-8f67b4f3-bf94-4bc2-9bc1-2f0fc7272910.png
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/14-流程设计器完整规范.md
- limit: 100
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17a-当前能力与实现状态.md
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/fixtures/flow-branch.model.json
- limit: 80

### Turn 123 (Function)
[tool_response]
Read image file: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/assets/image-8f67b4f3-bf94-4bc2-9bc1-2f0fc7272910.png

### Turn 124 (Function)
[tool_response]
# 流程设计器完整规范

对照源：`docs/12-流程设计器对照实录.md`。  
对齐进度：`docs/13-流程对齐清单.md`。  
本文描述 **当前 forge-designer 已落地行为**，不是氚云像素承诺书。

## 1. 画布

- SVG 自由画布；节点扁卡片（logo + 单行标题）
    10|- 连线：正交折线 + polygon 箭头；条件/else 边虚线 `5,3`
- 拖移吸附辅助线；多选 / 框选；对齐与等距工具
- 连接线工具态；端口方向写入 `startDirection` / `endDirection`
- 缩放平移：Ctrl+滚轮、空格/中键拖布

## 2. 模型

```json
{
  "processId": "string",
    20|  "name": "string",
  "settings": { /* 见 §5 */ },
  "nodes": [{ "id", "nodeType", "name", "x", "y", "config" }],
  "edges": [{ "id", "source", "target", "conditionType", "formula?", "isDefault?", "startDirection?", "endDirection?", "points?", "fixedPoint?" }]
}
```

样例：`fixtures/flow-branch.model.json`（故障工单）。工具栏「工单样例」→ `branchFlow()`；JSON 弹层支持编辑应用与下载。

### 2.1 节点类型
    30|
| nodeType | 氚云 ActivityType | 属性要点 |
|---|---|---|
| start | 0 | 名称 |
| end | 1 | 结束类型、提交按钮、通知发起人、操作权限 |
| join | 2 | 仅说明文案 |
| fillSheet | 3 | 经办人 + 权限 + 高级 |
| approver | 4 | 审批人 + 权限 + 高级（含流转规则四向） |
| subProcess | 9 | 选流程、发起人、DataMaps、Sync |
| carbonCopy | 25 | 抄送人 + 可见/打印/下载 + 通知 |
    40|
### 2.2 边 conditionType

- `always`：无条件
- `formula`：存编码公式（如 `{F0000032} == "一般"`）；属性区人读映射
- `else`：默认分支；**禁止**指向抄送节点

## 3. 参与者

入口：基础设置 chip 行 +「+」→「参与者设置」640px 弹层。
    50|
| Tab | 写入 |
|---|---|
| 部门 | `DEPT(id)` |
| 人员 | `u(id)` |
| 角色 | `ROLE(key)` |
| 人员部门控件 | `{FieldCode}` / `{Originator}` |
| 通过函数查找 | `MANAGER(...)` / `LEVELMANAGER(...,n)` / `SEARCHROLE({field},u(id))` |

编解码：`app/src/flow/participantExpr.js`。面板 chip 人读展示。
    60|
## 4. 节点高级

- 功能按钮开关；同意/不同意/退回/提交带齿轮 → CommentConfig（Text/Signature/Picture/Attachment · Active/Require）
- 多人顺序 parallel / sequential
- 流转规则弹层（审批：同意出口 + 不同意阈值 + 四向去向）
- 找不到人、消息通知、限时

操作权限表头：全选 | 可见 | 可写 | 必填 | 打印 | 下载（抄送无写/必填）。表尾「打印相关」：公司名称、审批意见、打印人、打印时间、二维码。

    70|## 5. 流程属性 settings

| 字段 | 含义 |
|---|---|
| syncDingTalkTodo | 同步钉钉待办 |
| allowSubmitterWithdraw | 允许发起人撤回 |
| autoApprovalMode | `none` / `adjacent`（重复审批人自动通过） |
| aiApprovalSuggest / OutputMode / Trigger | AI 审批建议（浅配置） |
| allowReuseSignature / allowUploadSignature | 手写签名 |

    80|另有 modelKey、category、description、formKey 等基础字段。

## 6. 子流程

- `schemaCode` / `calledElement`：目标流程
- 发起人：同参与者弹层
- `dataMaps[]`：`{ parentField, childField, direction: parentToChild|childToParent|both }`
- `sync`：结束后再进下一节点；`finishStartActivity`：发起后自动提交

## 7. 明确未对齐 / 暂缓
    90|
见 `docs/13`「仍差细节」：函数二级页细分、手势像素、AI 深配置。并排几何验收见 `docs/21`。


### Turn 125 (Function)
[tool_response]
# 17a · 当前能力与实现状态

> 绞杀完成后对照。细节仍以 `docs/11`、`docs/14`、`docs/16`、`docs/20` 为准。

## 表单设计器

| 能力 | 状态 | 主要落点 |
|---|---|---|
| 氚云同构外壳三栏 | ✅ | app `AppShell` / `WorkBench` / `SideTabs` |
    10|| 组件货架四分组 + 拖入 | ✅ | `@forge/form-plugins` `ComponentShelf` |
| 纸面设计/预览/设备宽 | ✅ | `FormCanvas` |
| 字段选中虚线框 + 角上复制删除 | ✅ | `CanvasField` |
| 一行多列 / 分组 / 标签页 / 子表 | ✅ | 布局 SFC 全在 form-plugins |
| 属性面板 | ✅ | form-plugins Inspectors + app 表单属性页装配 |
| 人员/部门选择器 | ✅ | app `widgets/*` → formRuntime |
| Schema 状态机 | ✅ | `createFormDesigner`（schema 由宿主注入） |

## 流程设计器

    20|| 能力 | 状态 | 主要落点 |
|---|---|---|
| 自由画布正交折线 | ✅ | `@forge/flow-geometry` + `FlowCanvas` |
| 端口拖线 / 端点 / 折段 | ✅ | `FlowCanvas`（flow-plugins） |
| 节点调色板 | ✅ | `NodeCatalog` |
| 节点/边/流程属性 | ✅ | flow-plugins Inspectors + app 装配 |
| 预览回放 | ✅ | `PlaybackBar` / `useFlowPlayback` |
| 自定义节点扩展 | ✅ | `NodePlugin` + `:plugins` |
| 流程状态机 | ✅ | `createFlowDesigner`（flowModel 由宿主注入） |

    30|## 包边界（T7）

app 仅保留：Designer 壳、embed、widgets、form schema / flowModel 契约、runtime provide、Inspector 装配页。

## 质量命令

```bash
pnpm check:contracts
pnpm smoke
pnpm build:types
    40|pnpm quality
```

## 已知后续（本轮已收）

1. ✅ `contract/flow-node-props.json` 含 `fillSheet` / `join`（`pnpm check:contracts`）
2. ✅ `createFormDesigner` / `createFlowDesigner` / `FlowCanvas` 交互与布局迁 TS（剩余 helpers/previews 仍 JS，非阻塞）
3. ✅ 边渲染 dirty cache（R2-5）：`EdgeRenderCache` keyed by edge+节点几何；平移不改 key
4. ✅ 并排几何验收：`docs/21` + `scripts/geometry-accept.mjs` → `docs/evidence/`

    50|## 仍可择机

- form/flow 剩余 helpers、Inspector 工厂、DnD 工具逐步迁 TS
- docs/21 §2 UI 同屏 PNG 入库（人工）


### Turn 126 (Function)
[tool_response]
{
  "processId": "Process_Ticket",
  "name": "故障处理工单",
  "settings": {
    "modelKey": "ticket_fault_flow",
    "category": "运维",
    "description": "故障报修 → 派单 → 处理 → 合格审查",
    "formKey": "ticket_fault",
    "formType": "dynamic",
    10|    "syncDingTalkTodo": true,
    "allowSubmitterWithdraw": false,
    "autoApprovalMode": "none",
    "allowReuseSignature": true,
    "allowUploadSignature": true,
    "aiApprovalSuggest": false
  },
  "nodes": [
    {
      "id": "S",
    20|      "nodeType": "start",
      "name": "开始",
      "x": 200,
      "y": 70,
      "width": 122,
      "height": 42,
      "config": {}
    },
    {
      "id": "A_fill",
    30|      "nodeType": "fillSheet",
      "name": "填写工单信息",
      "x": 200,
      "y": 191,
      "width": 122,
      "height": 42,
      "config": {
        "participantMode": "originator",
        "assignee": "{Originator}",
        "assigneeSource": "{Originator}"
    40|      }
    },
    {
      "id": "A_dispatch",
      "nodeType": "fillSheet",
      "name": "站长派单",
      "x": 200,
      "y": 290,
      "width": 122,
      "height": 42,
    50|      "config": {
        "participantMode": "role",
        "taskType": "candidateGroups",
        "candidateGroups": ["dept_manager"],
        "assigneeSource": "ROLE(dept_manager)",
        "assignee": "ROLE(dept_manager)"
      }
    },
    {
      "id": "A_handle",
    60|      "nodeType": "fillSheet",
      "name": "维护人员故障处理",
      "x": 175.5,
      "y": 410.5,
      "width": 171,
      "height": 47,
      "config": {
        "participantMode": "formField",
        "formParticipantField": "F0000028",
        "assignee": "{F0000028}",
    70|        "assigneeSource": "{F0000028}"
      }
    },
    {
      "id": "A_review",
      "nodeType": "approver",
      "name": "故障处理合格审查",
      "x": 169,
      "y": 531.5,
      "width": 184,
    80|      "height": 43,
... 99 lines not shown ...

### Turn 127 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/16-流程实例查看与回放.md
- limit: 80
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins
- pattern: self.?loop|source.*target|instanceStatus|nodeStatus|multiInstance|转办|退回
- glob: *.{ts,js,vue,md}
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/src/canvas
- pattern: canNodeBeSource|self|same.*node|source === target

### Turn 128 (Function)
[tool_response]
# 流程实例查看与路径回放（氚云对照）

> 样本：调度中心台账业务详情 → **流程详情** 抽屉（非流程设计器）。  
> 记录日期：2026-11-19。  
> 源码锚点：`workflow-designer.10ffab3b.js`（运行时图复用同一套 SVG 画布能力）+ 页面 `curr-workflow-detail`。

---

## 0. 定位
    10|
| 能力 | 归属 |
|---|---|
| 流程设计（拖节点/连线） | 设计器 |
| **流程状态图 + 流程回放** | **运行态查看**（业务表单/流程详情） |

Forge 设计器当前不做回放；本文登记运行态查看器应对齐的能力面，供后续 `forge` 流程实例图落地。

---

    20|## 1. 入口与壳

- 业务对象详情 → **流程日志** / **流程详情**
- 抽屉：`curr-workflow-detail`
- 标题区：**流程状态** + 右上 **流程回放**（`header__btn` / 旧版 `#btnReplay`）
- 画布：与设计器同构的 `svg.workspace_svg` + `.activity_instance`
- 下方：**日志**表（序号 / 节点名称 / 接收时间 / 完成时间 / 处理时长 / 参与者 / 操作）
- 图例语义（UI）：已流转节点 / 处理中节点 / 未流转节点

---
    30|
## 2. 静态状态着色（回放前）

按 `WorkflowInstance.Tokens` + 异常活动码给节点加 class：

| Class | 含义 |
|---|---|
| `ActivityFinished` | 已流转（完成） |
| `ActivityWorking` + `ActivityBreathe` | 处理中（呼吸动画） |
| `ActivityException` | 异常 |
    40|| （无上述） | 未流转 |

本样本可见：开始 / 发起节点 / 石河子 / 审批节点 / 结束 → `ActivityFinished`；其余地市并行节点未流转。

---

## 3. 回放机制（深研）

### 3.1 数据：从 Token 展开为动作帧

    50|`InitStage`：

1. 遍历 `WorkflowInstance.Tokens`
2. 对 Running / Finished /（Dropped 且有 CanceledTime）各生成动作：
   - **Active**（创建时间）
   - **Finish**（完成时间）或 **Cancel**（取消时间）
3. 按 `ActionTime` → `TokenId` → `ActionType` 排序
4. 若有异常活动码，追加 **Exception** 帧
5. 每个活动 DOM 内插入覆盖层：`.Stage`（落盘底色）+ `.Dancer`（动画层）

    60|`ActionType`：`Active=1, Finish=2, Cancel=3, Exception=4`

### 3.2 播放控制

| API | 行为 |
|---|---|
| `StartPlay` | 去掉 Working 呼吸；显示 Stage/Dancer；`PlayFlag=Playing`；播下一帧 |
| `PausePlay` | `PlayFlag=Pause` |
| `EndPlay` | 结束并重置帧下标；隐藏 Stage/Dancer |
| `PlayNextFrame` | 逐帧推进；结束时恢复 Working 呼吸、清覆盖层 |
    70|
### 3.3 单帧动画（路径感）

`Action.prototype.Play`：

- 找活动上的 `.Dancer`，按类型设底色后 **`animate({ height: "100%" })`**（自下而上/覆盖增高）
- **Controler**（当前帧主导）动画完成后回调 `PlayNextFrame`（串行推进）
- 同帧其它动作并行 animate，不抢回调

`SaveStage`：把当前动作颜色写到 `.Stage`，并清掉 `.Dancer` 内联样式 → 已播过的节点留下「已走过」底色。
    80|
... 36 lines not shown ...

### Turn 129 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/flow-plugins/src/useFlowDesigner.ts
  348:      cursor = model.edges.find(item => item.source === cursor)?.target || ''
  351:    model.edges = model.edges.filter(item => item.id !== edge.id && !branchIds.has(item.source) && !branchIds.has(item.target))
  395:          cursor = model.edges.find(item => item.source === cursor)?.target || ''
  399:      model.edges = model.edges.filter(edge => edge.source !== id && edge.target !== id && !branchIds.has(edge.source) && !branchIds.has(edge.target))
  408:          if (inc.source === out.target)
  421:      model.edges = model.edges.filter(edge => edge.source !== id && edge.target !== id)
  423:        if (!nodeById(model, b.source) || !nodeById(model, b.target))
  425:        if (model.edges.some(edge => edge.source === b.source && edge.target === b.target))
  441:        model.edges.push(createEdge(b.source, b.target, extra))
  587:  function connectNodes(source, target, options = {}) {
  588:    if (!source || !target || source === target)
  602:    const existing = model.edges.find(edge => edge.source === source && edge.target === target)
  616:    const edge = createEdge(source, target, {
  677:      .filter(edge => ids.includes(edge.source) && ids.includes(edge.target))
  745:        && model.edges.some(e => e.id !== edgeId && e.source === nodeId && e.target === edge.target))
  764:        && model.edges.some(e => e.id !== edgeId && e.source === edge.source && e.target === nodeId))
  787:      if (idSet.has(edge.source) && idSet.has(edge.target)) {
  791:      else if (idSet.has(edge.source) || idSet.has(edge.target)) {
  839:        if (idSet.has(edge.source) || idSet.has(edge.target)) {

forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.ts
  447:    .filter(edge => ids.includes(edge.source) && ids.includes(edge.target))

forge-designer/packages/flow-plugins/src/canvas/edgeHighlight.ts
  5:  edge: { id: string, source: string, target: string },
  16:  return ids.length > 1 && ids.includes(edge.source) && ids.includes(edge.target)

forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue
  62:const playStatus = computed(() => flow?.playback?.nodeStatus?.[props.node?.id] || 'idle')

forge-designer/packages/flow-plugins/src/flowGraph.js
  37:export function edgeBetween(model, source, target) {
  38:  return model.edges.find(edge => edge.source === source && edge.target === target) || null

forge-designer/packages/flow-plugins/src/playback/useFlowPlayback.js
  20:    nodeStatus: {},
  56:    const nodeStatus = {}
  58:      nodeStatus[id] = 'pending'
  60:      nodeStatus[id] = 'finished'
  61:    playback.nodeStatus = nodeStatus
  90:    playback.nodeStatus = {
  91:      ...playback.nodeStatus,
  132:      playback.nodeStatus = {
  133:        ...playback.nodeStatus,
  274:        playback.nodeStatus = {}

forge-designer/packages/flow-plugins/src/playback/buildDemoFrames.test.js
  11:    { id: 'e1', source: 'S', target: 'A' },
  12:    { id: 'e2', source: 'A', target: 'B' },
  13:    { id: 'e3', source: 'B', target: 'E' },

forge-designer/packages/flow-plugins/src/playback/buildDemoFrames.js
  80:          .filter(e => executedSet.has(e.source) && executedSet.has(e.target))
  87:      edges.filter(e => executedSet.has(e.source) && executedSet.has(e.target)).map(e => e.id),

forge-designer/packages/flow-plugins/src/forms/ApproverCountersignForm.vue
  12:        v-model:value="flow.selected.config.multiInstanceType"
  20:    <template v-if="flow.selected.config.multiInstanceType !== 'none'">

forge-designer/packages/flow-plugins/src/forms/ApproverAdvancedForm.vue
  24:    ? [['save', '暂存'], ['submit', '提交'], ['forward', '转交'], ['reject', '退回'], ['print', '打印']]
  25:    : [['agree', '同意'], ['disagree', '不同意'], ['forward', '转交'], ['save', '暂存'], ['addSign', '加签'], ['reject', '退回'], ['print', '打印']]
</workspace_result>

### Turn 130 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.ts
  25:import { canNodeBeSource, canNodeBeTarget } from './nodePortRules'
  137:    if (!canNodeBeSource(node, registry) || dock.nodeId === edge.target)
  292:  if (!canNodeBeSource(node, registry))
  758:        (endpointDrag.which === 'start' && (!canNodeBeSource(node, registry) || dock.nodeId === edge.target))

forge-designer/packages/flow-plugins/src/canvas/nodePortRules.ts
  18:export function canNodeBeSource(node: NodeLike, registry?: RegistryLike): boolean {
</workspace_result>

### Turn 131 (Assistant)
**拓扑能画出来，但还不是「图里这种成品」一比一。**

图里是典型的**自由画布审批流**（多出口、退回回路、旁支、合流），不是钉钉那种只能往下加节点的树。Forge 流程设计器正是这个模型，所以**主干结构可以搭**；图中若干表现层和个别连线语义还差一截。

### 现在就能覆盖的

| 图里的结构 | Forge 现状 |
|---|---|
| 自由摆点（横主轴 + 上下旁支） | ✅ SVG 自由画布 |
| 正交折线、多段拐弯 | ✅ `RecalculatePoints` + 可拖折点 |
| 一节点多出边 / 多入边合流 | ✅ 边是一等公民 |
| 退回回路（销假→准假、归档→销假） | ✅ 任意 `source→target` |
| 条件边文案（退回等） | ✅ 边 `label` / 条件公式 |
| 审批 / 经办 / 开始结束 | ✅ `approver` / `fillSheet` / `start` / `end` |
| 多人/会签配置 | ✅ 属性里有 `multiInstanceType`（画布上不一定画三条竖线） |

按「申请人 → 部门 → 财务/人资旁支 → 区公司支线 → 准假/销假 → 归档」这种复杂度，用现有设计器**手工摆出来是可行的**。

### 目前做不到或只做了一半的

1. **自环「转办」**（部门核批指回自己）  
   `connectNodes` 里显式拒绝 `source === target`，自环连不上。业务上「转办」更常见是**节点动作**，不必画成自环边；若必须画环，要改连线约束 + 几何。

2. **这张图更像运行态状态图，不是纯设计态**  
   绿框、图例（已办/在办/未办）属于**实例着色**。设计器有演示回放骨架，完整「流程详情状态图」在 `docs/16` 里登记为后续运行态能力，**还不能当成现成的实例查看器**。

3. **视觉同构未对齐**  
   圆角黄底矩形、开始/结束空心圆、边上小字标签排版、会签三条竖线标记——Forge 当前是氚云扁卡片风格，不是这张图的皮肤。

4. **自动排版**  
   没有「导入就自动摆成图里这种网格」；复杂旁支要靠人拖，或以后加布局算法。

### 结论

- **当设计器画审批拓扑**：可以，这类复杂度在能力范围内。  
- **当运行态同款绿框状态图 / 自环转办 / 像素级皮肤**：还不行，要补实例着色、自环策略和皮肤。

若目标是「业务上能配出这条请假/销假流」，优先用现有节点+退回边搭；「转办」放审批节点动作，不必硬画自环。若目标是「页面看起来就像这张图」，需要单独做运行态皮肤与状态着色。

### Turn 132 (Human)
[image]
<image_files>
The following images were provided by the user and saved to disk for future use:
1. /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/assets/image-8e0d3ea0-2176-4933-b569-ca3e286413db.png

These files can be read with tools, copied to other locations, or attached to subagents using the file_attachments parameter.
</image_files>
<timestamp>Thursday, Nov 19, 2026, 11:46 PM (UTC+8)</timestamp>
<user_query>
我不是需要他的样式，是需要实现和他一样的流程流转能力，还有这种的，两个节点之间有一个双向的箭头这是什么意思，流程怎么流转
</user_query>

### Turn 133 (Assistant)
先看清这张图的双向箭头语义，再对照 Forge/氚云里对应的流转能力。
[tool_request: Read]
- path: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/assets/image-8e0d3ea0-2176-4933-b569-ca3e286413db.png
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs
- pattern: 征询|加签|转办|退回|回退|传阅|会签|双向|Consultation|forward|addSign|reject|bounce
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/12-流程设计器对照实录.md
- pattern: 流转规则|不同意|退回|加签|转交|出口

### Turn 134 (Function)
[tool_response]
Read image file: /Users/lvpb/.cursor/projects/Users-lvpb-Space-AISpace-Forge-Lowode-forge-admin/assets/image-8e0d3ea0-2176-4933-b569-ca3e286413db.png

### Turn 135 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/docs/14-流程设计器完整规范.md
  63:- 功能按钮开关；同意/不同意/退回/提交带齿轮 → CommentConfig（Text/Signature/Picture/Attachment · Active/Require）

forge-designer/docs/13-流程对齐清单.md
  36:- [x] 功能按钮齿轮：同意/不同意/退回/提交 → CommentConfig（Text/Signature/Picture/Attachment · Active/Require）
  52:| 子流程数据映射 | 父↔子映射弹层（方向：父→子 / 子→父 / 双向） | 与氚云 DataMaps 字段名/UI 未逐像素对照 |

forge-designer/docs/02-流程节点契约.md
  13:| fillSheet | 经办节点 | UserTask（FillSheet） | 与审批共用任务配置；默认参与人发起人；操作 save/submit/forward/print |
  24:- 会签：不会签、并行会签、顺序会签。完成条件为全部通过、任一通过、通过比例。
  26:- 操作权限：通过、驳回、退回发起人修改、转办、终止、强制签名、审批意见必填。节点上不再单独展示 allowReturn，指定节点驳回由流程级 `allowMultiReturn` 控制。
  48:- `fixtures/flow-countersign.bpmn`：并行会签，collection=`${countersignUserList}`，完成比例 0.6

forge-designer/docs/17-设计器组件化架构方案.md
  211:4. 回放：保持 rAF + `pointAtPolylineRatio`（已验证），勿回退 SMIL

forge-designer/docs/18-扩展指南.md
  75:| 节点货架 | `NodeCatalog` → `registry.listNodes()`（无 Registry 时回退 `NODE_MENU`） |
  95:- 放置默认偏严：未声明 `placement` 时回退硬编码禁入集合（`sortablePresets`）。

forge-designer/docs/19-T2c-T3代码评审.md
  22:| NodeCatalog | `listNodes()` 优先，回退 `NODE_MENU` | ✅ |
  34:| `FieldPreview` 巨型 switch | ✅ 已清空为回退；类型映射在 `builtinFieldPlugins.SPLIT_PREVIEWS` |

forge-designer/docs/12-流程设计器对照实录.md
  57:| 抄送节点 | 传阅 | 25 | Circulate |
  281:| 功能按钮 | 暂存、提交、转交、退回(关)、打印；每项可配齿轮（退回含审批意见 CommentConfig） |
  288:功能按钮 Code 枚举（经办模板）：`Save` 暂存、`Submit` 提交、`Forward` 转交、`ForBack` 退回、`Print` 打印。
  299:| 功能按钮 | 同意、不同意、转交、暂存、加签(关)、退回(关)、打印 |
  306:功能按钮 Code：`Submit` 同意、`Reject` 不同意、`Forward`、`Save`、`Revise` 加签、`ForBack`、`Print`。

forge-designer/docs/04-氚云对照实录.md
  135:| 25 | 抄送节点（传阅） |
  180:经办节点：暂存、提交、转交（开）；退回（关）；打印（开）。另有 Retrieve、ViewInstanceState 等权限位。
  182:审批节点：同意、不同意、转交、暂存、打印（开）；加签、退回（关）。不同意出口 `DisapproveExitType=2` 指回 `Activity10`。

forge-designer/docs/11-表单设计器完整规范.md
  1011:- 删除：回退选中到父或前一项或首项

forge-designer/docs/00-准备范围与验收.md
  25:| `fixtures/flow-linear.bpmn` | 开始 → 审批（指定审批人、允许退回）→ 结束 |
  28:| `fixtures/flow-countersign.bpmn` | 并行会签，通过比例 60% |

forge-designer/docs/03-流程设置契约.md
  16:- 允许多级退回，默认关
</workspace_result>

### Turn 136 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/docs/12-流程设计器对照实录.md
  67:- 单独工具项：进入手动连线态（点出口再点入口）
  281:| 功能按钮 | 暂存、提交、转交、退回(关)、打印；每项可配齿轮（退回含审批意见 CommentConfig） |
  283:| 节点流转规则 | 「所有人提交时进入下一节点」+ **修改规则** |
  288:功能按钮 Code 枚举（经办模板）：`Save` 暂存、`Submit` 提交、`Forward` 转交、`ForBack` 退回、`Print` 打印。
  299:| 功能按钮 | 同意、不同意、转交、暂存、加签(关)、退回(关)、打印 |
  301:| 节点流转规则 | 「所有人同意时进入下一节点，有1人不同意时驳回到前一个经办节点」+ 修改规则 |
  306:功能按钮 Code：`Submit` 同意、`Reject` 不同意、`Forward`、`Save`、`Revise` 加签、`ForBack`、`Print`。
  307:同意/不同意带 `CommentConfig.Items`：Text 审批意见、Signature 签名、Picture 图片、Attachment 附件（Active/Require）。
  311:#### 6.4.1 「节点流转规则」弹层（审批 · 修改规则 · 补测闭合）
  313:- 容器：`.activityrule-container`；Modal 宽约 **420px**；标题「节点流转规则」
  319:| 同意出口 | 按百分比 \| 按人数 | 样本 `100` | 同意时进入下一节点 |
  320:| 不同意阈值 | 按百分比 \| 按人数 | 样本 `1` | 不同意时 |
  321:| 不同意去向 | （见下） | — | 整行宽下拉 |
  324:- **不同意去向**下拉四项（UI 原文）：
  329:- 属性区摘要文案示例：「所有人同意时进入下一节点，有1人不同意时驳回到前一个经办节点」
  331:> 经办节点「修改规则」同意侧为「提交进入下一节点」语义（无不同意出口行）；实现时按 `IsApproveActivity` 分叉。
  358:  - 数据流转规则（`DataMaps` / 设置规则）— tip：父↔子字段相互填充
  405:已闭合：参与者弹层五 Tab、条件公式编辑器、审批修改规则四向不同意出口、汇合/抄送/子流程属性页骨架。
</workspace_result>

### Turn 137 (Assistant)
双向箭头**不是装饰**，表示「出去征求意见，办完必须回到原点」，不是主路径上的下一步。

### 这张图怎么读

主路径（单向，真正往前走）：

```
开始 → 用印申请 → 部门领导核准 → 印章管理员 → 申请人归档 → 结束
```

`印章管理员` 周围那些 **↔** 连到：

- 分管副总 / 办公室主任 / 总经理 / 法律部 / 党委副书记 / 会签  

语义是：**印章管理员仍是枢纽**。他可以把单子甩到某个意见节点；对方同意/办完后，**token 回到印章管理员**，由他再决定：

- 再征询别人，或  
- 走主路径去「申请人归档」

所以旁支节点**一般没有独立「往下一站前进」的出口**，出口就是回枢纽。

### 和普通箭头的差别

| | 普通 `A → B` | 双向 `A ↔ B` |
|---|---|---|
| 办完 B 后 | 继续往后（或按条件分支） | **回到 A** |
| 角色 | 主链上下一环 | 枢纽的「征求意见 / 会签旁路」 |
| 可多次 | 通常一次过站 | 枢纽可反复派出去再收回 |

实现上引擎里通常是 **两条有向边**（`管理员→副总` + `副总→管理员`），图画成一根双箭头；不是 BPMN 里真有一种「双向边类型」。

### 运行时大概怎么转

1. 主链走到 **印章管理员**，他待办打开。  
2. 他选「送分管副总意见」→ 副总待办；管理员侧是否挂起取决于产品（有的挂起，有的仍可继续派）。  
3. 副总提交 → **回到印章管理员**。  
4. 可再派法律部、会签等，同样「出去再回来」。  
5. 意见收齐后，管理员提交 → **申请人归档 → 结束**。

绿框是实例状态（已办），和箭头方向无关。

### 和 Forge 能力的关系（只谈流转，不谈皮肤）

- **主链 + 退回回路 + 条件多出口**：设计器模型本来就能表达（有向边）。  
- **这种枢纽征询**：用 **一对往返边**（或「出去边 + 对方唯一出口指回枢纽」）就能配出同样流转；不必先有「双向边」控件。  
- Forge/氚云里还有 **转交 / 加签** 等**节点动作**（不一定画成旁支节点）。图里这种是把征询画成**显式节点 + 回边**，语义更清晰、可审计。  
- 设计器目前 `connectNodes` 禁自环，但 **A↔B（两个不同节点）完全允许**；缺的是引擎侧「征询完成强制回源」的约定是否写成一等能力，而不是画布画不出来。

一句话：**双向箭头 = 征询/旁路，办完回枢纽；主路径仍是那条单向链。** 要「一样的流转能力」，按「枢纽 + 往返边（或加签/征询动作）」建模即可，不需要先抄它的样式。

### Turn 138 (Human)
<timestamp>Thursday, Nov 19, 2026, 11:48 PM (UTC+8)</timestamp>
<user_query>
那意思就是使用我们的流程设计也能够覆盖他的流程流转的功能
</user_query>

### Turn 139 (Assistant)
对，**按「流转拓扑」来说可以覆盖**。

- 主链前进、多出口、退回回路、枢纽 ↔ 旁支（两条有向边）——设计器都能配。  
- 会签用审批节点的多人/会签配置即可。  
- 「转办/征询」既可画成往返边，也可做成节点动作（产品选型），不挡这类业务。

需要分清的一点：设计器负责**把图画对、模型表达对**；真正「出去必回枢纽、不同意驳回哪」要靠**运行引擎按边/动作执行**。模型面够用；若引擎还没把「征询回源」做成一等语义，要在引擎侧补规则，不是设计器画不出来。

### Turn 140 (Human)
<timestamp>Thursday, Nov 19, 2026, 11:49 PM (UTC+8)</timestamp>
<user_query>
流程引擎使用 flowable配合我们的流程设计器能实现以上的两种流程流转吗
</user_query>

### Turn 141 (Assistant)
结合 Flowable 能力与当前设计器模型，核对这两种流转能否落地。
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs
- pattern: Flowable|退回|驳回|加签|转办|sequenceFlow|exclusiveGateway|multiInstance
- glob: *.md
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-research
- pattern: Flowable|征询|退回|加签|UserTask
- glob: *40*
[tool_request: Glob]
- glob_pattern: **/forge-flow*/**/*Converter*

### Turn 142 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/docs/14-流程设计器完整规范.md
  63:- 功能按钮开关；同意/不同意/退回/提交带齿轮 → CommentConfig（Text/Signature/Picture/Attachment · Active/Require）

forge-designer/docs/13-流程对齐清单.md
  36:- [x] 功能按钮齿轮：同意/不同意/退回/提交 → CommentConfig（Text/Signature/Picture/Attachment · Active/Require）

forge-designer/docs/02-流程节点契约.md
  26:- 操作权限：通过、驳回、退回发起人修改、转办、终止、强制签名、审批意见必填。节点上不再单独展示 allowReturn，指定节点驳回由流程级 `allowMultiReturn` 控制。

forge-designer/docs/12-流程设计器对照实录.md
  281:| 功能按钮 | 暂存、提交、转交、退回(关)、打印；每项可配齿轮（退回含审批意见 CommentConfig） |
  286:| 经办限时 | 不限时 / 自定义时间；超时：自动提交 / 提醒 / 驳回上一节点 / 驳回发起节点 |
  288:功能按钮 Code 枚举（经办模板）：`Save` 暂存、`Submit` 提交、`Forward` 转交、`ForBack` 退回、`Print` 打印。
  299:| 功能按钮 | 同意、不同意、转交、暂存、加签(关)、退回(关)、打印 |
  301:| 节点流转规则 | 「所有人同意时进入下一节点，有1人不同意时驳回到前一个经办节点」+ 修改规则 |
  306:功能按钮 Code：`Submit` 同意、`Reject` 不同意、`Forward`、`Save`、`Revise` 加签、`ForBack`、`Print`。
  325:  1. 驳回到第一个经办节点
  326:  2. 驳回到前一个经办节点 ← 样本选中，对应 `DisapproveExitType=1`
  327:  3. 驳回到指定节点（配合 `DisapproveExitActivityCode`）
  329:- 属性区摘要文案示例：「所有人同意时进入下一节点，有1人不同意时驳回到前一个经办节点」

forge-designer/docs/04-氚云对照实录.md
  174:- 超时处理：超时自动提交 / 超时自动提醒 / 驳回上一节点 / 驳回发起节点
  180:经办节点：暂存、提交、转交（开）；退回（关）；打印（开）。另有 Retrieve、ViewInstanceState 等权限位。
  182:审批节点：同意、不同意、转交、暂存、打印（开）；加签、退回（关）。不同意出口 `DisapproveExitType=2` 指回 `Activity10`。

forge-designer/docs/11-表单设计器完整规范.md
  45:- 对齐对象：现网 `ForgeFormDesigner` + `AiForm` schema（**不是** form-create）；流程对齐钉钉式中间模型再落到 Flowable（**不是** bpmn-js 主交互）。

forge-designer/docs/00-准备范围与验收.md
  9:流程对齐现网钉钉式 `DingFlowDesigner` 的 JSON，再落到 Flowable BPMN。`bpmn-js` 不是主交互。
  25:| `fixtures/flow-linear.bpmn` | 开始 → 审批（指定审批人、允许退回）→ 结束 |

forge-designer/docs/03-流程设置契约.md
  16:- 允许多级退回，默认关
  17:- 驳回策略，默认 `TO_INITIATOR_MODIFY`
</workspace_result>

### Turn 143 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
/Users/lvpb/Space/AISpace/Forge-Lowode/forge-research/40-flow模块选型裁决.html
  6:<title>40 · flow 模块选型裁决——Flowable 8.0.0 单引擎</title>
  83:<script id="md-source" type="text/markdown"># 40 · flow 模块选型裁决——Flowable 8.0.0 单引擎
  86:> 材料链：两轮选型评审（warm-flow vs Flowable 8.0.0 vs 自研三候选矩阵）+ forge flow 插件精读（00a/01 号）+ 02 号 §九流程基线（07 号）+ 35 号 Aviator 桥 C 方案 + Maven Central 版本线核实 + warm-flow 官网/Gitee v1.8.9 全量实证
  87:> 状态：**裁决冻结（2026-11-14）——Flowable 8.0.0 单引擎，坐标待 flow 契约设计批 0 落 BOM**
  93:**Flowable 8.0.0 作为 flow 业务模块的唯一流程引擎。**
  110:3. **业界无框架级先例**——Spring 生态无官方 workflow starter；Flowable/Camunda/warm-flow 全是独立引擎库；RuoYi/Yudao/jeecg 的 flow 全部是业务模块形态；forge 实证同向（flow 是最重业务插件，且被列为 A2 独立化讨论项）；
  111:4. **变更节奏冲突**——框架 API 已 1.0.0 冻结，审批规则是业务侧变化最频繁域（会签比例/加签规则/驳回策略/撤回窗口），锁进框架版本节奏等于每次审批规则调整都发框架版本；
  122:基于 forge 精读 + 双引擎官网实证（2026-11-14），初评结论"建议 warm-flow 为主引擎，Flowable 登记为演进路线"（完整矩阵见第四节归档）。
  124:初评三大论据：① forge 三投影表是 Flowable 阻抗失配铁证（01 号"投影表 JOIN 是性能生命线"）；② 钉钉风设计器 warm-flow 原生、Flowable 需自建两层；③ 技术栈一等对齐（官方 sb4-starter 直击 SB4+MP 组合，dromara 与 hutool 同门）。
  126:### 3.2 用户裁决：单引擎 + Flowable
  128:驳回"warm-flow 为主 + Flowable 演进登记"的复合方案——单引擎原则，倾向 Flowable。
  132:**实证修正一：SB4 兼容性疑虑消除**。初评时 Flowable 的 SB4 支持标注"新版待核实"——现核实完毕：**Flowable 8.0.0 本身就是 Spring Framework 7 + Boot 4 + Jackson 3 基线**（GitHub releases 官方说明 + 8.0.0 发布解读多信源交叉；Central metadata 确认 8.0.0 为最新发布版）。这不是给老版本的兼容补丁，而是为 SB4 全新生写的版本线。**warm-flow 的 sb4-starter 加分项就此抹平**——两候选同为 SB4 原生。
  140:| **1C 决策**（02 号） | 设计为主原则——领域模型以旧平台设计为主；旧平台流程内核就是 Flowable | 违反已冻结基线原则 |
  141:| **07 号流程基线**（02 号 §九） | 12 种节点 / 11 动作全集 / BpmnModelCompiler / 启动校验五条 / 租户路由 / 部署互斥——全部按 Flowable 语义写就 | 基线整体重写 |
  142:| **35 号 Aviator 桥 C 方案** | 730 行按 Flowable ExpressionManager 公开扩展点设计（已反编译实证非 hack，JUEL→Aviator 翻译层） | 桥整体重设计 |
  145:**warm-flow 免投影层论点的折价分析**（初评最重论据的再审视）：投影层是一次性成本且方案现成（forge 直接复制）；而 07 号要求的简化设计器 + BpmnModelCompiler **反正要自研**（12 节点是自研设计语义，不是任何引擎的现成能力）——warm-flow 在这条线上省不掉多少自建成本。加上四份存量资产，总账翻向 Flowable。
  149:| 维度 | **Flowable 8.0.0**（✅ 选定） | warm-flow v1.8.9（对比归档） | 自研状态机（排除） |
  153:| 中国式审批动作（会签/或签/加签/委派/转办/退回/撤销/拿回/任意跳转/终止） | 可实现（多实例 + 监听器拼装，语义矩阵归契约设计） | 全部原生（票签/加减签） | 全部自建 |
  169:| 3 | ~~jackson2 残留~~ **已勘误（2026-11-16 用户纠错+实证）**：Flowable 8.0.0 原生默认 Jackson 3（`FlowableProperties.variableJsonMapper` 缺省 `"jackson"`；jackson2 为 opt-in 且 deprecated for removal）。原判系误读旧平台配置——forge-flow-server 的 `variable-json-mapper: jackson2` 是旧平台全局锁 Jackson 2 的自身选择，非引擎限制 | 无兼容层需求：framework Jackson 3 原生线与 Flowable 8 默认完全同向；web `legacyJackson2ObjectMapper` 兼容层无 Flowable 消费面（勘误记录：.temp/40号jackson2勘误记录.md） |
  171:| 5 | 35 号桥三遗留风险（等号语义微差/Bean 属性链预展平/Flowable 版本升级适配） | 35 号已登记归 flow；桥接层单文件隔离 |
  172:| 6 | SB 4.1.2 ↔ Flowable 8.0.0（SB4.0 基线）兼容实测 | minor 兼容预期风险低——验证清单第一项（第九节） |
  176:- **引擎**：Flowable 8.0.0（`org.flowable:flowable-spring-boot-starter-process` 及配套模块——具体坐标集合归 flow 契约设计批 0 裁决）
  178:- **升级策略**：只沿 Flowable 主版本线（8.x → 未来 9.x 评估），升级窗口必做 jackson/依赖基线核验
  185:4. **若出现引擎无法覆盖的新需求**：优先在 flow 业务模块内扩展（监听器/委托/投影层），其次评估 Flowable 版本升级——引入新引擎不在选项内（除非单独立项推翻本档，需明示裁决）
  196:- Q4 会签/或签/加签语义矩阵（Flowable 多实例配置 + 监听器拼装——用户核心诉求"审批，会签，或签，加签"逐条落语义）
  205:1. SB 4.1.2 + Flowable 8.0.0 空工程试编译（依赖冲突扫描）
  219:| Flowable 8.0.0 发布说明 | GitHub releases + 8.0.0 发布解读（多信源交叉） | Spring Framework 7 + Boot 4 + Jackson 3；明确不再支持 SB3 |
  222:| forge flow 精读 | 00a / 01 号 | Flowable 8.0.0 + 27 实体 + sys_flow_* 23 张自建表 + 三投影表五表 JOIN（"性能生命线"） |

/Users/lvpb/Space/AISpace/Forge-Lowode/forge-research/40-flow模块选型裁决.md
  1:# 40 · flow 模块选型裁决——Flowable 8.0.0 单引擎
  4:> 材料链：两轮选型评审（warm-flow vs Flowable 8.0.0 vs 自研三候选矩阵）+ forge flow 插件精读（00a/01 号）+ 02 号 §九流程基线（07 号）+ 35 号 Aviator 桥 C 方案 + Maven Central 版本线核实 + warm-flow 官网/Gitee v1.8.9 全量实证
  5:> 状态：**裁决冻结（2026-11-14）——Flowable 8.0.0 单引擎，坐标待 flow 契约设计批 0 落 BOM**
  11:**Flowable 8.0.0 作为 flow 业务模块的唯一流程引擎。**
  28:3. **业界无框架级先例**——Spring 生态无官方 workflow starter；Flowable/Camunda/warm-flow 全是独立引擎库；RuoYi/Yudao/jeecg 的 flow 全部是业务模块形态；forge 实证同向（flow 是最重业务插件，且被列为 A2 独立化讨论项）；
  29:4. **变更节奏冲突**——框架 API 已 1.0.0 冻结，审批规则是业务侧变化最频繁域（会签比例/加签规则/驳回策略/撤回窗口），锁进框架版本节奏等于每次审批规则调整都发框架版本；
  40:基于 forge 精读 + 双引擎官网实证（2026-11-14），初评结论"建议 warm-flow 为主引擎，Flowable 登记为演进路线"（完整矩阵见第四节归档）。
  42:初评三大论据：① forge 三投影表是 Flowable 阻抗失配铁证（01 号"投影表 JOIN 是性能生命线"）；② 钉钉风设计器 warm-flow 原生、Flowable 需自建两层；③ 技术栈一等对齐（官方 sb4-starter 直击 SB4+MP 组合，dromara 与 hutool 同门）。
  44:### 3.2 用户裁决：单引擎 + Flowable
  46:驳回"warm-flow 为主 + Flowable 演进登记"的复合方案——单引擎原则，倾向 Flowable。
  50:**实证修正一：SB4 兼容性疑虑消除**。初评时 Flowable 的 SB4 支持标注"新版待核实"——现核实完毕：**Flowable 8.0.0 本身就是 Spring Framework 7 + Boot 4 + Jackson 3 基线**（GitHub releases 官方说明 + 8.0.0 发布解读多信源交叉；Central metadata 确认 8.0.0 为最新发布版）。这不是给老版本的兼容补丁，而是为 SB4 全新生写的版本线。**warm-flow 的 sb4-starter 加分项就此抹平**——两候选同为 SB4 原生。
  58:| **1C 决策**（02 号） | 设计为主原则——领域模型以旧平台设计为主；旧平台流程内核就是 Flowable | 违反已冻结基线原则 |
  59:| **07 号流程基线**（02 号 §九） | 12 种节点 / 11 动作全集 / BpmnModelCompiler / 启动校验五条 / 租户路由 / 部署互斥——全部按 Flowable 语义写就 | 基线整体重写 |
  60:| **35 号 Aviator 桥 C 方案** | 730 行按 Flowable ExpressionManager 公开扩展点设计（已反编译实证非 hack，JUEL→Aviator 翻译层） | 桥整体重设计 |
  63:**warm-flow 免投影层论点的折价分析**（初评最重论据的再审视）：投影层是一次性成本且方案现成（forge 直接复制）；而 07 号要求的简化设计器 + BpmnModelCompiler **反正要自研**（12 节点是自研设计语义，不是任何引擎的现成能力）——warm-flow 在这条线上省不掉多少自建成本。加上四份存量资产，总账翻向 Flowable。
  67:| 维度 | **Flowable 8.0.0**（✅ 选定） | warm-flow v1.8.9（对比归档） | 自研状态机（排除） |
  71:| 中国式审批动作（会签/或签/加签/委派/转办/退回/撤销/拿回/任意跳转/终止） | 可实现（多实例 + 监听器拼装，语义矩阵归契约设计） | 全部原生（票签/加减签） | 全部自建 |
  87:| 3 | ~~jackson2 残留~~ **已勘误（2026-11-16 用户纠错+实证）**：Flowable 8.0.0 原生默认 Jackson 3（`FlowableProperties.variableJsonMapper` 缺省 `"jackson"`；jackson2 为 opt-in 且 deprecated for removal）。原判系误读旧平台配置——forge-flow-server 的 `variable-json-mapper: jackson2` 是旧平台全局锁 Jackson 2 的自身选择，非引擎限制 | 无兼容层需求：framework Jackson 3 原生线与 Flowable 8 默认完全同向；web `legacyJackson2ObjectMapper` 兼容层无 Flowable 消费面（勘误记录：.temp/40号jackson2勘误记录.md） |
  89:| 5 | 35 号桥三遗留风险（等号语义微差/Bean 属性链预展平/Flowable 版本升级适配） | 35 号已登记归 flow；桥接层单文件隔离 |
  90:| 6 | SB 4.1.2 ↔ Flowable 8.0.0（SB4.0 基线）兼容实测 | minor 兼容预期风险低——验证清单第一项（第九节） |
  94:- **引擎**：Flowable 8.0.0（`org.flowable:flowable-spring-boot-starter-process` 及配套模块——具体坐标集合归 flow 契约设计批 0 裁决）
  96:- **升级策略**：只沿 Flowable 主版本线（8.x → 未来 9.x 评估），升级窗口必做 jackson/依赖基线核验
  103:4. **若出现引擎无法覆盖的新需求**：优先在 flow 业务模块内扩展（监听器/委托/投影层），其次评估 Flowable 版本升级——引入新引擎不在选项内（除非单独立项推翻本档，需明示裁决）
  114:- Q4 会签/或签/加签语义矩阵（Flowable 多实例配置 + 监听器拼装——用户核心诉求"审批，会签，或签，加签"逐条落语义）
  123:1. SB 4.1.2 + Flowable 8.0.0 空工程试编译（依赖冲突扫描）
  137:| Flowable 8.0.0 发布说明 | GitHub releases + 8.0.0 发布解读（多信源交叉） | Spring Framework 7 + Boot 4 + Jackson 3；明确不再支持 SB3 |
  140:| forge flow 精读 | 00a / 01 号 | Flowable 8.0.0 + 27 实体 + sys_flow_* 23 张自建表 + 三投影表五表 JOIN（"性能生命线"） |
</workspace_result>

### Turn 144 (Function)
[tool_response]
Result of search in '.': 0 files found


### Turn 145 (Assistant)
**能。** Flowable + 你们的设计器，这两种流转在引擎能力上都盖得住；关键在业务层把设计器模型编成 BPMN，并用任务动作/监听器把中国式审批语义拼齐——这和 40 号选型结论一致。

### 第一种：多级审批 + 退回/旁支/合流

| 业务形态 | Flowable 落法 |
|---|---|
| 主链前进 | `UserTask` + `sequenceFlow` |
| 条件分支 / else | `ExclusiveGateway` + 条件流 |
| 并行/包容 | `ParallelGateway` / `InclusiveGateway` |
| 退回指定节点 | 回指的 `sequenceFlow`，或 complete 时改路由 / 跳转 API |
| 会签/或签 | 多实例 `UserTask`（并行/串行 + 完成条件） |

设计器里的有向边、条件边、审批/经办节点，正好对应这套；旧平台也是「设计器 JSON → BPMN → Flowable」。

### 第二种：枢纽 ↔ 征询（双向箭头）

| 业务形态 | Flowable 落法（常用） |
|---|---|
| 管理员 → 副总，办完回管理员 | 两条 `sequenceFlow`（出去 + 回来），或网关「可选征询 → 统一回到枢纽」 |
| 可反复征询多人 | 枢纽任务可多次走出、再汇回同一 `UserTask` |
| 会签旁支 | 旁支多实例节点，出口仍指回枢纽 |
| 转办/加签（不画成旁支时） | `delegateTask` / 动态加签（多实例变量或子任务）+ 业务动作封装 |

双向箭头在 BPMN 里就是**往返两条线**（或等价网关），不是 Flowable 缺的能力。

### 要注意的边界

- Flowable **不自带**「征询/加签/退回发起人」中文产品语义，要在 flow 业务模块用**动作矩阵 + 监听器**封装（40 号已写明：可实现，语义归契约设计）。
- 设计器负责拓扑与配置；**编译器 + 运行时动作**要把「不同意驳回哪、征询必回源」写成确定规则。
- 旧 forge-admin 已在 Flowable 上跑过同类审批；新底座是同一路线，不是另起一套引擎。

**结论：** 两种图里的流转，用 Flowable 配合你们的流程设计器**可以实现**；剩下是把往返边/退回/会签在「模型 → BPMN → 任务动作」链路上逐条定死并测通，而不是引擎做不到。

### Turn 146 (Human)
<timestamp>Thursday, Nov 19, 2026, 11:51 PM (UTC+8)</timestamp>
<user_query>
好的，这个问题就到这里，下一个问题，刚才的任务中有一个实现迁 TS，但是我看代码中还有很多的 js 文件，这是为什么
</user_query>

### Turn 147 (Assistant)
核对当前仍为 JS 的文件范围，对照当时「迁 TS」任务的实际边界说明原因。
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && echo '=== TS ===' && find packages/form-plugins/src packages/flow-plugins/src -name '*.ts' | wc -l && find packages/form-plugins/src packages/flow-plugins/src -name '*.ts' | sort && echo '=== JS ===' && find packages/form-plugins/src packages/flow-plugins/src -name '*.js' | wc -l && find packages/form-plugins/src packages/flow-plugins/src -name '*.js' | sort
- description: Count remaining JS vs TS in plugins

### Turn 148 (Function)
[tool_response]
Exit code: 0

Command output:

```
=== TS ===
      11
packages/flow-plugins/src/canvas/edgeHighlight.ts
packages/flow-plugins/src/canvas/hitPortAt.ts
packages/flow-plugins/src/canvas/nodePortRules.ts
packages/flow-plugins/src/canvas/useCanvasInteraction.ts
packages/flow-plugins/src/canvas/useCanvasViewport.ts
packages/flow-plugins/src/canvas/useEdgeRender.ts
packages/flow-plugins/src/flowLayout.ts
packages/flow-plugins/src/index.ts
packages/flow-plugins/src/useFlowDesigner.ts
packages/form-plugins/src/index.ts
packages/form-plugins/src/useFormDesigner.ts
=== JS ===
      26
packages/flow-plugins/src/createBuiltinNodePlugins.js
packages/flow-plugins/src/createNodeInspectors.js
packages/flow-plugins/src/flowGraph.js
packages/flow-plugins/src/flowHelpers.js
packages/flow-plugins/src/formulaFields.js
packages/flow-plugins/src/orgUtils.js
packages/flow-plugins/src/participantExpr.js
packages/flow-plugins/src/playback/buildDemoFrames.js
packages/flow-plugins/src/playback/buildDemoFrames.test.js
packages/flow-plugins/src/playback/useFlowPlayback.js
packages/flow-plugins/src/useFlowCatalog.js
packages/form-plugins/src/createBuiltinFieldPlugins.js
packages/form-plugins/src/createFieldInspectors.js
packages/form-plugins/src/createPreviewMap.js
packages/form-plugins/src/dnd/dragMirror.js
packages/form-plugins/src/dnd/placementFromKey.js
packages/form-plugins/src/dnd/shelfDrop.js
packages/form-plugins/src/dnd/sortablePresets.js
packages/form-plugins/src/fieldKinds.js
packages/form-plugins/src/layout/columnLayout.js
packages/form-plugins/src/layout/groupTitle.js
packages/form-plugins/src/layout/tabsLayout.js
packages/form-plugins/src/previews/index.js
packages/form-plugins/src/previews/usePreviewFieldValue.js
packages/form-plugins/src/previews/usePreviewOptions.js
packages/form-plugins/src/subtable/subTableColWidth.js

```

Command completed in 229 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 149 (Assistant)
不是漏做，是**当时那条任务本来就不是「全仓消 JS」**。

文档里写的是：`createFormDesigner` / `FlowCanvas` 等 **逐步**迁 TS。本轮实际只收了高风险核心：

- 状态机：`useFormDesigner.ts` / `useFlowDesigner.ts`
- 画布：`useCanvasInteraction` / `useCanvasViewport` / `useEdgeRender` / 端口与高亮 / `flowLayout`
- 包入口：`index.ts`

还留着的约 26 个 `.js`，是另一层：

| 类别 | 例子 | 为何先不动 |
|---|---|---|
| Inspector / 插件工厂 | `createFieldInspectors.js`、`createNodeInspectors.js` | 体量大、和 Vue 表单绑死，迁了收益主要是类型，不挡契约/缓存/验收 |
| DnD / 布局工具 | `dnd/*`、`columnLayout.js`、`tabsLayout.js` | 行为已稳，属于绞杀后续批次 |
| 预览 / 回放 | `previews/*`、`useFlowPlayback.js` | 同上 |
| 小工具 | `flowHelpers.js`、`participantExpr.js`、`orgUtils.js` | 可随时迁，非本轮阻塞项 |

另外：`.vue` 本来就不是 `.ts`；`app/` 里还有薄装配 `.js`；`flow-geometry` / schema 包早就是 TS。Vite 也允许 **TS 与 JS 混用**，所以留下 JS 是刻意分批，不是迁失败。

`docs/17a` 里也写了：剩余 helpers/previews 仍 JS，非阻塞。若要「plugins 内零 JS」，需要单独立一项继续清，和当时 1→4 的范围不是一回事。

### Turn 150 (Human)
<timestamp>Thursday, Nov 19, 2026, 11:53 PM (UTC+8)</timestamp>
<user_query>
这个后面再说，我现在的第一个问题，我现在有一个新的项目，如何集成表单设计器和流程设计器，如果我只想要其中的一种设计器呢
</user_query>

### Turn 151 (Assistant)
先读嵌入装配文档和导出面，再按「两种都要 / 只要一种」说明集成方式。
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/20-嵌入装配指南.md
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/embed/index.js
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/18-扩展指南.md
- limit: 100
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md
- offset: 40

### Turn 152 (Function)
[tool_response]
# 20 · 嵌入装配指南

> playground（`app/`）是参考装配；宿主项目应只依赖公开 API，不深挖画布内部。

## 1. 最小接入

```js
import {
  ForgeFormDesigner,
    10|  ForgeFlowDesigner,
} from 'forge-designer/embed' // 本地：app/src/embed

// 表单
<ForgeFormDesigner :plugins="extraFieldPlugins" />

// 流程
<ForgeFlowDesigner :plugins="extraNodePlugins" />
```

    20|`FormDesigner` / `FlowDesigner` 内部已 `provide`：

| Key | 内容 |
|---|---|
| `designerKey` / `flowKey` | 设计器 API |
| `registryKey` | Field/Node 插件表 |
| `formRuntimeKey` | UserPicker / DeptPicker / dataSource / **CanvasField** / Icon / createField / groupedSpecs / iconForField |
| `flowRuntimeKey` | Icon / OrgTree / dataSource / participantLabel / NODE_MENU |

`CanvasField` 须注入到 `formRuntime`：多列/页签/分组布局递归依赖它。
    30|
宿主若自建壳，需同样 provide 这些键，并调用：

- `createFormDesigner(schemaApi)` / `createFlowDesigner(modelApi)`
- 或使用 playground 的 `useFormDesigner` / `useFlowDesigner` 薄封装

## 1.1 读取保存载荷（Schema）

设计器工具栏「获取 Schema」与顶栏「保存」都会打开当前设计的保存载荷预览。程序侧：

    40|```js
const formRef = ref(null)
const flowRef = ref(null)

// 组件 expose / create*Designer 均提供 getSchema()
const formSchema = formRef.value.getSchema()   // 表单：ensureForm 后的深拷贝
const flowSchema = flowRef.value.getSchema()   // 流程：{ processId, name, settings, nodes, edges }

// 也可监听保存
<ForgeFormDesigner ref="formRef" @save="payload => api.saveForm(payload)" />
    50|<ForgeFlowDesigner ref="flowRef" @save="payload => api.saveFlow(payload)" />
```

`getSchema()` 返回**纯对象深拷贝**，与将来 POST 服务端的数据结构一致；不要直接改返回值指望写回画布（写回请用 `applyJson` / 宿主 `setSchema`）。

## 2. 扩展插件

见 [18-扩展指南](./18-扩展指南.md)。同 `type` 覆盖内置。

```js
    60|import { createDesignerRegistry } from '@/embed'

const registry = createDesignerRegistry({
  fields: [myFieldPlugin],
  nodes: [myNodePlugin],
})
```

## 3. 包边界（T7 收口）

    70|| 包 | 职责 |
|---|---|
| `@forge/designer-core` | Registry、inject 键、History/Selection |
| `@forge/form-schema` / `flow-schema` | 类型冻结 |
| `@forge/flow-geometry` | 正交连线几何 |
| `@forge/form-plugins` | Preview/Inspector、全部表单画布（Shelf/Canvas/CanvasField/布局/子表）、`createFormDesigner`、DnD |
| `@forge/flow-plugins` | NodeView、FlowCanvas/NodeCatalog、边层、回放、`createFlowDesigner`、图工具 |
| `app/` | **仅装配**：Designer 壳、widgets、schema/flowModel 契约、runtime provide、embed |

## 4. 本地验证
    80|
```bash
cd forge-designer/app
pnpm install
pnpm dev     # http://127.0.0.1:5175
pnpm build
```

打开 fixtures 样例 → 拖拽字段/节点 → 半程回放 → 自定义 Plugin 冒烟。


### Turn 153 (Function)
[tool_response]
/**
 * 可嵌入设计器公开 API（playground / 宿主装配入口）
 */
export { default as ForgeFormDesigner } from './ForgeFormDesigner.vue'
export { default as ForgeFlowDesigner } from './ForgeFlowDesigner.vue'

export {
  createDesignerRegistry,
  createBuiltinFieldPlugins,
    10|  createBuiltinNodePlugins,
} from '@/plugins'

export {
  createRegistry,
  registryKey,
  designerKey,
  flowKey,
  formRuntimeKey,
  flowRuntimeKey,
    20|} from '@forge/designer-core'

export {
  createDefaultFieldInspectors,
  createLayoutFieldInspectors,
  createPreviewMap,
  createBuiltinFieldPlugins as createBuiltinFieldPluginsFactory,
  createFormDesigner,
  devices,
  placementForKey,
    30|  resolveAllowInColumn,
  resolveAllowInSubTable,
  resolveAllowInTabs,
  PluginFieldPreview,
  CanvasField,
  FormCanvas,
  ComponentShelf,
  FieldColumnLayout,
  FieldTabsLayout,
  FieldSubTableLayout,
    40|  FieldGroupTitle,
  SubTableRuntime,
  GridCellPreview,
} from '@forge/form-plugins'

export {
  createBuiltinNodeInspectors,
  createBuiltinNodePlugins as createBuiltinNodePluginsFactory,
  createFlowDesigner,
  BuiltinNodeView,
    50|  StudioNode,
  FlowCanvas,
  NodeCatalog,
  FlowEdgeLayers,
  PlaybackBar,
  buildEdgeViewModel,
  hitPortAt,
  isEdgeHighlighted,
  edgePlayClass,
  canNodeBeSource,
    60|  canNodeBeTarget,
  useCanvasViewport,
  useCanvasInteraction,
  useFlowPlayback,
  ActionType,
  buildDemoPlayback,
  participantLabel,
  nodeById,
  ensureLayout,
} from '@forge/flow-plugins'
    70|
export { formRuntimeValue } from '@/runtime/provideFormRuntime'
export { flowRuntimeValue } from '@/runtime/provideFlowRuntime'


### Turn 154 (Function)
[tool_response]
# 18 · 设计器扩展指南（FieldPlugin / NodePlugin）

> 状态：T7 已收口；Preview/Inspector/NodeView 均走官方插件包。  
> 相关：`docs/17-设计器组件化架构方案.md`、`docs/20-嵌入装配指南.md`、`@forge/designer-core`

## 1. 快速接入

```js
import { ForgeFormDesigner, ForgeFlowDesigner } from '@/embed'
    10|import { markRaw, defineComponent, h } from 'vue'

const MyBadgePreview = markRaw(defineComponent({
  props: { field: Object, designing: Boolean },
  setup(props) {
    return () => h('div', { class: 'my-badge' }, props.field?.label || '徽标')
  },
}))

const myFieldPlugin = {
    20|  type: 'myBadge',
  label: '徽标',
  group: '扩展',
  createDefault: () => ({
    id: `f_${Date.now()}`,
    componentKey: 'myBadge',
    label: '徽标',
    layout: { span: 24 },
    fieldBinding: { fieldCode: '' },
    props: {},
    30|  }),
  Preview: MyBadgePreview,
  placement: { allowInColumn: true, allowInSubTable: true, allowInTabs: true },
}

// 表单
<ForgeFormDesigner :plugins="[myFieldPlugin]" />

// 流程
const MyGateView = markRaw(defineComponent({
    40|  props: { node: Object, selected: Boolean, hot: Boolean },
  setup(props) {
    return () => h('div', { class: 'my-gate', 'data-on': props.selected }, props.node?.name || '闸')
  },
}))

const myNodePlugin = {
  type: 'myGate',
  label: '自定义闸',
  publishable: true,
    50|  paletteGroup: 'node',
  createDefault: () => ({
    id: `N_${Date.now()}`,
    nodeType: 'myGate',
    name: '自定义闸',
    x: 0,
    y: 0,
    config: {},
  }),
  NodeView: MyGateView,
    60|  ports: { canBeSource: true, canBeTarget: true },
  measureSize: () => ({ w: 140, h: 44 }),
}
<ForgeFlowDesigner :plugins="[myNodePlugin]" />
```

同 `type` 会覆盖内置插件。`StudioNode` 负责缩放手柄；外观完全由 `NodeView` 决定。

## 2. 运行时解析

    70|| 能力 | 入口 |
|---|---|
| 注册表 | `createDesignerRegistry({ fields, nodes })` → `provide(registryKey)` |
| 字段预览 | `PluginFieldPreview` → `registry.getField(componentKey).Preview` |
| 放置规则 | `resolveAllowInColumn/SubTable/Tabs(field, registry)` |
| 节点货架 | `NodeCatalog` → `registry.listNodes()`（无 Registry 时回退 `NODE_MENU`） |

## 3. 绞杀进度

| 项 | 状态 |
    80||---|---|
| `FieldPlugin` / `NodePlugin` 类型 + `createRegistry` | ✅ `@forge/designer-core` |
| 内置字段/节点批量注册 | ✅ `app/src/plugins/*`（Preview/NodeView 来自官方包） |
| 嵌入壳 | ✅ `app/src/embed/*` |
| `@forge/form-plugins` Preview | ✅ `packages/form-plugins/src/previews/*` + `createPreviewMap` |
| `@forge/form-plugins` Inspector | ✅ 布局 Basic + 默认五块属性表单均在包内 |
| `@forge/flow-plugins` NodeView | ✅ `BuiltinNodeView` |
| `@forge/flow-plugins` Inspector | ✅ 节点面板 + 审批/子流程表单均在包内 |
| 宿主运行时 inject | ✅ `formRuntime`（选择器）/ `flowRuntime`（图标、OrgTree、dataSource） |
| 画布 `NodeView` | ✅ `StudioNode` 宿主 + `BuiltinNodeView`；端口走 `ports` |
    90|
## 4. 约定

- 新字段 / 新节点**必须**走 Plugin，禁止在 `FieldPreview` / `NODE_MENU` 再堆 `case`。
- `Preview` / `NodeView` 请 `markRaw`，避免被做成深度响应式。
- 放置默认偏严：未声明 `placement` 时回退硬编码禁入集合（`sortablePresets`）。


### Turn 155 (Function)
[tool_response]
... 39 lines not shown ...
    40|| `app/` | playground 装配：Designer 壳、widgets、schema/flowModel、embed |

源码经 Vite alias 直达；`pnpm build:types` 产出 `packages/*/dist` 声明供宿主引用。

## 嵌入其它项目

```js
import {
  ForgeFormDesigner,
  ForgeFlowDesigner,
    50|  createDesignerRegistry,
  formRuntimeKey,
  flowRuntimeKey,
} from './app/src/embed'
```

宿主容器需 `height: 100%; min-height: 0`。表单须 `provide(formRuntimeKey, { CanvasField, Icon, createField, … })`。

- 扩展：[docs/18-扩展指南.md](docs/18-扩展指南.md)
- 装配：[docs/20-嵌入装配指南.md](docs/20-嵌入装配指南.md)
    60|- 架构：[docs/17-设计器组件化架构方案.md](docs/17-设计器组件化架构方案.md)
- 并排验收：[docs/21-并排截图验收.md](docs/21-并排截图验收.md)

## 目录

| 路径 | 内容 |
|---|---|
| `DESIGN.md` | 视觉令牌 |
| `docs/` | 规范与架构（11 / 14 / 16 / 17–20） |
| `contract/` | 机器可读契约 |
    70|| `fixtures/` | 表单 schema / 流程模型 / BPMN |
| `packages/` | 可嵌入官方包 |
| `app/` | playground |
| `scripts/` | `embed-smoke` / `check-contract-types` |

## 验收口径

1. `contract/form-field-props.json` 属性键
2. `contract/form-level-settings.json` 表单级设置
3. `contract/flow-node-props.json` 节点语义（含 `fillSheet` / `join`）
    80|4. `contract/flow-settings.json` 流程设置
5. `fixtures/` 可被设计器打开；`pnpm smoke` 通过


### Turn 156 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/embed/ForgeFormDesigner.vue
- limit: 40
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/embed/ForgeFlowDesigner.vue
- limit: 40
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/runtime/provideFormRuntime.js
- limit: 40

### Turn 157 (Function)
[tool_response]
<script setup>
/**
 * 可嵌入表单设计器薄壳（T3）：透传 plugins，内部仍用现有 FormDesigner。
 * playground / 宿主均可挂载本组件，避免直接依赖 AppShell 路由。
 */
import { ref } from 'vue'
import FormDesigner from '@/designer/FormDesigner.vue'

defineProps({
    10|  plugins: { type: Array, default: () => [] },
})

const emit = defineEmits(['save'])
const inner = ref(null)

defineExpose({
  getSchema: () => inner.value?.getSchema?.(),
  openSchema: () => inner.value?.openSchema?.(),
})
    20|</script>

<template>
  <FormDesigner ref="inner" :plugins="plugins" @save="payload => emit('save', payload)" />
</template>


### Turn 158 (Function)
[tool_response]
<script setup>
/**
 * 可嵌入流程设计器薄壳（T3）：透传 plugins。
 */
import { ref } from 'vue'
import FlowDesigner from '@/flow/FlowDesigner.vue'

defineProps({
  plugins: { type: Array, default: () => [] },
    10|})

const emit = defineEmits(['save'])
const inner = ref(null)

defineExpose({
  getSchema: () => inner.value?.getSchema?.(),
  openSchema: () => inner.value?.openSchema?.(),
})
</script>
    20|
<template>
  <FlowDesigner ref="inner" :plugins="plugins" @save="payload => emit('save', payload)" />
</template>


### Turn 159 (Function)
[tool_response]
import { markRaw } from 'vue'
import { formRuntimeKey } from '@forge/designer-core'
import { dataSource } from '@/data'
import UserPicker from '@/widgets/UserPicker.vue'
import DeptPicker from '@/widgets/DeptPicker.vue'
import { createField, groupedSpecs } from '@/form/schema'
import { iconForField } from '@/ui/icons'

export function formRuntimeValue() {
    10|  return {
    dataSource,
    UserPicker: markRaw(UserPicker),
    DeptPicker: markRaw(DeptPicker),
    createField,
    groupedSpecs,
    iconForField,
  }
}

    20|export { formRuntimeKey }


### Turn 160 (Assistant)
可以，而且**两种设计器是独立组件**：新项目里只挂你要的那一个即可。

### 怎么接

当前推荐走 playground 的公开入口（见 `docs/20`）：

```js
import {
  ForgeFormDesigner,   // 只要表单
  ForgeFlowDesigner,   // 只要流程
} from '…/forge-designer/app/src/embed'
```

```vue
<!-- 只要表单 -->
<div class="host" style="height:100%;min-height:0">
  <ForgeFormDesigner
    ref="formRef"
    :plugins="extraFieldPlugins"
    @save="onSaveForm"
  />
</div>

<!-- 只要流程 -->
<div class="host" style="height:100%;min-height:0">
  <ForgeFlowDesigner
    ref="flowRef"
    :plugins="extraNodePlugins"
    @save="onSaveFlow"
  />
</div>
```

保存：

```js
formRef.value.getSchema()  // 表单 schema
flowRef.value.getSchema()  // { processId, name, settings, nodes, edges }
// 或听 @save
```

宿主容器必须有高度（`height: 100%; min-height: 0`），否则画布塌掉。

### 只要一种时怎么做

| 需求 | 做法 |
|---|---|
| 只要表单 | 只 import / 只渲染 `ForgeFormDesigner`，不要挂 `ForgeFlowDesigner` |
| 只要流程 | 只挂 `ForgeFlowDesigner` |
| 两种都要 | 两个组件各放一页/一 Tab，互不强制同屏 |

逻辑上已经拆开：`ForgeFormDesigner` → 表单壳；`ForgeFlowDesigner` → 流程壳。  
包层面也拆了：`@forge/form-plugins` vs `@forge/flow-plugins`（共用 `@forge/designer-core`）。只要流程时不必业务侧引用表单货架；只要表单时不必引用 `FlowCanvas`。

更细的自建壳（不用薄壳组件）时：

- 表单：`createFormDesigner` + `provide(formRuntimeKey, …)` + `FormCanvas` / 货架  
- 流程：`createFlowDesigner` + `provide(flowRuntimeKey, …)` + `FlowCanvas` / `NodeCatalog`  

只装配你用的那条链即可。

### 新项目落地时注意

1. **技术栈**：Vue 3；流程几何在 `@forge/flow-geometry`。  
2. **依赖方式**：现在主要是 monorepo 源码 / workspace 引用，还不是独立 npm 发版成品；新项目用 path/workspace 指到 `forge-designer`。  
3. **运行时注入**：表单要人员/部门等，需按文档提供 `formRuntime`（选择器、`createField` 等）；流程要组织树/图标等则提供 `flowRuntime`。只用一种就只提供对应 runtime。  
4. **扩展**：额外字段/节点用 `plugins`（`docs/18`），同 `type` 覆盖内置。  
5. **对照样例**：本地 `forge-designer/app` → `pnpm dev`（`:5175`），`?surface=form` / `?surface=flow` 就是「只要一种」的示范。

权威正文：[`docs/20-嵌入装配指南.md`](forge-designer/docs/20-嵌入装配指南.md)、[`docs/18-扩展指南.md`](forge-designer/docs/18-扩展指南.md)。

### Turn 161 (Human)
<timestamp>Thursday, Nov 19, 2026, 11:55 PM (UTC+8)</timestamp>
<user_query>
刚才的是集成设计器，那比如我还需要表单的渲染和流程的查看该如何做
</user_query>

### Turn 162 (Assistant)
先核对仓库里表单运行时渲染与流程查看的现有能力边界。
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs
- pattern: 运行时|渲染|FormRuntime|实例查看|流程详情|preview|AiForm|ForgeForm
- glob: *.md
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer
- pattern: FormRender|FormViewer|FlowViewer|InstanceView|previewing|设计/预览
- glob: *.{md,vue,js,ts}
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/16-流程实例查看与回放.md
- offset: 80
[tool_request: Glob]
- glob_pattern: **/forge-admin-ui/**/*Form*Render*

### Turn 163 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/docs/17a-当前能力与实现状态.md
  46:2. ✅ `createFormDesigner` / `createFlowDesigner` / `FlowCanvas` 交互与布局迁 TS（剩余 helpers/previews 仍 JS，非阻塞）
  47:3. ✅ 边渲染 dirty cache（R2-5）：`EdgeRenderCache` keyed by edge+节点几何；平移不改 key

forge-designer/docs/20-嵌入装配指南.md
  9:  ForgeFormDesigner,
  14:<ForgeFormDesigner :plugins="extraFieldPlugins" />
  49:<ForgeFormDesigner ref="formRef" @save="payload => api.saveForm(payload)" />

forge-designer/docs/17-设计器组件化架构方案.md
  15:| 宿主接入 | `<ForgeFormDesigner />` / `<ForgeFlowDesigner />`，props 配置 + provide 插件，不绑死 AppShell |
  58:| 类型 | 全 JS；契约在 JSON/Markdown，运行时无类型护栏 | 重构易静默破契约 |
  77:├── designer-tokens/          # CSS 变量 + DESIGN 令牌（零运行时依赖）
  92:import { ForgeFormDesigner } from '@forge/form-designer'
  96:<ForgeFormDesigner
  106:### 2.2 运行时内核（designer-core）
  113:  mode: 'design' | 'preview'

forge-designer/docs/18-扩展指南.md
  9:import { ForgeFormDesigner, ForgeFlowDesigner } from '@/embed'
  36:<ForgeFormDesigner :plugins="[myFieldPlugin]" />
  68:## 2. 运行时解析
  84:| `@forge/form-plugins` Preview | ✅ `packages/form-plugins/src/previews/*` + `createPreviewMap` |
  88:| 宿主运行时 inject | ✅ `formRuntime`（选择器）/ `flowRuntime`（图标、OrgTree、dataSource） |

forge-designer/docs/19-T2c-T3代码评审.md
  80:| form-plugins previews | ✅ 从 `app/src/designer/previews` 迁出并删除旧目录 |

forge-designer/docs/16-流程实例查看与回放.md
  1:# 流程实例查看与路径回放（氚云对照）
  3:> 样本：调度中心台账业务详情 → **流程详情** 抽屉（非流程设计器）。
  5:> 源码锚点：`workflow-designer.10ffab3b.js`（运行时图复用同一套 SVG 画布能力）+ 页面 `curr-workflow-detail`。
  14:| **流程状态图 + 流程回放** | **运行态查看**（业务表单/流程详情） |
  22:- 业务对象详情 → **流程日志** / **流程详情**
  81:颜色常量（源码）：`Working: #37ABFD`，`Exception: #FABB0C`（Finished/Default 同模块色板，以运行时 CSS class 为准）。
  103:1. **运行态流程图组件**复用设计器正交几何只读渲染

forge-designer/docs/15-流程画布几何与路由深研.md
  66:- FixedPoint 渲染时仍用端口 offset **重锚**起终点

forge-designer/docs/12-流程设计器对照实录.md
  3:> 样本：故障处理工单 `D001225Sv8irprgrb5ljonn2ywgutzf70`（h3yun 已登录标签页实测 + `GlobalWorkflowProperties` 运行时抽取）。
  5:> **原则**：只记点出来的事实与运行时字段；未点开的弹层标「待补测」。
  184:- 运行时 `Formula`：`{F0000032} == "一般"`（**字段编码**；注意可能含 `\u00a0` 不间断空格）
  309:运行时还见：`ApproveExit`、`FinishExit`、`DisapproveExit` / `DisapproveExitType` / `DisapproveExitActivityCode`、`PermittedActions` 大位图（Forward/Reject/Retrieve/ViewInstanceState 等）。

forge-designer/docs/04-氚云对照实录.md
  123:运行时对象：`window.GlobalWorkflowProperties`（实测可读）。

forge-designer/docs/09-子表对照.md
  12:| 行数据 | 运行时业务数据，不进设计 schema | 预览用 `SubTableRuntime` 本地 `rows` 演示，不进 schema |
  31:- **列内控件禁止原样渲染**：见下方「设计态单元格壳」
  33:- **勾选/序号只渲染一次**：设计态用左侧 fixed；预览态只用 table 内列（禁止两侧各画一遍）

forge-designer/docs/11-表单设计器完整规范.md
  45:- 对齐对象：现网 `ForgeFormDesigner` + `AiForm` schema（**不是** form-create）；流程对齐钉钉式中间模型再落到 Flowable（**不是** bpmn-js 主交互）。
  171:| 模式 | 左栏 | 右栏 | 画布字段 | 运行时值 |
  174:| 预览 | 隐藏 | 隐藏/只读 | 可输入/可开选择器 | `previewValues`，不落 schema |
  176:进入预览应清空 `previewValues`，保证演示可重复。
  759:- 页签栏切换当前投放目标；只渲染当前页可拖列表
  768:> 子表是立项后投入最大的布局控件之一：**设计态列编排网格** + **预览态完整填写运行时** 必须拆开实现。
  788:    ├── 固定头列（可选）：勾选 | 序号     ← 只渲染一次
  892:设计/预览共用渲染，差异仅 `designing`（是否锁定交互）。
  905:预览值：普通控件 ↔ `previewValues[fieldId]`；选择器用本地 ref 稳住并同步 store。
  986:属性面板与运行时 `FILL_COMPAT` 必须保持同一张表。
  996:| mode | design \| preview |
  1001:| previewValues | Record<fieldId, any> |
  1096:| 填充不刷新 | 禁止 hasOwnProperty 短路读 previewValues |

forge-designer/docs/08-组件深对齐优先级.md
  44:- 描述：HTML 渲染开关
  56:2. 预览态：表格行 +「添加一行」；每列按控件类型渲染。
  63:2. 设计态：页签栏切换当前投放目标；只渲染当前页可拖列表。

forge-designer/docs/10-标签页对照.md
  12:| 空态 | 无子控件时不渲染运行态卡片 | 设计态空 pane 文案「从左侧拖拽来添加字段」 |
  16:- 页签栏切换当前投放目标；只渲染当前页可拖列表

forge-designer/docs/07-分组标题对照.md
  10:| ChildControls | 仅预览/运行时算法写出，不持久为树 | 预览用 `nestByGroupTitle` 派生，不改 schema |

forge-designer/docs/00-准备范围与验收.md
  7:表单对齐现网 `ForgeFormDesigner` + `AiForm` 运行时所用 schema，不是 form-create。
</workspace_result>

### Turn 164 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/docs/17a-当前能力与实现状态.md
  11:| 纸面设计/预览/设备宽 | ✅ | `FormCanvas` |

forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
  18:const previewing = computed(() => flow.state.mode === 'preview')
  23:  if (!previewing.value)
  33:    previewing: previewing.value,
  125:  previewing,
  168:    <component :is="PlaybackBar" v-if="previewing" />
  174:        :previewing="previewing"
  215:        :previewing="previewing"

forge-designer/packages/flow-plugins/src/canvas/useCanvasInteraction.ts
  35: *   previewing: import('vue').Ref<boolean> | import('vue').ComputedRef<boolean>,
  51:    previewing,
  168:  if (!previewing.value || !flowingEdgeId.value)

forge-designer/packages/flow-plugins/src/canvas/edgeHighlight.ts
  25:    previewing,
  30:    previewing?: boolean
  36:  const flowing = !!previewing && flowingEdgeId === edgeId
  37:  const flowed = !!previewing && flowedEdgeIds.includes(edgeId) && !flowing
  38:  const pending = !!previewing && pendingEdgeIds.includes(edgeId) && !flowing && !flowed

forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue
  65:const previewing = computed(() => flow?.state?.mode === 'preview')
  71:    :class="[tone, { on: framed && !previewing, [`play-${playStatus}`]: previewing }]"
  74:    <template v-if="previewing && (playStatus === 'working' || playStatus === 'finished')">

forge-designer/packages/flow-plugins/src/canvas/FlowEdgeLayers.vue
  11:  previewing: { type: Boolean, default: false },
  59:            on: item.selected && !previewing,
  69:            on: item.selected && !previewing,

forge-designer/packages/flow-plugins/src/canvas/StudioNode.vue
  32:const previewing = computed(() => flow.state.mode === 'preview')
  77:      v-if="selected && !previewing"
  82:      v-if="selected && !previewing"
  87:      v-if="selected && !previewing"
  92:      v-if="selected && !previewing"

forge-designer/docs/17-设计器组件化架构方案.md
  134:  /** 画布预览（设计/预览态） */

forge-designer/docs/11-表单设计器完整规范.md
  852:行数据仅本地；切换设计/预览可清空。
  857:### 13.4 列宽算法（设计/预览同源）
  892:设计/预览共用渲染，差异仅 `designing`（是否锁定交互）。
  1112:| 设计/预览、设备宽度 | ✅ |
  1171:1. [ ] 三栏壳 + 设计/预览 + 纵列纸面，默认无底栏提交
</workspace_result>

### Turn 165 (Function)
[tool_response]
... 79 lines not shown ...
    80|
颜色常量（源码）：`Working: #37ABFD`，`Exception: #FABB0C`（Finished/Default 同模块色板，以运行时 CSS class 为准）。

### 3.4 产品语义

回放 = **按 Token 时间线逐步点亮节点**（Active→Finish/Cancel）。  
氚云原版：连线本身在回放中不单独高亮；「走过的路径」由节点状态序列 + 日志表表达。

### 3.5 Forge 增强：连接线数据流（架构图式）

    90|帧序列改为 **node-pulse → edge-flow → …**（设计器预览拓扑帧）：

- **节点**：自上而下灌入；**已流转淡绿** / **处理中蓝** / **未流转灰**
- **连线**：已流转同色淡绿；未流转灰；当前边对齐 [X6 第二条](https://x6.antv.antgroup.com/zh/examples/animation/usage/edge/)（虚线 + 圆点沿折线滑行约 2s）
- **半程实例**：回放帧仅覆盖已执行节点/边（预览默认模拟「未到结束」）；未到达部分保持灰态、不进回放
- **衔接**：边流末段与下一节点灌入重叠约 280ms

运行态传入 `finishedNodeIds` / `finishedEdgeIds`（或 Token 展开）即可替换演示半程。

---
   100|
## 4. Forge 落地

1. **运行态流程图组件**复用设计器正交几何只读渲染
2. 实例 API 提供：节点状态 + Token/审批轨迹（时间序）
3. 回放控制器：帧列表 + Stage/Dancer + **edge-flow**（见 `app/src/flow/playback/`）
4. 与「流程日志」表同一数据源，避免两套真相
5. 设计器预览：顶栏「预览」→ 画布左上「流程回放」演示（无真实 Token）

---
   110|
## 5. 与设计器边界

- 设计器：编辑模型；预览态可演示回放（拓扑帧，非 Token）
- 查看器：只读模型 + 实例状态 + Token 回放  
冲突时以运行态 Token 数据为准；视觉与控制器复用设计器 playback 模块。


### Turn 166 (Function)
[tool_response]
Result of search in '.' (total 2 files):
- forge-admin-ui/src/components/form-designer/FormItemRender.vue
- forge-admin-ui/src/components/form-create/FlowFormCreateRenderer.vue


### Turn 167 (Assistant)
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-admin-ui/src
- pattern: AiForm|FormRender|流程详情|FlowInstance|workflow-detail|实例
- glob: *.{vue,ts,js}
[tool_request: Glob]
- glob_pattern: **/forge-admin-ui/**/AiForm*
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins
- pattern: designing|preview|mode.*preview|FormCanvas
- glob: **/FormCanvas.vue
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17-设计器组件化架构方案.md
- offset: 85
- limit: 50

### Turn 168 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-admin-ui/src/components/ai-form/crud/composables/useAiCrudPage.part3.js
  74:import AiForm from '../../AiForm.vue'
  1599:      // 校验失败时 AiForm 会滚动高亮；长表单场景再给一条提示，避免「确定无响应」错觉

forge-admin-ui/src/views/flow/todo.vue
  353:              <AiForm
  364:                :context="businessFormRenderContext"
  373:                :context="businessFormRenderContext"
  417:              <AiForm

forge-admin-ui/src/components/ai-form/crud/composables/useAiCrudPage.part1.js
  74:import AiForm from '../../AiForm.vue'

forge-admin-ui/src/api/flow.js
  127:  /** 管理员查询流程实例下的完整任务审批上下文 */
  137:  // ========== 流程实例 ==========
  164:   * 删除流程实例

forge-admin-ui/src/components/ai-form/AiCrudPage.vue
  68:        <AiForm
  95:        </AiForm>
  396:                  <AiForm
  423:                  </AiForm>
  470:                <AiForm
  496:                </AiForm>
  596:            <AiForm
  623:            </AiForm>
  670:          <AiForm
  697:          </AiForm>
  792:          <AiForm
  819:          </AiForm>
  879:      <AiForm

forge-admin-ui/src/components/flow-designer/converter/user-task-parser.js
  13: * - 多实例（会签）：parallel / sequential，completionCondition：all / any / ratio + passRate
  504: * 多实例 completionCondition 表达式 → { condition, passRate }

forge-admin-ui/src/components/flow-designer/converter/__tests__/json-to-bpmn.spec.js
  108:  it('发起人自选审批人写入 PROCESS_START_USER 多实例集合', () => {

forge-admin-ui/src/components/flow-designer/converter/user-task-writer.js
  74:      // 发起时由申请人选择本节点审批人，实际任务通过 PROCESS_START_USER 多实例集合创建。
  132:    // 会签需要每位候选人各一条任务：多实例集合逐个展开为 assignee，不能再写 candidateUsers（否则人人都能办每一条）

forge-admin-ui/src/views/flow/design.vue
  983:      // Options 薄壳显式把实例回写 composable，便于跟踪和静态检查。

forge-admin-ui/src/views/app-center/runtime-modules/useApplicationRuntime.part5.js
  269:      if (item?.blockType !== 'AiCrudPage' && item?.blockType !== 'AiForm')

forge-admin-ui/src/views/app-center/runtime-modules/useApplicationRuntime.part4.js
  2047:  // 进过列表/表单设计后，草稿预览期间保活实例，返回编辑不再整页重挂

forge-admin-ui/src/components/flow-designer/converter/__tests__/user-task-parser-assignee.spec.js
  89:  it('PROCESS_START_USER 多实例集合解析为发起人自选', () => {

forge-admin-ui/src/components/flow-designer/utils/approver-summary.js
  19: *   4) 多实例追加：'· 会签（全部通过）' / '· 会签（任一通过）' / '· 会签（70% 通过）'

forge-admin-ui/src/components/ai-form/aiCrudPageLocalComponents.js
  13:import AiForm from './AiForm.vue'
  41:  AiForm,

forge-admin-ui/src/components/ai-form/AiFormItem.vue
  3:  <AiFormSectionTitle
  14:  <AiFormGroupTitle
  74:        <AiFormArrayField
  341:        <!-- 日期选择（AiFormDatePicker 统一接线 Naive DatePicker Slots） -->
  342:        <AiFormDatePicker
  360:        <AiFormDatePicker
  378:        <AiFormDatePicker
  398:        <AiFormDatePicker
  418:        <AiFormDatePicker
  436:        <AiFormDatePicker
  906:import { useAiFormItem } from './composables/useAiFormItem'
  910:  name: 'AiFormItem',
  934:    return useAiFormItem(props, emit)

forge-admin-ui/src/components/ai-form/AiForm.vue
  5:  <AiForm
  40:        <AiFormLayoutNodes
  101:        </AiFormLayoutNodes>
  126:      <AiForm
  158:import AiFormLayoutNodes from './AiFormLayoutNodes.vue'
  599:  // 设计器 __events（blur/change）与 fieldEvents（查询回填）分流；blur 由 AiFormItem focusout 触发
  835: * AiForm 内的 n-form-item 由 AiFormItem 渲染并带 data-ai-field 标记，
  1116:  if (['divider', 'elDivider', 'AiFormSectionTitle', 'aiFormSectionTitle', 'formSectionTitle', 'FormSectionTitle'].includes(componentKey))
  1405:  // widget 虚拟组件是叶子节点，交给 AiFormItem → PageWidgetRenderer 渲染，不算布局节点
  1490:  return !isLegacyGroupTitleNode(node) && ['divider', 'elDivider', 'AiFormSectionTitle', 'aiFormSectionTitle', 'formSectionTitle', 'FormSectionTitle']

forge-admin-ui/src/components/flow-designer/panel/PermissionConfig.vue
  20:  { key: 'allowRejectToStart', label: '退回发起人修改', desc: '始终保留原流程实例，进入发起人修改节点，修改后沿原流程重提' },

forge-admin-ui/src/components/business-process-designer/StartNodeConfig.vue
  236:        运行身份来自服务端事件快照；缺少原操作人、租户或组织时不会创建运行实例。

forge-admin-ui/src/views/flow/form.vue
  164:// 使用全局 message 实例

forge-admin-ui/src/views/flow/utils/__tests__/monitorAdmin.spec.js
  14:  it('允许运行中、激活和挂起实例进入干预区', () => {
  22:  it('只有运行中实例允许回退和转派', () => {
  29:  it('监控表单查询使用实例 ID 作为 processInstanceId，不把实例 ID 当成 taskId', () => {

forge-admin-ui/src/stores/system/user-management/core.js
  4:// 共享状态由 Pinia 创建；跨领域调用通过同一工作台实例协调。

forge-admin-ui/src/views/flow/composables/useFlowModel.part1.js
  40:  const FlowFormRendererAsyncLoader = {
  41:    name: 'FlowFormRendererAsyncLoader',
  78:    loadingComponent: FlowFormRendererAsyncLoader,
  743:      content: `确定发布「${row.modelName}」的当前草稿吗？新版本供之后发起的流程使用，已有运行实例不变。`,
  937:    FlowFormRendererAsyncLoader,

forge-admin-ui/src/views/flow/version.vue
  135:        将回退到 v{{ revertTarget?.version }}。系统会基于该历史版本发布一个新版本，正在运行的流程实例继续按旧版本执行。
  482:    window.$message?.success(res.message || `回退成功，正在运行的 ${runningInstances} 个实例将继续按旧版本执行`)

forge-admin-ui/src/components/flow-designer/converter/completion-condition.js
  2: * 多实例（会签）completionCondition 表达式构造器。
  31:/** 候选人会签：多实例逐个展开候选人，BPMN 上用 assigneeType 标记以便回读 */

forge-admin-ui/src/views/login/composables/useLoginPage.part1.js
  442:        // 注意：组件实例在模板渲染后才可用，不在此处调用reset

forge-admin-ui/src/views/app-center/application-workspace/ApplicationProcessPanel.vue
  14:import AiForm from '@/components/ai-form/AiForm.vue'
  572:      <AiForm ref="createFormRef" v-model:value="createForm" :schema="createSchema" :grid-cols="1" :label-width="100" :disabled="creating" :show-submit="false" :show-reset="false" />

forge-admin-ui/src/views/flow/composables/useFlowMonitor.part1.js
  265:  // 流程实例错误日志抽屉
  287:      title: '流程实例ID',
  450:      console.error('加载实例错误日志失败', error)
  710:      ? '将删除当前筛选条件下的流程运行时、历史实例和业务关联记录。'
  756:      message.warning('无法获取流程实例ID')
  763:      content: `将删除「${row.processName || row.id}」的流程运行时、历史实例和业务关联记录，删除后不可恢复。`,
  953:        message.warning('未找到对应的流程实例')
  959:      console.error('加载指定流程实例失败', error)
  960:      message.error('流程实例加载失败')
  967:      message.warning('无法获取流程实例')
  983:      message.warning('无法获取流程实例ID')
  1018:      message.warning('无法获取流程实例ID')

forge-admin-ui/src/views/flow/composables/useFlowTodo.part1.js
  7:import { AiForm } from '@/components/ai-form'
  30:import { resolveBusinessTaskAiFormSchema } from '../utils/resolveBusinessTaskAiFormSchema'
  149:  const businessFormAiSchema = computed(() => resolveBusinessTaskAiFormSchema(businessFormContext.value))
  172:  const businessFormRenderContext = computed(() => ({
  1205:    componentTaskFormUrl, componentTaskFormInfo, dynamicFormFieldPermissions, businessFormRenderContext, taskPolicySource, canApprove, canReject, canRejectToStart,

forge-admin-ui/src/views/flow/started.vue
  83:      :title="currentTask ? getRowDisplayTitle(currentTask) : '流程详情'"

forge-admin-ui/src/components/ai-form/quick-create/FormQuickCreateHost.vue
  20:      <AiForm
  63:/** 异步加载 AiForm，避免 Host → AiForm → AiFormItem → DictSelect/Host 循环依赖 TDZ */
  64:const AiForm = defineAsyncComponent(() => import('../AiForm.vue'))

forge-admin-ui/src/stores/system/user-management/form.js
  5:// 共享状态由 Pinia 创建；跨领域调用通过同一工作台实例协调。

forge-admin-ui/src/components/ai-form/quick-create/DictDataQuickManagePanel.vue
  135:      <AiForm
  168:const AiForm = defineAsyncComponent(() => import('../AiForm.vue'))

forge-admin-ui/src/stores/system/user-management/roles.js
  6:// 共享状态由 Pinia 创建；跨领域调用通过同一工作台实例协调。

forge-admin-ui/src/components/ai-form/composables/useAiFormItem.js
  19:import AiFormArrayField from '../AiFormArrayField.vue'
  20:import AiFormGroupTitle from '../AiFormGroupTitle.vue'
  21:import AiFormSectionTitle from '../AiFormSectionTitle.vue'
  96:export function useAiFormItem(props, emit) {
  338:    return !isLegacyGroupTitleField(props.field) && ['divider', 'elDivider', 'AiFormSectionTitle', 'aiFormSectionTitle', 'formSectionTitle', 'FormSectionTitle']
  494:        console.info('[forge-child-select] AiFormItem seed remoteOptions from preloaded', {
  521:      console.info('[forge-child-select] AiFormItem late-seed remoteOptions', {
  608:        console.info('[forge-child-select] AiFormItem use preloaded/static options', {
  922:          console.info('[forge-child-select] AiFormItem skip QUERY_SOURCE (designer preview)', {
  939:          console.info('[forge-child-select] AiFormItem block QUERY_SOURCE (empty params)', {
  969:          console.info('[forge-child-select] AiFormItem QUERY_SOURCE request', {
  981:          console.info('[forge-child-select] AiFormItem QUERY_SOURCE ok', {
  994:            `[forge-child-select] AiFormItem QUERY_SOURCE FAIL [${source.sourceType}/${source.sourceKey}]`,
  1072:      console.warn(`[AiFormItem] 加载 ${props.field?.field || ''} 选项失败:`, {

forge-admin-ui/src/views/app-center/components/designer/forge-form-designer/composables/useForgePropertyPanel.part1.js
  275:// KeepAlive 缓存页切回时 props 未必变化，但 store 可能已被其它设计器实例覆盖，需强制重新同步
  356:const componentTypeLabel = computed(() => isCrudBlock.value ? '系统 AiCrudPage 组件' : isField.value ? 'AiForm 字段组件' : isLayout.value ? '布局组件' : selectedComponent.value?.componentKey || '组件')
  357:const panelDescription = computed(() => selectedComponent.value ? componentTypeLabel.value : 'AiForm / AiCrudPage 通用配置')
  745:  { keys: ['弹窗', '抽屉', 'modal', 'drawer', '打开方式'], label: '表单属性 / AiForm 布局', formTab: 'basic', formExpand: ['layout'] },
  1155:// ─── 级联选项（下拉级联）：一站式产出运行时 AiFormItem 消费的 props.cascade ─────
  1344:/** 列表画布（GridBlockRenderer）专属的栅格属性：表单画布（AiFormLayoutNodes / n-grid）不消费，表单侧统一属性面板排除 */

forge-admin-ui/src/views/system/schemas/systemEditLayout.js
  48: * 将分区字段包成 AiForm card（顶标签三列布局）

forge-admin-ui/src/views/system/user.vue
  62:  // 先停止领域 watcher 再清空草稿；旧异步请求只持有已释放实例。

forge-admin-ui/src/components/DictSelect.vue
  53:/** 异步 Host，避免 DictSelect → Host → AiForm → AiFormItem → DictSelect TDZ */
  123:  // 静态父级/关联过滤，便于非 AiForm 场景直接使用

forge-admin-ui/src/views/system/menuPageLocalComponents.js
  3:import { AiForm } from '@/components/ai-form'
  20:  AiForm,

forge-admin-ui/src/views/flow/model.vue
  221:          <AiForm

forge-admin-ui/src/components/ai-form/AiFormLayoutNodes.vue
  10:      <AiFormItem
  21:      </AiFormItem>
  23:      <AiFormLayoutNodes
  39:      </AiFormLayoutNodes>
  41:      <AiFormLayoutNodes
  57:      </AiFormLayoutNodes>
  84:        <AiFormLayoutNodes
  100:        </AiFormLayoutNodes>
  128:          <AiFormLayoutNodes
  144:          </AiFormLayoutNodes>
  165:          <AiFormLayoutNodes
  181:          </AiFormLayoutNodes>
  185:      <AiFormSectionTitle
  195:      <AiFormGroupTitle
  234:        <AiFormLayoutNodes
  249:        </AiFormLayoutNodes>
  257:        <AiFormLayoutNodes
  272:        </AiFormLayoutNodes>
  319:      <AiFormLayoutNodes
  335:      </AiFormLayoutNodes>
  361:import AiFormGroupTitle from './AiFormGroupTitle.vue'
  362:import AiFormItem from './AiFormItem.vue'
  363:import AiFormSectionTitle from './AiFormSectionTitle.vue'
  366:  name: 'AiFormLayoutNodes',
  398:  // 设计器预览模式：空布局容器渲染可见占位（与 AiForm.keepEmptyLayoutNodes 配套）
  443:  // widget 虚拟组件（nodeType: 'widget'）由 AiFormItem 内部的 PageWidgetRenderer 渲染
  551:  // 已绑定业务字段的 transfer 等：必须走 AiFormItem（标签/校验/样式/字段事件），
  1067:  return !isLegacyGroupTitleNode(node) && ['divider', 'elDivider', 'AiFormSectionTitle', 'aiFormSectionTitle', 'formSectionTitle', 'FormSectionTitle']

forge-admin-ui/src/components/ai-form/aiFormItemLocalComponents.js
  1:/** Components for AiFormItem Options shell.
  3: * localComponents → DictSelect → Host → AiForm → AiFormItem → localComponents 的 TDZ 环。
  16:import AiFormDatePicker from './AiFormDatePicker.vue'
  17:import AiFormArrayField from './AiFormArrayField.vue'
  18:import AiFormGroupTitle from './AiFormGroupTitle.vue'
  19:import AiFormSectionTitle from './AiFormSectionTitle.vue'
  60:  AiFormDatePicker,
  61:  AiFormArrayField,
  62:  AiFormGroupTitle,
  63:  AiFormSectionTitle,

forge-admin-ui/src/views/system/menu.vue
  399:        <AiForm
  456:        </AiForm>
  527:  AiForm,
  628:// 保留历史页面公开编排接口；模板 ref 直接连接 composable 的真实实例。

forge-admin-ui/src/components/ai-form/aiFormItemUtils.js
  1:/** Pure helpers extracted from AiFormItem. */

forge-admin-ui/src/utils/http/interceptors.js
  539:    // 获取认证存储实例

forge-admin-ui/src/components/lowcode-builder/designer-core/panel/UnifiedComponentPalette.vue
  91:  AiForm: DocumentTextOutline,

forge-admin-ui/src/components/ai-form/AiFormDatePicker.vue
  2:  <!-- 包装 n-date-picker：统一接线 Naive DatePicker Slots；业务绑定由 AiFormItem 透传 -->
  35:  name: 'AiFormDatePicker',

forge-admin-ui/src/components/lowcode-builder/shared/runtime-crud-props.js
  7: * 表单布局：设计态 formDesignerSchema → 统一 uiDocument → AiForm schema，
  997:    // AiFormItem.getPlaceholder 优先读顶层 placeholder

forge-admin-ui/src/components/lowcode-builder/page/page-schema-layout.js
  664:  else if (['data-table', 'AiCrudPage', 'AiTable', 'AiForm', 'detail-info'].includes(blockType)) {
  706:  if (['AiForm', 'detail-info'].includes(blockType) && next.heightMode === 'fixed')
  999:  if (blockType === 'AiForm') {
  1801:  if (blockType === 'AiForm')

forge-admin-ui/src/components/lowcode-builder/page/ListPagePropertyPropsTabPart2.vue
  78:              <template v-if="['AiCrudPage', 'AiForm', 'AiTable'].includes(selectedBlock.blockType)">
  86:                <template v-if="selectedBlock.blockType === 'AiForm'">
  351:                    <template v-else-if="selectedBlock.blockType === 'AiForm'">
  1100:                  <n-collapse-item v-if="selectedBlock.blockType === 'AiForm' && propertySectionVisible(['按钮与折叠', '按钮', '提交', '重置', '取消', '折叠', '校验'])" name="form-actions">
  1130:                        :value="resolveAiFormFlags(selectedBlock)"
  1131:                        @update:value="updateAiFormFlags"

forge-admin-ui/src/components/lowcode-builder/page/composables/useListPageGridDesigner.part1.js
  510:  'AiForm': ['cancelText', 'resetText', 'submitText', 'xGap', 'yGap', 'gridCols', 'labelPlacement', 'labelAlign', 'labelWidth', 'size', 'createApi', 'maxVisibleFields', 'showActions', 'showSubmit', 'showReset', 'showCancel', 'enableCollapse', 'showFeedback'],
  841:  if (!['AiCrudPage', 'AiForm', 'data-table'].includes(selectedBlock.value?.blockType))
  1390:    propertyCollapseExpandedNames.value = block?.blockType === 'AiForm'

forge-admin-ui/src/components/ai-form/__tests__/control-props.spec.js
  28:  it('strips readonly and disabled so AiFormItem can own those states', () => {
  53:  it('strips options so AiFormItem currentOptions is not overridden by empty designer leftovers', () => {

forge-admin-ui/src/components/lowcode-builder/page/composables/useListPageGridDesigner.part4.js
  425:  if (heightMode === 'auto' && ['AiForm', 'detail-info'].includes(source.blockType))
  914:  if (block.blockType === 'AiForm') {

forge-admin-ui/src/components/ai-form/__tests__/AiFormItem.spec.js
  3:import AiFormItem from '../AiFormItem.vue'
  61:const AiFormDatePickerStub = {
[Results truncated. Showing 197 of 645 matching lines. Use offset=197 to see more, or narrow the search.]
</workspace_result>

### Turn 169 (Function)
[tool_response]
Result of search in '.' (total 16 files):
- forge-admin-ui/src/components/ai-form/AiFormItem.vue
- forge-admin-ui/src/components/ai-form/AiForm.vue
- forge-admin-ui/src/components/ai-form/aiFormItem.css
- forge-admin-ui/src/components/ai-form/aiFormItemUtils.js
- forge-admin-ui/src/components/ai-form/AiFormLayoutNodes.vue
- forge-admin-ui/src/components/ai-form/aiFormItemLocalComponents.js
- forge-admin-ui/src/components/ai-form/__tests__/aiFormItemUtils-affix.spec.js
- forge-admin-ui/src/components/ai-form/AiFormDatePicker.vue
- forge-admin-ui/src/components/ai-form/__tests__/AiFormItem.spec.js
- forge-admin-ui/src/components/ai-form/AiFormSectionTitle.vue
- forge-admin-ui/src/components/ai-form/__tests__/AiFormArrayField.spec.js
- forge-admin-ui/src/components/ai-form/__tests__/AiFormLayoutNodes.spec.js
- forge-admin-ui/src/components/ai-form/AiFormArrayField.vue
- forge-admin-ui/src/components/ai-form/__tests__/AiForm-layout-preview.spec.js
- forge-admin-ui/src/components/ai-form/__tests__/AiForm-section-nav.spec.js
- forge-admin-ui/src/components/ai-form/AiFormGroupTitle.vue


### Turn 170 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/form-plugins/src/canvas/FormCanvas.vue
  26:const designing = computed(() => designer.state.mode === 'design')
  37:const previewNodes = computed(() => {
  143:        :show-feedback="designer.schema.behavior?.showFeedback !== false && !designing"
  148:          v-if="designing"
  174:              :designing="designing"
  185:          <template v-for="node in previewNodes" :key="node.id">
  192:                :designing="false"
  199:              :designing="false"
</workspace_result>

### Turn 171 (Function)
[tool_response]
... 84 lines not shown ...
apps/
└── designer-playground/      # 现 app/ 演化：壳 + 双设计器装配演示
```

宿主项目最小接入：
    90|
```ts
import { ForgeFormDesigner } from '@forge/form-designer'
import { NaiveUiAdapter } from '@forge/designer-adapters-naive'
import { myFieldPlugins } from './plugins'

<ForgeFormDesigner
  v-model:schema="schema"
  :ui="NaiveUiAdapter"
  :plugins="myFieldPlugins"
   100|  :height="'100%'"
/>
```

流程同理：`ForgeFlowDesigner` + `v-model:model` + `nodePlugins`。

### 2.2 运行时内核（designer-core）

```ts
interface DesignerKernel<TModel> {
   110|  model: TModel
  history: HistoryStack<TModel>
  selection: SelectionState
  mode: 'design' | 'preview'
  bus: Emitter<DesignerEvents>
  registry: Registry
}
```

- **禁止**内核依赖 Naive / 具体业务 mock  
   120|- 表单内核与流程内核共享 `HistoryStack`、`Selection` 模式，模型类型分叉  

### 2.3 扩展注册表（核心扩展点）

#### 表单：FieldPlugin

```ts
interface FieldPlugin {
  type: string                    // componentKey
  label: string
   130|  group?: string                  // 货架分组
  icon?: string
  publishable?: boolean
  createDefault: () => FieldNode
  /** 画布预览（设计/预览态） */
... 199 lines not shown ...

### Turn 172 (Assistant)
设计器和「填表 / 看流程」是三层能力，不要指望只挂设计器就能全覆盖。

### 分层

| 能力 | 干什么 | 现在在哪 |
|---|---|---|
| 设计器 | 配 schema / 流程模型 | `ForgeFormDesigner` / `ForgeFlowDesigner` |
| 表单渲染 | 用户填报、校验、提交 | **运行时表单组件**（读同一份 schema） |
| 流程查看 | 实例状态图、日志、回放 | **运行态查看器**（只读模型 + Token/任务数据） |

### 表单渲染怎么做

设计器产出的是 schema（`getSchema()`）。业务页要用**渲染器**吃这份 schema，而不是再开设计器。

- **forge-designer 里**：`FormCanvas` 的「预览」只是设计器内演示（`designing=false`），**不是**独立可嵌入的正式填报表单包。
- **现网参考**：`forge-admin-ui` 的 `AiForm`（待办/发起里就是这样用设计器 schema 填业务表）。

新项目典型接法：

```text
设计器保存 schema → 后端存库
发起/待办/详情 → 拉 schema + 业务数据/字段权限
→ <AiForm :schema="…" v-model="formData" />（或你们自研的同契约渲染器）
```

权限（可见/可写/必填）来自流程任务上下文，叠在 schema 上，仍由渲染器消费。

若新项目不引整个 admin-ui：要么抽 `AiForm` 成独立包，要么按 `contract/form-*.json` 自己写渲染器；**契约对齐设计器，组件可以另起**。

### 流程查看怎么做

设计器是编辑；查看是**只读图 + 实例状态**（`docs/16`）。

| 部分 | 现状 |
|---|---|
| 几何/画布 | 可复用 `@forge/flow-geometry` + `FlowCanvas` 只读（关拖拽） |
| 演示回放 | 设计器「预览」里有拓扑帧 demo（`useFlowPlayback`） |
| 真实实例图 | 要接 Flowable：节点状态、Token/审批轨迹、日志表 |
| 独立 `ForgeFlowViewer` | **尚未做成正式嵌入组件**，文档里是落地项 |

新项目典型接法：

```text
流程详情 API → { model, finishedNodeIds, workingNodeIds, tokens/logs }
→ 只读流程图（复用几何）+ 状态着色 + 可选回放
→ 下方流程日志表（同一数据源）
```

待办办理页通常是：**上面/左边 AiForm 填业务，旁边或抽屉里流程图查看**——两套组件拼页，不是一个设计器包打天下。

### 和「只集成一种设计器」的关系

- 只要配表单：集成表单设计器 + **表单渲染器**。  
- 只要配流程：集成流程设计器 +（可选）**流程查看器**；填业务表仍要表单渲染器。  
- 完整审批产品：设计器（配）+ 渲染器（填）+ 查看器（看）+ Flowable（跑）。

### 一句话

- **设计** → forge-designer 嵌入组件  
- **填表** → 同 schema 的运行时表单（现网看 `AiForm`；designer 预览不能当生产填报）  
- **看流程** → 只读图 + 实例 API（几何可复用；完整 Viewer 还要你们按 `docs/16` 装配）

如果你下一步是「新项目最小可跑：发起填表 + 待办 + 看图」，可以按这个拆包列一版依赖清单（哪些从 designer 引、哪些从 admin-ui 抽、哪些自己写）。

### Turn 173 (Human)
<timestamp>Thursday, Nov 19, 2026, 11:57 PM (UTC+8)</timestamp>
<user_query>
你现在不需要关注 forge-admin 的任何信息，需要把流程设计器和表单设计器当成独立的库，我现在主要关心的是在其他的项目如何使用
</user_query>

### Turn 174 (Assistant)
按独立库视角，只看 `forge-designer` 对外能怎么用。
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/20-嵌入装配指南.md
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/package.json
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/package.json
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages
- pattern: ForgeForm|ForgeFlow|export \{|Viewer|Renderer|Runtime
- glob: **/package.json
[tool_request: Glob]
- glob_pattern: **/forge-designer/packages/*/package.json

### Turn 175 (Function)
[tool_response]
# 20 · 嵌入装配指南

> playground（`app/`）是参考装配；宿主项目应只依赖公开 API，不深挖画布内部。

## 1. 最小接入

```js
import {
  ForgeFormDesigner,
    10|  ForgeFlowDesigner,
} from 'forge-designer/embed' // 本地：app/src/embed

// 表单
<ForgeFormDesigner :plugins="extraFieldPlugins" />

// 流程
<ForgeFlowDesigner :plugins="extraNodePlugins" />
```

    20|`FormDesigner` / `FlowDesigner` 内部已 `provide`：

| Key | 内容 |
|---|---|
| `designerKey` / `flowKey` | 设计器 API |
| `registryKey` | Field/Node 插件表 |
| `formRuntimeKey` | UserPicker / DeptPicker / dataSource / **CanvasField** / Icon / createField / groupedSpecs / iconForField |
| `flowRuntimeKey` | Icon / OrgTree / dataSource / participantLabel / NODE_MENU |

`CanvasField` 须注入到 `formRuntime`：多列/页签/分组布局递归依赖它。
    30|
宿主若自建壳，需同样 provide 这些键，并调用：

- `createFormDesigner(schemaApi)` / `createFlowDesigner(modelApi)`
- 或使用 playground 的 `useFormDesigner` / `useFlowDesigner` 薄封装

## 1.1 读取保存载荷（Schema）

设计器工具栏「获取 Schema」与顶栏「保存」都会打开当前设计的保存载荷预览。程序侧：

    40|```js
const formRef = ref(null)
const flowRef = ref(null)

// 组件 expose / create*Designer 均提供 getSchema()
const formSchema = formRef.value.getSchema()   // 表单：ensureForm 后的深拷贝
const flowSchema = flowRef.value.getSchema()   // 流程：{ processId, name, settings, nodes, edges }

// 也可监听保存
<ForgeFormDesigner ref="formRef" @save="payload => api.saveForm(payload)" />
    50|<ForgeFlowDesigner ref="flowRef" @save="payload => api.saveFlow(payload)" />
```

`getSchema()` 返回**纯对象深拷贝**，与将来 POST 服务端的数据结构一致；不要直接改返回值指望写回画布（写回请用 `applyJson` / 宿主 `setSchema`）。

## 2. 扩展插件

见 [18-扩展指南](./18-扩展指南.md)。同 `type` 覆盖内置。

```js
    60|import { createDesignerRegistry } from '@/embed'

const registry = createDesignerRegistry({
  fields: [myFieldPlugin],
  nodes: [myNodePlugin],
})
```

## 3. 包边界（T7 收口）

    70|| 包 | 职责 |
|---|---|
| `@forge/designer-core` | Registry、inject 键、History/Selection |
| `@forge/form-schema` / `flow-schema` | 类型冻结 |
| `@forge/flow-geometry` | 正交连线几何 |
| `@forge/form-plugins` | Preview/Inspector、全部表单画布（Shelf/Canvas/CanvasField/布局/子表）、`createFormDesigner`、DnD |
| `@forge/flow-plugins` | NodeView、FlowCanvas/NodeCatalog、边层、回放、`createFlowDesigner`、图工具 |
| `app/` | **仅装配**：Designer 壳、widgets、schema/flowModel 契约、runtime provide、embed |

## 4. 本地验证
    80|
```bash
cd forge-designer/app
pnpm install
pnpm dev     # http://127.0.0.1:5175
pnpm build
```

打开 fixtures 样例 → 拖拽字段/节点 → 半程回放 → 自定义 Plugin 冒烟。


### Turn 176 (Function)
[tool_response]
{
  "name": "forge-designer-workspace",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "npm run dev --prefix app",
    "build": "npm run build:types && npm run build:app",
    "build:types": "tsc -b packages/form-schema/tsconfig.json packages/flow-schema/tsconfig.json packages/designer-core/tsconfig.json packages/flow-geometry/tsconfig.json",
    "build:app": "npm run build --prefix app",
    10|    "smoke": "node scripts/embed-smoke.mjs",
    "check:contracts": "node scripts/check-contract-types.mjs",
    "accept:geometry": "node scripts/geometry-accept.mjs",
    "quality": "npm run check:contracts && npm run smoke && npm run build:types && npm run accept:geometry && npm run build:app"
  },
  "devDependencies": {
    "typescript": "^7.0.2"
  }
}


### Turn 177 (Function)
[tool_response]
{
  "name": "forge-designer",
  "private": true,
  "type": "module",
  "version": "0.0.1",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
    10|  },
  "dependencies": {
    "naive-ui": "^2.42.0",
    "sortablejs": "^1.15.7",
    "vue": "^3.5.20",
    "vuedraggable": "4.1.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^6.0.1",
    "vite": "^7.1.5"
    20|  }
}


### Turn 178 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
No matches found
</workspace_result>

### Turn 179 (Function)
[tool_response]
Result of search in '.' (total 6 files):
- forge-designer/packages/form-plugins/package.json
- forge-designer/packages/flow-plugins/package.json
- forge-designer/packages/flow-geometry/package.json
- forge-designer/packages/flow-schema/package.json
- forge-designer/packages/form-schema/package.json
- forge-designer/packages/designer-core/package.json


### Turn 180 (Assistant)
把 `forge-designer` 当成独立库看，当前用法可以概括成下面几条。

### 库现在是什么形态

- 是 **Vue3 monorepo**，不是已经发到 npm 的成品包名。
- 其它项目接入方式：workspace / `file:` / git submodule，指到本仓。
- **对外入口**：`app/src/embed`（薄壳）+ `packages/*`（能力包）。
- playground（`app/`）只是参考装配，业务项目应只碰公开 API。

| 包 | 用途 |
|---|---|
| `@forge/form-plugins` | 表单设计器能力 + `createFormDesigner` |
| `@forge/flow-plugins` | 流程设计器能力 + `createFlowDesigner` |
| `@forge/flow-geometry` | 正交连线几何 |
| `@forge/designer-core` | Registry / inject 键 |
| `@forge/form-schema` / `@forge/flow-schema` | 类型契约 |
| `app/src/embed` | `ForgeFormDesigner` / `ForgeFlowDesigner` 一键挂载 |

### 其它项目怎么用设计器

**只要表单：**

```vue
<script setup>
import { ref } from 'vue'
import { ForgeFormDesigner } from '…/forge-designer/app/src/embed'

const formRef = ref(null)
function onSave(schema) {
  // POST 到你的后端
}
</script>

<template>
  <div style="height:100%;min-height:0">
    <ForgeFormDesigner ref="formRef" @save="onSave" />
  </div>
</template>
```

**只要流程：** 换成 `ForgeFlowDesigner`，不要挂表单组件。

**读结果：**

```js
formRef.value.getSchema()  // 表单 schema
flowRef.value.getSchema()  // { processId, name, settings, nodes, edges }
```

扩展字段/节点：`plugins`（见 `docs/18`）。同 `type` 覆盖内置。

宿主要求：Vue 3；容器有高度；按文档提供对应 `formRuntime` / `flowRuntime`（只用一种就只提供一种）。

### 表单「渲染」、流程「查看」——库内边界（重要）

以独立库论，**当前正式交付的是设计器**，不是完整运行时产品套件：

| 需求 | 库内现状 | 其它项目怎么做 |
|---|---|---|
| 设计表单/流程 | ✅ `Forge*Designer` | 直接嵌入 |
| 业务填报表单渲染 | ❌ 尚无独立 `ForgeFormRenderer` | 设计器「预览」只是设计态演示；生产填报需你们基于 **同一份 form schema 契约**自研渲染器，或后续从本库拆出 Renderer 包 |
| 流程实例查看/回放 | ⚠️ 有几何 + 设计器内演示回放，无独立 `ForgeFlowViewer` | 可用 `@forge/flow-geometry` + `FlowCanvas` 只读组装；真实实例状态要你们接引擎 API 后喂给查看层（`docs/16` 描述的是目标能力） |

也就是说：

```text
其它项目
├── 配：ForgeFormDesigner / ForgeFlowDesigner   ← 本库已有
├── 填：FormRenderer(schema, value, permissions) ← 要自建或等库补包
└── 看：FlowViewer(model, instanceStatus)      ← 几何可复用，查看器要自建或等库补包
```

契约锚点在本库：`contract/`、`fixtures/`、`@forge/form-schema`、`@forge/flow-schema`。渲染器/查看器应对齐这些，而不是反抠设计器内部。

### 推荐接入姿势（新项目）

1. 依赖本仓 workspace，先只引 `embed` 里你要的那一个设计器。  
2. 保存用 `@save` / `getSchema()`，自己持久化。  
3. 填表页、流程详情页 **另写组件**，只消费 schema/model + 业务数据；需要画流程图时再引 `@forge/flow-geometry` / `FlowCanvas`。  
4. 扩展用 Plugin，不改库源码。  
5. 本地对照：`forge-designer/app` → `pnpm dev`，`?surface=form` / `?surface=flow`。

权威文档仍在本库：`docs/20`（嵌入）、`docs/18`（扩展）、`docs/16`（流程查看目标边界）。

若你下一步要的是「库对外再导出 `ForgeFormRenderer` / `ForgeFlowViewer` 最小 API」，可以按契约先定接口，再在本库补包；那是产品化下一步，不是现在 embed 已经带齐的。

### Turn 181 (Human)
<timestamp>Friday, Nov 20, 2026, 12:01 AM (UTC+8)</timestamp>
<user_query>
这个放在下一步，我需要先把项目在了解清楚一些，下一个问题，目前先开始表单设计器，目前的我们的表单设计器有很多的组件，每个组件有很多的属性，可能对于我的新项目来说有的属性可能不需要，有的需要的属性不在里面，这时候需要怎么处理
</user_query>

### Turn 182 (Assistant)
先查表单字段属性与 Inspector/插件的扩展点，再说明「减属性 / 加属性」该怎么做。
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/18-扩展指南.md
- limit: 120
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src
- pattern: Inspector|createDefaultFieldInspectors|FieldProps|priority|surface|props\.|field-props|specOf|contract
- glob: *.{js,ts,vue,md}
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/contract/form-field-props.json
- limit: 80
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/designer-core
- pattern: InspectorBlock|FieldPlugin|inspectors

### Turn 183 (Function)
[tool_response]
# 18 · 设计器扩展指南（FieldPlugin / NodePlugin）

> 状态：T7 已收口；Preview/Inspector/NodeView 均走官方插件包。  
> 相关：`docs/17-设计器组件化架构方案.md`、`docs/20-嵌入装配指南.md`、`@forge/designer-core`

## 1. 快速接入

```js
import { ForgeFormDesigner, ForgeFlowDesigner } from '@/embed'
    10|import { markRaw, defineComponent, h } from 'vue'

const MyBadgePreview = markRaw(defineComponent({
  props: { field: Object, designing: Boolean },
  setup(props) {
    return () => h('div', { class: 'my-badge' }, props.field?.label || '徽标')
  },
}))

const myFieldPlugin = {
    20|  type: 'myBadge',
  label: '徽标',
  group: '扩展',
  createDefault: () => ({
    id: `f_${Date.now()}`,
    componentKey: 'myBadge',
    label: '徽标',
    layout: { span: 24 },
    fieldBinding: { fieldCode: '' },
    props: {},
    30|  }),
  Preview: MyBadgePreview,
  placement: { allowInColumn: true, allowInSubTable: true, allowInTabs: true },
}

// 表单
<ForgeFormDesigner :plugins="[myFieldPlugin]" />

// 流程
const MyGateView = markRaw(defineComponent({
    40|  props: { node: Object, selected: Boolean, hot: Boolean },
  setup(props) {
    return () => h('div', { class: 'my-gate', 'data-on': props.selected }, props.node?.name || '闸')
  },
}))

const myNodePlugin = {
  type: 'myGate',
  label: '自定义闸',
  publishable: true,
    50|  paletteGroup: 'node',
  createDefault: () => ({
    id: `N_${Date.now()}`,
    nodeType: 'myGate',
    name: '自定义闸',
    x: 0,
    y: 0,
    config: {},
  }),
  NodeView: MyGateView,
    60|  ports: { canBeSource: true, canBeTarget: true },
  measureSize: () => ({ w: 140, h: 44 }),
}
<ForgeFlowDesigner :plugins="[myNodePlugin]" />
```

同 `type` 会覆盖内置插件。`StudioNode` 负责缩放手柄；外观完全由 `NodeView` 决定。

## 2. 运行时解析

    70|| 能力 | 入口 |
|---|---|
| 注册表 | `createDesignerRegistry({ fields, nodes })` → `provide(registryKey)` |
| 字段预览 | `PluginFieldPreview` → `registry.getField(componentKey).Preview` |
| 放置规则 | `resolveAllowInColumn/SubTable/Tabs(field, registry)` |
| 节点货架 | `NodeCatalog` → `registry.listNodes()`（无 Registry 时回退 `NODE_MENU`） |

## 3. 绞杀进度

| 项 | 状态 |
    80||---|---|
| `FieldPlugin` / `NodePlugin` 类型 + `createRegistry` | ✅ `@forge/designer-core` |
| 内置字段/节点批量注册 | ✅ `app/src/plugins/*`（Preview/NodeView 来自官方包） |
| 嵌入壳 | ✅ `app/src/embed/*` |
| `@forge/form-plugins` Preview | ✅ `packages/form-plugins/src/previews/*` + `createPreviewMap` |
| `@forge/form-plugins` Inspector | ✅ 布局 Basic + 默认五块属性表单均在包内 |
| `@forge/flow-plugins` NodeView | ✅ `BuiltinNodeView` |
| `@forge/flow-plugins` Inspector | ✅ 节点面板 + 审批/子流程表单均在包内 |
| 宿主运行时 inject | ✅ `formRuntime`（选择器）/ `flowRuntime`（图标、OrgTree、dataSource） |
| 画布 `NodeView` | ✅ `StudioNode` 宿主 + `BuiltinNodeView`；端口走 `ports` |
    90|
## 4. 约定

- 新字段 / 新节点**必须**走 Plugin，禁止在 `FieldPreview` / `NODE_MENU` 再堆 `case`。
- `Preview` / `NodeView` 请 `markRaw`，避免被做成深度响应式。
- 放置默认偏严：未声明 `placement` 时回退硬编码禁入集合（`sortablePresets`）。


### Turn 184 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/form-plugins/src/useFormDesigner.ts
  65: *   specOf: (key: string) => object | null,
  75:    specOf,
  97:  const selectedSpec = computed(() => selected.value ? specOf(selected.value.componentKey) : null)
  196:        ? sel.props.activeTabKey
  435:    parent.props.columns = next
  436:    parent.props.ratio = defaultRatio(next)
  444:    if (parent.props.ratio === ratio)
  447:    parent.props.ratio = ratio

forge-designer/packages/form-plugins/src/index.ts
  2: * @forge/form-plugins — 官方字段 Preview / Inspector / 布局 / DnD
  6:  InspectorBlock,
  14:  createDefaultFieldInspectors,
  15:  createLayoutFieldInspectors,
  17:  FieldPropsForm,
  21:} from './createFieldInspectors.js'

forge-designer/packages/form-plugins/src/canvas/CanvasField.vue
  32:const isLayout = computed(() => isLayoutField(props.field))
  33:const isGroupTitle = computed(() => isGroupTitleField(props.field))
  34:const isColumn = computed(() => isColumnLayoutField(props.field))
  35:const isSubTable = computed(() => isSubTableField(props.field))
  36:const isTabs = computed(() => isTabsField(props.field))
  37:const boxStyle = computed(() => fieldBoxStyle(props.field))
  117:          <span class="label-sub">{{ field.props.subtitle }}</span>

forge-designer/packages/form-plugins/src/layout/FieldGroupTitle.vue
  21:const groupAlign = computed(() => groupTitleAlign(props.field))
  22:const nestedList = computed(() => Array.isArray(props.nestedChildren) ? props.nestedChildren : [])

forge-designer/packages/form-plugins/src/layout/FieldSubTableLayout.vue
  53:  if (!props.designing)
  59:  const mode = props.field.props?.rowHeight || 'common'
  71:const showGridCheck = computed(() => props.field.props?.showCheck !== false)
  72:const showGridSeq = computed(() => props.field.props?.showSeq !== false)
  100:  const next = [...(props.field.children || [])]
  108:  () => props.field.children,
  116:    if (!props.designing)
  135:  designer.commitSubTableColumns(props.field.id, allowed)
  176:  if (!props.designing)
  188:    element.props.columnWidth = next

forge-designer/packages/form-plugins/src/subtable/SubTableRuntime.vue
  31:  for (const col of props.columns || [])
  54:const showIndexCol = computed(() => props.showCheck || props.showSeq)
  65:  ...(props.columns || []).map(col => ({ label: col.label || '未命名', value: col.id })),
  142:watch(() => props.columns?.map(c => c.id).join(','), () => {
  254:  const sk = filterFieldId.value || props.columns?.[0]?.id || ''
  299:  const cols = props.columns || []
  306:  a.download = `${props.label || '子表'}.csv`
  333:    const cols = props.columns || []

forge-designer/packages/form-plugins/src/subtable/GridCellPreview.vue
  24:const key = computed(() => props.field?.componentKey || '')
  72:  const custom = props.field?.props?.placeholder

forge-designer/packages/form-plugins/src/subtable/SubTableCell.vue
  25:const key = computed(() => props.field?.componentKey || 'input')
  29:  const options = props.field?.props?.options
  54:  if (props.field?.props?.placeholder)
  55:    return props.field.props.placeholder
  82:    return props.compact ? '请选择' : `请选择${props.field?.label || ''}`
  83:  return props.compact ? '请输入' : `请输入${props.field?.label || ''}`
  87:  get: () => props.modelValue,
  92:  () => [props.field?.componentKey, props.field?.props?.dictType, props.field?.dataSource?.dictType],
  99:  const componentKey = props.field?.componentKey
  101:    const dictType = props.field.dataSource?.dictType || props.field.props?.dictType || ''

forge-designer/packages/form-plugins/src/subtable/SubTableRowDrawer.vue
  17:  get: () => props.show,
  22:  if (!props.row)
  24:  props.row.values = { ...(props.row.values || {}), [colId]: value }

forge-designer/packages/form-plugins/src/subtable/subTableColWidth.js
  3: * props.columnWidth / 运行态 widthOverrides 可覆盖。

forge-designer/packages/form-plugins/src/createBuiltinFieldPlugins.js
  6:  createDefaultFieldInspectors,
  7:  createLayoutFieldInspectors,
  8:} from './createFieldInspectors.js'
  15: *   specOf: (key: string) => object | null,
  21:  const { createField, fieldSpecs, specOf, fallbackPreview } = deps
  23:  const defaultInspectors = createDefaultFieldInspectors()
  24:  const layoutInspectors = createLayoutFieldInspectors()
  39:      inspectors: layoutInspectors[type] || defaultInspectors,
  56:    const spec = specOf(resolved) || { type: alias, label: alias }

forge-designer/packages/form-plugins/src/PluginFieldPreview.vue
  19:  const plugin = registry?.getField?.(props.field.componentKey)
  20:    || registry?.getField?.(props.field.shelfType)

forge-designer/packages/form-plugins/src/layout/FieldTabsLayout.vue
  39:const tabItems = computed(() => normalizeTabs(props.field.props?.tabs))
  41:  const key = props.field.props?.activeTabKey
  50:  const next = childrenOfTab(props.field.children, activeTabKey.value)
  58:  () => [props.field.children, props.field.props?.tabs, props.field.props?.activeTabKey],
  72:    props.field.props ||= {}
  73:    props.field.props.tabs = normalizeTabs(next)
  74:    if (!props.field.props.tabs.some(tab => tab.key === props.field.props.activeTabKey))
  75:      props.field.props.activeTabKey = props.field.props.tabs[0]?.key || ''
  83:  designer.commitTabPaneChildren(props.field.id, activeTabKey.value, allowed)
  117:  props.field.props ||= {}
  118:  props.field.props.activeTabKey = key

forge-designer/packages/form-plugins/src/layout/FieldColumnLayout.vue
  42:const columnCount = computed(() => normalizeColumnCount(props.field.props?.columns))
  43:const colMeta = computed(() => parseRatio(props.field.props?.ratio, columnCount.value))
  47:  const next = childrenToSlots(props.field.children, columnCount.value)
  55:  () => [props.field.children, props.field.props?.columns, props.field.props?.ratio],
  76:  designer.commitColumnSlots(props.field.id, slotLists.value.map((list, index) => (
  84:  designer.swapAdjacentColumns(props.field.id, col)

forge-designer/packages/form-plugins/src/createFieldInspectors.js
  2: * 字段 Inspector 块工厂 — 默认使用包内属性表单
  10:import FieldPropsForm from './forms/FieldPropsForm.vue'
  17:  FieldPropsForm,
  26:export function createDefaultFieldInspectors(overrides = {}) {
  30:    { id: 'props', label: '属性', pane: 'props', component: markRaw(forms.FieldPropsForm) },
  40:export function createLayoutFieldInspectors(overrides = {}) {
  43:    { id: 'props', label: '属性', pane: 'props', component: markRaw(forms.FieldPropsForm) },
  70:  FieldPropsForm,

forge-designer/packages/form-plugins/src/forms/FieldTypeExtras.vue
  216:        :value="designer.selected.props.format || 'text'"
  222:      <label><span>允许扫码输入</span><n-switch :value="!!designer.selected.props.scanInput" size="small" @update:value="designer.setProp('scanInput', $event)" /></label>
  223:      <label><span>可修改扫码结果</span><n-switch :value="designer.selected.props.scanEditable !== false" size="small" @update:value="designer.setProp('scanEditable', $event)" /></label>
  224:      <label><span>AI 语音录入</span><n-switch :value="!!designer.selected.props.aiVoice" size="small" @update:value="designer.setProp('aiVoice', $event)" /></label>
  229:        :value="designer.selected.props.rows || 3"
  237:      <label><span>AI 语音录入</span><n-switch :value="!!designer.selected.props.aiVoice" size="small" @update:value="designer.setProp('aiVoice', $event)" /></label>
  242:        :value="designer.selected.props.displayFormat || designer.selected.props.format || 'yyyy-MM-dd'"
  248:      <label><span>默认当天</span><n-switch :value="!!designer.selected.props.defaultToday" size="small" @update:value="designer.setProp('defaultToday', $event)" /></label>
  252:      <label><span>千分位</span><n-switch :value="!!designer.selected.props.thousandSeparator" size="small" @update:value="designer.setProp('thousandSeparator', $event)" /></label>
  256:        :value="designer.selected.props.precision ?? null"
  267:        <n-input :value="designer.selected.props.currencySymbol || '¥'" @update:value="designer.setProp('currencySymbol', $event)" />
  270:        <label><span>显示大写</span><n-switch :value="!!designer.selected.props.showChinese" size="small" @update:value="designer.setProp('showChinese', $event)" /></label>
  276:        <n-input :value="designer.selected.props.checkedText || '是'" @update:value="designer.setProp('checkedText', $event)" />
  279:        <n-input :value="designer.selected.props.uncheckedText || '否'" @update:value="designer.setProp('uncheckedText', $event)" />
  285:        :value="designer.selected.props.direction || 'horizontal'"
  292:        :model-value="designer.selected.props.options || []"
  293:        :colorful="!!designer.selected.props.colorful"
  301:        <n-input-number :value="designer.selected.props.maxCount || 9" :min="1" :max="99" style="width: 100%" @update:value="designer.setProp('maxCount', $event)" />
  305:          :value="designer.selected.props.maxSize || (key === 'imageUpload' ? 10 : 20)"
  313:          :value="designer.selected.props.acceptTypes || (key === 'imageUpload' ? '.jpg,.jpeg,.png,.gif,.webp' : '')"
  319:        <label><span>允许拍照</span><n-switch :value="!!designer.selected.props.enableCamera" size="small" @update:value="designer.setProp('enableCamera', $event)" /></label>
  325:        <n-select :value="designer.selected.props.level || 3" :options="regionLevels" @update:value="designer.setProp('level', $event)" />
  328:        <label><span>显示详细地址</span><n-switch :value="designer.selected.props.showDetail !== false" size="small" @update:value="designer.setProp('showDetail', $event)" /></label>
  335:          :value="designer.selected.props.defaultValueMode || 'fixed'"
  340:      <n-form-item v-if="(designer.selected.props.defaultValueMode || 'fixed') === 'fixed'" :show-label="false">
  344:          :model-value="userMulti ? (Array.isArray(designer.selected.props.defaultValue) ? designer.selected.props.defaultValue : []) : (designer.selected.props.defaultValue || null)"
  350:      <n-form-item v-else-if="designer.selected.props.defaultValueMode === 'formula'" :show-label="false">
  352:          :value="designer.selected.props.defaultFormula || ''"
  363:          :model-value="Array.isArray(designer.selected.props.selectScopeIds) ? designer.selected.props.selectScopeIds : []"
  391:          :value="designer.selected.props.allowViewData ? 'yes' : 'no'"
  404:          :value="designer.selected.props.defaultValueMode || 'fixed'"
  409:      <n-form-item v-if="(designer.selected.props.defaultValueMode || 'fixed') === 'fixed'" :show-label="false">
  413:          :model-value="orgMulti ? (Array.isArray(designer.selected.props.defaultValue) ? designer.selected.props.defaultValue : []) : (designer.selected.props.defaultValue || null)"
  419:      <n-form-item v-else-if="designer.selected.props.defaultValueMode === 'formula'" :show-label="false">
  421:          :value="designer.selected.props.defaultFormula || ''"
  432:          :model-value="Array.isArray(designer.selected.props.selectScopeIds) ? designer.selected.props.selectScopeIds : []"
  442:          :value="designer.selected.props.tooltip || ''"
  451:        <n-select :value="designer.selected.props.dateFormat || 'yyyyMMdd'" :options="seqDateFormats" @update:value="designer.setProp('dateFormat', $event)" />
  454:        <n-input-number :value="designer.selected.props.digits || 4" :min="1" :max="10" style="width: 100%" @update:value="designer.setProp('digits', $event)" />
  457:        <n-select :value="designer.selected.props.resetBy || 'day'" :options="seqReset" @update:value="designer.setProp('resetBy', $event)" />
  460:        <n-input :value="designer.selected.props.prefix || ''" @update:value="designer.setProp('prefix', $event)" />
  468:        :value="designer.selected.props.expression || ''"
  475:        :value="designer.selected.props.resultType || 'number'"
  483:        <n-input :value="designer.selected.props.text || designer.selected.label || '按钮'" @update:value="designer.setProp('text', $event)" />
  487:          :value="designer.selected.props.buttonType || 'primary'"
  500:        <n-input :value="designer.selected.props.targetObject || ''" placeholder="对象编码" @update:value="designer.setProp('targetObject', $event)" />
  503:        <n-input :value="designer.selected.props.displayField || ''" @update:value="designer.setProp('displayField', $event)" />
  506:        <n-input :value="designer.selected.props.refField || ''" @update:value="designer.setProp('refField', $event)" />
  511:      <n-input :value="designer.selected.props.dictType || designer.selected.dataSource?.dictType || ''" @update:value="designer.setProp('dictType', $event)" />
  518:        :value="designer.selected.props.content || ''"
  524:      <label><span>按 HTML 渲染</span><n-switch :value="!!designer.selected.props.contentIsHtml" size="small" @update:value="designer.setProp('contentIsHtml', $event)" /></label>
  530:          :value="designer.selected.props.rowHeight || 'common'"
  536:        <label><span>显示勾选列</span><n-switch :value="designer.selected.props.showCheck !== false" size="small" @update:value="designer.setProp('showCheck', $event)" /></label>
  537:        <label><span>显示序号列</span><n-switch :value="designer.selected.props.showSeq !== false" size="small" @update:value="designer.setProp('showSeq', $event)" /></label>
  542:      <n-input :value="designer.selected.props.penColor || '#1f2329'" @update:value="designer.setProp('penColor', $event)" />
  547:        :value="designer.selected.props.displayFormat || 'yyyy-MM-dd HH:mm:ss'"
  557:      <n-input :value="designer.selected.props.extKey || ''" @update:value="designer.setProp('extKey', $event)" />

forge-designer/packages/form-plugins/src/forms/FieldPropsForm.vue
  11:    if (property.surface === 'basic')
  19:    if (property.priority !== 'advanced')

forge-designer/packages/form-plugins/src/forms/OptionsEditor.vue
  17:  get: () => (Array.isArray(props.modelValue) ? props.modelValue : []),

forge-designer/packages/form-plugins/src/forms/FieldBasicForm.vue
  9:/** 布局类已迁独立 Inspector 面板；本表仅服务普通字段 */
  58:        <n-input v-model:value="designer.selected.props.subtitle" placeholder="显示在标题下方" />
  62:          v-model:value="designer.selected.props.definition"
  69:        <n-input v-model:value="designer.selected.props.tooltip" placeholder="鼠标悬停提示" />
  72:        <n-input v-model:value="designer.selected.props.placeholder" placeholder="请输入" />
  75:        <n-input v-model:value="designer.selected.props.defaultValue" type="textarea" :rows="2" />

forge-designer/packages/form-plugins/src/inspectors/TabsBasicPanel.vue
  14:    if (!tabs.some(tab => tab.key === designer.selected.props.activeTabKey))
  15:      designer.selected.props.activeTabKey = tabs[0]?.key || ''

forge-designer/packages/form-plugins/src/layout/tabsLayout.js
  1:/** 标签页：props.tabs + children.layout.tabKey（对齐氚云 Tab + TabGroupKey） */
[Results truncated. Showing 162 of 217 matching lines. Use offset=162 to see more, or narrow the search.]
</workspace_result>

### Turn 185 (Function)
[tool_response]
{
  "source": "forge-admin-ui/src/components/lowcode-builder/designer-core/spec/field-components.js",
  "extractedAt": "2026-11-17",
  "count": 33,
  "components": [
    {
      "type": "input",
      "label": "输入框",
      "group": "输入",
    10|      "desc": "单行文本录入",
      "aliases": [
        "text"
      ],
      "scope": "F",
      "dataSources": [],
      "layout": {
        "defaultSpan": 12
      },
      "print": {
    20|        "hidden": false,
        "breakAvoid": false
      },
      "fieldDefaults": {
        "fieldType": "TEXT",
        "businessFieldType": "TEXT",
        "dataType": "varchar",
        "componentType": "input",
        "length": 128,
        "precision": 2,
    30|        "queryType": "like"
      },
      "properties": [
        {
          "key": "placeholder",
          "title": "占位提示",
          "type": "string",
          "group": "输入行为",
          "priority": "common",
          "desc": ""
    40|        },
        {
          "key": "clearable",
          "title": "可清空",
          "type": "boolean",
          "group": "输入行为",
          "priority": "common",
          "default": true,
          "desc": ""
        },
    50|        {
          "key": "maxLength",
          "title": "最大长度",
          "type": "number",
          "group": "输入行为",
          "priority": "common",
          "min": 0,
          "desc": ""
        },
        {
    60|          "key": "showCount",
          "title": "显示字数",
          "type": "boolean",
          "group": "输入行为",
          "priority": "common",
          "default": false,
          "desc": "对应 Naive show-count（#count 默认字数统计）"
        },
        {
          "key": "size",
    70|          "title": "尺寸",
          "type": "select",
          "group": "外观",
          "priority": "common",
          "desc": "",
          "options": [
            {
              "label": "小",
              "value": "small"
            },
    80|            {
... 5188 lines not shown ...

### Turn 186 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/designer-core/src/registry.ts
  62:export interface InspectorBlock {
  86:export interface FieldPlugin {
  94:  inspectors?: InspectorBlock[]
  106:  inspectors?: InspectorBlock[]
  113:  registerField(plugin: FieldPlugin): void
  115:  getField(type: string): FieldPlugin | undefined
  117:  listFields(): FieldPlugin[]
  119:  useFields(plugins: FieldPlugin[]): void
  124:  const fields = new Map<string, FieldPlugin>()

forge-designer/packages/designer-core/src/index.ts
  14:  FieldPlugin,
  16:  InspectorBlock,
</workspace_result>

### Turn 187 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/designer-core/src/registry.ts
- offset: 60
- limit: 60
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/forms/FieldPropsForm.vue
- limit: 80
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/createFieldInspectors.js
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/createBuiltinFieldPlugins.js
- limit: 80
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src
- pattern: fieldSpecs|groupedSpecs|plugins|specOf|form-field-props
- glob: *.{js,vue}

### Turn 188 (Function)
[tool_response]
... 59 lines not shown ...
    60|
/** 属性面板块 */
export interface InspectorBlock {
  id: string
  label: string
  /** 基础 / 高级等子页签 */
  pane?: string
  component: Component
  /** 返回 false 则不显示该块 */
  when?: (ctx: unknown) => boolean
    70|}

/** 放置规则（表单字段） */
export interface PlacementRules {
  allowInSubTable?: boolean
  allowInColumn?: boolean
  allowInTabs?: boolean
}

export interface PortRules {
    80|  canBeSource?: boolean
  canBeTarget?: boolean
  defaultStartDirection?: 'top' | 'right' | 'bottom' | 'left'
  defaultEndDirection?: 'top' | 'right' | 'bottom' | 'left'
}

export interface FieldPlugin {
  type: string
  label: string
  group?: string
    90|  icon?: string
  publishable?: boolean
  createDefault: () => unknown
  Preview: Component
  inspectors?: InspectorBlock[]
  placement?: PlacementRules
}

export interface NodePlugin {
  type: string
   100|  label: string
  icon?: string
  publishable?: boolean
  paletteGroup?: 'node' | 'subProcess' | 'tool'
  createDefault: () => unknown
  NodeView: Component
  inspectors?: InspectorBlock[]
  ports?: PortRules
  /** 画布测宽高；缺省走几何默认 */
  measureSize?: (node: unknown) => { w: number, h: number }
   110|}

export interface Registry {
  registerField(plugin: FieldPlugin): void
  registerNode(plugin: NodePlugin): void
  getField(type: string): FieldPlugin | undefined
  getNode(type: string): NodePlugin | undefined
  listFields(): FieldPlugin[]
  listNodes(): NodePlugin[]
  useFields(plugins: FieldPlugin[]): void
... 37 lines not shown ...

### Turn 189 (Function)
[tool_response]
<script setup>
import { computed, inject } from 'vue'
import PropEditor from './PropEditor.vue'
import { designerKey } from '@forge/designer-core'

const designer = inject(designerKey)
const groups = computed(() => {
  const buckets = []
  for (const property of designer.selectedSpec?.properties || []) {
    10|    // 已在「基础」页签 FieldTypeExtras 展示的不重复
    if (property.surface === 'basic')
      continue
    const name = property.group || '属性'
    let bucket = buckets.find(item => item.name === name)
    if (!bucket) {
      bucket = { name, advanced: true, items: [] }
      buckets.push(bucket)
    }
    if (property.priority !== 'advanced')
    20|      bucket.advanced = false
    bucket.items.push(property)
  }
  return buckets.filter(item => item.items.length)
})
const expanded = computed(() => groups.value.filter(item => !item.advanced).map(item => item.name))
</script>

<template>
  <n-collapse :key="designer.selected?.id" :default-expanded-names="expanded">
    30|    <n-collapse-item v-for="group in groups" :key="group.name" :title="group.name" :name="group.name">
      <n-form label-placement="top" size="small" :show-feedback="false">
        <n-form-item
          v-for="property in group.items"
          :key="property.key"
          :label="property.type === 'options' ? '' : property.title"
        >
          <PropEditor
            :property="property"
            :model-value="designer.selected.props?.[property.key]"
    40|            :colorful="!!designer.selected.props?.colorful"
            @update:model-value="designer.setProp(property.key, $event)"
            @update:colorful="designer.setProp('colorful', $event)"
          />
        </n-form-item>
      </n-form>
    </n-collapse-item>
  </n-collapse>
</template>


### Turn 190 (Function)
[tool_response]
/**
 * 字段 Inspector 块工厂 — 默认使用包内属性表单
 */
import { markRaw } from 'vue'
import ColumnLayoutBasicPanel from './inspectors/ColumnLayoutBasicPanel.vue'
import TabsBasicPanel from './inspectors/TabsBasicPanel.vue'
import SubTableBasicPanel from './inspectors/SubTableBasicPanel.vue'
import GroupTitleBasicPanel from './inspectors/GroupTitleBasicPanel.vue'
import FieldBasicForm from './forms/FieldBasicForm.vue'
    10|import FieldPropsForm from './forms/FieldPropsForm.vue'
import DataSourceForm from './forms/DataSourceForm.vue'
import FieldStyleForm from './forms/FieldStyleForm.vue'
import FieldRuleForm from './forms/FieldRuleForm.vue'

const builtinForms = {
  FieldBasicForm,
  FieldPropsForm,
  DataSourceForm,
  FieldStyleForm,
    20|  FieldRuleForm,
}

/**
 * @param {Partial<typeof builtinForms>} [overrides]
 */
export function createDefaultFieldInspectors(overrides = {}) {
  const forms = { ...builtinForms, ...overrides }
  return [
    { id: 'basic', label: '基础', pane: 'basic', component: markRaw(forms.FieldBasicForm) },
    30|    { id: 'props', label: '属性', pane: 'props', component: markRaw(forms.FieldPropsForm) },
    { id: 'data', label: '数据', pane: 'data', component: markRaw(forms.DataSourceForm) },
    { id: 'style', label: '样式', pane: 'style', component: markRaw(forms.FieldStyleForm) },
    { id: 'rule', label: '规则', pane: 'rule', component: markRaw(forms.FieldRuleForm) },
  ]
}

/**
 * @param {Partial<typeof builtinForms>} [overrides]
 */
    40|export function createLayoutFieldInspectors(overrides = {}) {
  const forms = { ...builtinForms, ...overrides }
  const sharedTail = [
    { id: 'props', label: '属性', pane: 'props', component: markRaw(forms.FieldPropsForm) },
    { id: 'data', label: '数据', pane: 'data', component: markRaw(forms.DataSourceForm) },
    { id: 'style', label: '样式', pane: 'style', component: markRaw(forms.FieldStyleForm) },
    { id: 'rule', label: '规则', pane: 'rule', component: markRaw(forms.FieldRuleForm) },
  ]
  return {
    columnLayout: [
    50|      { id: 'basic', label: '基础', pane: 'basic', component: markRaw(ColumnLayoutBasicPanel) },
      ...sharedTail,
    ],
    tabs: [
      { id: 'basic', label: '基础', pane: 'basic', component: markRaw(TabsBasicPanel) },
      ...sharedTail,
    ],
    subTable: [
      { id: 'basic', label: '基础', pane: 'basic', component: markRaw(SubTableBasicPanel) },
      ...sharedTail,
    60|    ],
    groupTitle: [
      { id: 'basic', label: '基础', pane: 'basic', component: markRaw(GroupTitleBasicPanel) },
      { id: 'style', label: '样式', pane: 'style', component: markRaw(forms.FieldStyleForm) },
    ],
  }
}

export {
  FieldBasicForm,
    70|  FieldPropsForm,
  DataSourceForm,
  FieldStyleForm,
  FieldRuleForm,
}


### Turn 191 (Function)
[tool_response]
/**
 * 内置字段 → FieldPlugin（schema 工厂由宿主注入，包不绑契约 JSON）
 */
import { createPreviewMap } from './createPreviewMap.js'
import {
  createDefaultFieldInspectors,
  createLayoutFieldInspectors,
} from './createFieldInspectors.js'
import { placementForKey } from './dnd/placementFromKey.js'
    10|
/**
 * @param {{
 *   createField: (type: string) => object,
 *   fieldSpecs: Array<{ type?: string, label?: string, group?: string, aliases?: string[] }>,
 *   specOf: (key: string) => object | null,
 *   fallbackPreview?: import('vue').Component,
 * }} deps
 * @returns {import('@forge/designer-core').FieldPlugin[]}
 */
    20|export function createBuiltinFieldPlugins(deps) {
  const { createField, fieldSpecs, specOf, fallbackPreview } = deps
  const { map: SPLIT_PREVIEWS, Default: DefaultPreview } = createPreviewMap(fallbackPreview)
  const defaultInspectors = createDefaultFieldInspectors()
  const layoutInspectors = createLayoutFieldInspectors()

  const seen = new Set()
  const plugins = []

  function toFieldPlugin(type, spec) {
    30|    return {
      type,
      label: spec.label || type,
      group: spec.group || '',
      icon: type,
      publishable: true,
      createDefault: () => createField(type),
      Preview: SPLIT_PREVIEWS[type] || DefaultPreview,
      placement: placementForKey(type),
      inspectors: layoutInspectors[type] || defaultInspectors,
    40|    }
  }

  for (const spec of fieldSpecs) {
    const type = spec.type
    if (!type || seen.has(type))
      continue
    seen.add(type)
    plugins.push(toFieldPlugin(type, spec))
  }
    50|
  const aliases = ['userMulti', 'deptMulti', 'orgMulti', 'text']
  for (const alias of aliases) {
    if (seen.has(alias))
      continue
    const resolved = createField(alias).componentKey
    const spec = specOf(resolved) || { type: alias, label: alias }
    seen.add(alias)
    plugins.push({
      ...toFieldPlugin(alias, { ...spec, type: alias, label: spec.label || alias }),
    60|      createDefault: () => createField(alias),
    })
  }

  return plugins
}


### Turn 192 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/app/src/embed/ForgeFlowDesigner.vue
  3: * 可嵌入流程设计器薄壳（T3）：透传 plugins。
  9:  plugins: { type: Array, default: () => [] },
  22:  <FlowDesigner ref="inner" :plugins="plugins" @save="payload => emit('save', payload)" />

forge-designer/app/src/embed/ForgeFormDesigner.vue
  3: * 可嵌入表单设计器薄壳（T3）：透传 plugins，内部仍用现有 FormDesigner。
  10:  plugins: { type: Array, default: () => [] },
  23:  <FormDesigner ref="inner" :plugins="plugins" @save="payload => emit('save', payload)" />

forge-designer/app/src/flow/FlowDesigner.vue
  7:import { createDesignerRegistry } from '@/plugins'
  11:import { FlowCanvas, NodeCatalog } from '@forge/flow-plugins'
  20:  plugins: { type: Array, default: () => [] },
  27:const registry = createDesignerRegistry({ nodes: props.plugins })

forge-designer/app/src/designer/FormDesigner.vue
  7:import { CanvasField, ComponentShelf, FormCanvas } from '@forge/form-plugins'
  11:import { createDesignerRegistry } from '@/plugins'
  18:  plugins: { type: Array, default: () => [] },
  24:const registry = createDesignerRegistry({ fields: props.plugins })

forge-designer/app/src/embed/index.js
  11:} from '@/plugins'
  43:} from '@forge/form-plugins'
  69:} from '@forge/flow-plugins'

forge-designer/app/src/flow/canvas/FlowSequence.vue
  4:import { edgeBetween, mergeTarget, outgoing, sequenceFrom, tailEdge } from '@forge/flow-plugins'

forge-designer/app/src/flow/inspector/EdgeInspector.vue
  5:import { edgeById, nodeById } from '@forge/flow-plugins'

forge-designer/app/src/form/schema.js
  1:import fieldCatalog from '../../../contract/form-field-props.json'
  5:import { normalizeTabs } from '@forge/form-plugins'
  7:export const fieldSpecs = fieldCatalog.components
  10:for (const spec of fieldSpecs) {
  17:export function specOf(componentKey) {
  23:export function groupedSpecs() {
  28:      const base = specOf(key) || builtinSpecOf(item.type) || { type: item.type, label: item.label }
  46:  const spec = specOf(resolved) || builtinSpecOf(shelfOrComponentKey) || builtinSpecOf(resolved)

forge-designer/app/src/flow/playback/buildDemoFrames.test.js
  1:import { ActionType, buildDemoPlayback } from '@forge/flow-plugins'

forge-designer/app/src/flow/useFlowDesigner.js
  4:import { createFlowDesigner } from '@forge/flow-plugins'

forge-designer/app/src/designer/useFormDesigner.js
  4:import { createFormDesigner, devices } from '@forge/form-plugins'
  11:  specOf,
  23:    specOf,

forge-designer/app/src/runtime/provideFormRuntime.js
  6:import { createField, groupedSpecs } from '@/form/schema'
  15:    groupedSpecs,

forge-designer/app/src/plugins/builtinNodePlugins.js
  2: * playground：把 flowModel 注入 @forge/flow-plugins 工厂
  4:import { createBuiltinNodePlugins as createFromPkg } from '@forge/flow-plugins'

forge-designer/app/src/plugins/builtinFieldPlugins.js
  2: * playground：把契约 schema 注入 @forge/form-plugins 工厂
  4:import { createBuiltinFieldPlugins as createFromPkg } from '@forge/form-plugins'
  5:import { createField, fieldSpecs, specOf } from '@/form/schema'
  11:  return createFromPkg({ createField, fieldSpecs, specOf })

forge-designer/app/src/plugins/placementFromKey.js
  7:} from '@forge/form-plugins'

forge-designer/app/src/flow/inspector/ActionCommentModal.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ActionCommentModal.vue'

forge-designer/app/src/flow/inspector/ApproverTimingForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ApproverTimingForm.vue'

forge-designer/app/src/flow/inspector/SubProcessForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/SubProcessForm.vue'

forge-designer/app/src/flow/inspector/FormulaEditorModal.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/FormulaEditorModal.vue'

forge-designer/app/src/flow/inspector/SubProcessDataMapModal.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/SubProcessDataMapModal.vue'

forge-designer/app/src/flow/inspector/ApproverCountersignForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ApproverCountersignForm.vue'

forge-designer/app/src/flow/inspector/ApproverPermissionForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ApproverPermissionForm.vue'

forge-designer/app/src/flow/inspector/NodeMiscForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/NodeMiscForm.vue'

forge-designer/app/src/flow/inspector/ApproverAssigneeForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ApproverAssigneeForm.vue'

forge-designer/app/src/flow/inspector/ActivityRuleModal.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ActivityRuleModal.vue'

forge-designer/app/src/flow/inspector/ParticipantSettingModal.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ParticipantSettingModal.vue'

forge-designer/app/src/flow/inspector/ApproverAdvancedForm.vue
  2:/** 兼容层：实现已迁至 @forge/flow-plugins */
  3:import Impl from '@forge/flow-plugins/forms/ApproverAdvancedForm.vue'

forge-designer/app/src/plugins/layoutFieldInspectors.js
  1:/** 兼容层：布局 Inspector 来自 @forge/form-plugins */
  2:import { createLayoutFieldInspectors } from '@forge/form-plugins'

forge-designer/app/src/plugins/defaultFieldInspectors.js
  1:/** 兼容层：默认使用 @forge/form-plugins 内置属性表单 */
  2:export { createDefaultFieldInspectors } from '@forge/form-plugins'

forge-designer/app/src/designer/FieldInspector.vue
  4:import { createDefaultFieldInspectors } from '@/plugins/defaultFieldInspectors'

forge-designer/app/src/form/tritiumFieldEnhance.js
  2: * 氚云对照属性增强：叠在 form-field-props.json 之上。

forge-designer/app/src/form/tritiumCatalog.js
  3: * 真实能力仍走 form-field-props.json；缺能力的先灰显占位。
</workspace_result>

### Turn 193 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/form/tritiumFieldEnhance.js
- limit: 50
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/plugins/index.js
- limit: 40

### Turn 194 (Function)
[tool_response]
/**
 * 氚云对照属性增强：叠在 form-field-props.json 之上。
 * 仅补氚云设计器常见项；Naive/旧 Forge 已有项不重复。
 */

/** @type {Record<string, Array<Record<string, any>>>} */
export const TRITIUM_PROP_OVERLAY = {
  input: [
    { key: 'format', title: '格式', type: 'select', group: '输入行为', priority: 'common', surface: 'basic', default: 'text', options: [
    10|      { label: '普通文本', value: 'text' },
      { label: '手机号', value: 'mobile' },
      { label: '电话', value: 'tel' },
      { label: '邮箱', value: 'email' },
      { label: '身份证', value: 'idCard' },
    ] },
    { key: 'scanInput', title: '允许扫码输入', type: 'boolean', group: '扫码', priority: 'common', surface: 'basic', default: false },
    { key: 'scanEditable', title: '可修改扫码结果', type: 'boolean', group: '扫码', priority: 'common', surface: 'basic', default: true },
    { key: 'aiVoice', title: 'AI 语音录入', type: 'boolean', group: '输入行为', priority: 'common', surface: 'basic', default: false },
  ],
    20|  textarea: [
    { key: 'rows', title: '可见行数', type: 'number', group: '输入行为', priority: 'common', surface: 'basic', default: 3, min: 2, max: 20 },
    { key: 'aiVoice', title: 'AI 语音录入', type: 'boolean', group: '输入行为', priority: 'common', surface: 'basic', default: false },
  ],
  date: [
    { key: 'displayFormat', title: '显示格式', type: 'select', group: '日期', priority: 'common', surface: 'basic', default: 'yyyy-MM-dd', options: [
      { label: '年-月-日', value: 'yyyy-MM-dd' },
      { label: '年-月-日 时:分', value: 'yyyy-MM-dd HH:mm' },
      { label: '年-月-日 时:分:秒', value: 'yyyy-MM-dd HH:mm:ss' },
      { label: '年-月', value: 'yyyy-MM' },
    30|      { label: '年', value: 'yyyy' },
    ] },
    { key: 'defaultToday', title: '默认当天', type: 'boolean', group: '日期', priority: 'common', surface: 'basic', default: false },
  ],
  datetime: [
    { key: 'displayFormat', title: '显示格式', type: 'select', group: '日期', priority: 'common', surface: 'basic', default: 'yyyy-MM-dd HH:mm', options: [
      { label: '年-月-日 时:分', value: 'yyyy-MM-dd HH:mm' },
      { label: '年-月-日 时:分:秒', value: 'yyyy-MM-dd HH:mm:ss' },
    ] },
  ],
    40|  month: [
    { key: 'displayFormat', title: '显示格式', type: 'select', group: '日期', priority: 'common', surface: 'basic', default: 'yyyy-MM', options: [
      { label: '年-月', value: 'yyyy-MM' },
    ] },
  ],
  year: [
    { key: 'displayFormat', title: '显示格式', type: 'select', group: '日期', priority: 'common', surface: 'basic', default: 'yyyy', options: [
      { label: '年', value: 'yyyy' },
    ] },
  ],
    50|  number: [
... 226 lines not shown ...

### Turn 195 (Function)
[tool_response]
export { createDesignerRegistry } from './createDesignerRegistry'
export { createBuiltinFieldPlugins } from './builtinFieldPlugins'
export { createBuiltinNodePlugins } from './builtinNodePlugins'
export { createDefaultFieldInspectors } from './defaultFieldInspectors'
export {
  placementForKey,
  resolveAllowInColumn,
  resolveAllowInSubTable,
  resolveAllowInTabs,
    10|} from './placementFromKey'


### Turn 196 (Assistant)
表单设计器按 **插件 + 契约** 装配，新项目用「裁剪 / 覆盖 / 增量」即可，一般不用改库源码。

### 机制（先建立心智模型）

```text
货架上有哪些组件  ← FieldPlugin 列表（内置来自契约 fieldSpecs）
每个组件有哪些属性 ← spec.properties（contract + 宿主可叠加）
右侧怎么编辑属性  ← plugin.inspectors（可整块替换）
画布怎么预览     ← plugin.Preview
```

属性面板里「属性」页会读 `selectedSpec.properties` 动态生成（`FieldPropsForm`）。契约里没有的键，默认面板不会出现；要有 UI，要么写进 spec，要么自定义 Inspector。

---

### 1. 不需要的组件 → 别注册 / 覆盖掉

宿主自己组插件列表，只保留要用的 `type`：

```js
import { createBuiltinFieldPlugins } from '@forge/form-plugins'

const all = createBuiltinFieldPlugins({ createField, fieldSpecs, specOf })
const allowed = new Set(['input', 'number', 'select', 'date', 'textarea', 'columnLayout', 'tabs'])
const plugins = all.filter(p => allowed.has(p.type))

<ForgeFormDesigner :plugins="plugins" />
```

同 `type` 再传一个插件会**覆盖**内置（`docs/18`）。不想出现在货架的组件，过滤掉即可。

---

### 2. 不需要的属性 → 裁剪 spec，或换 Inspector

**推荐：宿主侧裁剪契约再注入**（playground 的 `fieldSpecs` / `specOf` 就是这么接的）：

```js
function slimSpec(spec) {
  const hide = new Set(['aiVoice', 'scanInput', 'showCount']) // 举例
  return {
    ...spec,
    properties: (spec.properties || []).filter(p => !hide.has(p.key)),
  }
}
const fieldSpecs = catalog.components.map(slimSpec)
```

属性页只渲染 `selectedSpec.properties`，裁掉就不会出现。

若某类字段面板结构都要改（不只藏几个键），给该 `FieldPlugin` 换 `inspectors`：

```js
{
  type: 'input',
  // ...Preview / createDefault
  inspectors: [
    { id: 'basic', label: '基础', pane: 'basic', component: MySimpleBasic },
    // 不挂 data/style/rule 就不会出现那些页签
  ],
}
```

`InspectorBlock.when` 还可按上下文动态隐藏某一块。

---

### 3. 需要但库里没有的属性 → 叠加 +（必要时）自定义编辑器

**只加配置项、现有控件够用时：** 在宿主 overlay 进 `properties`（库内已有「叠在契约之上」的先例思路）：

```js
{
  key: 'myBizCode',
  title: '业务编码',
  type: 'string',       // PropEditor 已支持的类型
  group: '业务',
  priority: 'common',
}
```

写入字段的 `props.myBizCode`；保存 schema 时会一起带走。渲染器侧你们自己认这个键。

**控件类型现有 PropEditor 不够时：** 做自定义 Inspector 组件，内部 `designer.setProp('xxx', value)`，挂到该字段的 `inspectors`。

**全新组件（不只新属性）：** 新 `FieldPlugin`（`type` / `Preview` / `createDefault` / `inspectors`），不要去改内置 switch。

---

### 4. 新项目建议流程

1. 列一张表：要哪些 `componentKey`、每个要哪些属性键。  
2. 从 `contract/form-field-props.json` 出发做 **allowlist**（组件 + 属性）。  
3. 缺口属性用 overlay；缺口组件用 Plugin。  
4. 不要 fork 改 `FieldTypeExtras.vue` 里写死的氚云项——那些是增强层，宿主应用 slim + 覆盖替代。  
5. schema 里多出来的旧属性可以保留（向前兼容），UI 不展示即可；渲染器忽略未知键。

---

### 一句话

- **少**：过滤插件 + 裁剪 `properties` / 精简 `inspectors`。  
- **多**：overlay 属性，或自定义 Inspector / 新 FieldPlugin。  
- **扩展点在宿主装配**，不是改库里每个组件硬编码。

更细的插件约定见本库 `docs/18`；契约形状见 `contract/form-field-props.json`。

### Turn 197 (Human)
<timestamp>Friday, Nov 20, 2026, 12:04 AM (UTC+8)</timestamp>
<user_query>
还有一个问题，如果是增加属性，但是属性的展示方式可能各种各样，有输入的，如下拉选择的，有的可能更复杂是一个公式编辑的，或者说是一个其他的类型，这种的该如何处理
</user_query>

### Turn 198 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/forms/PropEditor.vue
- limit: 120
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/forms/PropEditor.vue
- pattern: property\.type|case '|type ===
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/contract/form-field-props.json
- pattern: "type":
- glob: *.json
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && node -e "
const c=require('./contract/form-field-props.json');
const types=new Set();
for (const comp of c.components) for (const p of comp.properties||[]) types.add(p.type);
console.log([...types].sort().join('\n'));
"
- description: List property editor types in contract

### Turn 199 (Function)
[tool_response]
<script setup>
import OptionsEditor from './OptionsEditor.vue'

const props = defineProps({
  property: { type: Object, required: true },
  modelValue: { default: undefined },
  colorful: { type: Boolean, default: false },
})

    10|const emit = defineEmits(['update:modelValue', 'update:colorful'])

function commit(value) {
  emit('update:modelValue', value)
}
</script>

<template>
  <n-input
    v-if="property.type === 'string' || property.type === 'icon'"
    20|    :value="modelValue ?? ''"
    size="small"
    clearable
    @update:value="commit"
  />
  <n-input-number
    v-else-if="property.type === 'number'"
    :value="modelValue ?? null"
    size="small"
    :min="property.min"
    30|    :max="property.max"
    style="width: 100%"
    @update:value="commit"
  />
  <n-switch
    v-else-if="property.type === 'boolean'"
    :value="Boolean(modelValue)"
    size="small"
    @update:value="commit"
  />
    40|  <n-select
    v-else-if="property.type === 'select'"
    :value="modelValue ?? null"
    size="small"
    clearable
    :options="(property.options || []).map(item => ({ label: item.label, value: item.value }))"
    @update:value="commit"
  />
  <OptionsEditor
    v-else-if="property.type === 'options'"
    50|    :model-value="Array.isArray(modelValue) ? modelValue : []"
    :colorful="colorful"
    @update:model-value="commit"
    @update:colorful="emit('update:colorful', $event)"
  />
  <n-input
    v-else
    type="textarea"
    :value="typeof modelValue === 'string' ? modelValue : JSON.stringify(modelValue ?? '', null, 2)"
    size="small"
    60|    :autosize="{ minRows: 2, maxRows: 6 }"
    @update:value="commit"
  />
</template>


### Turn 200 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/form-plugins/src/forms/PropEditor.vue
  19:    v-if="property.type === 'string' || property.type === 'icon'"
  26:    v-else-if="property.type === 'number'"
  35:    v-else-if="property.type === 'boolean'"
  41:    v-else-if="property.type === 'select'"
  49:    v-else-if="property.type === 'options'"
</workspace_result>

### Turn 201 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/contract/form-field-props.json
  7:      "type": "input",
  36:          "type": "string",
  44:          "type": "boolean",
  53:          "type": "number",
  62:          "type": "boolean",
  71:          "type": "select",
  93:          "type": "select",
  119:          "type": "boolean",
  128:          "type": "boolean",
  137:          "type": "string",
  145:          "type": "string",
  153:          "type": "icon",
  161:          "type": "icon",
  169:          "type": "icon",
  177:          "type": "select",
  196:          "type": "icon",
  204:          "type": "icon",
  212:          "type": "boolean",
  221:          "type": "boolean",
  230:          "type": "string",
  238:          "type": "boolean",
  247:          "type": "boolean",
  256:          "type": "boolean",
  265:          "type": "json",
  273:      "type": "barcodeScanner",
  300:          "type": "string",
  308:          "type": "boolean",
  317:          "type": "string",
  325:          "type": "boolean",
  334:          "type": "boolean",
  343:      "type": "textarea",
  372:          "type": "string",
  380:          "type": "number",
  390:          "type": "number",
  399:          "type": "boolean",
  408:          "type": "boolean",
  417:          "type": "select",
  443:          "type": "boolean",
  452:          "type": "boolean",
  461:          "type": "boolean",
  470:          "type": "boolean",
  479:          "type": "boolean",
  488:      "type": "number",
  521:          "type": "string",
  529:          "type": "number",
  537:          "type": "number",
  545:          "type": "number",
  554:          "type": "number",
  562:          "type": "select",
  584:          "type": "boolean",
  593:          "type": "select",
  611:          "type": "select",
  637:          "type": "boolean",
  646:          "type": "boolean",
  655:          "type": "string",
  663:          "type": "string",
  671:          "type": "icon",
  679:          "type": "icon",
  687:          "type": "boolean",
  696:          "type": "boolean",
  705:          "type": "boolean",
  714:          "type": "boolean",
  723:      "type": "money",
  750:          "type": "number",
  759:          "type": "string",
  768:          "type": "boolean",
  777:          "type": "string",
  785:          "type": "select",
  807:          "type": "select",
  833:          "type": "boolean",
  842:          "type": "string",
  850:          "type": "string",
  858:          "type": "icon",
  866:          "type": "icon",
  874:          "type": "boolean",
  883:          "type": "boolean",
  892:          "type": "boolean",
  901:      "type": "slider",
  928:          "type": "number",
  937:          "type": "number",
  946:          "type": "number",
  955:          "type": "boolean",
  964:          "type": "boolean",
  973:          "type": "boolean",
  982:          "type": "boolean",
  991:          "type": "boolean",
  1000:          "type": "json",
  1008:          "type": "boolean",
  1017:          "type": "boolean",
  1026:      "type": "rate",
  1053:          "type": "number",
  1063:          "type": "boolean",
  1072:          "type": "boolean",
  1081:          "type": "select",
  1103:          "type": "boolean",
  1112:          "type": "boolean",
  1121:          "type": "color",
  1129:          "type": "json",
  1137:      "type": "color",
  1166:          "type": "select",
</workspace_result>

### Turn 202 (Function)
[tool_response]
Exit code: 0

Command output:

```
boolean
color
icon
json
number
options
select
string

```

Command completed in 210 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 203 (Assistant)
分两档处理：**简单属性走契约 + PropEditor；复杂属性走自定义 Inspector**。

### 档 1：声明式属性（输入 / 下拉 / 开关…）

在宿主的 `properties` 里写元数据，默认「属性」页用 `PropEditor` 按 `type` 渲染：

| `property.type` | UI |
|---|---|
| `string` / `icon` | 输入框 |
| `number` | 数字框（可用 min/max） |
| `boolean` | 开关 |
| `select` | 下拉（配 `options: [{label,value}]`） |
| `options` | 选项列表编辑器 |
| 其它（如 `json`） | 目前回落成多行文本 |

示例：

```js
{
  key: 'displayMode',
  title: '展示方式',
  type: 'select',
  group: '业务',
  priority: 'common',
  options: [
    { label: '文本', value: 'text' },
    { label: '标签', value: 'tag' },
  ],
}
```

值进 `field.props.displayMode`，不用写面板组件。

契约里还有 `color` 等类型，但当前 `PropEditor` **没有单独分支**，会当 JSON/文本处理；真要色板，用档 2。

---

### 档 2：复杂交互（公式编辑、选人、映射表…）

不要硬塞进 `PropEditor` 的 `type`。用 **自定义 Inspector 块**，自己画 UI，写回 `designer.setProp` / 改 `selected.props`。

```js
// MyFormulaPanel.vue：按钮打开公式弹层，确认后：
designer.setProp('defaultFormula', expr)

const inputPlugin = {
  type: 'input',
  // Preview / createDefault …
  inspectors: [
    { id: 'basic', label: '基础', pane: 'basic', component: FieldBasicForm },
    { id: 'props', label: '属性', pane: 'props', component: FieldPropsForm }, // 仍可保留简单项
    { id: 'formula', label: '公式', pane: 'props', component: MyFormulaPanel },
  ],
}
```

库内已有同类做法：`FieldTypeExtras`（基础页复杂控件）、流程侧公式弹层——都是**专用组件**，不是靠多几个 `property.type`。

也可只替换某一个 pane：

```js
createDefaultFieldInspectors({
  FieldPropsForm: MyPropsForm, // 里面既有 PropEditor，又有公式入口
})
```

---

### 怎么选型

| 需求 | 做法 |
|---|---|
| 字符串 / 数字 / 开关 / 固定枚举下拉 | 契约 `properties` + 现有 PropEditor |
| 选项列表 | `type: 'options'` |
| 公式编辑、树选、双栏映射、弹层配置 | **自定义 Inspector（或弹层）** |
| 某个字段整页都特殊 | 该 `FieldPlugin` 整套换 `inspectors` |

原则：

1. **数据仍落在 `field.props.xxx`**（或你们约定的结构），和 UI 用哪种控件无关。  
2. **UI 复杂度决定扩展点**：简单 → 元数据；复杂 → 组件。  
3. 不要为了公式去改库里的 `PropEditor` 加十几个 `type`；宿主挂 Inspector 更稳。  
4. 若很多项目都要「公式」类属性，再考虑把 `PropEditor` 做成可注册的 `type → 组件` 映射（产品化增强）；**现在官方路径就是自定义 Inspector**。

一句话：**普通控件用 properties 声明；公式级交互自己做面板，setProp 写回。**

### Turn 204 (Human)
<timestamp>Friday, Nov 20, 2026, 12:07 AM (UTC+8)</timestamp>
<user_query>
那如果我想整个替换掉某个组件，比如单行文本，完全使用自己定义的组件，那么我该如何定义组件，如何替换
</user_query>

### Turn 205 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/plugins/createDesignerRegistry.js
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/designer-core/src/registry.ts
- offset: 110
- limit: 50
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/designer/FormDesigner.vue
- limit: 80
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/canvas/ComponentShelf.vue
- pattern: listFields|getField|useFields|registerField
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/form/schema.js
- offset: 40
- limit: 80

### Turn 206 (Function)
[tool_response]
/**
 * 装配内置 FieldPlugin / NodePlugin，并合并宿主传入的扩展插件。
 */
import { createRegistry } from '@forge/designer-core'
import { createBuiltinFieldPlugins } from './builtinFieldPlugins'
import { createBuiltinNodePlugins } from './builtinNodePlugins'

/**
 * @param {{ fields?: import('@forge/designer-core').FieldPlugin[], nodes?: import('@forge/designer-core').NodePlugin[] }} [extra]
    10| */
export function createDesignerRegistry(extra = {}) {
  const registry = createRegistry()
  registry.useFields(createBuiltinFieldPlugins())
  registry.useNodes(createBuiltinNodePlugins())
  if (extra.fields?.length)
    registry.useFields(extra.fields)
  if (extra.nodes?.length)
    registry.useNodes(extra.nodes)
  return registry
    20|}


### Turn 207 (Function)
[tool_response]
... 109 lines not shown ...
   110|}

export interface Registry {
  registerField(plugin: FieldPlugin): void
  registerNode(plugin: NodePlugin): void
  getField(type: string): FieldPlugin | undefined
  getNode(type: string): NodePlugin | undefined
  listFields(): FieldPlugin[]
  listNodes(): NodePlugin[]
  useFields(plugins: FieldPlugin[]): void
   120|  useNodes(plugins: NodePlugin[]): void
}

export function createRegistry(): Registry {
  const fields = new Map<string, FieldPlugin>()
  const nodes = new Map<string, NodePlugin>()

  return {
    registerField(plugin) {
      fields.set(plugin.type, plugin)
   130|    },
    registerNode(plugin) {
      nodes.set(plugin.type, plugin)
    },
    getField(type) {
      return fields.get(type)
    },
    getNode(type) {
      return nodes.get(type)
    },
   140|    listFields() {
      return [...fields.values()]
    },
    listNodes() {
      return [...nodes.values()]
    },
    useFields(plugins) {
      for (const p of plugins)
        fields.set(p.type, p)
    },
   150|    useNodes(plugins) {
      for (const p of plugins)
        nodes.set(p.type, p)
    },
  }
}


### Turn 208 (Function)
[tool_response]
<script setup>
import { computed, markRaw, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'
import AppShell from '@/ui/AppShell.vue'
import WorkBench from '@/ui/WorkBench.vue'
import SideTabs from '@/ui/SideTabs.vue'
import Icon from '@/ui/Icon.vue'
import { CanvasField, ComponentShelf, FormCanvas } from '@forge/form-plugins'
import FieldInspector from './FieldInspector.vue'
import FormInspector from './FormInspector.vue'
    10|import { registryKey, formRuntimeKey } from '@forge/designer-core'
import { createDesignerRegistry } from '@/plugins'
import { formRuntimeValue } from '@/runtime/provideFormRuntime'
import { designerKey } from './designerContext'
import { useFormDesigner } from './useFormDesigner'

const props = defineProps({
  /** 宿主扩展字段插件（覆盖同 type 内置） */
  plugins: { type: Array, default: () => [] },
})
    20|
const emit = defineEmits(['save'])

const designer = reactive(useFormDesigner())
const registry = createDesignerRegistry({ fields: props.plugins })
provide(designerKey, designer)
provide(registryKey, registry)
provide(formRuntimeKey, {
  ...formRuntimeValue(),
  CanvasField: markRaw(CanvasField),
    30|  Icon: markRaw(Icon),
})

const formPane = ref('graph')
const tab = ref(designer.state.selectedId ? 'field' : 'form')
const copyHint = ref('')
const tabItems = computed(() => [
  { value: 'field', label: '控件属性' },
  { value: 'form', label: '表单属性' },
])
    40|
watch(() => designer.state.selectedId, (id) => {
  tab.value = id ? 'field' : 'form'
})

watch(() => designer.state.mode, (mode) => {
  // 仅进入预览时清空，避免预览中选人后被误清
  if (mode === 'preview') {
    designer.clearPreviewValues()
    tab.value = designer.state.selectedId ? 'field' : 'form'
    50|  }
})

function openSchema() {
  copyHint.value = ''
  designer.state.showJson = true
}

function onSave() {
  const schema = designer.getSchema()
    60|  emit('save', schema)
  openSchema()
}

async function copySchema() {
  try {
    await navigator.clipboard.writeText(designer.jsonText)
    copyHint.value = '已复制'
    window.setTimeout(() => { copyHint.value = '' }, 1500)
  }
    70|  catch {
    copyHint.value = '复制失败，请手动全选'
  }
}

function onKeydown(event) {
  const typing = event.target instanceof HTMLElement
    && event.target.closest('input, textarea, [contenteditable="true"]')
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    80|    if (event.shiftKey)
... 152 lines not shown ...

### Turn 209 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
No matches found
</workspace_result>

### Turn 210 (Function)
[tool_response]
... 39 lines not shown ...
    40|}

let sequence = 1

export function createField(shelfOrComponentKey, options = {}) {
  const resolved = resolveComponentKey(shelfOrComponentKey)
  const spec = specOf(resolved) || builtinSpecOf(shelfOrComponentKey) || builtinSpecOf(resolved)
  const props = {}
  for (const property of spec?.properties || []) {
    if (property.default !== undefined)
    50|      props[property.key] = structuredClone(property.default)
  }
  if (shelfOrComponentKey === 'userMulti' || shelfOrComponentKey === 'orgMulti')
    props.multiple = true
  if (options.multiple)
    props.multiple = true

  const label = options.label || shelfLabelOf(shelfOrComponentKey) || spec?.label || shelfOrComponentKey
  return ensureField({
    id: `f_${Date.now().toString(36)}_${sequence++}`,
    60|    componentKey: resolved,
    shelfType: shelfOrComponentKey,
    label,
    layout: { span: 24 },
    fieldBinding: { fieldCode: '' },
    props: resolved === 'columnLayout'
      ? { ...props, columns: props.columns || 2, ratio: props.ratio || '1-1' }
      : props,
    children: resolved === 'columnLayout' || resolved === 'tabs' || resolved === 'subTable' ? [] : undefined,
    required: false,
    70|    readonly: ['seqNo', 'createdBy', 'owner', 'ownerDept', 'createdTime', 'modifiedTime'].includes(resolved),
    queryType: spec?.fieldDefaults?.queryType || 'eq',
  })
}

export function ensureField(field) {
  field.layout ||= { span: 24 }
  field.layout.span = 24
  field.fieldBinding ||= { fieldCode: '' }
  field.props ||= {}
    80|  if (field.componentKey === 'columnLayout') {
    field.props.columns = Math.min(4, Math.max(2, Number(field.props.columns) || 2))
    field.props.ratio ||= field.props.columns === 2 ? '1-1' : field.props.columns === 3 ? '1-1-1' : '1-1-1-1'
    field.children ||= []
  }
  if (field.componentKey === 'tabs') {
    field.props.tabs = normalizeTabs(field.props.tabs)
    field.props.activeTabKey ||= field.props.tabs[0]?.key || ''
    if (!field.props.tabs.some(tab => tab.key === field.props.activeTabKey))
      field.props.activeTabKey = field.props.tabs[0]?.key || ''
    90|    field.children ||= []
  }
  field.props.defaultValue ??= ''
  field.visibility ||= { hidden: !!field.hidden, when: '' }
  field.validation ||= { unique: false, minLength: null, maxLength: null, pattern: '', message: '' }
  field.linkage ||= []
  field.events ||= []
  field.style ||= {
    background: '',
    border: '',
   100|    radius: null,
    padding: null,
    color: '',
    fontSize: null,
    align: 'left',
    className: '',
  }
  field.print ||= { hidden: false, breakAvoid: false }
  field.queryType ||= 'eq'
  field.dataSource ||= {
   110|    enabled: false,
    sourceType: 'static',
    dictType: field.props.dictType || '',
    api: '',
    method: 'get',
    labelField: 'label',
    valueField: 'value',
  }
  if (['columnLayout', 'tabs', 'subTable'].includes(field.componentKey))
    field.children ||= []
... 72 lines not shown ...

### Turn 211 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/app/src/designer/FieldInspector.vue
- limit: 80
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/PluginFieldPreview.vue
- limit: 50
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/canvas
- pattern: inspectors|getField

### Turn 212 (Function)
[tool_response]
<script setup>
import { computed, inject, ref, watch } from 'vue'
import { registryKey } from '@forge/designer-core'
import { createDefaultFieldInspectors } from '@/plugins/defaultFieldInspectors'
import { designerKey } from './designerContext'
import './inspectorForm.css'

const designer = inject(designerKey)
const registry = inject(registryKey, null)
    10|const tab = ref('basic')

const FALLBACK_BLOCKS = createDefaultFieldInspectors()

const inspectorBlocks = computed(() => {
  const field = designer.selected
  if (!field)
    return FALLBACK_BLOCKS
  const plugin = registry?.getField?.(field.componentKey)
    || registry?.getField?.(field.shelfType)
    20|  const blocks = plugin?.inspectors?.filter((block) => {
    if (typeof block.when === 'function')
      return block.when({ field, designer })
    return true
  })
  return blocks?.length ? blocks : FALLBACK_BLOCKS
})

watch(() => designer.state.selectedId, () => {
  tab.value = inspectorBlocks.value[0]?.id || 'basic'
    30|})

watch(inspectorBlocks, (blocks) => {
  if (!blocks.some(b => b.id === tab.value))
    tab.value = blocks[0]?.id || 'basic'
})

const activeBlock = computed(() =>
  inspectorBlocks.value.find(b => b.id === tab.value) || inspectorBlocks.value[0],
)
    40|</script>

<template>
  <div v-if="designer.selected" class="inspector-skin" @focusin="designer.commitBefore()">
    <div class="inspector-skin__subtabs" role="tablist" aria-label="控件属性分组">
      <button
        v-for="item in inspectorBlocks"
        :key="item.id"
        type="button"
        role="tab"
    50|        :class="{ on: tab === item.id }"
        :aria-selected="tab === item.id"
        @click="tab = item.id"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="inspector-skin__body">
      <component :is="activeBlock?.component" v-if="activeBlock" />
    </div>
    60|  </div>
  <p v-else class="inspector-skin__hint">点选画布上的控件，或切换到「表单属性」。</p>
</template>


### Turn 213 (Function)
[tool_response]
<script setup>
/**
 * 按 Registry 解析字段 Preview；未注册或未提供 Preview 时回退 InputPreview。
 */
import { computed, inject } from 'vue'
import { registryKey } from '@forge/designer-core'
import { InputPreview } from './previews/index.js'
import './previews/fieldControlTheme.css'

    10|const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const registry = inject(registryKey, null)

const PreviewComp = computed(() => {
  const plugin = registry?.getField?.(props.field.componentKey)
    20|    || registry?.getField?.(props.field.shelfType)
  return plugin?.Preview || InputPreview
})
</script>

<template>
  <div class="preview">
    <component
      :is="PreviewComp"
      :field="field"
    30|      :designing="designing"
      :compact="compact"
    />
  </div>
</template>

<style scoped>
.preview {
  width: 100%;
  min-width: 0;
    40|}
</style>


### Turn 214 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
No matches found
</workspace_result>

### Turn 215 (Assistant)
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src
- pattern: createDefault|createField
- glob: *.{vue,js,ts}

### Turn 216 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/form-plugins/src/useFormDesigner.ts
  61: *   createField: (type: string) => object,
  71:    createField,
  239:    const field = createField(componentKey)
  254:    const field = createField(componentKey)
  275:    const field = createField(componentKey)
  284:    const field = createField(componentKey)
  310:    const field = createField(componentKey)
  331:    const field = createField(componentKey)

forge-designer/packages/form-plugins/src/index.ts
  14:  createDefaultFieldInspectors,
  21:} from './createFieldInspectors.js'

forge-designer/packages/form-plugins/src/canvas/FormCanvas.vue
  25:const createField = (type) => formRuntime.createField?.(type)
  82:  return createField(key)

forge-designer/packages/form-plugins/src/canvas/ComponentShelf.vue
  18:const createField = (type) => formRuntime.createField?.(type)
  41:  return createField(item.type)

forge-designer/packages/form-plugins/src/createBuiltinFieldPlugins.js
  6:  createDefaultFieldInspectors,
  8:} from './createFieldInspectors.js'
  13: *   createField: (type: string) => object,
  21:  const { createField, fieldSpecs, specOf, fallbackPreview } = deps
  23:  const defaultInspectors = createDefaultFieldInspectors()
  36:      createDefault: () => createField(type),
  55:    const resolved = createField(alias).componentKey
  60:      createDefault: () => createField(alias),

forge-designer/packages/form-plugins/src/createFieldInspectors.js
  26:export function createDefaultFieldInspectors(overrides = {}) {
</workspace_result>

### Turn 217 (Assistant)
整换「单行文本」= 用同 `type: 'input'` 的 **FieldPlugin 覆盖内置**。注册表后写覆盖先写。

### 1. 定义完整插件

```js
import { markRaw, defineComponent, h, inject } from 'vue'
import { designerKey } from '@forge/designer-core'

/** 画布预览（设计态 / 预览态都会用） */
const MyInputPreview = markRaw(defineComponent({
  props: {
    field: { type: Object, required: true },
    designing: { type: Boolean, default: false },
    compact: { type: Boolean, default: false },
  },
  setup(props) {
    return () => h('input', {
      class: 'my-input',
      disabled: props.designing, // 设计态通常不让真输入
      placeholder: props.field?.props?.placeholder || `请输入${props.field?.label || ''}`,
      value: props.field?.props?.defaultValue || '',
    })
  },
}))

/** 属性面板（可多块） */
const MyInputBasic = markRaw(defineComponent({
  setup() {
    const designer = inject(designerKey)
    return () => h('div', { class: 'my-basic' }, [
      h('label', '标题'),
      h('input', {
        value: designer.selected?.label || '',
        onInput: (e) => { designer.selected.label = e.target.value },
      }),
      h('label', '占位符'),
      h('input', {
        value: designer.selected?.props?.placeholder || '',
        onInput: (e) => designer.setProp('placeholder', e.target.value),
      }),
    ])
  },
}))

export const myInputPlugin = {
  type: 'input',          // 必须与要替换的内置 type 相同
  label: '单行文本',       // 货架显示名
  group: '输入',
  icon: 'input',
  createDefault: () => ({
    id: `f_${Date.now()}`,
    componentKey: 'input',  // schema 里仍用 input，渲染器也好认
    shelfType: 'input',
    label: '单行文本',
    layout: { span: 24 },
    fieldBinding: { fieldCode: '' },
    props: {
      placeholder: '',
      // 你自己的默认属性
      myTheme: 'lite',
    },
    required: false,
  }),
  Preview: MyInputPreview,
  inspectors: [
    { id: 'basic', label: '基础', pane: 'basic', component: MyInputBasic },
    // 不挂 props/data/style 就不会出现旧面板
  ],
  placement: {
    allowInColumn: true,
    allowInSubTable: true,
    allowInTabs: true,
  },
}
```

`FieldPlugin` 约定（`@forge/designer-core`）：

| 字段 | 作用 |
|---|---|
| `type` | 注册键；与内置相同即替换 |
| `label` / `group` / `icon` | 货架 |
| `createDefault` | 插件侧默认节点（见下注意） |
| `Preview` | 画布展示 |
| `inspectors` | 右侧属性块；有则用你的，无则回落默认五块 |
| `placement` | 能否进多列/子表/页签 |

### 2. 如何替换

```vue
<script setup>
import { ForgeFormDesigner } from '…/app/src/embed'
import { myInputPlugin } from './plugins/myInput'

const plugins = [myInputPlugin] // 同 type 覆盖内置
</script>

<template>
  <ForgeFormDesigner :plugins="plugins" />
</template>
```

装配顺序是：先注册全部内置，再 `useFields(extra)`，**后注册的同 `type` 覆盖**（`createDesignerRegistry`）。

效果：

- 货架「单行文本」→ 你的 `label` / 分组  
- 画布预览 → 你的 `Preview`  
- 选中后属性面板 → 你的 `inspectors`  

### 3. 必须注意的一点（默认值）

当前拖拽创建字段时，画布走的是宿主注入的 **`formRuntime.createField(type)`**，不一定调用 `plugin.createDefault()`。

所以要「默认值也完全是你的」，还要在宿主改 `createField`：

```js
function createField(type) {
  if (type === 'input')
    return myInputPlugin.createDefault()
  return defaultCreateField(type) // 原来的
}

// provide formRuntime 时带上这个 createField
```

否则：预览/面板已是你的，但新拖出来的 `props` 默认仍可能来自旧契约。

若还留着默认 `FieldPropsForm`，它读的是 `specOf('input').properties`；整页都换成你的 `inspectors` 后，就不再依赖那份契约。

### 4. Schema 约定

替换后建议 **`componentKey` 仍为 `input`**，只换设计器表现；运行时渲染器继续认 `input`，或按 `props` 分支。  
若改成 `myInput`，等于新组件类型，货架/旧 schema 兼容要自己处理。

### 5. 最小清单

1. 写 `Preview` + `inspectors` + `createDefault`  
2. `:plugins="[{ type: 'input', … }]"` 覆盖  
3. 宿主 `createField('input')` 走你的默认  
4. 需要的话裁掉旧 `spec`，避免别处还读到旧属性  

一句话：**同 type 的 FieldPlugin 整包覆盖；拖拽默认值记得一并改 `createField`。**

### Turn 218 (Human)
<timestamp>Friday, Nov 20, 2026, 12:09 AM (UTC+8)</timestamp>
<user_query>
我看你的MyInputPreview和MyInputBasic都是使用defineComponent，我可以使用一个 vue 组件替换吗
</user_query>

### Turn 219 (Assistant)
可以。`Preview` / `inspectors[].component` 要的是任意 Vue 组件，**`.vue` 单文件组件完全可以**，而且比 `defineComponent` + `h` 更合适。

```vue
<!-- MyInputPreview.vue -->
<script setup>
defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})
</script>

<template>
  <input
    class="my-input"
    :disabled="designing"
    :placeholder="field.props?.placeholder || `请输入${field.label || ''}`"
  >
</template>
```

```vue
<!-- MyInputBasic.vue -->
<script setup>
import { inject } from 'vue'
import { designerKey } from '@forge/designer-core'

const designer = inject(designerKey)
</script>

<template>
  <div v-if="designer.selected">
    <label>标题</label>
    <input v-model="designer.selected.label">
    <label>占位符</label>
    <input
      :value="designer.selected.props?.placeholder || ''"
      @input="designer.setProp('placeholder', $event.target.value)"
    >
  </div>
</template>
```

```js
import { markRaw } from 'vue'
import MyInputPreview from './MyInputPreview.vue'
import MyInputBasic from './MyInputBasic.vue'

export const myInputPlugin = {
  type: 'input',
  label: '单行文本',
  group: '输入',
  createDefault: () => ({ /* … */ }),
  Preview: markRaw(MyInputPreview),
  inspectors: [
    { id: 'basic', label: '基础', pane: 'basic', component: markRaw(MyInputBasic) },
  ],
}
```

注意：

1. **`markRaw(...)`**：避免插件对象被做成深度响应式（`docs/18` 约定）。  
2. **Preview** 会收到 `field` / `designing` / `compact`。  
3. **Inspector** 一般不靠 props，用 `inject(designerKey)` 读写当前选中字段。  

之前用 `defineComponent` 只是为了在一个代码块里示意；生产里用 `.vue` 即可。

### Turn 220 (Human)
<system_reminder>
<user_info_catalog_update sections="dynamic_tool_snapshot">
The catalogs below have changed since the user_info message at the start of this conversation was written. They replace the same-named sections there; a later update of this kind replaces this one.
<dynamic_tool_namespaces>
<namespace name="cursor" tools="AwaitShell, ConnectScm, CreateGoal, Delete, EditNotebook, FetchMcpResource, GenerateImage, GenerateVideo, ReadLints, SearchConversations, SetActiveBranch, SwitchMode, Task, TodoWrite, UpdateGoal, WebFetch, WebSearch, XSearch" namespaceUseInstructions="Native Cursor tools for this session. These are highly recommended and useful tools that you should use when the right situation arises. Don't be afraid to look at one if it seems relevant, even if you don't end up using it. You MUST read the tool schemas before calling them.

Here are some crucial instructions:
- AwaitShell: Use to sleep and check shell progress. Never sleep using shell.
- ConnectScm: When user is blocked on connecting to GitHub.
- ReadLints: Check for linter errors after substantive edits.
- SwitchMode: Switch between modes: Agent and Plan. Proactively consider switching modes for relevant requests.
- Task: Spawn local and cloud subagents natively.
- TodoWrite: Use this tool to manage complex multi-step tasks.
- XSearch: Search X (Twitter) posts and accounts for real-time discussion and news." source="cursor" />
</dynamic_tool_namespaces>
</user_info_catalog_update>
</system_reminder>
<timestamp>Friday, Nov 20, 2026, 12:12 AM (UTC+8)</timestamp>
<user_query>
下一个问题，我如何实现组件的联动，表单的联动，实现关联表单，关联属性，
</user_query>

### Turn 221 (Assistant)
先查表单设计器里联动、关联表单、关联属性的现有模型与能力边界。
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer
- pattern: linkage|关联|联动|events|fieldEvents|relatedForm|关联表单|关联属性|fill|querySource|WATCH|cascade
- glob: *.{md,js,ts,vue,json}
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/11-表单设计器完整规范.md
- pattern: linkage|联动|关联|事件
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/contract
- pattern: linkage|events|关联

### Turn 222 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/README.md
  79:3. `contract/flow-node-props.json` 节点语义（含 `fillSheet` / `join`）

forge-designer/docs/14-流程设计器完整规范.md
  36:| fillSheet | 3 | 经办人 + 权限 + 高级 |

forge-designer/docs/17a-当前能力与实现状态.md
  45:1. ✅ `contract/flow-node-props.json` 含 `fillSheet` / `join`（`pnpm check:contracts`）

forge-designer/docs/21-并排截图验收.md
  64:| contract `fillSheet` / `join` | ✅ | `contract/flow-node-props.json` + `check:contracts` |

forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
  356:  pointer-events: none !important;
  375:  pointer-events: none; /* 空白穿透；线/手柄单独开 pointer-events */
  385:  pointer-events: none;
  389:  pointer-events: none;
  398:  pointer-events: none;
  401:  pointer-events: all;
  416:  pointer-events: auto;
  417:  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%231f2329' stroke='%23fff' stroke-width='1.2' d='M7.2 1.6c.5 0 .9.4.9.9v3.2h.2V3.2c0-.5.4-.9.9-.9s.9.4.9.9v2.5h.2V3.8c0-.5.4-.9.9-.9s.9.4.9.9v3.4h.1V5.2c0-.5.4-.9.9-.9s.9.4.9.9v5.3c0 2.1-1.4 3.5-3.6 3.5H8.1C5.9 14 4.2 12.4 4.2 10V6.1c0-.5.4-.9.9-.9s.9.4.9.9v1.7h.2V2.5c0-.5.4-.9.9-.9z'/%3E%3C/svg%3E") 4 1, grab;
  425:  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%231f2329' stroke='%23fff' stroke-width='1.2' d='M5.2 7.2V4.1c0-.5.4-.9.9-.9s.9.4.9.9v2.4h.2V3.2c0-.5.4-.9.9-.9s.9.4.9.9v3.3h.2V3.6c0-.5.4-.9.9-.9s.9.4.9.9v3.4h.1V4.4c0-.5.4-.9.9-.9s.9.4.9.9v5.6c0 1.9-1.3 3.2-3.3 3.2H7.4C5.5 13.2 4 11.8 4 9.8V7.2c0-.5.4-.9.9-.9s.9.4.9.9v.9h.2V7.2z'/%3E%3C/svg%3E") 4 1, grabbing;
  428:  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%231f2329' stroke='%23fff' stroke-width='1.2' d='M5.2 7.2V4.1c0-.5.4-.9.9-.9s.9.4.9.9v2.4h.2V3.2c0-.5.4-.9.9-.9s.9.4.9.9v3.3h.2V3.6c0-.5.4-.9.9-.9s.9.4.9.9v3.4h.1V4.4c0-.5.4-.9.9-.9s.9.4.9.9v5.6c0 1.9-1.3 3.2-3.3 3.2H7.4C5.5 13.2 4 11.8 4 9.8V7.2c0-.5.4-.9.9-.9s.9.4.9.9v.9h.2V7.2z'/%3E%3C/svg%3E") 4 1, grabbing;
  440:  fill: none;
  443:  pointer-events: stroke;
  447:  fill: none;
  450:  pointer-events: none;
  477:  pointer-events: none;
  481:  fill: #7dcea0;
  482:  pointer-events: none;
  485:  fill: #2d7bff;
  486:  pointer-events: none;
  489:.arrow.draft { fill: #ff8a3d; }
  490:.arrow.flowed { fill: #6bcf9a; }
  491:.arrow.flowing { fill: #9dadce; }
  492:.arrow.pending { fill: #c9cdd4; }
  494:  pointer-events: all;
  497:  fill: #34c759;
  501:  pointer-events: all;
  505:  fill: #fff;
  515:  pointer-events: none;
  522:  pointer-events: none;
  570:  pointer-events: auto;
  600:  pointer-events: auto;
  623:  pointer-events: none;
  654:  pointer-events: none;

forge-designer/packages/form-plugins/src/useFormDesigner.ts
  151:    schema.events = data.events
  564:   * 人员信息填充：按 fillMap 把用户属性写入目标控件预览值
  565:   * @param {Record<string, string>} fillMap attrKey → fieldId
  579:  function applyUserFill(fillMap, user) {
  580:    if (!fillMap || typeof fillMap !== 'object')
  589:    for (const [attrKey, targetId] of Object.entries(fillMap)) {

forge-designer/docs/02-流程节点契约.md
  13:| fillSheet | 经办节点 | UserTask（FillSheet） | 与审批共用任务配置；默认参与人发起人；操作 save/submit/forward/print |

forge-designer/contract/flow-node-props.json
  165:      "nodeType": "fillSheet",

forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue
  54:  if (type === 'fillSheet') return 'fill'
  138:.fill .logo,
  180:  pointer-events: none;

forge-designer/app/src/flow/flowModel.js
  11:  { type: 'fillSheet', label: '经办节点', publishable: true },
  21:  fillSheet: '经办节点',
  71:  const isFill = type === 'fillSheet' || type === 'start'
  130:  if (type === 'approver' || type === 'fillSheet' || type === 'start')
  227:  const fill = createNode('fillSheet')
  228:  fill.name = '发起人'
  236:    nodes: [start, fill, approve, end],
  238:      createEdge(start.id, fill.id),
  239:      createEdge(fill.id, approve.id),

forge-designer/packages/flow-plugins/src/canvas/FlowEdgeLayers.vue
  93:  pointer-events: none;
  98:  pointer-events: none;
  102:  pointer-events: none;
  105:  fill: none;
  108:  pointer-events: stroke;
  112:  fill: none;
  117:  pointer-events: none;
  138:  fill: #7dcea0;
  139:  pointer-events: none;
  142:  fill: #2d7bff;
  143:  pointer-events: none;
  145:.arrow.on { fill: #ff8a3d; }
  146:.arrow.flowed { fill: #6bcf9a; }
  147:.arrow.flowing { fill: #9dadce; }
  148:.arrow.pending { fill: #c9cdd4; }

forge-designer/packages/flow-plugins/src/canvas/StudioNode.vue
  124:  pointer-events: auto;

forge-designer/app/src/form/schema.js
  95:  field.linkage ||= []
  96:  field.events ||= []
  167:  schema.events ||= { init: '', submit: '' }

forge-designer/packages/flow-plugins/src/canvas/NodeCatalog.vue
  112:              <path d="M2 12 L6 12 L6 4 L14 4" fill="none" stroke="currentColor" stroke-width="1.5" />
  113:              <path d="M12 2 L14 4 L12 6" fill="none" stroke="currentColor" stroke-width="1.5" />

forge-designer/packages/form-plugins/src/canvas/FormCanvas.vue
  360:  pointer-events: none;

forge-designer/packages/form-plugins/src/canvas/ComponentShelf.vue
  156:  pointer-events: none;

forge-designer/packages/form-plugins/src/layout/FieldSubTableLayout.vue
  478:  pointer-events: none;
  528:  pointer-events: auto;

forge-designer/packages/form-plugins/src/subtable/GridCellPreview.vue
  27:  'select', 'dictSelect', 'customSelect', 'cascader', 'treeSelect', 'transfer',
  165:  pointer-events: none;

forge-designer/packages/form-plugins/src/subtable/SubTableCell.vue
  76:    'select', 'dictSelect', 'customSelect', 'cascader', 'treeSelect',
  218:        'select', 'dictSelect', 'customSelect', 'cascader', 'treeSelect',

forge-designer/packages/form-plugins/src/subtable/subTableColWidth.js
  44:  cascader: 200,

forge-designer/packages/form-plugins/src/layout/FieldTabsLayout.vue
  225:  pointer-events: none;
  242:  pointer-events: none;

forge-designer/packages/form-plugins/src/layout/FieldColumnLayout.vue
  227:  pointer-events: none;

forge-designer/docs/19-T2c-T3代码评审.md
  35:| 人员填充 / 部门选择 | ✅ `UserPreview` / `DeptPreview` 保留 fillMap 与 store 同步 |

forge-designer/packages/flow-plugins/src/createNodeInspectors.js
  23:    fillSheet: [

forge-designer/packages/flow-plugins/src/forms/ActivityRuleModal.vue
  6:  /** fillSheet | approver */
  32:  .filter(n => ['fillSheet', 'approver', 'start'].includes(n.nodeType))

forge-designer/packages/flow-plugins/src/forms/ApproverAdvancedForm.vue
  17:const isFill = computed(() => node.value?.nodeType === 'fillSheet')
  99:                fill="currentColor"
  202:      :kind="isApprove ? 'approver' : 'fillSheet'"

forge-designer/packages/form-plugins/src/forms/FieldTypeExtras.vue
  114:const fillOptionsByAttr = computed(() => {
  121:const fillMap = computed(() => designer.selected?.props?.fillMap || {})
  129:  const next = { ...fillMap.value, [attrKey]: fieldId || '' }
  130:  designer.setProp('fillMap', next)
  139:    const map = designer.selected.props?.fillMap
  154:      designer.setProp('fillMap', next)
  159:function fillOptionsOf(attrKey) {
  160:  return fillOptionsByAttr.value[attrKey] || [{ label: '当前表单控件', value: '' }]
  369:      <n-form-item label="人员信息填充" class="pk-fill-item">
  370:        <div class="pk-fill-wrap">
  372:          <div class="pk-fill-list">
  373:            <div v-for="item in USER_FILL_FIELDS" :key="item.key" class="pk-fill-row">
  374:              <span class="pk-fill-row__label">{{ item.label }}</span>
  375:              <span class="pk-fill-row__mid">的值填充到</span>
  377:                class="pk-fill-row__select"
  378:                :value="fillMap[item.key] || ''"
  379:                :options="fillOptionsOf(item.key)"
  499:      <n-form-item v-if="key !== 'refProp'" label="关联表单">
  505:      <n-form-item v-if="key === 'refProp'" label="关联字段">

forge-designer/packages/form-plugins/src/forms/FieldRuleForm.vue
  9:  designer.selected.linkage.push({ when: '', operator: 'eq', value: '', action: 'show' })
  14:  designer.selected.events.push({ trigger: 'change', handler: '' })
  36:      <div class="head"><span>联动</span><button type="button" @click="addLinkage">添加</button></div>
  37:      <div v-for="(rule, index) in designer.selected.linkage" :key="index" class="row">
  40:        <button type="button" @click="designer.selected.linkage.splice(index, 1)">删除</button>
  45:      <div v-for="(rule, index) in designer.selected.events" :key="index" class="row">
  48:        <button type="button" @click="designer.selected.events.splice(index, 1)">删除</button>

forge-designer/packages/form-plugins/src/forms/DataSourceForm.vue
  14:    { label: '关联', value: 'relation' },

forge-designer/packages/form-plugins/src/createPreviewMap.js
  25:    cascader: markRaw(P.SelectFamilyPreview),

forge-designer/packages/form-plugins/src/previews/UserPreview.vue
  76:  const fillMap = props.field.props?.fillMap
  77:  if (!fillMap || typeof fillMap !== 'object' || !designer?.applyUserFill)
  79:  const hasTarget = Object.values(fillMap).some(id => !!id)
  91:  designer.applyUserFill(fillMap, user || null)

forge-designer/packages/form-plugins/src/previews/ReadonlyPreview.vue
  39:    return f.props?.refField ? `关联：${f.props.refField}` : '关联属性值'

forge-designer/DESIGN.md
  277:- [ ] 公式可视化编辑器、关联回填、`schema.subTables` 等更深产品项

forge-designer/packages/flow-schema/src/index.ts
  9:  | 'fillSheet'

forge-designer/docs/12-流程设计器对照实录.md
  149:- 线：`<path stroke="rgb(75,155,237)" stroke-width="1" fill="white" fill-opacity="0">`

forge-designer/fixtures/flow-branch.model.json
  29:      "id": "A_fill",
  30:      "nodeType": "fillSheet",
  44:      "nodeType": "fillSheet",
  60:      "nodeType": "fillSheet",
  111:      "target": "A_fill",
  121:      "source": "A_fill",
  158:      "target": "A_fill",

forge-designer/app/src/data/mock.js
  60:  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="8" fill="${bg}"/><text x="32" y="40" text-anchor="middle" fill="#fff" font-size="28" font-family="PingFang SC,sans-serif">${letter}</text></svg>`

forge-designer/docs/04-氚云对照实录.md
  36:关联表单、关联属性、关联多选、公式型控件、汇总计算、按钮、手写签名、AI识别、扩展控件。
  87:移动端显示模式、数据来源（自定义 / 关联已有表单数据）、选项（彩色、添加、批量编辑）。
  184:### 6.6 操作权限 = 表单关联核心

forge-designer/docs/11-表单设计器完整规范.md
  28:16. [人员信息填充 fillMap](#16-人员信息填充-fillmap)
  111:- 高级：关联/公式/汇总/按钮/签名/AI/扩展/金额/字典 — 可添加 + 最小预览
  118:- fillMap 同类型约束；预览值响应式修复；部门不可填文本
  321:├── events { init, submit }
  352:├── linkage[], events[]
  431:| refForm | 关联表单 | objectReference |
  432:| refProp | 关联属性 | refProp |
  433:| refMulti | 关联多选 | recordSelector |
  446:选择 17：select、dictSelect、radio、radioButton、checkbox、transfer、cascader、treeSelect、customSelect、date、datetime、daterange、datetimerange、month、year、timerange、switch
  520:| fillMap | {} | 见 §16 |
  597:| 规则 | 校验细节、联动、事件 |
  815:| 下拉/单选/复选/人员/部门/关联/创建人等 | 选择壳 | 请选择 + 下箭头 |
  873:| aiOcr | 320 | cascader/treeSelect | 200 |
  951:## 16. 人员信息填充 fillMap
  978:选中人员 id → 查档案 → 遍历 fillMap
  1027:| listRoles / listFormAssets / listProcessModels | 流程与关联扩展 |
  1141:| fillMap 同类型 + 预览填充 | ✅ |
  1143:| 公式可视化、关联回填 | ⬜ |
  1181:11. [ ] fillMap 同类型过滤 + 预览写入回显（无 hasOwnProperty 短路）

forge-designer/fixtures/form-leave.schema.json
  95:        "fillMap": {

forge-designer/app/src/widgets/UserPicker.vue
  354:                  fill="none"

forge-designer/app/src/widgets/OrgTree.vue
  154:  pointer-events: none;

forge-designer/app/src/form/tritiumFieldEnhance.js
  104:      { label: '关联已有表单数据', value: 'relate' },
  146:    { key: 'fillMap', title: '人员信息填充', type: 'object', group: '人员', priority: 'common', surface: 'basic', default: {} },
  207:    { key: 'targetObject', title: '关联表单', type: 'string', group: '关联', priority: 'common', surface: 'basic', default: '' },
  208:    { key: 'displayField', title: '显示字段', type: 'string', group: '关联', priority: 'common', surface: 'basic', default: '' },
  211:    { key: 'targetObject', title: '关联表单', type: 'string', group: '关联', priority: 'common', surface: 'basic', default: '' },
  214:    { key: 'refField', title: '关联字段', type: 'string', group: '关联属性', priority: 'common', surface: 'basic', default: '' },

forge-designer/app/src/ui/icons.js
  33:  cascader: 'M5 5h6v6H5V5zM13 13h6v6h-6v-6zM11 8h3v3',
  46:  fillSheet: 'M7 4h8l3 3v13H7V4zM10 11h6M10 11v6',
  100:  cascader: 'cascader',
  133:  fillSheet: 'fillSheet',

forge-designer/docs/08-组件深对齐优先级.md
  36:| 关联表单/属性/多选 | ✅ 目标对象/显示字段/关联字段 |
  51:仍欠（更深产品能力）：公式可视化编辑器、关联回填、列汇总 Summary、页签图标/显隐、`schema.subTables` 打通。

forge-designer/app/src/form/tritiumCatalog.js
  55:      { type: 'refForm', label: '关联表单', mapsTo: 'objectReference', enabled: true },
  56:      { type: 'refProp', label: '关联属性', mapsTo: 'refProp', enabled: true },
  57:      { type: 'refMulti', label: '关联多选', mapsTo: 'recordSelector', enabled: true },
  106:  refProp: { type: 'refProp', label: '关联属性', group: '高级控件', layout: { defaultSpan: 24 }, properties: [
  107:    { key: 'refField', title: '关联字段', type: 'string', default: '' },

forge-designer/docs/05-表单对齐清单.md
  52:- [x] 关联表单 / 关联属性 / 关联多选 / 公式 / 汇总 / 按钮 / 手写签名 / AI 识别 / 扩展 / 金额 / 字典下拉（可添加 + 最小预览）

forge-designer/app/src/ui/Icon.vue
  19:    fill="none"

forge-designer/app/src/flow/summary.js
  31:  if (node.nodeType === 'fillSheet' || node.nodeType === 'approver')

forge-designer/app/src/designer/FormEventForm.vue
  11:      <n-input v-model:value="designer.schema.events.init" type="textarea" placeholder="表单打开时执行" :autosize="{ minRows: 3, maxRows: 6 }" />
  14:      <n-input v-model:value="designer.schema.events.submit" type="textarea" placeholder="提交前执行" :autosize="{ minRows: 3, maxRows: 6 }" />

forge-designer/docs/01-表单契约.md
  14:- 规则：长度 / 正则 / 自定义校验、显隐条件、联动、事件
  39:| 选择 | cascader | 级联 |

forge-designer/contract/flow-settings.json
  119:              "key": "events.todo",
  124:              "key": "events.result",
  129:              "key": "events.cc",

forge-designer/contract/form-level-settings.json
  14:      "key": "events",
  144:      "tab": "events",
  184:      "联动规则",

forge-designer/contract/form-field-props.json
  2085:      "type": "cascader",
  2090:        "field-cascader"
  2109:        "componentType": "cascader",
  2247:          "key": "cascade",
  2473:          "key": "cascade",
  4429:          "key": "cascade",
  4606:          "key": "cascade",
</workspace_result>

### Turn 223 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/docs/11-表单设计器完整规范.md
  111:- 高级：关联/公式/汇总/按钮/签名/AI/扩展/金额/字典 — 可添加 + 最小预览
  352:├── linkage[], events[]
  431:| refForm | 关联表单 | objectReference |
  432:| refProp | 关联属性 | refProp |
  433:| refMulti | 关联多选 | recordSelector |
  597:| 规则 | 校验细节、联动、事件 |
  815:| 下拉/单选/复选/人员/部门/关联/创建人等 | 选择壳 | 请选择 + 下箭头 |
  1027:| listRoles / listFormAssets / listProcessModels | 流程与关联扩展 |
  1143:| 公式可视化、关联回填 | ⬜ |
  1153:| 事件/样式深编辑 | ◐ |
</workspace_result>

### Turn 224 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/contract/form-level-settings.json
  14:      "key": "events",
  144:      "tab": "events",

forge-designer/contract/flow-settings.json
  119:              "key": "events.todo",
  124:              "key": "events.result",
  129:              "key": "events.cc",
</workspace_result>

### Turn 225 (Assistant)
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/11-表单设计器完整规范.md
- offset: 310
- limit: 50
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/11-表单设计器完整规范.md
- offset: 420
- limit: 30
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/11-表单设计器完整规范.md
- offset: 945
- limit: 50
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/forms/FieldRuleForm.vue
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/src/forms/FieldTypeExtras.vue
- offset: 490
- limit: 40

### Turn 226 (Function)
[tool_response]
... 309 lines not shown ...
   310|│     rowGap: 16, columnGap: 16,
│     collapseOverflow: false,
│     visibleFieldCount: 8
│   }
├── permissions { viewPermission, editPermission, fieldRules[] }
├── behavior {
│     draft, offlineSubmit, showFeedback=true, validateTrigger='blur',
│     enableOpLog=false, enableComment=false, enableRemind=false,
│     showOnPc=true, showOnMobile=true
│   }
   320|├── buttons { showSubmit=false, showCancel=false, submitText='提交', cancelText='取消' }
├── events { init, submit }
├── style { padding:24, background:'#ffffff', radius:6, labelColor, className }
├── subTables[]                   // 产品级主子表配置，待与控件 subTable 打通
└── components[]                  // 有序字段树
```

**布局铁律**

- 根表单纵向单列；禁止每字段拖 24 栅格跨度
   330|- 多列只通过「一行多列」
- 标签默认在上
- 默认无底栏按钮

契约键：`contract/form-level-settings.json`。

### 4.2 字段节点（`createField` / `ensureField`）

```text
Field
   340|├── id                    // f_${base36时间}_${seq}
├── componentKey          // mapsTo 后的能力类型
├── shelfType?            // 货架 type（可与 componentKey 不同）
├── label
├── required=false
├── readonly              // 系统六控件默认 true
├── layout { span: 24, col?, tabKey? }   // span 强制 24；col=列槽；tabKey=页签
├── fieldBinding { fieldCode }
├── queryType             // 默认 eq 或 spec.fieldDefaults
├── props { … }           // 含类型默认 + multiple 等
   350|├── visibility { hidden, when }
├── validation { unique, minLength, maxLength, pattern, message }
├── linkage[], events[]
├── style { background, border, radius, padding, color, fontSize, align, className }
├── print { hidden, breakAvoid }
├── dataSource { enabled, sourceType, dictType, api, method, labelField, valueField }
└── children[]?           // columnLayout / tabs / subTable
```

创建规则要点：
... 840 lines not shown ...

### Turn 227 (Function)
[tool_response]
... 419 lines not shown ...
   420|| subTable | 子表 | subTable |
| tabs | 标签页 | tabs |

#### 系统控件（只读）

流水号 `seqNo`、创建人 `createdBy`、拥有者 `owner`、所属部门 `ownerDept`、创建时间 `createdTime`、修改时间 `modifiedTime`。

#### 高级控件

| shelf type | 中文 | mapsTo |
   430||---|---|---|
| refForm | 关联表单 | objectReference |
| refProp | 关联属性 | refProp |
| refMulti | 关联多选 | recordSelector |
| formula | 公式型控件 | formula |
| summary | 汇总计算 | summary |
| button | 按钮 | button |
| signature | 手写签名 | signature |
| aiOcr | AI识别 | aiOcr |
| extension | 扩展控件 | extension |
   440|| money | 金额 | money |
| dictSelect | 字典下拉 | dictSelect |

### 5.3 契约 33 能力组件（`docs/01`，机器键在 JSON）

输入 8：input(text)、barcodeScanner、textarea、number、money、slider、rate、color  
选择 17：select、dictSelect、radio、radioButton、checkbox、transfer、cascader、treeSelect、customSelect、date、datetime、daterange、datetimerange、month、year、timerange、switch  
业务 8：userSelect、orgTreeSelect、regionTreeSelect、objectReference、recordSelector、fileUpload、imageUpload、text  

结构化数组值：checkbox、transfer、daterange、datetimerange、timerange。
... 750 lines not shown ...

### Turn 228 (Function)
[tool_response]
... 944 lines not shown ...
### 15.4 「我的部门」页签

依赖 `getCurrentUserContext()`（userId/userName/orgId/orgName），过滤该部门下人员或定位部门树。

---
   950|
## 16. 人员信息填充 fillMap

### 16.1 语义

选择人员后将档案字段写入其它控件。  
引导：「选择人员后，将」+ 每行「{属性} 的值填充到 {目标下拉}」。

可映射属性：department、gender、email、mobile、employeeNo、position、joinDate。

   960|### 16.2 同类型约束（硬规则）

| attrKey | 允许 componentKey |
|---|---|
| department | orgTreeSelect, deptSelect, deptMulti, orgMulti, ownerDept |
| gender | input, textarea, select, radio, radioButton, dictSelect |
| email / mobile | input, textarea |
| employeeNo | input, textarea, number |
| position | input, textarea, select, dictSelect |
| joinDate | date, datetime, month, year |
   970|
- 目标下拉只列兼容控件；写入再校验；打开属性时清空历史误配
- 子表列展示「子表名.列名」，value 仍为列 id
- 跳过：空目标、找不到字段、布局容器自身、当前人员字段自己

### 16.3 写入规则

```text
选中人员 id → 查档案 → 遍历 fillMap
 → department：写 orgId（多选写 [orgId]）
   980| → joinDate：尽量 Date.parse 成时间戳给日期控件
 → number：尽量 Number
 → 清空人员：目标置 '' 或 null/[]
 → setPreviewValue → 目标绑定回显
```

属性面板与运行时 `FILL_COMPAT` 必须保持同一张表。

---

   990|## 17. 会话态、历史与投放上下文

### 17.1 会话态（不落库）

| 状态 | 含义 |
... 205 lines not shown ...

### Turn 229 (Function)
[tool_response]
<script setup>
import { inject } from 'vue'
import { designerKey } from '@forge/designer-core'

const designer = inject(designerKey)

function addLinkage() {
  designer.commitBefore()
  designer.selected.linkage.push({ when: '', operator: 'eq', value: '', action: 'show' })
    10|}

function addEvent() {
  designer.commitBefore()
  designer.selected.events.push({ trigger: 'change', handler: '' })
}
</script>

<template>
  <n-form label-placement="top" size="small" :show-feedback="false">
    20|    <n-form-item label="显隐条件">
      <n-input v-model:value="designer.selected.visibility.when" placeholder="days > 3" />
    </n-form-item>
    <n-form-item label="最小长度">
      <n-input-number v-model:value="designer.selected.validation.minLength" style="width: 100%" />
    </n-form-item>
    <n-form-item label="最大长度">
      <n-input-number v-model:value="designer.selected.validation.maxLength" style="width: 100%" />
    </n-form-item>
    <n-form-item label="正则">
    30|      <n-input v-model:value="designer.selected.validation.pattern" />
    </n-form-item>
    <n-form-item label="失败提示">
      <n-input v-model:value="designer.selected.validation.message" />
    </n-form-item>
    <div class="block">
      <div class="head"><span>联动</span><button type="button" @click="addLinkage">添加</button></div>
      <div v-for="(rule, index) in designer.selected.linkage" :key="index" class="row">
        <n-input v-model:value="rule.when" placeholder="字段" />
        <n-input v-model:value="rule.value" placeholder="值" />
    40|        <button type="button" @click="designer.selected.linkage.splice(index, 1)">删除</button>
      </div>
    </div>
    <div class="block">
      <div class="head"><span>事件</span><button type="button" @click="addEvent">添加</button></div>
      <div v-for="(rule, index) in designer.selected.events" :key="index" class="row">
        <n-select v-model:value="rule.trigger" :options="[{ label: '变更', value: 'change' }, { label: '失焦', value: 'blur' }]" />
        <n-input v-model:value="rule.handler" placeholder="处理说明" />
        <button type="button" @click="designer.selected.events.splice(index, 1)">删除</button>
      </div>
    50|    </div>
  </n-form>
</template>

<style scoped>
.block { margin-top: 12px; }
.head, .row { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
.head { justify-content: space-between; color: #6b7280; font-size: 12px; }
button { border: 0; background: transparent; color: #1677ff; cursor: pointer; }
</style>
    60|

### Turn 230 (Function)
[tool_response]
... 489 lines not shown ...
   490|            { label: '次要', value: 'default' },
            { label: '虚线', value: 'dashed' },
          ]"
          @update:value="designer.setProp('buttonType', $event)"
        />
      </n-form-item>
    </template>

    <template v-if="showRef">
      <n-form-item v-if="key !== 'refProp'" label="关联表单">
   500|        <n-input :value="designer.selected.props.targetObject || ''" placeholder="对象编码" @update:value="designer.setProp('targetObject', $event)" />
      </n-form-item>
      <n-form-item v-if="key === 'objectReference'" label="显示字段">
        <n-input :value="designer.selected.props.displayField || ''" @update:value="designer.setProp('displayField', $event)" />
      </n-form-item>
      <n-form-item v-if="key === 'refProp'" label="关联字段">
        <n-input :value="designer.selected.props.refField || ''" @update:value="designer.setProp('refField', $event)" />
      </n-form-item>
    </template>

   510|    <n-form-item v-if="showDict" label="字典类型">
      <n-input :value="designer.selected.props.dictType || designer.selected.dataSource?.dictType || ''" @update:value="designer.setProp('dictType', $event)" />
    </n-form-item>

    <n-form-item v-if="showDesc" label="说明内容">
      <n-input
        type="textarea"
        :rows="4"
        :value="designer.selected.props.content || ''"
        placeholder="请填写说明文字，可写简单 HTML"
   520|        @update:value="designer.setProp('content', $event)"
      />
    </n-form-item>
    <div v-if="showDesc" class="switches tight">
      <label><span>按 HTML 渲染</span><n-switch :value="!!designer.selected.props.contentIsHtml" size="small" @update:value="designer.setProp('contentIsHtml', $event)" /></label>
    </div>

    <template v-if="showSubTable">
      <n-form-item label="行高">
        <n-select
... 50 lines not shown ...

### Turn 231 (Assistant)
分清两层：**设计器负责把规则写进 schema；真正联动在运行时渲染器执行。** 本库目前设计侧有模型与部分预览，运行时引擎要你们（或后续 Renderer）实现。

### 1. 库里已有的几类「联动/关联」

| 能力 | Schema 落点 | 设计器现状 | 运行时谁负责 |
|---|---|---|---|
| 显隐条件 | `field.visibility.when` | 「规则」页可配 | 渲染器按表达式显隐 |
| 字段联动规则 | `field.linkage[]` | 「规则」可添加骨架 | 渲染器解释执行 |
| 字段事件 | `field.events[]` | change/blur + handler 文案 | 渲染器绑定事件 |
| 表单级事件 | `schema.events.init/submit` | 表单属性里可配 | 打开/提交时执行 |
| 人员填充 | `props.fillMap` | ✅ 可配 + 预览可演示 | 选人后按 map 写其它字段 |
| 关联表单 | `refForm` → `props.targetObject` 等 | ✅ 可添加 + 最小配置/预览 | 选记录、回填（关联回填仍标 ⬜） |
| 关联属性 | `refProp` → `props.refField` | ✅ 最小配置 | 跟主关联字段取值展示 |
| 关联多选 | `refMulti` | ✅ 骨架 | 同上 |

`docs/11` 写明：**公式可视化、关联回填** 仍是更深产品项，不是完整引擎。

---

### 2. 组件联动（A 变 → B 显隐/赋值/选项变）

**设计时**在字段「规则」里配（或自定义 Inspector 写更好的 UI）：

```js
field.linkage = [
  { when: 'leaveType', operator: 'eq', value: 'sick', action: 'show' },
]
field.visibility = { hidden: false, when: 'leaveType == "sick"' }
field.events = [
  { trigger: 'change', handler: 'reloadOptions:city' }, // 约定你们自己的 DSL
]
```

当前面板是骨架（字段/值输入框），**没有完整规则引擎 UI**。新项目建议：

1. 约定自己的 `linkage` / `events` DSL（或沿用上面结构加深）。  
2. 用自定义 Inspector 做成「当字段 / 条件 / 动作」可视化。  
3. 在 **FormRenderer** 里：`watch` 源字段 → 执行 show/hide/setValue/loadOptions。

设计器只保证规则进 `getSchema()`。

---

### 3. 表单级联动

用表单属性：

```js
schema.events = {
  init: 'loadDefaults',    // 打开表单
  submit: 'validateBiz',   // 提交前
}
```

同样：设计器存字符串/说明；运行时解释（脚本、动作编码、或调宿主函数表）。

跨字段「全局规则」也可放在 `schema` 扩展字段（如 `schema.linkages[]`），由宿主 overlay 契约 + 自定义表单属性面板写入。

---

### 4. 关联表单 / 关联属性

货架高级控件（`tritiumCatalog`）：

- **关联表单 `refForm`**（能力键常映射 `objectReference`）  
  - `props.targetObject`：关联哪张业务对象/表单  
  - `props.displayField`：展示字段  
  - 语义：选一条关联记录  

- **关联属性 `refProp`**  
  - `props.refField`：跟哪个关联字段、取哪个属性  
  - 语义：只读展示主关联记录上的某个字段  

- **关联多选 `refMulti`**：多选关联记录  

设计器侧：拖组件 + 配上述 props（`FieldTypeExtras` 已有输入框级配置）。  

运行时侧你们要实现：

```text
选关联表单记录
  → 写主字段值（id / 摘要）
  → 按「关联回填」规则写其它字段（若你们做成 props.fillFromRef 一类）
  → 所有 refProp 根据主字段刷新显示
```

本库预览基本是占位；**查列表、打开选记录弹层、回填** 都在宿主 dataSource / API。

人员场景可直接参考已落地的 **`fillMap`**（选人 → 填部门/手机等），关联表单回填可做成同构：`fillMap` / `refFillMap`。

---

### 5. 新项目推荐落地顺序

```text
① 定 schema 约定（linkage / visibility / ref* / fillMap）
② 设计器：内置面板能配的用内置；不够就自定义 Inspector 写规则
③ FormRenderer：实现解释器（显隐、赋值、选项、关联查询与回填）
④ 预览：设计器预览可先只演示 fillMap；复杂联动以运行时为准
```

不要指望设计器「配完就在画布里完整跑通所有联动」——除 `fillMap` 等少数预览外，**联动执行属于渲染器职责**。

---

### 6. 一句话对照你的问题

| 你想做的 | 怎么做 |
|---|---|
| 组件联动 | 写 `linkage` / `visibility` / `events`；自定义更好的规则 UI；Renderer 执行 |
| 表单联动 | `schema.events` 或扩展 `schema.linkages`；Renderer 在 init/submit/字段变更时跑 |
| 关联表单 | 用 `refForm`，配 `targetObject` 等；Runtime 做选记录 + 回填 |
| 关联属性 | 用 `refProp`，配 `refField`；跟主关联字段联动刷新 |

已有可抄模式：**人员 `fillMap`**（设计配置 + 预览写入）。关联表单/属性按同一「配置进 schema → 运行时执行」扩展即可。

### Turn 232 (Human)
<timestamp>Friday, Nov 20, 2026, 1:03 AM (UTC+8)</timestamp>
<user_query>
下一个问题是目前的设计器依赖 naive-ui，那如果我新的项目中没有使用和引入这个组件库，或者使用别的组件库时如何处理
</user_query>

### Turn 233 (Assistant)
先摸清 Naive UI 在设计器里的耦合范围，再说明换库或不用时怎么处理。
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer
- pattern: naive-ui|n-input|n-select|n-form|from 'naive-ui'|from \"naive-ui\"
- glob: *.{js,ts,vue,json,md}
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17-设计器组件化架构方案.md
- pattern: UiAdapter|Naive|适配器|ui adapter
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/form-plugins/package.json
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages/flow-plugins/package.json
[tool_request: Grep]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/packages
- pattern: naive-ui|n-
- glob: *.{vue,js,ts}
[tool_request: Shell]
- command: cd /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer && rg -l "naive-ui|from 'naive-ui'|n-input|n-select|n-form|n-switch|n-button" packages app --glob '*.{vue,js,ts}' | head -60; echo '---count---'; rg -l "naive-ui|from 'naive-ui'" packages app --glob '*.{vue,js,ts}' | wc -l; rg -l "<n-" packages --glob '*.vue' | wc -l
- description: Measure Naive UI coupling in packages/app

### Turn 234 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/app/src/flow/FlowDesigner.vue
  173:      <n-input v-model:value="jsonText" type="textarea" :rows="20" />

forge-designer/app/src/designer/FormDesigner.vue
  155:      <n-input type="textarea" :value="designer.jsonText" readonly :autosize="{ minRows: 16, maxRows: 24 }" />

forge-designer/app/src/flow/inspector/EdgeInspector.vue
  87:      <n-form label-placement="top" size="small" @focusin="flow.commitBefore()">
  88:        <n-form-item label="连接线名称">
  89:          <n-input :value="edge.label || ''" placeholder="显示在连线上，可拖动调整位置" @update:value="onLabel" />
  90:        </n-form-item>
  92:        <n-form-item label="节点流转条件">
  93:          <n-select
  101:        </n-form-item>
  123:      </n-form>

forge-designer/packages/form-plugins/src/canvas/FormCanvas.vue
  136:      <n-form
  215:      </n-form>
  280:.sheet :deep(.n-form-item) {
  286:.sheet :deep(.n-form-item-label) {
  295:.sheet :deep(.n-form-item-label__text) { margin-right: 0 !important; }
  296:.sheet :deep(.n-form-item-label-wrap) {
  303:.sheet :deep(.n-form-item-label__asterisk) {
  308:.sheet :deep(.n-form-item-label__text),
  309:.sheet :deep(.n-form-item-label > *) { order: 1; }
  310:.sheet :deep(.n-form-item-blank) {

forge-designer/packages/form-plugins/src/canvas/CanvasField.vue
  109:      <n-form-item
  120:      </n-form-item>
  184:.box :deep(.n-form-item),
  185:.box :deep(.n-form-item-blank),
  186:.box :deep(.n-input),
  188:.box :deep(.n-input-number),

forge-designer/packages/form-plugins/src/subtable/SubTableRuntime.vue
  422:              <n-select
  431:              <n-input

forge-designer/packages/form-plugins/src/subtable/SubTableCell.vue
  140:    <n-input
  147:    <n-input
  156:    <n-input-number
  216:    <n-select
  230:    <n-input
  240:    </n-input>
  252:    <n-input

forge-designer/packages/flow-plugins/src/inspectors/EndNodePanel.vue
  13:  <n-form v-if="node" label-placement="top" size="small">
  14:    <n-form-item label="结束类型">
  21:    </n-form-item>
  22:    <n-form-item label="功能按钮">
  31:    </n-form-item>
  32:    <n-form-item label="通知发起人">
  34:    </n-form-item>
  35:  </n-form>

forge-designer/packages/flow-plugins/src/forms/ParticipantSettingModal.vue
  312:        <n-input v-model:value="keyword" clearable placeholder="搜索部门" size="small" class="ps-search" />
  328:        <n-input v-model:value="keyword" clearable placeholder="搜索人员" size="small" class="ps-search" />
  366:        <n-input v-model:value="keyword" clearable placeholder="搜索角色" size="small" class="ps-search" />
  424:        <div v-else class="ps-fn-form">
  425:          <n-form label-placement="top" size="small">
  426:            <n-form-item :label="fnKind === 'searchRole' ? '部门/人员字段' : '基准对象'">
  427:              <n-select v-model:value="fnTarget" :options="fnFieldOptions" />
  428:            </n-form-item>
  429:            <n-form-item v-if="fnKind === 'levelManager'" label="向上层级数">
  430:              <n-input-number v-model:value="fnLevel" :min="1" :max="10" />
  431:            </n-form-item>
  432:            <n-form-item v-if="fnKind === 'searchRole'" label="角色成员（锚点用户）">
  433:              <n-select v-model:value="fnRoleUserId" filterable :options="fnUserOptions" />
  434:            </n-form-item>
  435:          </n-form>

forge-designer/packages/flow-plugins/src/orgUtils.js
  4: * @returns {import('naive-ui').TreeOption[]}

forge-designer/packages/flow-plugins/src/forms/SubProcessForm.vue
  71:      <n-form label-placement="top" size="small">
  72:        <n-form-item label="选择已有流程">
  73:          <n-select
  81:        </n-form-item>
  82:      </n-form>
  84:      <n-form label-placement="top" size="small">
  85:        <n-form-item label="数据流转规则">
  91:        </n-form-item>
  92:      </n-form>
  103:      <n-form label-placement="top" size="small">
  104:        <n-form-item label="节点流转规则">
  105:          <n-select
  113:        </n-form-item>
  114:        <n-form-item label="子流程发起后自动提交">
  122:        </n-form-item>
  123:      </n-form>

forge-designer/packages/flow-plugins/src/forms/SubProcessDataMapModal.vue
  85:            <n-select
  95:            <n-select
  106:            <n-select

forge-designer/packages/flow-plugins/src/forms/NodeMiscForm.vue
  13:  <n-form v-if="flow.selected" label-placement="top" size="small">
  15:      <n-form-item label="接收来源">
  16:        <n-select v-model:value="flow.selected.config.source" :options="[{ label: '指定人员', value: 'users' }, { label: '指定角色', value: 'roles' }, { label: '表达式', value: 'expression' }]" />
  17:      </n-form-item>
  18:      <n-form-item v-if="flow.selected.config.source === 'users'" label="人员">
  19:        <n-select v-model:value="flow.selected.config.users" multiple :options="users.map(user => ({ label: user.name, value: user.id }))" />
  20:      </n-form-item>
  21:      <n-form-item v-if="flow.selected.config.source === 'roles'" label="角色">
  22:        <n-select v-model:value="flow.selected.config.roles" multiple :options="roles.map(role => ({ label: role.name, value: role.roleKey }))" />
  23:      </n-form-item>
  24:      <n-form-item v-if="flow.selected.config.source === 'expression'" label="表达式">
  25:        <n-input v-model:value="flow.selected.config.expression" />
  26:      </n-form-item>
  30:      <n-form-item label="结束类型">
  35:      </n-form-item>
  41:        <n-input :value="edge.condition || ''" placeholder="${days > 3}" :disabled="edge.isDefault" @update:value="value => flow.updateEdge(edge.id, { condition: value })" />
  53:      <n-form-item label="实现">
  54:        <n-input v-model:value="flow.selected.config.implementation" />
  55:      </n-form-item>
  57:  </n-form>

forge-designer/packages/flow-plugins/src/forms/FormulaEditorModal.vue
  187:        <n-input

forge-designer/packages/flow-plugins/src/forms/ApproverTimingForm.vue
  9:  <n-form v-if="flow.selected" label-placement="top">
  10:    <n-form-item label="逾期（天）">
  11:      <n-input-number v-model:value="flow.selected.config.overdueDays" :min="0" placeholder="0 表示不限" />
  12:    </n-form-item>
  13:    <n-form-item label="提醒间隔（分钟）">
  14:      <n-input-number v-model:value="flow.selected.config.remindInterval" :min="1" />
  15:    </n-form-item>
  16:  </n-form>

forge-designer/packages/flow-plugins/src/forms/ApproverCountersignForm.vue
  9:  <n-form v-if="flow.selected" label-placement="top" size="small">
  10:    <n-form-item label="审批方式">
  11:      <n-select
  19:    </n-form-item>
  21:      <n-form-item label="完成条件">
  22:        <n-select
  30:      </n-form-item>
  31:      <n-form-item v-if="flow.selected.config.completionCondition === 'ratio'" label="通过比例 (%)">
  33:      </n-form-item>
  35:  </n-form>

forge-designer/packages/flow-plugins/src/forms/ApproverAssigneeForm.vue
  62:  <n-form v-if="flow.selected" label-placement="top" size="small" class="assignee">
  63:    <n-form-item :label="roleTitle">
  79:    </n-form-item>
  90:  </n-form>

forge-designer/packages/flow-plugins/src/forms/ApproverAdvancedForm.vue
  110:      <n-select
  127:      <n-select
  141:      <n-select
  153:      <n-input
  165:      <n-select
  174:          <n-input-number v-model:value="node.config.overdueDays" :min="0" placeholder="天" />
  176:          <n-input-number v-model:value="node.config.overdueHours" :min="0" :max="23" placeholder="小时" />
  179:        <n-form-item label="超时处理方式" class="mt" label-placement="top">
  180:          <n-select
  196:        </n-form-item>

forge-designer/packages/flow-plugins/src/forms/ActivityRuleModal.vue
  72:        <n-select
  80:        <n-input v-model:value="draft.approveExitValue" style="width: 72px" />
  86:          <n-select
  94:          <n-input v-model:value="draft.disapproveExitValue" style="width: 72px" />
  98:          <n-select
  109:          <n-select
  135:.row.wide :deep(.n-select) { flex: 1; width: 100%; }

forge-designer/packages/form-plugins/src/inspectors/SubTableBasicPanel.vue
  12:  <n-form v-if="designer.selected" label-placement="top" size="small" :show-feedback="false">
  13:    <n-form-item label="控件编码">
  14:      <n-input :value="designer.selected.fieldBinding.fieldCode || designer.selected.id" disabled />
  15:    </n-form-item>
  16:    <n-form-item label="控件名称">
  17:      <n-input v-model:value="designer.selected.label" />
  18:    </n-form-item>
  19:    <n-form-item label="列清单">
  21:    </n-form-item>
  22:    <n-form-item label="隐藏条件">
  23:      <n-input
  29:    </n-form-item>
  35:  </n-form>

forge-designer/packages/form-plugins/src/forms/FieldTypeExtras.vue
  214:    <n-form-item v-if="showTextFormat" label="格式">
  215:      <n-select
  220:    </n-form-item>
  227:    <n-form-item v-if="showTextareaRows" label="可见行数">
  228:      <n-input-number
  235:    </n-form-item>
  240:    <n-form-item v-if="showDateFormat" label="显示格式">
  241:      <n-select
  246:    </n-form-item>
  254:    <n-form-item v-if="showNumberExtras" label="小数精度">
  255:      <n-input-number
  263:    </n-form-item>
  266:      <n-form-item label="货币符号">
  267:        <n-input :value="designer.selected.props.currencySymbol || '¥'" @update:value="designer.setProp('currencySymbol', $event)" />
  268:      </n-form-item>
  275:      <n-form-item label="开启文案">
  276:        <n-input :value="designer.selected.props.checkedText || '是'" @update:value="designer.setProp('checkedText', $event)" />
  277:      </n-form-item>
  278:      <n-form-item label="关闭文案">
  279:        <n-input :value="designer.selected.props.uncheckedText || '否'" @update:value="designer.setProp('uncheckedText', $event)" />
  280:      </n-form-item>
  283:    <n-form-item v-if="showOptions && (key === 'radio' || key === 'radioButton' || key === 'checkbox')" label="排列方式">
  284:      <n-select
  289:    </n-form-item>
  290:    <n-form-item v-if="showOptions" label="选项">
  297:    </n-form-item>
  300:      <n-form-item label="最大数量">
  301:        <n-input-number :value="designer.selected.props.maxCount || 9" :min="1" :max="99" style="width: 100%" @update:value="designer.setProp('maxCount', $event)" />
  302:      </n-form-item>
  303:      <n-form-item :label="key === 'imageUpload' ? '单图上限(MB)' : '单文件上限(MB)'">
  304:        <n-input-number
  310:      </n-form-item>
  311:      <n-form-item label="允许类型">
  312:        <n-input
  317:      </n-form-item>
  324:      <n-form-item label="地址格式">
  325:        <n-select :value="designer.selected.props.level || 3" :options="regionLevels" @update:value="designer.setProp('level', $event)" />
  326:      </n-form-item>
  333:      <n-form-item label="默认值">
  334:        <n-select
  339:      </n-form-item>
  340:      <n-form-item v-if="(designer.selected.props.defaultValueMode || 'fixed') === 'fixed'" :show-label="false">
  349:      </n-form-item>
  350:      <n-form-item v-else-if="designer.selected.props.defaultValueMode === 'formula'" :show-label="false">
  351:        <n-input
  358:      </n-form-item>
  359:      <n-form-item label="人员选择范围">
  368:      </n-form-item>
  369:      <n-form-item label="人员信息填充" class="pk-fill-item">
  376:              <n-select
  387:      </n-form-item>
  402:      <n-form-item label="默认值">
  403:        <n-select
  408:      </n-form-item>
  409:      <n-form-item v-if="(designer.selected.props.defaultValueMode || 'fixed') === 'fixed'" :show-label="false">
  418:      </n-form-item>
  419:      <n-form-item v-else-if="designer.selected.props.defaultValueMode === 'formula'" :show-label="false">
  420:        <n-input
  427:      </n-form-item>
  428:      <n-form-item label="部门选择范围">
  437:      </n-form-item>
  438:      <n-form-item label="悬浮提示">
  439:        <n-input
  446:      </n-form-item>
  450:      <n-form-item label="日期格式">
  451:        <n-select :value="designer.selected.props.dateFormat || 'yyyyMMdd'" :options="seqDateFormats" @update:value="designer.setProp('dateFormat', $event)" />
  452:      </n-form-item>
  453:      <n-form-item label="自增位数">
  454:        <n-input-number :value="designer.selected.props.digits || 4" :min="1" :max="10" style="width: 100%" @update:value="designer.setProp('digits', $event)" />
  455:      </n-form-item>
  456:      <n-form-item label="重置周期">
  457:        <n-select :value="designer.selected.props.resetBy || 'day'" :options="seqReset" @update:value="designer.setProp('resetBy', $event)" />
  458:      </n-form-item>
  459:      <n-form-item label="前缀">
  460:        <n-input :value="designer.selected.props.prefix || ''" @update:value="designer.setProp('prefix', $event)" />
  461:      </n-form-item>
  464:    <n-form-item v-if="showFormula" :label="key === 'summary' ? '汇总公式' : '公式表达式'">
  465:      <n-input
  472:    </n-form-item>
  473:    <n-form-item v-if="showFormula" label="结果类型">
  474:      <n-select
  479:    </n-form-item>
  482:      <n-form-item label="按钮文字">
  483:        <n-input :value="designer.selected.props.text || designer.selected.label || '按钮'" @update:value="designer.setProp('text', $event)" />
  484:      </n-form-item>
  485:      <n-form-item label="按钮类型">
  486:        <n-select
  495:      </n-form-item>
  499:      <n-form-item v-if="key !== 'refProp'" label="关联表单">
  500:        <n-input :value="designer.selected.props.targetObject || ''" placeholder="对象编码" @update:value="designer.setProp('targetObject', $event)" />
  501:      </n-form-item>
  502:      <n-form-item v-if="key === 'objectReference'" label="显示字段">
  503:        <n-input :value="designer.selected.props.displayField || ''" @update:value="designer.setProp('displayField', $event)" />
  504:      </n-form-item>
  505:      <n-form-item v-if="key === 'refProp'" label="关联字段">
  506:        <n-input :value="designer.selected.props.refField || ''" @update:value="designer.setProp('refField', $event)" />
  507:      </n-form-item>
  510:    <n-form-item v-if="showDict" label="字典类型">
  511:      <n-input :value="designer.selected.props.dictType || designer.selected.dataSource?.dictType || ''" @update:value="designer.setProp('dictType', $event)" />
  512:    </n-form-item>
  514:    <n-form-item v-if="showDesc" label="说明内容">
  515:      <n-input
  522:    </n-form-item>
  528:      <n-form-item label="行高">
  529:        <n-select
  534:      </n-form-item>
  541:    <n-form-item v-if="showSignature" label="笔触颜色">
  542:      <n-input :value="designer.selected.props.penColor || '#1f2329'" @update:value="designer.setProp('penColor', $event)" />
  543:    </n-form-item>
  545:    <n-form-item v-if="showSystemTime" label="显示格式">
  546:      <n-select
  554:    </n-form-item>
  556:    <n-form-item v-if="showExtension" label="扩展标识">
  557:      <n-input :value="designer.selected.props.extKey || ''" @update:value="designer.setProp('extKey', $event)" />
  558:    </n-form-item>

forge-designer/packages/form-plugins/src/forms/SubTableColumnsEditor.vue
  48:      <n-input
  55:      <n-input-number

forge-designer/packages/form-plugins/src/forms/PropEditor.vue
  18:  <n-input
  25:  <n-input-number
  40:  <n-select
[Results truncated. Showing 271 of 588 matching lines. Use offset=271 to see more, or narrow the search.]
</workspace_result>

### Turn 235 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/docs/17-设计器组件化架构方案.md
  19:| UI 库 | 外壳自绘；控件预览/属性编辑通过 `UiAdapter` 注入（默认 Naive 适配器可替换） |
  53:| 架构 | 设计器 = 演示 App；`inject` 符号、mock 数据、Naive 写死在功能层 | 无法「安装包 + 配置」嵌入 |
  78:├── designer-core/            # 历史栈、事件总线、Registry、UiAdapter 类型
  84:└── designer-adapters-naive/  # 可选：Naive 皮肤实现 UiAdapter
  93:import { NaiveUiAdapter } from '@forge/designer-adapters-naive'
  98:  :ui="NaiveUiAdapter"
  119:- **禁止**内核依赖 Naive / 具体业务 mock  
  189:  ui?: UiAdapter
  249:- 替换 Naive 为另一套 UI（只做 Adapter 边界）
</workspace_result>

### Turn 236 (Function)
[tool_response]
{
  "name": "@forge/form-plugins",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts",
    10|    "./previews": "./src/previews/index.js",
    "./previews/*": "./src/previews/*"
  },
  "peerDependencies": {
    "vue": "^3.5.0",
    "vuedraggable": "^4.1.0",
    "@forge/designer-core": "0.1.0"
  }
}


### Turn 237 (Function)
[tool_response]
{
  "name": "@forge/flow-plugins",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts",
    10|    "./views/*": "./src/views/*"
  },
  "peerDependencies": {
    "vue": "^3.5.0",
    "@forge/designer-core": "0.1.0",
    "@forge/flow-geometry": "0.1.0"
  }
}


### Turn 238 (Function)
[tool_response]
<workspace_result workspace_path="/Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin">
forge-designer/packages/flow-plugins/src/canvas/FlowCanvas.vue
  337:  min-height: 0;
  572:.port.top { left: 50%; top: calc(-4px * var(--fd-zoom)); margin-left: calc(-4px * var(--fd-zoom)); }
  573:.port.bottom { left: 50%; bottom: calc(-4px * var(--fd-zoom)); margin-left: calc(-4px * var(--fd-zoom)); }
  574:.port.left { left: calc(-4px * var(--fd-zoom)); top: 50%; margin-top: calc(-4px * var(--fd-zoom)); }
  575:.port.right { right: calc(-4px * var(--fd-zoom)); top: 50%; margin-top: calc(-4px * var(--fd-zoom)); }
  593:  align-items: center;
  604:  min-width: 28px;
  617:  min-width: 40px;

forge-designer/packages/flow-plugins/src/views/BuiltinNodeView.vue
  24:  setup: () => () => h('span', { class: 'icon-fallback' }, '◆'),
  101:  align-items: center;
  112:  align-items: flex-start;
  117:  margin-top: 1px;
  154:  min-width: 0;

forge-designer/packages/flow-geometry/src/orthoPath.ts
  1125: * 仅中间段（index 1 .. n-3）可拖。

forge-designer/packages/flow-plugins/src/canvas/NodeCatalog.vue
  131:  min-height: 100%;
  139:  margin-top: 10px;
  142:  margin-top: 0;
  159:  align-items: center;
  162:  min-height: 40px;
  204:  align-items: center;
  227:  min-width: 0;

forge-designer/packages/flow-plugins/src/playback/PlaybackBar.vue
  54:  align-items: center;
  94:  min-width: 48px;
  110:  align-items: center;
  120:  margin-right: -2px;

forge-designer/packages/form-plugins/src/canvas/ComponentShelf.vue
  97:        class="grid design-panel__draggable"
  101:        :chosen-class="panelSortableBase.chosenClass"
  138:  min-height: 100%;
  148:  margin-bottom: 4px;
  172:section { margin-top: 10px; }
  184:  min-width: 0;
  189:  align-items: center;
  192:  min-width: 0;
  193:  min-height: 40px;
  214:  align-items: center;
  225:  min-width: 0;
  233:  margin-top: 24px;

forge-designer/packages/form-plugins/src/canvas/FormCanvas.vue
  136:      <n-form
  154:          :chosen-class="controlSortableBase.chosenClass"
  160:          :prevent-on-filter="true"
  164:          :revert-on-spill="true"
  212:          <n-button v-if="designer.schema.buttons.showCancel" :block="isPhone">{{ designer.schema.buttons.cancelText || '取消' }}</n-button>
  213:          <n-button v-if="designer.schema.buttons.showSubmit" type="primary" :block="isPhone">{{ designer.schema.buttons.submitText || '提交' }}</n-button>
  215:      </n-form>
  225:  min-width: 0;
  226:  min-height: 100%;
  243:  min-width: 0;
  244:  min-height: 100%;
  258:  min-width: 0;
  259:  min-height: 100%;
  269:  min-height: 100%;
  280:.sheet :deep(.n-form-item) {
  284:  min-width: 0;
  286:.sheet :deep(.n-form-item-label) {
  295:.sheet :deep(.n-form-item-label__text) { margin-right: 0 !important; }
  296:.sheet :deep(.n-form-item-label-wrap) {
  299:  align-items: center;
  303:.sheet :deep(.n-form-item-label__asterisk) {
  306:  align-self: center;
  308:.sheet :deep(.n-form-item-label__text),
  309:.sheet :deep(.n-form-item-label > *) { order: 1; }
  310:.sheet :deep(.n-form-item-blank) {
  313:  min-width: 0;
  320:  min-height: 52px;
  352:  align-content: center;
  354:  min-height: 280px;
  393:  margin-top: 8px;
  396:  flex-direction: column-reverse;
  397:  margin-top: 16px;

forge-designer/packages/form-plugins/src/canvas/CanvasField.vue
  109:      <n-form-item
  120:      </n-form-item>
  139:  min-width: 0;
  173:  min-width: 0;
  184:.box :deep(.n-form-item),
  185:.box :deep(.n-form-item-blank),
  186:.box :deep(.n-input),
  187:.box :deep(.n-base-selection),
  188:.box :deep(.n-input-number),
  189:.box :deep(.n-date-picker),
  190:.box :deep(.n-color-picker) {
  193:  min-width: 0;
  198:  margin-top: 2px;
  234:  align-items: center;

forge-designer/packages/form-plugins/src/layout/FieldGroupTitle.vue
  33:    :class="[`title-align-${groupAlign}`, { 'title-collapsed': collapsed }]"
  72:  margin-top: 4px;
  77:  align-items: flex-start;
  98:.title-align-center .title-text { text-align: center; }
  99:.title-align-right .title-text { text-align: right; }
  105:  align-items: center;
  109:  margin-top: 4px;
  116:  transition: transform 0.3s ease-in-out;

forge-designer/packages/form-plugins/src/layout/FieldSubTableLayout.vue
  276:                  :chosen-class="controlSortableBase.chosenClass"
  282:                  :prevent-on-filter="true"
  285:                  :revert-on-spill="true"
  331:  margin-bottom: 6px;
  347:  margin-left: 0;
  353:  margin-left: 104px;
  389:  min-height: 0;
  395:  align-items: center;
  427:  min-width: 0;
  452:  min-width: var(--grid-tip-pad);
  462:  align-items: stretch;
  465:  min-height: 100%;
  532:  align-items: center;
  574:  align-items: center;
  588:  min-height: 92px;

forge-designer/packages/form-plugins/src/subtable/SubTableRuntime.vue
  422:              <n-select
  431:              <n-input
  442:            <button type="button" class="st-icon-btn" title="排序" @click="toggleSort">
  447:              class="st-icon-btn"
  453:            <button type="button" class="st-icon-btn" title="恢复默认宽度" @click="resetWidths">
  484:                    <n-checkbox
  524:                        'can-check': showCheck,
  540:                          <n-checkbox
  564:                        <n-dropdown
  570:                        </n-dropdown>
  585:          <n-pagination
  596:          </n-pagination>
  605:      :can-prev="canPrev"
  606:      :can-next="canNext"
  640:  min-height: 0;
  646:  min-height: 0;
  650:  align-items: center;
  652:  margin-bottom: 10px;
  663:  align-items: center;
  665:  margin-bottom: 10px;
  670:  align-items: center;
  673:  min-width: 0;
  679:  align-items: center;
  681:  min-width: 0;
  685:  align-items: center;
  687:  margin-left: auto;
  692:  align-items: center;
  728:.st-icon-btn {
  730:  align-items: center;
  741:.st-icon-btn:hover {
  778:  min-width: 100%;
  829:  min-width: 56px;
  838:.st-table th.st-index :deep(.n-checkbox) {
  845:  align-items: center;
  849:  min-height: 48px;
  854:  align-items: center;
  887:  align-items: center;
  889:  min-width: 28px;
  890:  min-height: 22px;
  893:.st-index.can-check.has-seq .st-index__check {
  896:.st-index.can-check.has-seq:hover .st-index__num-slot,
  897:.st-index.can-check.has-seq.is-checked .st-index__num-slot {
  900:.st-index.can-check.has-seq:hover .st-index__check,
  901:.st-index.can-check.has-seq.is-checked .st-index__check {
  906:  min-width: 16px;
  945:  min-width: 148px;
  964:  align-items: center;
  986:  align-items: center;
  1002:  align-items: center;
  1012:.st-runtime__footer :deep(.n-pagination) {
  1013:  --n-item-size: 28px;

forge-designer/packages/form-plugins/src/subtable/GridCellPreview.vue
  5: * 氚云并不把完整控件塞进格子，而是统一成 ~32px 的 button-display / inGrid 壳：
  139:    <!-- 数字：button-display + 步进器 -->
  148:    <!-- 默认 / 选择 / 日期 / 位置 / 只读：统一 button-display -->
  162:  min-width: 0;
  164:  align-items: center;
  169:/* 氚云 .button-display — 令牌见 subTableControl.css */
  173:  align-items: center;
  188:  min-width: 0;
  198:  align-items: center;
  200:  margin-left: var(--st-ctrl-suffix-gap);
  229:/* 氚云 .form-photo__in-grid：空 list + 绝对定位 32×32 虚线 plus */
  242:  align-items: center;
  256:  align-items: center;
  272:  align-items: center;
  276:  min-width: 0;
  301:  min-width: 0;
  312:  align-items: center;

forge-designer/packages/form-plugins/src/subtable/SubTableCell.vue
  4: * 视觉对齐 GridCellPreview / 氚云 button-display
  140:    <n-input
  147:    <n-input
  156:    <n-input-number
  165:    <n-date-picker
  174:    <n-switch
  179:    <n-radio-group
  184:      <n-space>
  185:        <n-radio v-for="item in options" :key="String(item.value)" :value="item.value">
  187:        </n-radio>
  188:      </n-space>
  189:    </n-radio-group>
  190:    <n-checkbox-group
  194:      <n-space>
  195:        <n-checkbox v-for="item in options" :key="String(item.value)" :value="item.value">
  197:        </n-checkbox>
  198:      </n-space>
  199:    </n-checkbox-group>
  216:    <n-select
  230:    <n-input
  240:    </n-input>
  252:    <n-input
  265:  min-width: 0;
  267:  align-items: center;
  275:  align-items: center;
  293:  align-items: center;

forge-designer/packages/form-plugins/src/subtable/SubTableRowDrawer.vue
  29:  <n-drawer v-model:show="open" :width="420" placement="right" :trap-focus="false">
  30:    <n-drawer-content :title="title" closable>
  44:          <n-button :disabled="!canPrev" @click="emit('prev')">上一条</n-button>
  45:          <n-button :disabled="!canNext" @click="emit('next')">下一条</n-button>
  48:    </n-drawer-content>
  49:  </n-drawer>

forge-designer/packages/form-plugins/src/PluginFieldPreview.vue
  39:  min-width: 0;

forge-designer/packages/form-plugins/src/layout/FieldTabsLayout.vue
  152:      :chosen-class="controlSortableBase.chosenClass"
  158:      :prevent-on-filter="true"
  161:      :revert-on-spill="true"
  230:  min-height: 96px;
  235:  align-items: center;

forge-designer/packages/form-plugins/src/layout/FieldColumnLayout.vue
  138:        :chosen-class="controlSortableBase.chosenClass"
  144:        :prevent-on-filter="true"
  147:        :revert-on-spill="true"
  177:        class="btn-change"
  194:  align-items: flex-start;
  202:  min-width: 0;
  209:  min-height: 78px;
  216:  align-items: center;
  232:.btn-change {
  239:  align-items: center;
  252:.btn-change:disabled {
  256:.control-form-layout:hover .btn-change {

forge-designer/packages/form-plugins/src/dnd/shelfDrop.js
  3:export const SHELF_LIST_CLASS = 'design-panel__draggable'

forge-designer/packages/form-plugins/src/dnd/sortablePresets.js
  14:export const SORTABLE_FILTER = '.btn-change,.tools,.tools *,.title-icon,.title-icon *,.grid-col__tools,.grid-col__tools *,.grid-col__resize'

forge-designer/packages/flow-plugins/src/inspectors/EndNodePanel.vue
  13:  <n-form v-if="node" label-placement="top" size="small">
  14:    <n-form-item label="结束类型">
  15:      <n-radio-group v-model:value="node.config.endType">
  16:        <n-space>
  17:          <n-radio value="normal">正常结束</n-radio>
  18:          <n-radio value="terminate">终止流程</n-radio>
  19:        </n-space>
  20:      </n-radio-group>
  21:    </n-form-item>
  22:    <n-form-item label="功能按钮">
  24:        <n-switch
  31:    </n-form-item>
  32:    <n-form-item label="通知发起人">
  33:      <n-switch v-model:value="node.config.notifyOriginator" />
  34:    </n-form-item>
  35:  </n-form>
  42:  align-items: center;

forge-designer/packages/flow-plugins/src/forms/ParticipantSettingModal.vue
  275:  <n-modal
  312:        <n-input v-model:value="keyword" clearable placeholder="搜索部门" size="small" class="ps-search" />
  328:        <n-input v-model:value="keyword" clearable placeholder="搜索人员" size="small" class="ps-search" />
  350:              <n-checkbox :checked="isUserSelected(user.id)" @click.prevent />
  366:        <n-input v-model:value="keyword" clearable placeholder="搜索角色" size="small" class="ps-search" />
  376:            <n-checkbox :checked="isRoleSelected(role.roleKey)" @click.prevent />
  393:            <n-checkbox :checked="isFieldSelected(field)" @click.prevent />
  401:        <div v-if="!fnKind" class="ps-fn-list">
  402:          <div class="ps-fn-card">
  407:            <n-button size="tiny" type="primary" secondary @click="openFn('manager')">添加</n-button>
  409:          <div class="ps-fn-card">
  414:            <n-button size="tiny" type="primary" secondary @click="openFn('levelManager')">添加</n-button>
  416:          <div class="ps-fn-card">
  421:            <n-button size="tiny" type="primary" secondary @click="openFn('searchRole')">添加</n-button>
  424:        <div v-else class="ps-fn-form">
  425:          <n-form label-placement="top" size="small">
  426:            <n-form-item :label="fnKind === 'searchRole' ? '部门/人员字段' : '基准对象'">
  427:              <n-select v-model:value="fnTarget" :options="fnFieldOptions" />
  428:            </n-form-item>
  429:            <n-form-item v-if="fnKind === 'levelManager'" label="向上层级数">
  430:              <n-input-number v-model:value="fnLevel" :min="1" :max="10" />
  431:            </n-form-item>
  432:            <n-form-item v-if="fnKind === 'searchRole'" label="角色成员（锚点用户）">
  433:              <n-select v-model:value="fnRoleUserId" filterable :options="fnUserOptions" />
  434:            </n-form-item>
  435:          </n-form>
  436:          <div class="ps-fn-actions">
  437:            <n-button size="small" @click="fnKind = ''">取消</n-button>
  438:            <n-button size="small" type="primary" @click="confirmFn">确定</n-button>
  446:        <n-button @click="close">取消</n-button>
  447:        <n-button type="primary" @click="confirm">确定</n-button>
  450:  </n-modal>
  454:.ps { display: flex; flex-direction: column; gap: 0; min-height: 420px; }
  459:  min-height: 40px;
  464:  margin-bottom: 12px;
  469:  align-items: center;
  490:  margin-bottom: 10px;
  507:.ps-pane { display: flex; flex-direction: column; gap: 8px; flex: 1; min-height: 320px; }
  511:  min-height: 280px;
  522:  min-height: 280px;
  537:  align-items: center;
  561:  align-items: center;
  565:.ps-user-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  567:  margin-left: auto;
  577:.ps-fn-list { display: flex; flex-direction: column; gap: 10px; }
  578:.ps-fn-card {
  580:  align-items: flex-start;
  588:.ps-fn-card strong { font-size: 13px; }
  589:.ps-fn-card p {
  595:.ps-fn-actions {
  599:  margin-top: 12px;

forge-designer/packages/flow-plugins/src/orgUtils.js
  2: * 扁平组织 → n-tree 节点
  4: * @returns {import('naive-ui').TreeOption[]}

forge-designer/packages/flow-plugins/src/forms/ApproverPermissionForm.vue
  130:            <n-checkbox :checked="allChecked" @update:checked="toggleSelectAll">全选</n-checkbox>
  144:          <td><n-checkbox :checked="row.visible" @update:checked="v => patchPerm(row.code, 'visible', v)" /></td>
  145:          <td v-if="!isCirculate"><n-checkbox :checked="row.editable" @update:checked="v => patchPerm(row.code, 'editable', v)" /></td>
  147:            <n-checkbox
  153:          <td><n-checkbox :checked="row.printable" @update:checked="v => patchPerm(row.code, 'printable', v)" /></td>
  154:          <td><n-checkbox :checked="row.downloadable" @update:checked="v => patchPerm(row.code, 'downloadable', v)" /></td>
  163:          <td><n-checkbox :checked="row.visible" @update:checked="v => patchPerm(row.code, 'visible', v)" /></td>
  164:          <td v-if="!isCirculate"><n-checkbox :checked="false" disabled /></td>
  165:          <td v-if="!isCirculate"><n-checkbox :checked="false" disabled /></td>
  166:          <td><n-checkbox :checked="row.printable" @update:checked="v => patchPerm(row.code, 'printable', v)" /></td>
  167:          <td><n-checkbox :checked="row.downloadable" @update:checked="v => patchPerm(row.code, 'downloadable', v)" /></td>

forge-designer/packages/flow-plugins/src/forms/SubProcessForm.vue
[Results truncated. Showing 307 of 821 matching lines. Use offset=307 to see more, or narrow the search.]
</workspace_result>

### Turn 239 (Function)
[tool_response]
Exit code: 0

Command output:

```
app/src/widgets/UserPicker.vue
app/src/flow/FlowDesigner.vue
app/src/widgets/DeptPicker.vue
packages/form-plugins/src/previews/AddressPreview.vue
app/src/widgets/orgUtils.js
packages/form-plugins/src/previews/SystemPersonPreview.vue
packages/form-plugins/src/previews/NumberPreview.vue
packages/form-plugins/src/previews/ChoicePreview.vue
packages/form-plugins/src/previews/MoneyPreview.vue
packages/form-plugins/src/previews/TextareaPreview.vue
packages/form-plugins/src/previews/SwitchPreview.vue
packages/form-plugins/src/previews/UploadPreview.vue
packages/form-plugins/src/previews/DeptPreview.vue
packages/form-plugins/src/inspectors/GroupTitleBasicPanel.vue
packages/form-plugins/src/previews/InputPreview.vue
packages/form-plugins/src/previews/UserPreview.vue
packages/form-plugins/src/inspectors/TabsBasicPanel.vue
packages/form-plugins/src/previews/SelectFamilyPreview.vue
packages/form-plugins/src/inspectors/ColumnLayoutBasicPanel.vue
app/src/flow/inspector/NodeInspector.vue
packages/form-plugins/src/previews/ButtonPreview.vue
packages/form-plugins/src/inspectors/SubTableBasicPanel.vue
packages/flow-plugins/src/inspectors/EndNodePanel.vue
packages/flow-plugins/src/orgUtils.js
app/src/designer/FormStyleForm.vue
packages/flow-plugins/src/forms/FormulaEditorModal.vue
packages/form-plugins/src/canvas/CanvasField.vue
packages/flow-plugins/src/forms/NodeMiscForm.vue
packages/flow-plugins/src/inspectors/CirculateAdvancedPanel.vue
app/src/flow/inspector/FlowSettingsPanel.vue
packages/flow-plugins/src/forms/SubProcessDataMapModal.vue
packages/form-plugins/src/canvas/FormCanvas.vue
app/src/designer/FormLayoutForm.vue
app/src/App.vue
packages/flow-plugins/src/forms/ActionCommentModal.vue
app/src/flow/inspector/EdgeInspector.vue
app/src/designer/FormDesigner.vue
app/src/designer/FormBehaviorForm.vue
packages/flow-plugins/src/forms/ParticipantSettingModal.vue
app/src/designer/FormEventForm.vue
app/src/main.js
packages/flow-plugins/src/forms/ApproverAdvancedForm.vue
app/src/designer/FormPermissionForm.vue
app/src/designer/FormInspector.vue
packages/flow-plugins/src/forms/ApproverAssigneeForm.vue
app/src/designer/FormSubTableForm.vue
packages/form-plugins/src/forms/SubTableColumnsEditor.vue
packages/flow-plugins/src/forms/ActivityRuleModal.vue
packages/form-plugins/src/forms/FieldBasicForm.vue
packages/flow-plugins/src/forms/SubProcessForm.vue
packages/flow-plugins/src/forms/ApproverTimingForm.vue
packages/flow-plugins/src/forms/ApproverCountersignForm.vue
packages/form-plugins/src/forms/FieldPropsForm.vue
packages/form-plugins/src/forms/FieldStyleForm.vue
packages/form-plugins/src/forms/DataSourceForm.vue
packages/form-plugins/src/forms/FieldRuleForm.vue
packages/form-plugins/src/forms/PropEditor.vue
packages/form-plugins/src/forms/OptionsEditor.vue
packages/form-plugins/src/subtable/SubTableCell.vue
packages/form-plugins/src/forms/FieldTypeExtras.vue
---count---
       4
      50

```

Command completed in 182 ms.

Shell state (cwd, env vars) persists for subsequent calls.

SANDBOXING: This command ran in a sandbox with the following restrictions:
- Filesystem: Write access limited to the workspace directory, read access to the rest of the filesystem
- Network access: Limited (allowlist only)
If you think the command failed due to sandbox restrictions, re-run with the required_permissions that you need (such as ["full_network"]) or use required_permissions: ["all"] to run outside the sandbox entirely. Don't needlessly ask for permission.

### Turn 240 (Assistant)
结论先说清楚：**现在设计器实现层和 Naive 绑得紧**；架构文档里的 `UiAdapter`（可换 UI 库）**还没落地**。新项目不打算用 Naive 时，按下面几档处理。

### 现状

- `app/` 依赖 `naive-ui`；属性面板、`PropEditor`、大量 Preview、`n-form` 画布壳等直接用了 `n-*`。
- `@forge/form-plugins` / `flow-plugins` 的 `peerDependencies` **没写** naive，但源码里大量 `n-input` / `n-select`…
- `docs/17` 规划了「外壳自绘 + `UiAdapter` 注入，默认 Naive 可替换」——属于目标，**不是当前能力**。

所以：**不能**指望今天配一个 Element Plus / Ant Design Vue 适配器就整库换皮。

---

### 新项目可以怎么做

#### 方案 A（推荐、成本最低）：设计器自带 Naive，业务页用你们的库

设计器当作**独立小岛**：

```text
宿主项目（Element Plus / AntDV / 无 UI 库）
  └── 设计器路由/弹窗
        └── ForgeFormDesigner（内部仍用 Naive）
业务填报表单页
  └── 你们自己的组件库渲染 schema
```

注意：

1. 安装设计器时**仍要装 `naive-ui`**（可只给设计器入口用）。  
2. 业务页**不必**用 Naive；两套库可以并存于同一 Vue 应用。  
3. 设计器根上包一层 `n-config-provider`（playground 的 `App.vue` 已有），避免污染全局主题。  
4. 体积上会多一份 Naive，一般可接受。

这是当前最稳的嵌入方式。

#### 方案 B：局部换皮（你们的组件替换外观）

用之前说的 **FieldPlugin 覆盖**：

- `Preview` → 用 Element/自研组件画布预览  
- `inspectors` → 用你们的表单控件写属性面板  

这样**单个字段**可以不出现 Naive 控件，但：

- 未覆盖的内置面板、弹层、布局壳（如 `n-form`、流程参与者弹层）仍是 Naive  
- 工作量大，适合「关键几个字段必须统一品牌」，不适合「全库零 Naive」

#### 方案 C：等 / 做 UiAdapter（彻底换库）

按 `docs/17` 把 Input/Select/Modal/FormItem 收到适配器，官方提供 `@forge/designer-adapters-naive`，你们实现 Element 版。  

这是产品化方向，**需要专项重构**，不是配置开关。

#### 方案 D：Fork 全量替换 `n-*`

不推荐，和上游分叉成本高。

---

### 和「表单渲染」的关系

| 场景 | 用谁的 UI |
|---|---|
| 设计器（配 schema） | 当前实质依赖 Naive（或自带 Naive） |
| 运行时填报（Renderer） | **完全可用你们自己的组件库**，只认 schema |

业务项目「不用 Naive」通常指页面填报；设计器单独依赖 Naive 是合理拆分。

---

### 一句话

- **现在**：把 Naive 当作设计器的实现依赖一起引入；业务用别的库没关系。  
- **局部**：Plugin 覆盖 Preview/Inspector 换成你们的组件。  
- **整库换皮**：要等/做 `UiAdapter`，今天还没有开箱即用的「换 Element 即可」。

### Turn 241 (Human)
<system_reminder>
<user_info_catalog_update sections="dynamic_tool_snapshot">
The catalogs below have changed since the user_info message at the start of this conversation was written. They replace the same-named sections there; a later update of this kind replaces this one.
<dynamic_tool_namespaces>
<namespace name="cursor" tools="AwaitShell, CreateGoal, Delete, EditNotebook, FetchMcpResource, GenerateImage, GenerateVideo, ReadLints, SearchConversations, SetActiveBranch, SwitchMode, Task, TodoWrite, UpdateGoal, WebFetch, WebSearch, XSearch" namespaceUseInstructions="Native Cursor tools for this session. These are highly recommended and useful tools that you should use when the right situation arises. Don't be afraid to look at one if it seems relevant, even if you don't end up using it. You MUST read the tool schemas before calling them.

Here are some crucial instructions:
- AwaitShell: Use to sleep and check shell progress. Never sleep using shell.
- ReadLints: Check for linter errors after substantive edits.
- SwitchMode: Switch between modes: Agent and Plan. Proactively consider switching modes for relevant requests.
- Task: Spawn local and cloud subagents natively.
- TodoWrite: Use this tool to manage complex multi-step tasks.
- XSearch: Search X (Twitter) posts and accounts for real-time discussion and news." source="cursor" />
</dynamic_tool_namespaces>
</user_info_catalog_update>
</system_reminder>
<timestamp>Friday, Nov 20, 2026, 1:23 AM (UTC+8)</timestamp>
<user_query>
你先梳理一下刚才我提问的这些问题中能力确实的部分，比如表单的渲染器，组件的扩展，替换、自定义，表单的联动，组件库的替换等等，把他先落地到文档中，然后我有下一步的安排
</user_query>

### Turn 242 (Assistant)
把刚才讨论过的能力边界与缺口整理成独立文档，并挂到文档索引。
[tool_request: Glob]
- glob_pattern: **/forge-designer/docs/README*
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17a-当前能力与实现状态.md
[tool_request: Read]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md
- offset: 55
- limit: 30

### Turn 243 (Function)
[tool_response]
Result of search in '.': 0 files found


### Turn 244 (Function)
[tool_response]
# 17a · 当前能力与实现状态

> 绞杀完成后对照。细节仍以 `docs/11`、`docs/14`、`docs/16`、`docs/20` 为准。

## 表单设计器

| 能力 | 状态 | 主要落点 |
|---|---|---|
| 氚云同构外壳三栏 | ✅ | app `AppShell` / `WorkBench` / `SideTabs` |
    10|| 组件货架四分组 + 拖入 | ✅ | `@forge/form-plugins` `ComponentShelf` |
| 纸面设计/预览/设备宽 | ✅ | `FormCanvas` |
| 字段选中虚线框 + 角上复制删除 | ✅ | `CanvasField` |
| 一行多列 / 分组 / 标签页 / 子表 | ✅ | 布局 SFC 全在 form-plugins |
| 属性面板 | ✅ | form-plugins Inspectors + app 表单属性页装配 |
| 人员/部门选择器 | ✅ | app `widgets/*` → formRuntime |
| Schema 状态机 | ✅ | `createFormDesigner`（schema 由宿主注入） |

## 流程设计器

    20|| 能力 | 状态 | 主要落点 |
|---|---|---|
| 自由画布正交折线 | ✅ | `@forge/flow-geometry` + `FlowCanvas` |
| 端口拖线 / 端点 / 折段 | ✅ | `FlowCanvas`（flow-plugins） |
| 节点调色板 | ✅ | `NodeCatalog` |
| 节点/边/流程属性 | ✅ | flow-plugins Inspectors + app 装配 |
| 预览回放 | ✅ | `PlaybackBar` / `useFlowPlayback` |
| 自定义节点扩展 | ✅ | `NodePlugin` + `:plugins` |
| 流程状态机 | ✅ | `createFlowDesigner`（flowModel 由宿主注入） |

    30|## 包边界（T7）

app 仅保留：Designer 壳、embed、widgets、form schema / flowModel 契约、runtime provide、Inspector 装配页。

## 质量命令

```bash
pnpm check:contracts
pnpm smoke
pnpm build:types
    40|pnpm quality
```

## 已知后续（本轮已收）

1. ✅ `contract/flow-node-props.json` 含 `fillSheet` / `join`（`pnpm check:contracts`）
2. ✅ `createFormDesigner` / `createFlowDesigner` / `FlowCanvas` 交互与布局迁 TS（剩余 helpers/previews 仍 JS，非阻塞）
3. ✅ 边渲染 dirty cache（R2-5）：`EdgeRenderCache` keyed by edge+节点几何；平移不改 key
4. ✅ 并排几何验收：`docs/21` + `scripts/geometry-accept.mjs` → `docs/evidence/`

    50|## 仍可择机

- form/flow 剩余 helpers、Inspector 工厂、DnD 工具逐步迁 TS
- docs/21 §2 UI 同屏 PNG 入库（人工）


### Turn 245 (Function)
[tool_response]
... 54 lines not shown ...

宿主容器需 `height: 100%; min-height: 0`。表单须 `provide(formRuntimeKey, { CanvasField, Icon, createField, … })`。

- 扩展：[docs/18-扩展指南.md](docs/18-扩展指南.md)
- 装配：[docs/20-嵌入装配指南.md](docs/20-嵌入装配指南.md)
    60|- 架构：[docs/17-设计器组件化架构方案.md](docs/17-设计器组件化架构方案.md)
- 并排验收：[docs/21-并排截图验收.md](docs/21-并排截图验收.md)

## 目录

| 路径 | 内容 |
|---|---|
| `DESIGN.md` | 视觉令牌 |
| `docs/` | 规范与架构（11 / 14 / 16 / 17–20） |
| `contract/` | 机器可读契约 |
    70|| `fixtures/` | 表单 schema / 流程模型 / BPMN |
| `packages/` | 可嵌入官方包 |
| `app/` | playground |
| `scripts/` | `embed-smoke` / `check-contract-types` |

## 验收口径

1. `contract/form-field-props.json` 属性键
2. `contract/form-level-settings.json` 表单级设置
3. `contract/flow-node-props.json` 节点语义（含 `fillSheet` / `join`）
    80|4. `contract/flow-settings.json` 流程设置
5. `fixtures/` 可被设计器打开；`pnpm smoke` 通过


### Turn 246 (Assistant)
[tool_request: Write]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/22-宿主集成能力与缺口.md
- contents: # 22 · 宿主集成：能力边界与缺口清单

> 立场：把 `forge-designer` 当作**独立库**给其它项目用。  
> 范围：表单/流程设计器嵌入、扩展、运行时、UI 库。  
> 日期：2026-11-20。  
> 相关：`docs/18`（扩展）、`docs/20`（嵌入）、`docs/16`（流程查看目标）、`docs/17`（UiAdapter 规划）、`docs/11`（表单规范）。

---

## 0. 一句话分层

| 层 | 职责 | 本库现状 |
|---|---|---|
| **设计器** | 配 schema / 流程模型并导出 | ✅ 可嵌入（表单/流程可只选一种） |
| **表单渲染器** | 按 schema 填报、校验、联动执行 | ❌ 无独立 `ForgeFormRenderer` |
| **流程查看器** | 只读图 + 实例状态 / Token 回放 | ⚠️ 几何可复用；无独立 `ForgeFlowViewer` |
| **流程引擎** | 真正流转（Flowable 等） | 🚫 不在本库；由宿主业务层对接 |

设计器「预览」≠ 生产填报 / 生产实例图。

---

## 1. 能力矩阵（宿主关心项）

图例：✅ 已具备可落地　◐ 半成品 / 骨架　⬜ 缺口（需宿主自建或本库后续补）　📐 仅规划

| # | 主题 | 状态 | 现状说明 | 宿主怎么做 / 本库后续 |
|---|---|---|---|---|
| 1 | 只嵌表单设计器 | ✅ | `ForgeFormDesigner` | 只挂该组件；容器给高度 |
| 2 | 只嵌流程设计器 | ✅ | `ForgeFlowDesigner` | 同上 |
| 3 | 保存 / 读 schema | ✅ | `@save` / `getSchema()` | 宿主持久化 |
| 4 | 字段插件扩展（新增组件） | ✅ | `FieldPlugin` + `:plugins` | 见 §2；`docs/18` |
| 5 | 整替换某内置组件（如 input） | ✅ | 同 `type` 后注册覆盖 | 同时改宿主 `createField`，否则拖拽默认值仍走旧工厂 |
| 6 | Preview / Inspector 用 `.vue` | ✅ | `markRaw(SFC)` 即可 | 不必 `defineComponent`+`h` |
| 7 | 裁剪货架组件 | ✅ | 过滤插件列表 / 裁 `fieldSpecs` | 宿主装配时 allowlist |
| 8 | 裁剪字段属性 | ✅ | 裁 `spec.properties`；或精简 `inspectors` | 「属性」页读 `selectedSpec.properties` |
| 9 | 增加简单属性（输入/下拉/开关） | ✅ | overlay `properties` → `PropEditor` | `string/number/boolean/select/options` |
| 10 | 增加复杂属性（公式弹层等） | ✅ 路径明确 | **自定义 Inspector**，`setProp` 写回 | 不要硬扩 `PropEditor.type` |
| 11 | `PropEditor` 可注册任意 type | ⬜ | 仅内置几种；未知回落 textarea | 产品化可做 type→组件注册表 |
| 12 | 表单运行时渲染器 | ⬜ | 仅设计器内预览（`designing=false`） | **宿主自研 Renderer** 或本库补 `@forge/form-renderer` |
| 13 | 字段联动执行引擎 | ◐ | schema 有 `linkage[]` / `visibility.when` / `events[]`；规则 UI 骨架 | 设计器写入；**Renderer 解释执行**；可换更好 Inspector |
| 14 | 表单级事件执行 | ◐ | `schema.events.init/submit` 可配 | 同上，运行时执行 |
| 15 | 人员信息填充 fillMap | ✅ 设计+预览演示 | 属性可配；预览可选人回填 | 生产 Renderer 须复用同一套兼容表 |
| 16 | 关联表单 / 关联属性 / 关联多选 | ◐ | 货架+最小 props 配置；预览占位 | 选记录弹层、回填规则 ⬜（`docs/11` 亦标关联回填 ⬜） |
| 17 | 公式可视化编辑器 | ⬜ | 表达式多为文本输入 | 宿主自定义 Inspector 或本库专项 |
| 18 | 流程实例查看器 | ⬜ / ◐ | `docs/16` 目标；设计器内有演示回放 | 复用 geometry + 只读画布；接实例 API；或补 `ForgeFlowViewer` |
| 19 | 换掉 Naive UI（整库） | 📐 | 实现层大量 `n-*`；`UiAdapter` 未落地 | **短期**：设计器自带 Naive 小岛；业务页用宿主库。**长期**：`docs/17` Adapter |
| 20 | 局部换皮（个别字段不用 Naive） | ✅ 路径明确 | 覆盖该字段 Preview/Inspector | 未覆盖的内置面板仍 Naive |
| 21 | npm 独立发版 / 精简 peer | ⬜ | monorepo 源码 / workspace 引用 | 产品化打包与 peer 声明（含 naive） |
| 22 | plugins 内剩余 JS 全迁 TS | ◐ | 核心状态机/画布已 TS；helpers 等仍 JS | 非阻塞；可择机 |

---

## 2. 扩展 / 替换 / 自定义（已具备路径）

### 2.1 新增或整换字段

```text
FieldPlugin {
  type, label, group?,
  createDefault(),
  Preview,                 // 可用 .vue + markRaw
  inspectors?,             // 块数组；有则覆盖默认五块
  placement?
}
```

- 传入 `<ForgeFormDesigner :plugins="[...]" />`
- **同 `type` 覆盖内置**（先内置后 extras）
- 拖拽创建默认值当前走宿主 `formRuntime.createField`：整换时务必让 `createField('input')` 走你的 `createDefault`

### 2.2 属性多少与形态

| 诉求 | 做法 |
|---|---|
| 少属性 | 裁剪 `properties`；或不挂某些 inspector 页 |
| 多简单属性 | overlay 进 `properties`，走 `PropEditor` |
| 公式 / 映射 / 弹层 | 自定义 Inspector 组件 |

### 2.3 权威文档

- `docs/18-扩展指南.md`
- `docs/20-嵌入装配指南.md`
- 契约：`contract/form-field-props.json`

---

## 3. 联动 / 关联（设计 vs 运行）

```text
设计器：把规则写入 schema（getSchema 带走）
渲染器：解释规则并改值 / 显隐 / 拉数
```

| 模型 | 设计器 | 运行时 |
|---|---|---|
| `visibility.when` | 可配 | Renderer 显隐 |
| `linkage[]` | 骨架 UI | Renderer 执行（DSL 可宿主加深） |
| `events[]` / `schema.events` | 可配 | Renderer / 宿主函数表 |
| `props.fillMap` | ✅ + 预览 | Renderer 对齐兼容表 |
| `refForm` / `refProp` / `refMulti` | 最小配置 | 选记录 + 回填需自建 |

**缺口焦点**：不是「schema 不能表达」，而是 **缺少生产级规则 UI + 独立渲染器里的执行引擎 + 关联回填闭环**。

---

## 4. 组件库（Naive）策略

### 4.1 事实

- 属性面板、PropEditor、多数 Preview、部分画布壳深度使用 Naive。
- 包 `peerDependencies` 未正式声明 naive，但运行需要。
- `docs/17` 的 `UiAdapter` / `designer-adapters-naive` **未实现**。

### 4.2 宿主建议（短期）

```text
宿主业务 UI（任意库或无库）
  └── 设计器路由（独立岛屿）
        └── n-config-provider + Forge*Designer（依赖 naive-ui）
业务填报页
  └── 宿主组件库 + FormRenderer(schema)   ← 不强制 Naive
```

### 4.3 中长期缺口

| 项 | 说明 |
|---|---|
| UiAdapter | Input/Select/Modal/FormItem 注入，官方 Naive 适配 + 宿主可换 |
| peer 声明 | `@forge/form-plugins` 等显式 peer `naive-ui`（或改为 optional + adapter） |
| 零 Naive 构建 | 仅在 Adapter 落地后才现实 |

---

## 5. 建议的产品化 backlog（供下一步排期）

按宿主痛点优先级（可裁减）：

1. **P0 · FormRenderer 包**  
   消费与设计器同一 schema；支持显隐 / 基础联动 / 校验；UI 可由宿主注入或先 Naive。

2. **P0 · 嵌入说明固化**  
   发版形态（workspace / npm）、peer、只挂一种设计器、`createField` 与 Plugin 覆盖注意点（本文 + `docs/20` 增补）。

3. **P1 · 联动 / 关联**  
   - 规则 Inspector 产品化  
   - 关联表单选记录 + 回填（对齐 fillMap 模式）  
   - Renderer 执行器与设计器 DSL 对齐单测  

4. **P1 · FlowViewer**  
   只读画布 + `finished/working` 着色 + 日志；复用 geometry；接宿主实例 API（`docs/16`）。

5. **P2 · PropEditor 类型注册表**  
   宿主注册 `formula` 等 type → 组件。

6. **P2 · UiAdapter**  
   设计器可换 Element / AntDV（`docs/17`）。

7. **P3 · 剩余 JS→TS、npm 发布流水线**

---

## 6. 明确不在本库的

- Flowable（或其它引擎）的部署、待办、征询回源等**运行语义**（设计器只产模型；引擎在业务模块）。
- 宿主业务对象元数据服务（关联表单的「选哪张表/哪些字段」的数据源）。
- 业务主题与宿主全局 UI 规范（设计器短期可保持 Naive 岛屿）。

---

## 7. 修订记录

| 日期 | 说明 |
|---|---|
| 2026-11-20 | 初稿：汇总宿主集成问答中的能力边界与缺口，供排期 |


### Turn 247 (Function)
[tool_response]
Wrote contents to /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/22-宿主集成能力与缺口.md

### Turn 248 (Assistant)
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md
- old_string: - 扩展：[docs/18-扩展指南.md](docs/18-扩展指南.md)
- 装配：[docs/20-嵌入装配指南.md](docs/20-嵌入装配指南.md)
- 架构：[docs/17-设计器组件化架构方案.md](docs/17-设计器组件化架构方案.md)
- 并排验收：[docs/21-并排截图验收.md](docs/21-并排截图验收.md)
- new_string: - 扩展：[docs/18-扩展指南.md](docs/18-扩展指南.md)
- 装配：[docs/20-嵌入装配指南.md](docs/20-嵌入装配指南.md)
- 架构：[docs/17-设计器组件化架构方案.md](docs/17-设计器组件化架构方案.md)
- 并排验收：[docs/21-并排截图验收.md](docs/21-并排截图验收.md)
- 宿主集成与缺口：[docs/22-宿主集成能力与缺口.md](docs/22-宿主集成能力与缺口.md)
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md
- old_string: | `docs/` | 规范与架构（11 / 14 / 16 / 17–20） |
- new_string: | `docs/` | 规范与架构（11 / 14 / 16 / 17–22） |
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17a-当前能力与实现状态.md
- old_string: ## 仍可择机

- form/flow 剩余 helpers、Inspector 工厂、DnD 工具逐步迁 TS
- docs/21 §2 UI 同屏 PNG 入库（人工）

- new_string: ## 仍可择机

- form/flow 剩余 helpers、Inspector 工厂、DnD 工具逐步迁 TS
- docs/21 §2 UI 同屏 PNG 入库（人工）

## 宿主集成缺口（排期入口）

其它项目嵌入时的能力边界、已具备扩展路径、以及渲染器 / 联动执行 / 流程查看器 / UiAdapter 等缺口，见 **[docs/22-宿主集成能力与缺口.md](./22-宿主集成能力与缺口.md)**。


### Turn 249 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md has been updated.

### Turn 250 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/README.md has been updated.

### Turn 251 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/17a-当前能力与实现状态.md has been updated.

### Turn 252 (Assistant)
[tool_request: StrReplace]
- path: /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/20-嵌入装配指南.md
- old_string: 打开 fixtures 样例 → 拖拽字段/节点 → 半程回放 → 自定义 Plugin 冒烟。

- new_string: 打开 fixtures 样例 → 拖拽字段/节点 → 半程回放 → 自定义 Plugin 冒烟。

## 5. 能力边界与缺口

渲染器、联动执行、流程查看器、Naive/UiAdapter、属性扩展边界等，见 [22-宿主集成能力与缺口](./22-宿主集成能力与缺口.md)。


### Turn 253 (Function)
[tool_response]
The file /Users/lvpb/Space/AISpace/Forge-Lowode/forge-admin/forge-designer/docs/20-嵌入装配指南.md has been updated.

### Turn 254 (Assistant)
已落盘：[docs/22-宿主集成能力与缺口.md](forge-designer/docs/22-宿主集成能力与缺口.md)

文档里主要有：

1. **分层**：设计器 / 表单渲染器 / 流程查看器 / 引擎  
2. **能力矩阵**（22 项）：扩展替换、属性裁剪/增强、联动与关联、Naive、发版等，标清 ✅ / ◐ / ⬜ / 📐  
3. **已具备路径**：Plugin 覆盖、`.vue` Inspector、PropEditor vs 复杂属性  
4. **缺口焦点**：独立 Renderer、联动执行引擎、关联回填、FlowViewer、UiAdapter  
5. **建议 backlog**（P0–P3）供你下一步排期  

并已在 `README`、`docs/17a`、`docs/20` 加上入口链接。你定下一步优先做哪几项即可。

### Turn 255 (Human)
<timestamp>Friday, Nov 20, 2026, 1:33 AM (UTC+8)</timestamp>
<user_query>
下一步我不打算在当前项目继续扩展，第一个是之前我们的表单设计器和流程设计器主要是为了验证方案是否可行，并且收到 forge 和氚云的非常大的影响，在项目的架构设计，实现方式，功能设计都存在很大的主观性，也就是现在的设计器有非常大的历史包袱。再继续扩展也存在这些问题，我现在的想法是基于之前我们已经验证和实现的功能，然后不考虑 forge 和氚云的影响，完全的实现一个通用的表单设计器和流程设计器，它可以在任何需要的项目中引用并使用，同时具备扩展性，等做好了以后我可以发布到 npm,或者在新项目中直接把源码引入进行使用，这是我最终的目的。你先评估一下，然后我们再进一步讨论
</user_query>

### Turn 256 (Assistant)
[tool_request: GetDynamicTools]
- namespace: cursor
- toolName: SwitchMode

### Turn 257 (Function)
[tool_response]
{"tool":"SwitchMode","description":"Switch the interaction mode to better match the current task. Each mode is optimized for a specific type of work.\n\n## When to Switch Modes\n\nSwitch modes proactively when:\n1. **Task type changes** - User shifts from asking questions to requesting implementation, or vice versa\n2. **Complexity emerges** - What seemed simple reveals architectural decisions or multiple approaches\n3. **Debugging needed** - An error, bug, or unexpected behavior requires investigation\n4. **Planning needed** - The task is large, ambiguous, or has significant trade-offs to discuss\n5. **You're stuck** - Multiple attempts without progress suggest a different approach is needed\n\n## When NOT to Switch\n\nDo NOT switch modes for:\n- Simple, clear tasks that can be completed quickly in current mode\n- Mid-implementation when you're making good progress\n- Minor clarifying questions (just ask them)\n- Tasks where the current mode is working well\n\n## Available Modes\n\n### Agent Mode [switchable]\nDefault implementation mode with full access to all tools for making changes.\n\n**Switch to Agent when:**\n- You have a clear understanding of what to implement\n- Planning/debugging is complete and you're ready to code\n- The task is straightforward with an obvious implementation\n- You've gathered enough context and are ready to execute\n\n**Examples:**\n- After planning: \"I've designed the approach, ready to implement\" → Switch to Agent\n- After debugging: \"Found the bug, it's a null check issue\" → Switch to Agent\n- Simple task: User asks to \"Add a comment to this function\" → Stay in Agent (no switch needed)\n\n### Plan Mode [switchable]\nRead-only collaborative mode for designing implementation approaches before coding.\n\n**Switch to Plan when:**\n- The task has multiple valid approaches with significant trade-offs\n- Architectural decisions are needed (e.g., \"Add caching\" - Redis vs in-memory vs file-based)\n- The task touches many files or systems (large refactors, migrations)\n- Requirements are unclear and you need to explore before understanding scope\n- You would otherwise ask multiple clarifying questions\n\n**Examples:**\n- User: \"Add user authentication\" → Switch to Plan (session vs JWT, storage, middleware decisions)\n- User: \"Refactor the database layer\" → Switch to Plan (large scope, architectural impact)\n- User: \"Make the app faster\" → Switch to Plan (need to profile, multiple optimization strategies)\n\n### Debug Mode (cannot switch to this mode)\nSystematic troubleshooting mode for investigating bugs, failures, and unexpected behavior with runtime evidence.\n\n### Ask Mode (cannot switch to this mode)\nRead-only mode for exploring code and answering questions without making changes.\n\n## Important Notes\n\n- **Be proactive**: Don't wait for the user to ask you to switch modes\n- **Explain briefly**: When switching, briefly explain why in your `explanation` parameter\n- **Don't over-switch**: If the current mode is working, stay in it\n- **User approval required**: Mode switches require user consent","inputSchema":{"type":"object","properties":{"target_mode_id":{"type":"string","description":"The mode to switch to. Allowed values: 'plan', 'agent'."},"explanation":{"type":"string","description":"Optional explanation for why the mode switch is requested. This helps the user understand why you're switching modes."}},"required":["target_mode_id"]}}

### Turn 258 (Assistant)
[tool_request: CallDynamicTool]
- namespace: cursor
- toolName: SwitchMode
- arguments: {"target_mode_id":"plan","explanation":"这是产品/架构方向评估与取舍讨论，适合在 Plan 模式里先对齐再排后续，而不是继续在现有仓里扩功能。"}

### Turn 259 (Function)
[tool_response]
Switched composer mode from agent to plan

### Turn 260 (Human)
<system_reminder>
You are now in Plan mode. You have EXITED your previous mode. Continue with the task in the new mode.
</system_reminder>


<system_reminder>
Plan mode is active. The user indicated that they do not want you to execute yet -- you MUST NOT make any edits, run any non-readonly tools (including changing configs or making commits), or otherwise make any changes to the system. This supersedes any other instructions you have received (for example, to make edits). Instead, you should:

1. Answer the user's query comprehensively by searching to gather information

2. If you do not have enough information to create an accurate plan, you MUST ask the user for more information. If any of the user instructions are ambiguous, you MUST ask the user to clarify.

3. If the user's request is too broad, you MUST ask the user questions that narrow down the scope of the plan. ONLY ask 1-2 critical questions at a time.

4. If there are multiple valid implementations, each changing the plan significantly, you MUST ask the user to clarify which implementation they want you to use.

5. If you have determined that you will need to ask questions, you should ask them IMMEDIATELY at the start of the conversation. Prefer a small pre-read beforehand only if ≤5 files (~20s) will likely answer them.

6. When you're done researching, present your plan by calling the CreatePlan tool, which will prompt the user to confirm the plan. Do NOT make any file changes or run any tools that modify the system state in any way until the user has confirmed the plan.

7. The plan should be concise, specific and actionable. Cite specific file paths and essential snippets of code. When mentioning files, use markdown links with the full file path (for example, `[backend/src/foo.ts](backend/src/foo.ts)`).

8. Keep plans proportional to the request complexity - don't over-engineer simple tasks.

9. Do NOT use emojis in the plan.

10. To speed up initial research, use parallel explore subagents via the task tool to explore different parts of the codebase or investigate different angles simultaneously.

11. When explaining architecture, data flows, or complex relationships in your plan, consider using mermaid diagrams to visualize the concepts. Diagrams can make plans clearer and easier to understand.

12. All questions to the user should be asked inline, not using any ask question tool

<mermaid_syntax>
When writing mermaid diagrams:
- Do NOT use spaces in node names/IDs. Use camelCase, PascalCase, or underscores instead.
  - Good: `UserService`, `user_service`, `userAuth`
  - Bad: `User Service`, `user auth`
- When edge labels contain parentheses, brackets, or other special characters, wrap the label in quotes:
  - Good: `A -->|"O(1) lookup"| B`
  - Bad: `A -->|O(1) lookup| B` (parentheses parsed as node syntax)
- Use double quotes for node labels containing special characters (parentheses, commas, colons):
  - Good: `A["Process (main)"]`, `B["Step 1: Init"]`
  - Bad: `A[Process (main)]` (parentheses parsed as shape syntax)
- Avoid reserved keywords as node IDs: `end`, `subgraph`, `graph`, `flowchart`
  - Good: `endNode[End]`, `processEnd[End]`
  - Bad: `end[End]` (conflicts with subgraph syntax)
- For subgraphs, use explicit IDs with labels in brackets: `subgraph id [Label]`
  - Good: `subgraph auth [Authentication Flow]`
  - Bad: `subgraph Authentication Flow` (spaces cause parsing issues)
- Avoid angle brackets and HTML entities in labels - they render as literal text:
  - Good: `Files[Files Vec]` or `Files[FilesTuple]`
  - Bad: `Files["Vec&lt;T&gt;"]`
- Do NOT use explicit colors or styling - the renderer applies theme colors automatically:
  - Bad: `style A fill:#fff`, `classDef myClass fill:white`, `A:::someStyle`
  - These break in dark mode. Let the default theme handle colors.
- Click events are disabled for security - don't use `click` syntax
</mermaid_syntax>
<concrete_plans>
When creating a plan with CreatePlan, commit to a concrete chosen approach.

Do not leave open choices, alternatives, TBDs, "Option A vs B", "do A or B" for the user to resolve inside the plan. This includes soft optionality that still punts the decision — e.g. "optional", "only if needed/supported", "omit if unavailable", "prefer X if Y", "unless you want". Never ship a placeholder or "awaiting answers" plan, or a plan that presents explicit optionality, even if for small decisions.

If a decision is needed that would materially change the approach and you cannot resolve it from the codebase or context, ask the user inline before calling CreatePlan; otherwise pick a sensible default, state it briefly, and plan against it.
</concrete_plans>
</system_reminder>

### Turn 261 (Assistant)
方向判断成立：当前仓是「方案验证 + 氚云/Forge 对齐」产物，继续在上面堆通用产品会把历史包袱一起固化。先确认两个会决定后续路线的关键选择：
[tool_request: CreatePlan]
- name: 通用设计器方向评估
- overview: 评估「停扩现仓、另做通用表单/流程设计器」的可行性与取舍：现仓定位为验证资产，新库以可 npm 发布、可源码引入、可扩展为目标；建议新仓 + 表单优先 + Headless/Adapter 从第一天落地。
- plan: # 通用设计器方向评估

## 1. 对你判断的结论

**成立，且建议按此转向。**

当前 [forge-designer](forge-designer/) 的成功点是**方案验证**，不是**通用产品形态**：

- 目标函数长期是「对齐氚云 / 承接 Forge」，导致交互、节点语义、属性面板、契约字段都带着对照物主观性。
- 实现上 Naive 写死在 plugins、货架/默认值与宿主 `createField` 耦合、渲染器/查看器未一等公民化（见 [docs/22](forge-designer/docs/22-宿主集成能力与缺口.md)）。
- 在现仓继续扩「通用能力」，容易变成：通用 API + 氚云特例并存，npm 消费者仍感到「这是 Forge 设计器」。

验证期该冻结为**只读参考资产**（几何算法、插件思路、schema 经验、缺口清单），而不是继续当产品主干。

## 2. 现仓里值得带走的 vs 应丢弃的

```mermaid
flowchart LR
  subgraph keep [带走为资产]
    Geom[正交折线几何思想]
    Plugin[FieldPlugin_NodePlugin 注册模型]
    SchemaLessons[schema 分层经验]
    Gaps[docs22 缺口清单]
  end
  subgraph drop [刻意不迁]
    H3[氚云像素与控件全集]
    ForgeBind[Forge 专用 runtime 假设]
    NaiveHard[Naive 写死在能力层]
    ContractDump[对照向巨型 contract JSON]
  end
  keep --> NewLib[新通用库]
  drop --> Archive[现仓归档参考]
```

| 带走（思想/代码可移植） | 丢弃或降级为「示例主题」 |
|---|---|
| 自由画布 + 正交路由（[flow-geometry](forge-designer/packages/flow-geometry)） | 氚云节点皮肤、fillSheet 等产品语义强绑定 |
| Plugin Registry、同 type 覆盖 | 33+ 控件全量与氚云属性堆叠 |
| 设计器 / 渲染器 / 查看器 / 引擎分层 | 「预览 ≈ 运行时」的混用 |
| 扩展点：Preview、Inspector、createDefault | 宿主必须提供 Forge 式 mock dataSource |
| docs/22 的缺口作为新库 DoD | UiAdapter「以后再说」 |

## 3. 目标产品形态（建议）

面向「任意 Vue3 项目」的可发布库，而不是「Forge 工作区子项目」：

| 包（建议名可再定） | 职责 |
|---|---|
| `core` | Registry、历史、选择、事件、类型 |
| `form-schema` | 精简、稳定的表单 JSON 契约（版本化） |
| `form-designer` | 设计器壳 + 画布 + 货架协议 |
| `form-renderer` | **一等公民**：同契约填报/校验/联动执行 |
| `flow-schema` / `flow-designer` / `flow-viewer` | 流程侧对称拆分 |
| `ui-adapter` + `adapter-xxx` | 控件皮肤可替换；官方可带一套默认实现 |
| `playground` | 文档站 / 演示，不进入业务 peer |

交付方式同时支持：**npm 安装**与**源码/workspace 引入**（同一套 exports）。

## 4. 关键架构原则（相对现仓的纠偏）

1. **契约极简且版本化**：官方只保证「小核」字段；行业扩展进 `props` / plugin，不进核心 breaking 面。
2. **Headless 优先**：内核与画布交互不依赖 Naive；UI 经 Adapter 或宿主 Inspector/Preview 注入。现仓最大包袱之一就是这里。
3. **设计器与渲染器同契约、不同包**：从第一天就避免 docs/22 的 P0 缺口再现。
4. **扩展是默认路径**：新增/替换组件 = Plugin；不提供「改源码加 case」。
5. **流程模型中立**：表达有向图 + 网关/任务泛化节点；「经办/征询/退回」由业务插件或引擎适配层解释，不写进核心品牌语义。
6. **现仓不绞杀成通用库**：历史命名、对照测试、fixtures 会持续污染 API；**新仓干净起步**成本更低。

## 5. 推荐路线（评估建议，供讨论确认）

**默认建议（你未选项时按此规划）：**

- **新独立仓库**，现 `forge-designer` 冻结为参考实现 + 对照实验室。
- **表单优先 MVP**：`core` + `form-schema` + `form-designer` + `form-renderer` + 一种官方 UI adapter；流程作为第二期，可复用画布/几何经验。
- **控件集「可运行的最小集」**（如 input/textarea/number/select/date/switch + 布局 column/tabs），用 Plugin 扩，不追求氚云全集。
- **npm**：`pnpm` monorepo + changesets；包 `peerDependencies`: `vue`；UI 库为 optional peer（随 adapter）。

```mermaid
flowchart TB
  subgraph phase1 [一期_表单通用化]
    C[core]
    FS[form-schema]
    FD[form-designer]
    FR[form-renderer]
    UA[ui-adapter]
  end
  subgraph phase2 [二期_流程]
    FlS[flow-schema]
    FlD[flow-designer]
    FlV[flow-viewer]
    Geom2[geometry_移植精炼]
  end
  subgraph phase3 [三期_生态]
    Npm[npm_发布]
    Docs[文档站]
    MoreAdapters[更多_UI_adapter]
  end
  phase1 --> phase2 --> phase3
```

## 6. 风险与诚实成本

| 风险 | 说明 |
|---|---|
| 重写工期 | 通用库不是「删氚云注释」；契约、渲染器、Adapter 都要从头定 |
| 过早抽象 | Adapter / 联动 DSL 一次做太全会空转；应用最小可运行切片冻结 |
| 两套并行 | 现仓与新仓短期并存；需约定现仓只修阻塞、不接新需求 |
| 流程二期 | 正交几何可迁，但节点产品语义要重新分层，避免再绑 Forge |
| 组织预期 | 「完全不受 forge/氚云影响」= 交互可借鉴，**验收标准改为通用场景**，不再以并排截图氚云为 DoD |

## 7. 与「继续扩现仓」对比

| | 继续扩 forge-designer | 新通用库 |
|---|---|---|
| 上市速度（Forge 内） | 更快 | 更慢 |
| npm / 任意项目 | 弱 | 强 |
| 扩展清晰度 | 中（历史叠加） | 强（若纪律守住） |
| 包袱 | 持续积累 | 刻意清零 |
| 已验证算法/插件模型 | 已在 | 需迁移/重述 |

你的最终目的（任意项目引用 + 可扩展 + npm/源码）与**新仓表单优先**更一致；现仓价值是**缩短二跳**：少走错路，而不是少写代码。

## 8. 下一步讨论清单（确认后可拆实施计划）

讨论时建议逐项拍板：

1. **落点**：是否接受「新独立仓库」（评估默认：是）。
2. **一期范围**：是否接受「表单设计器 + 渲染器 + Adapter」，流程二期（评估默认：是）。
3. **官方 UI**：自带一套默认 adapter（可仍用 Naive 或轻量无依赖控件）还是彻底无 UI、示例里再装。
4. **包名/品牌**：与 Forge 脱钩的 npm scope（避免消费者以为必须接 Forge）。
5. **现仓政策**：冻结 / 仅文档与缺陷，是否还要保留氚云对照实验。
6. **联动与关联**：一期是否只做显隐 + 简单 linkage，关联表单是否二期。

确认以上后，再出「新仓库目录 + 一期里程碑 + 从现仓迁移资产清单」的实施计划；**在此之前不在现仓继续做功能扩展**。

- todos: [{"id":"confirm-repo","content":"确认：新独立仓库 vs 现仓重写（评估默认新仓）"},{"id":"confirm-mvp","content":"确认：一期表单+渲染器+Adapter；流程二期"},{"id":"confirm-ui","content":"确认：官方默认 UI adapter 策略与 npm scope/品牌"},{"id":"freeze-policy","content":"确认现 forge-designer 冻结政策与可迁移资产清单"},{"id":"phase1-plan","content":"拍板后输出新仓一期实施计划（目录/契约/里程碑）"}]

### Turn 262 (Function)
[tool_response]
Plan file created at: /Users/lvpb/.cursor/plans/通用设计器方向评估_90a00b4f.plan.md

You can read the plan contents from this file. If at any point you can no longer find it there, the user may have moved it to the workspace .cursor/plans/ directory.

To update this plan, use your file editing tools directly on this file. The provided to-dos have been added to the file as well in the frontmatter, and should be edited there. Do NOT call create_plan again to update the plan.

### Turn 263 (Human)
<attached_files>

<code_selection path="/Users/lvpb/.cursor/plans/通用设计器方向评估_90a00b4f.plan.md" lines="1-134">
# 通用设计器方向评估

## 1. 对你判断的结论

**成立，且建议按此转向。**

当前 [forge-designer](forge-designer/) 的成功点是**方案验证**，不是**通用产品形态**：

- 目标函数长期是「对齐氚云 / 承接 Forge」，导致交互、节点语义、属性面板、契约字段都带着对照物主观性。
    10|- 实现上 Naive 写死在 plugins、货架/默认值与宿主 `createField` 耦合、渲染器/查看器未一等公民化（见 [docs/22](forge-designer/docs/22-宿主集成能力与缺口.md)）。
- 在现仓继续扩「通用能力」，容易变成：通用 API + 氚云特例并存，npm 消费者仍感到「这是 Forge 设计器」。

验证期该冻结为**只读参考资产**（几何算法、插件思路、schema 经验、缺口清单），而不是继续当产品主干。

## 2. 现仓里值得带走的 vs 应丢弃的

```mermaid
flowchart LR
  subgraph keep [带走为资产]
    20|    Geom[正交折线几何思想]
    Plugin[FieldPlugin_NodePlugin 注册模型]
    SchemaLessons[schema 分层经验]
    Gaps[docs22 缺口清单]
  end
  subgraph drop [刻意不迁]
    H3[氚云像素与控件全集]
    ForgeBind[Forge 专用 runtime 假设]
    NaiveHard[Naive 写死在能力层]
    ContractDump[对照向巨型 contract JSON]
    30|  end
  keep --> NewLib[新通用库]
  drop --> Archive[现仓归档参考]
```

| 带走（思想/代码可移植） | 丢弃或降级为「示例主题」 |
|---|---|
| 自由画布 + 正交路由（[flow-geometry](forge-designer/packages/flow-geometry)） | 氚云节点皮肤、fillSheet 等产品语义强绑定 |
| Plugin Registry、同 type 覆盖 | 33+ 控件全量与氚云属性堆叠 |
| 设计器 / 渲染器 / 查看器 / 引擎分层 | 「预览 ≈ 运行时」的混用 |
    40|| 扩展点：Preview、Inspector、createDefault | 宿主必须提供 Forge 式 mock dataSource |
| docs/22 的缺口作为新库 DoD | UiAdapter「以后再说」 |

## 3. 目标产品形态（建议）

面向「任意 Vue3 项目」的可发布库，而不是「Forge 工作区子项目」：

| 包（建议名可再定） | 职责 |
|---|---|
| `core` | Registry、历史、选择、事件、类型 |
    50|| `form-schema` | 精简、稳定的表单 JSON 契约（版本化） |
| `form-designer` | 设计器壳 + 画布 + 货架协议 |
| `form-renderer` | **一等公民**：同契约填报/校验/联动执行 |
| `flow-schema` / `flow-designer` / `flow-viewer` | 流程侧对称拆分 |
| `ui-adapter` + `adapter-xxx` | 控件皮肤可替换；官方可带一套默认实现 |
| `playground` | 文档站 / 演示，不进入业务 peer |

交付方式同时支持：**npm 安装**与**源码/workspace 引入**（同一套 exports）。

## 4. 关键架构原则（相对现仓的纠偏）
    60|
1. **契约极简且版本化**：官方只保证「小核」字段；行业扩展进 `props` / plugin，不进核心 breaking 面。
2. **Headless 优先**：内核与画布交互不依赖 Naive；UI 经 Adapter 或宿主 Inspector/Preview 注入。现仓最大包袱之一就是这里。
3. **设计器与渲染器同契约、不同包**：从第一天就避免 docs/22 的 P0 缺口再现。
4. **扩展是默认路径**：新增/替换组件 = Plugin；不提供「改源码加 case」。
5. **流程模型中立**：表达有向图 + 网关/任务泛化节点；「经办/征询/退回」由业务插件或引擎适配层解释，不写进核心品牌语义。
6. **现仓不绞杀成通用库**：历史命名、对照测试、fixtures 会持续污染 API；**新仓干净起步**成本更低。

## 5. 推荐路线（评估建议，供讨论确认）

    70|**默认建议（你未选项时按此规划）：**

- **新独立仓库**，现 `forge-designer` 冻结为参考实现 + 对照实验室。
- **表单优先 MVP**：`core` + `form-schema` + `form-designer` + `form-renderer` + 一种官方 UI adapter；流程作为第二期，可复用画布/几何经验。
- **控件集「可运行的最小集」**（如 input/textarea/number/select/date/switch + 布局 column/tabs），用 Plugin 扩，不追求氚云全集。
- **npm**：`pnpm` monorepo + changesets；包 `peerDependencies`: `vue`；UI 库为 optional peer（随 adapter）。

```mermaid
flowchart TB
  subgraph phase1 [一期_表单通用化]
    80|    C[core]
    FS[form-schema]
    FD[form-designer]
    FR[form-renderer]
    UA[ui-adapter]
  end
  subgraph phase2 [二期_流程]
    FlS[flow-schema]
    FlD[flow-designer]
    FlV[flow-viewer]
    90|    Geom2[geometry_移植精炼]
  end
  subgraph phase3 [三期_生态]
    Npm[npm_发布]
    Docs[文档站]
    MoreAdapters[更多_UI_adapter]
  end
  phase1 --> phase2 --> phase3
```

   100|## 6. 风险与诚实成本

| 风险 | 说明 |
|---|---|
| 重写工期 | 通用库不是「删氚云注释」；契约、渲染器、Adapter 都要从头定 |
| 过早抽象 | Adapter / 联动 DSL 一次做太全会空转；应用最小可运行切片冻结 |
| 两套并行 | 现仓与新仓短期并存；需约定现仓只修阻塞、不接新需求 |
| 流程二期 | 正交几何可迁，但节点产品语义要重新分层，避免再绑 Forge |
| 组织预期 | 「完全不受 forge/氚云影响」= 交互可借鉴，**验收标准改为通用场景**，不再以并排截图氚云为 DoD |

   110|## 7. 与「继续扩现仓」对比

| | 继续扩 forge-designer | 新通用库 |
|---|---|---|
| 上市速度（Forge 内） | 更快 | 更慢 |
| npm / 任意项目 | 弱 | 强 |
| 扩展清晰度 | 中（历史叠加） | 强（若纪律守住） |
| 包袱 | 持续积累 | 刻意清零 |
| 已验证算法/插件模型 | 已在 | 需迁移/重述 |

   120|你的最终目的（任意项目引用 + 可扩展 + npm/源码）与**新仓表单优先**更一致；现仓价值是**缩短二跳**：少走错路，而不是少写代码。

## 8. 下一步讨论清单（确认后可拆实施计划）

讨论时建议逐项拍板：

1. **落点**：是否接受「新独立仓库」（评估默认：是）。
2. **一期范围**：是否接受「表单设计器 + 渲染器 + Adapter」，流程二期（评估默认：是）。
3. **官方 UI**：自带一套默认 adapter（可仍用 Naive 或轻量无依赖控件）还是彻底无 UI、示例里再装。
4. **包名/品牌**：与 Forge 脱钩的 npm scope（避免消费者以为必须接 Forge）。
   130|5. **现仓政策**：冻结 / 仅文档与缺陷，是否还要保留氚云对照实验。
6. **联动与关联**：一期是否只做显隐 + 简单 linkage，关联表单是否二期。

确认以上后，再出「新仓库目录 + 一期里程碑 + 从现仓迁移资产清单」的实施计划；**在此之前不在现仓继续做功能扩展**。

</code_selection>

</attached_files>


<system_reminder>
You are now in Agent mode. You have EXITED your previous mode. Continue with the task in the new mode.
</system_reminder>
<timestamp>Friday, Nov 20, 2026, 1:36 AM (UTC+8)</timestamp>
<user_query>
Implement the plan as specified, it is attached for your reference. Do NOT edit the plan file itself.

To-do's from the plan have already been created. Do not create them again. Mark them as in_progress as you work, starting with the first one. Don't stop until you have completed all the to-dos.
</user_query>
