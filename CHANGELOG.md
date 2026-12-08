# Changelog

本仓库 `@scorpio/*` 包采用 **lockstep** 版本：一次发版所有公开包同号。  
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本遵循 [SemVer](https://semver.org/lang/zh-CN/)。

## [0.1.0] - 2026-12-09

首发 npm（公开包 lockstep `0.1.0`）。后续改动再升 patch/minor。

### Added（相对 2026-11-21 草案）

- 公式编辑器 / 规则依赖图 / linkage `copy|setFormula`
- 人员部门、关联表单插件、分片上传进度、窄屏布局
- `flow-*` 二期主路径；`@scorpio/adapter-element-plus`、`@scorpio/plugin-related-form`
- 宿主建物理表约定见 `docs/02-phase1/02-form-schema-v1.md`

## [0.1.0-draft] - 2026-11-21

一期预发布草案（当时未 npm publish；workspace / 源码引用可用）。

### Added

- `@scorpio/designer-core`：`schema`（契约 / 编码 / `validateSchema` / `evaluateRules`）+ `registry`
- `@scorpio/designer-ui`：官方 6+2 控件、`--sd-*` 令牌、`createBuiltinPlugins()`
- `@scorpio/form-designer`：货架 / 画布 DnD / History·Selection / 小核 PropEditor
- `@scorpio/form-renderer`：同 schema 填报、required+pattern 校验、显隐 / linkage
- playground：左设计 → 保存同步 → 右渲染闭环

### Rules

- 简单条件：`operator`=`eq`|`neq`|`empty`；`field` + `value`
- `rules` 数组顺序执行；同轮工作副本使前一条 `set` 对后续 `when` 可见

### Changed

- 设计器打磨：桌面/平板/手机画布宽、表级属性、`FormConfig` 驱动纸面/渲染器间距与 label 布局
- DnD 升级为 `vuedraggable`（300ms 腾挪动画 + `control__ghost` 占位 + `control__drag` 拖影），对齐验证仓，不再用横线落点
- `@scorpio/designer-ui` 基础件：`SdLabel` / `SdTextControl` / `SdSelectControl` / `SdCheckbox` / `SdSeparator`

### Notes

- M2 观感打磨仍在进行（更多 ui primitive 等），见 `docs/01-strategy/25-后续计划与延期项.md`
- 本地 git 可建；**npm publish 过早**，与发版解耦；remote 另议
