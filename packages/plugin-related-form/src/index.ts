/**
 * @scorpio/plugin-related-form
 * 官方默认可装配扩展：关联表单 / 选记录（不进核心 builtins）
 *
 * 用法：
 *   createRegistry().use(createBuiltinPlugins()).use(createRelatedFormPlugins())
 * 宿主 provide pickRelatedRecord + setFormValues 完成选记录与回填。
 */
import type { FieldPlugin } from '@scorpio/designer-core'
import RelatedFormField from './RelatedFormField.vue'

export function createRelatedFormPlugins(): FieldPlugin[] {
  return [
    {
      type: 'relatedForm',
      shelf: { menu: 'main', title: '关联表单', order: 160, icon: 'link' },
      createDefault: () => ({
        type: 'relatedForm',
        label: '关联表单',
        props: {
          required: false,
          /** 宿主数据源标识 */
          sourceKey: '',
          /** 展示用属性名（默认 label） */
          displayField: 'label',
          /**
           * 关联回填：源记录属性 → 目标字段码
           * 例 { title: 'F0000002', amount: 'F0000003' }
           */
          fillMap: {} as Record<string, string>,
        },
      }),
      component: RelatedFormField,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'sourceKey',
        'displayField',
        'relatedFillMap',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
  ]
}

export { default as RelatedFormField } from './RelatedFormField.vue'
export {
  applyRelatedFillMap,
  type RelatedRecord,
} from './relatedFill'
