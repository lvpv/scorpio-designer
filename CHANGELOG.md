# Changelog

本仓库 `@scorpio/*` 包采用 **lockstep** 版本：一次发版所有公开包同号。  
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本遵循 [SemVer](https://semver.org/lang/zh-CN/)。

## [0.1.0] - 2026-11-21

一期预发布（未 npm publish；workspace / 源码引用可用）。

### Added

- `@scorpio/core`：`schema`（契约 / 编码 / `validateSchema` / `evaluateRules`）+ `registry`
- `@scorpio/ui`：官方 6+2 控件、`--sd-*` 令牌、`createBuiltinPlugins()`
- `@scorpio/form-designer`：货架 / 画布 DnD / History·Selection / 小核 PropEditor
- `@scorpio/form-renderer`：同 schema 填报、required+pattern 校验、显隐 / linkage
- playground：左设计 → 保存同步 → 右渲染闭环

### Rules

- 简单条件：`operator`=`eq`|`neq`|`empty`；`field` + `value`
- `rules` 数组顺序执行；同轮工作副本使前一条 `set` 对后续 `when` 可见

### Notes

- M2 设计器观感打磨后置，见 `docs/01-strategy/25-后续计划与延期项.md`
- 本地 git 可建；**npm publish 过早**，与发版解耦；remote 另议
