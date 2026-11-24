/**
 * 画布 DnD 契约（对齐验证仓 FieldTabsLayout / FieldColumnLayout / FormCanvas）
 *
 * 1. Sortable forceFallback 管 DOM；`@move` 只改拖影 **width**，不改 left/top。
 * 2. 数据就地 splice；`@change` 立刻 commit（与 lab 一致）；丢字段用 rescueOrphansToRoot。
 * 3. 拖中 `sd-dnd-active` 禁止用 schema 覆盖本地槽（防闪）。
 * 4. 根 filter 只挡嵌套 **子字段**，不挡空槽，否则整块多列/页签拖不动。
 */
export {}
