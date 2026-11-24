/**
 * @scorpio/plugin-related-form
 * 官方默认可装配扩展：关联表单 / 选记录（不进核心 builtins）
 *
 * 用法：
 *   createRegistry().use(createBuiltinPlugins()).use(createRelatedFormPlugins())
 * 宿主可同 type 覆盖，或 provide pickRelatedRecord。
 */
import type { FieldPlugin } from '@scorpio/core'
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
        },
      }),
      component: RelatedFormField,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
  ]
}

export { default as RelatedFormField } from './RelatedFormField.vue'
