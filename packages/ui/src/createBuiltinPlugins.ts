/**
 * 官方 6+2 字段插件工厂。
 * 装配：createRegistry().use(createBuiltinPlugins()).use(hostPlugins)
 */
import type { FieldPlugin } from '@scorpio/core'
import SdInput from './components/SdInput.vue'
import SdTextarea from './components/SdTextarea.vue'
import SdNumber from './components/SdNumber.vue'
import SdSelect from './components/SdSelect.vue'
import SdDate from './components/SdDate.vue'
import SdSwitch from './components/SdSwitch.vue'
import SdColumn from './components/SdColumn.vue'
import SdTabs from './components/SdTabs.vue'

const commonEditors = ['label', 'required', 'placeholder', 'defaultValue', 'visibility'] as const

export function createBuiltinPlugins(): FieldPlugin[] {
  return [
    {
      type: 'input',
      shelf: { menu: 'main', title: '单行文本', order: 10 },
      createDefault: () => ({
        type: 'input',
        label: '单行文本',
        props: { placeholder: '', required: false },
      }),
      component: SdInput,
      propEditors: [...commonEditors],
    },
    {
      type: 'textarea',
      shelf: { menu: 'main', title: '多行文本', order: 20 },
      createDefault: () => ({
        type: 'textarea',
        label: '多行文本',
        props: { placeholder: '', required: false },
      }),
      component: SdTextarea,
      propEditors: [...commonEditors],
    },
    {
      type: 'number',
      shelf: { menu: 'main', title: '数字', order: 30 },
      createDefault: () => ({
        type: 'number',
        label: '数字',
        props: { required: false },
      }),
      component: SdNumber,
      propEditors: ['label', 'required', 'defaultValue', 'visibility'],
    },
    {
      type: 'select',
      shelf: { menu: 'main', title: '下拉选择', order: 40 },
      createDefault: () => ({
        type: 'select',
        label: '下拉选择',
        props: {
          required: false,
          options: [
            { label: '选项一', value: '1' },
            { label: '选项二', value: '2' },
          ],
        },
      }),
      component: SdSelect,
      propEditors: ['label', 'required', 'options', 'defaultValue', 'visibility'],
    },
    {
      type: 'date',
      shelf: { menu: 'main', title: '日期', order: 50 },
      createDefault: () => ({
        type: 'date',
        label: '日期',
        props: { required: false },
      }),
      component: SdDate,
      propEditors: ['label', 'required', 'defaultValue', 'visibility'],
    },
    {
      type: 'switch',
      shelf: { menu: 'main', title: '开关', order: 60 },
      createDefault: () => ({
        type: 'switch',
        label: '开关',
        props: { defaultValue: false },
      }),
      component: SdSwitch,
      propEditors: ['label', 'defaultValue', 'visibility'],
    },
    {
      type: 'column',
      shelf: { menu: 'layout', title: '多列布局', order: 10 },
      createDefault: () => ({
        type: 'column',
        label: '多列布局',
        props: {},
        children: [],
      }),
      component: SdColumn,
      propEditors: ['label'],
    },
    {
      type: 'tabs',
      shelf: { menu: 'layout', title: '页签', order: 20 },
      createDefault: () => ({
        type: 'tabs',
        label: '页签',
        props: { tabs: ['页签1', '页签2'] },
        children: [],
      }),
      component: SdTabs,
      propEditors: ['label'],
    },
  ]
}
