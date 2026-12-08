/**
 * 控件插件注册片段（公式 / 汇总）
 * 正式仓：packages/designer-ui/src/createBuiltinPlugins.ts
 *
 * 复刻时把 component 换成本手册 SdFormula.vue，并保证 propEditors 含 'expression'
 */

export const formulaPluginShelf = {
  type: 'formula',
  shelf: { title: '公式', group: 'advanced' },
  defaultNode: () => ({
    type: 'formula',
    label: '公式',
    props: { expression: '', resultType: 'number' },
  }),
  propEditors: ['label', 'subtitle', 'expression', 'tooltip'],
}

export const summaryPluginShelf = {
  type: 'summary',
  shelf: { title: '汇总', group: 'advanced' },
  defaultNode: () => ({
    type: 'summary',
    label: '汇总',
    props: {
      expression: 'SUM({sub.amount})',
      resultType: 'number',
    },
  }),
  propEditors: ['label', 'subtitle', 'expression', 'tooltip'],
}
