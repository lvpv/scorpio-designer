# source/ · 人员多选与部门多选

配合上级 `00-完整复刻手册.md`。两个页面组件都在本目录：

| 页面引用 | 文件 |
|---|---|
| 人员多选 | `UserMultiSelect.vue` |
| 部门多选 | `DeptMultiSelect.vue` |

共用实现是 `OrgMultiSelect.vue`、`OrgTree.vue`、`OrgCheck.vue`、`org-picker.css`、`orgModel.ts`。缺任一文件，另一个组件也会缺样式或树。

依赖只有 Vue 3。禁止再引 `@scorpio/*`、`SdIcon`、`SdCheckbox`。
