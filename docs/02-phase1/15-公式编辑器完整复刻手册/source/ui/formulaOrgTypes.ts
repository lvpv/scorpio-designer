/** 组织树节点（对齐氚云 ant-tree：部门可展开，人员为叶子） */
export type FormulaOrgItem = {
  id: string
  name: string
  /** user→人员单选 / dept→部门单选；有 children 时默认 dept */
  kind?: 'user' | 'dept'
  children?: FormulaOrgItem[]
}
