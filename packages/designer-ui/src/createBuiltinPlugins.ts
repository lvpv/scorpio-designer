/**
 * 官方基础控件插件工厂（对标氚云基础/布局通用项 + EP 对应组件）
 * 含人员/部门选择（数据由 fieldAdapters.listUsers/listOrgs 注入）。
 * 装配：createRegistry().use(createBuiltinPlugins()).use(hostPlugins)
 */
import type { FieldPlugin } from '@scorpio/designer-core'
import {
  INPUT_DEFAULT_MAXLENGTH,
  TEXTAREA_DEFAULT_MAXLENGTH,
  validateInputByFormat,
  validateInputMaxlength,
  validateTextareaMaxlength,
} from './inputFormat'
import SdInput from './components/SdInput.vue'
import SdTextarea from './components/SdTextarea.vue'
import SdNumber from './components/SdNumber.vue'
import SdSelect from './components/SdSelect.vue'
import SdDate from './components/SdDate.vue'
import SdSwitch from './components/SdSwitch.vue'
import SdColor from './components/SdColor.vue'
import SdRate from './components/SdRate.vue'
import SdIconSelect from './components/SdIconSelect.vue'
import SdRadio from './components/SdRadio.vue'
import SdCheckboxField from './components/SdCheckboxField.vue'
import SdFileUpload from './components/SdFileUpload.vue'
import SdImageUpload from './components/SdImageUpload.vue'
import SdAddress from './components/SdAddress.vue'
import SdCascader from './components/SdCascader.vue'
import SdLocation from './components/SdLocation.vue'
import SdSignature from './components/SdSignature.vue'
import SdGroupTitle from './components/SdGroupTitle.vue'
import SdDescription from './components/SdDescription.vue'
import SdColumn from './components/SdColumn.vue'
import SdTabs from './components/SdTabs.vue'
import SdSubTable from './components/SdSubTable.vue'
import SdMoney from './components/SdMoney.vue'
import SdDictSelect from './components/SdDictSelect.vue'
import SdSystem from './components/SdSystem.vue'
import SdSeqNo from './components/SdSeqNo.vue'
import SdRichText from './components/SdRichText.vue'
import SdFormula from './components/SdFormula.vue'
import SdOrgSelect from './components/SdOrgSelect.vue'

const DEFAULT_OPTIONS = [
  { label: '选项1', value: '选项1' },
  { label: '选项2', value: '选项2' },
  { label: '选项3', value: '选项3' },
]

/** 拦截 blob: / 上传中 / 失败条目，避免无效地址入库 */
function validateUploadValue(value: unknown, label: string): string | null {
  if (value == null || value === '') return null
  if (!Array.isArray(value)) return `${label}数据格式无效`
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const row = item as Record<string, unknown>
    const status = String(row.status || '')
    if (status === 'uploading') return `${label}仍在上传中，请稍候`
    if (status === 'error') return `${label}有上传失败的文件，请删除后重试`
    const url = String(row.url || '')
    if (url.startsWith('blob:')) return `${label}未完成上传，请重新选择文件`
  }
  return null
}

/** 叶子控件通用属性面 */
const leafEditors = [
  'label',
  'subtitle',
  'required',
  'placeholder',
  'defaultValue',
  'tooltip',
  'readonly',
  'disabled',
  'clearable',
  'visibility',
] as const

const optionEditors = [
  'label',
  'subtitle',
  'required',
  'options',
  'direction',
  'defaultValue',
  'tooltip',
  'readonly',
  'disabled',
  'visibility',
] as const

export function createBuiltinPlugins(): FieldPlugin[] {
  return [
    {
      type: 'input',
      shelf: { menu: 'main', title: '单行文本', order: 10, icon: 'input' },
      createDefault: () => ({
        type: 'input',
        label: '单行文本',
        props: {
          placeholder: '',
          required: false,
          format: 'text',
          maxlength: INPUT_DEFAULT_MAXLENGTH,
          showWordLimit: true,
        },
      }),
      component: SdInput,
      validate: (value, node) => {
        const formatMsg = validateInputByFormat(value, node.props?.format)
        if (formatMsg) return formatMsg
        return validateInputMaxlength(value, node.props as Record<string, unknown>)
      },
      propEditors: [
        ...leafEditors,
        'format',
        'maxlength',
        'minlength',
        'showWordLimit',
        'showPassword',
        'scanInput',
        'scanEditable',
        'aiVoice',
        'prefixIcon',
        'suffixIcon',
        'prefix',
        'suffix',
        'prepend',
        'append',
      ],
    },
    {
      type: 'textarea',
      shelf: { menu: 'main', title: '多行文本', order: 20, icon: 'textarea' },
      createDefault: () => ({
        type: 'textarea',
        label: '多行文本',
        props: {
          placeholder: '',
          required: false,
          rows: 3,
          maxlength: TEXTAREA_DEFAULT_MAXLENGTH,
          showWordLimit: true,
        },
      }),
      component: SdTextarea,
      validate: (value, node) =>
        validateTextareaMaxlength(value, node.props as Record<string, unknown>),
      propEditors: [
        ...leafEditors,
        'rows',
        'autosize',
        'minRows',
        'maxRows',
        'resize',
        'maxlength',
        'minlength',
        'showWordLimit',
        'clearable',
        'aiVoice',
      ],
    },
    {
      /**
       * 日期（非区间）· props.picker ≡ EP type
       * 面板可见项必须可用；未齐能力放 propEditorsReserved。
       */
      type: 'date',
      shelf: { menu: 'main', title: '日期', order: 30, icon: 'date' },
      createDefault: () => ({
        type: 'date',
        label: '日期',
        props: {
          required: false,
          picker: 'date',
          displayFormat: 'yyyy-MM-dd',
          defaultToday: false,
          /** 0=周日 … 6=周六；默认周一 */
          firstDayOfWeek: 1,
        },
      }),
      component: SdDate,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'picker',
        'displayFormat',
        'firstDayOfWeek',
        'defaultToday',
        'shortcuts',
        'disablePast',
        'disableFuture',
        'disableWeekends',
        'placeholder',
        'defaultValue',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
      /** 多选 dates/months/years：面板类型下拉已藏，能力齐后开放 */
      propEditorsReserved: ['multiPickers'],
    },
    {
      /**
       * 日期范围 · props.picker ≡ EP type
       * 月/年/季上的禁用过去/未来/周末仅日格有效，面板按 picker 条件展示。
       */
      type: 'dateRange',
      shelf: { menu: 'main', title: '日期范围', order: 31, icon: 'date' },
      createDefault: () => ({
        type: 'dateRange',
        label: '日期范围',
        props: {
          required: false,
          picker: 'daterange',
          displayFormat: 'yyyy-MM-dd',
          firstDayOfWeek: 1,
          /** 对标常见区间选择：双面板默认可独立翻页 */
          unlinkPanels: true,
          rangeSeparator: '至',
          startPlaceholder: '开始日期',
          endPlaceholder: '结束日期',
          defaultValue: [],
        },
      }),
      component: SdDate,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'picker',
        'displayFormat',
        'firstDayOfWeek',
        'shortcuts',
        'disablePast',
        'disableFuture',
        'disableWeekends',
        'unlinkPanels',
        'startPlaceholder',
        'endPlaceholder',
        'rangeSeparator',
        'defaultValue',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
      propEditorsReserved: [],
    },
    {
      type: 'number',
      shelf: { menu: 'main', title: '数字', order: 40, icon: 'number' },
      createDefault: () => ({
        type: 'number',
        label: '数字',
        props: { required: false, format: 'number', defaultValue: null },
      }),
      component: SdNumber,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'placeholder',
        'format',
        'defaultValue',
        'min',
        'max',
        'step',
        'precision',
        'thousandSeparator',
        'controls',
        'controlsPosition',
        'stepStrictly',
        'valueOnClear',
        'columnSummary',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
    },
    {
      type: 'radio',
      shelf: { menu: 'main', title: '单选框', order: 50, icon: 'radio' },
      createDefault: () => ({
        type: 'radio',
        label: '单选框',
        props: {
          required: false,
          direction: 'horizontal',
          colorful: false,
          /** default | button | border · 对齐 EP Radio */
          optionStyle: 'default',
          optionsLabelEqualsValue: true,
          options: [...DEFAULT_OPTIONS],
        },
      }),
      component: SdRadio,
      propEditors: [...optionEditors, 'colorful', 'optionStyle'],
    },
    {
      type: 'checkbox',
      shelf: { menu: 'main', title: '复选框', order: 60, icon: 'checkbox' },
      createDefault: () => ({
        type: 'checkbox',
        label: '复选框',
        props: {
          required: false,
          direction: 'horizontal',
          colorful: false,
          optionsLabelEqualsValue: true,
          options: [...DEFAULT_OPTIONS],
          defaultValue: [],
        },
      }),
      component: SdCheckboxField,
      propEditors: [...optionEditors, 'colorful'],
    },
    {
      type: 'select',
      shelf: { menu: 'main', title: '下拉框', order: 70, icon: 'select' },
      createDefault: () => ({
        type: 'select',
        label: '下拉框',
        props: {
          required: false,
          options: [...DEFAULT_OPTIONS],
          colorful: false,
          optionsLabelEqualsValue: true,
          filterable: false,
          multiple: false,
          collapseTags: false,
          allowCreate: false,
          /** EP remote：搜索走 fieldAdapters.remoteOptions */
          remote: false,
        },
      }),
      component: SdSelect,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'options',
        'colorful',
        'filterable',
        'remote',
        'multiple',
        'collapseTags',
        'allowCreate',
        'placeholder',
        'defaultValue',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
    },
    {
      type: 'switch',
      shelf: { menu: 'main', title: '是/否', order: 80, icon: 'switch' },
      createDefault: () => ({
        type: 'switch',
        label: '是/否',
        props: {
          defaultValue: false,
          checkedText: '是',
          uncheckedText: '否',
        },
      }),
      component: SdSwitch,
      propEditors: [
        'label',
        'subtitle',
        'defaultValue',
        'checkedText',
        'uncheckedText',
        'inlinePrompt',
        'activeValue',
        'inactiveValue',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
    {
      type: 'color',
      shelf: { menu: 'main', title: '颜色', order: 85, icon: 'palette' },
      createDefault: () => ({
        type: 'color',
        label: '颜色',
        props: {
          required: false,
          defaultValue: undefined,
        },
      }),
      component: SdColor,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'defaultValue',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
    {
      type: 'rate',
      shelf: { menu: 'main', title: '评分', order: 86, icon: 'rate' },
      createDefault: () => ({
        type: 'rate',
        label: '评分',
        props: {
          required: false,
          max: 5,
          icon: 'star',
          category: '',
          allowHalf: false,
          clearable: true,
          showScore: false,
          defaultValue: 0,
        },
      }),
      component: SdRate,
      validate: (value, node) => {
        const n = Number(value)
        const empty = value == null || value === '' || !Number.isFinite(n) || n <= 0
        if (node.props?.required && empty) return '请完善必填信息'
        if (value == null || value === '') return null
        if (!Number.isFinite(n) || n < 0) return '评分无效'
        const max = Number(node.props?.max ?? 5)
        if (Number.isFinite(max) && n > max) return '超出最大评分'
        return null
      },
      propEditors: [
        'label',
        'subtitle',
        'required',
        'max',
        'icon',
        'category',
        'allowHalf',
        'showScore',
        'clearable',
        'defaultValue',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
    {
      type: 'iconSelect',
      shelf: { menu: 'main', title: '图标选择', order: 87, icon: 'iconSelect' },
      createDefault: () => ({
        type: 'iconSelect',
        label: '图标选择',
        props: {
          required: false,
          clearable: true,
          searchable: true,
          placeholder: '选择图标',
          defaultValue: '',
        },
      }),
      component: SdIconSelect,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'placeholder',
        'searchable',
        'clearable',
        'defaultValue',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
    {
      type: 'fileUpload',
      shelf: { menu: 'main', title: '附件', order: 90, icon: 'fileUpload' },
      createDefault: () => ({
        type: 'fileUpload',
        label: '附件',
        props: {
          required: false,
          maxCount: 9,
          maxSize: 10,
          drag: true,
          autoUpload: true,
          defaultValue: [],
        },
      }),
      validate: (value) => validateUploadValue(value, '附件'),
      component: SdFileUpload,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'maxCount',
        'maxSize',
        'accept',
        'drag',
        'autoUpload',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
    {
      type: 'imageUpload',
      shelf: { menu: 'main', title: '图片', order: 100, icon: 'imageUpload' },
      createDefault: () => ({
        type: 'imageUpload',
        label: '图片',
        props: {
          required: false,
          /** 氚云「上传多张」· 默认关 → 单图方块 */
          multiple: false,
          maxCount: 9,
          maxSize: 20,
          acceptTypes: '.jpg,.jpeg,.png,.gif,.webp',
          drag: true,
          autoUpload: true,
          defaultValue: [],
        },
      }),
      validate: (value) => validateUploadValue(value, '图片'),
      component: SdImageUpload,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'multiple',
        'maxCount',
        'maxSize',
        'accept',
        'drag',
        'autoUpload',
        'enableCamera',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
    {
      type: 'cascader',
      shelf: { menu: 'main', title: '级联选择', order: 78, icon: 'select' },
      createDefault: () => ({
        type: 'cascader',
        label: '级联选择',
        props: {
          required: false,
          options: [
            {
              label: '选项1',
              value: '选项1',
              children: [
                { label: '选项1-1', value: '选项1-1' },
                { label: '选项1-2', value: '选项1-2' },
              ],
            },
            { label: '选项2', value: '选项2' },
          ],
          level: 3,
          filterable: true,
          clearable: true,
          separator: ' / ',
          showAllLevels: true,
          checkStrictly: false,
        },
      }),
      component: SdCascader,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'options',
        'level',
        'filterable',
        'separator',
        'showAllLevels',
        'checkStrictly',
        'placeholder',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
    },
    {
      type: 'signature',
      shelf: { menu: 'main', title: '手写签名', order: 115, icon: 'imageUpload' },
      createDefault: () => ({
        type: 'signature',
        label: '手写签名',
        props: { required: false, penColor: '#1f2329' },
      }),
      component: SdSignature,
      validate: (value) => validateUploadValue(value, '签名'),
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
    {
      type: 'address',
      shelf: { menu: 'main', title: '地址', order: 110, icon: 'address' },
      createDefault: () => ({
        type: 'address',
        label: '地址',
        props: {
          required: false,
          level: 3,
          showDetail: true,
          /** 对齐 EP Cascader：面板搜索默认开 */
          filterable: true,
          clearable: true,
          separator: ' / ',
          showAllLevels: true,
          checkStrictly: false,
        },
      }),
      component: SdAddress,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'level',
        'showDetail',
        'filterable',
        'separator',
        'showAllLevels',
        'checkStrictly',
        'placeholder',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
    },
    {
      type: 'location',
      shelf: { menu: 'main', title: '位置', order: 120, icon: 'location' },
      createDefault: () => ({
        type: 'location',
        label: '位置',
        props: { required: false, placeholder: '请选择位置' },
      }),
      component: SdLocation,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'placeholder',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
    {
      type: 'groupTitle',
      shelf: { menu: 'layout', title: '分组标题', order: 5, icon: 'groupTitle' },
      createDefault: () => ({
        type: 'groupTitle',
        label: '分组标题',
        props: { alignment: 'left' },
      }),
      component: SdGroupTitle,
      propEditors: ['label', 'subtitle', 'alignment'],
    },
    {
      type: 'description',
      shelf: { menu: 'layout', title: '描述说明', order: 8, icon: 'description' },
      createDefault: () => ({
        type: 'description',
        label: '描述说明',
        props: {
          content: '请填写说明文字',
          contentFormat: 'markdown',
        },
      }),
      component: SdDescription,
      propEditors: ['content'],
    },
    {
      type: 'column',
      shelf: { menu: 'layout', title: '一行多列', order: 10, icon: 'layout' },
      createDefault: () => ({
        type: 'column',
        label: '一行多列',
        props: { columns: 2, ratio: '1-1' },
        children: [],
      }),
      component: SdColumn,
      propEditors: ['label'],
    },
    {
      type: 'tabs',
      /** 对齐氚云 FormTab.unique：表单内至多一个标签页 */
      singleton: true,
      shelf: { menu: 'layout', title: '标签页', order: 20, icon: 'tabs' },
      createDefault: () => ({
        type: 'tabs',
        label: '标签页',
        props: {
          tabs: [
            { key: 'tab_1', label: '页签1' },
            { key: 'tab_2', label: '页签2' },
          ],
          activeTabKey: 'tab_1',
        },
        children: [],
      }),
      component: SdTabs,
      propEditors: ['label'],
    },
    {
      type: 'money',
      shelf: { menu: 'main', title: '金额', order: 45, icon: 'number' },
      createDefault: () => ({
        type: 'money',
        label: '金额',
        props: {
          required: false,
          currencySymbol: '¥',
          precision: 2,
          thousandSeparator: true,
          defaultValue: null,
          columnSummary: 'none',
        },
      }),
      component: SdMoney,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'currencySymbol',
        'precision',
        'thousandSeparator',
        'defaultValue',
        'columnSummary',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
    {
      type: 'dictSelect',
      shelf: { menu: 'main', title: '字典下拉', order: 75, icon: 'select' },
      createDefault: () => ({
        type: 'dictSelect',
        label: '字典下拉',
        props: {
          required: false,
          dictType: '',
          filterable: true,
          multiple: false,
        },
      }),
      component: SdDictSelect,
      validate: (_value, node) => {
        const dictType = String(node.props?.dictType ?? '').trim()
        if (!dictType && node.props?.required) {
          return '请先在属性面板配置字典类型（dictType）'
        }
        return null
      },
      propEditors: [
        'label',
        'subtitle',
        'required',
        'dictType',
        'filterable',
        'multiple',
        'placeholder',
        'defaultValue',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
    },
    {
      type: 'richText',
      shelf: { menu: 'main', title: '富文本', order: 25, icon: 'description' },
      createDefault: () => ({
        type: 'richText',
        label: '富文本',
        props: {
          required: false,
          defaultValue: '',
          height: 220,
          uploadImage: true,
        },
      }),
      component: SdRichText,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'defaultValue',
        'height',
        'uploadImage',
        'tooltip',
        'readonly',
        'disabled',
        'visibility',
      ],
    },
    /**
     * 旧「系统字段」聚合控件：保留 type 兼容旧 schema，不再上货架。
     * 新表请用 seqNo / createdBy / ownerDept / createdTime / modifiedTime。
     */
    {
      type: 'system',
      createDefault: () => ({
        type: 'system',
        label: '创建时间',
        props: { systemKey: 'createdTime' },
      }),
      component: SdSystem,
      propEditors: ['label', 'subtitle', 'systemKey', 'tooltip'],
    },
    {
      type: 'seqNo',
      singleton: true,
      shelf: { menu: 'system', title: '流水号', order: 10, icon: 'seqNo' },
      createDefault: () => ({
        type: 'seqNo',
        label: '流水号',
        props: {
          /** 多段规则：date / seq / fixed / field，可拖拽排序 */
          segments: [
            { id: 'seg_date', kind: 'date', dateFormat: 'yyyyMMdd' },
            { id: 'seg_seq', kind: 'seq', digits: 4, resetBy: 'day' },
          ],
        },
      }),
      component: SdSeqNo,
      propEditors: [
        'label',
        'subtitle',
        'seqFormat',
        'tooltip',
        'visibility',
      ],
    },
    {
      type: 'createdBy',
      singleton: true,
      shelf: { menu: 'system', title: '创建人', order: 20, icon: 'users' },
      createDefault: () => ({
        type: 'createdBy',
        label: '创建人',
        props: {},
      }),
      component: SdSystem,
      propEditors: ['label', 'subtitle', 'tooltip', 'visibility'],
    },
    {
      type: 'ownerDept',
      singleton: true,
      shelf: { menu: 'system', title: '所属部门', order: 30, icon: 'layout' },
      createDefault: () => ({
        type: 'ownerDept',
        label: '所属部门',
        props: { required: true },
      }),
      component: SdSystem,
      propEditors: ['label', 'subtitle', 'required', 'tooltip', 'visibility'],
    },
    {
      type: 'createdTime',
      singleton: true,
      shelf: { menu: 'system', title: '创建时间', order: 40, icon: 'calendar' },
      createDefault: () => ({
        type: 'createdTime',
        label: '创建时间',
        props: { displayFormat: 'yyyy-MM-dd HH:mm:ss' },
      }),
      component: SdSystem,
      propEditors: ['label', 'subtitle', 'displayFormat', 'tooltip', 'visibility'],
    },
    {
      type: 'modifiedTime',
      singleton: true,
      shelf: { menu: 'system', title: '修改时间', order: 50, icon: 'calendar' },
      createDefault: () => ({
        type: 'modifiedTime',
        label: '修改时间',
        props: { displayFormat: 'yyyy-MM-dd HH:mm:ss' },
      }),
      component: SdSystem,
      propEditors: ['label', 'subtitle', 'displayFormat', 'tooltip', 'visibility'],
    },
    {
      type: 'userSelect',
      shelf: { menu: 'main', title: '人员单选', order: 121, icon: 'userSelect' },
      createDefault: () => ({
        type: 'userSelect',
        label: '人员单选',
        props: {
          placeholder: '请选择',
          required: false,
          clearable: true,
          defaultValueMode: 'static',
          selectScope: [],
          selectScopeIncludeChildren: true,
          selectScopeIds: [],
          selectScopeField: '',
          fillMap: {},
          allowViewData: false,
        },
      }),
      component: SdOrgSelect,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'placeholder',
        'defaultValue',
        'orgDefaultMode',
        'selectScopeIds',
        'fillMap',
        'allowViewData',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
    },
    {
      type: 'userMulti',
      shelf: { menu: 'main', title: '人员多选', order: 122, icon: 'userMulti' },
      createDefault: () => ({
        type: 'userMulti',
        label: '人员多选',
        props: {
          placeholder: '请选择',
          required: false,
          clearable: true,
          defaultValueMode: 'static',
          selectScope: [],
          selectScopeIncludeChildren: true,
          selectScopeIds: [],
          selectScopeField: '',
          fillMap: {},
          allowViewData: false,
        },
      }),
      component: SdOrgSelect,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'placeholder',
        'defaultValue',
        'orgDefaultMode',
        'selectScopeIds',
        'fillMap',
        'allowViewData',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
    },
    {
      type: 'deptSelect',
      shelf: { menu: 'main', title: '部门单选', order: 123, icon: 'deptSelect' },
      createDefault: () => ({
        type: 'deptSelect',
        label: '部门单选',
        props: {
          placeholder: '请选择',
          required: false,
          clearable: true,
          defaultValueMode: 'static',
          selectScope: [],
          selectScopeIncludeChildren: true,
          selectScopeIds: [],
          selectScopeField: '',
        },
      }),
      component: SdOrgSelect,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'placeholder',
        'defaultValue',
        'orgDefaultMode',
        'selectScopeIds',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
    },
    {
      type: 'deptMulti',
      shelf: { menu: 'main', title: '部门多选', order: 124, icon: 'deptMulti' },
      createDefault: () => ({
        type: 'deptMulti',
        label: '部门多选',
        props: {
          placeholder: '请选择',
          required: false,
          clearable: true,
          defaultValueMode: 'static',
          selectScope: [],
          selectScopeIncludeChildren: true,
          selectScopeIds: [],
          selectScopeField: '',
        },
      }),
      component: SdOrgSelect,
      propEditors: [
        'label',
        'subtitle',
        'required',
        'placeholder',
        'defaultValue',
        'orgDefaultMode',
        'selectScopeIds',
        'tooltip',
        'readonly',
        'disabled',
        'clearable',
        'visibility',
      ],
    },
    {
      type: 'formula',
      shelf: { menu: 'main', title: '公式', order: 140, icon: 'number' },
      createDefault: () => ({
        type: 'formula',
        label: '公式',
        props: { expression: '', resultType: 'number' },
      }),
      component: SdFormula,
      propEditors: ['label', 'subtitle', 'expression', 'tooltip'],
    },
    {
      type: 'summary',
      shelf: { menu: 'main', title: '汇总', order: 150, icon: 'number' },
      createDefault: () => ({
        type: 'summary',
        label: '汇总',
        props: {
          expression: 'SUM({sub.amount})',
          resultType: 'number',
        },
      }),
      component: SdFormula,
      propEditors: ['label', 'subtitle', 'expression', 'tooltip'],
    },
    {
      type: 'subTable',
      shelf: { menu: 'layout', title: '子表', order: 30, icon: 'layout' },
      createDefault: () => ({
        type: 'subTable',
        label: '子表',
        props: {
          rowHeight: 'common',
          showCheck: true,
          showSeq: true,
        },
        children: [],
      }),
      component: SdSubTable,
      propEditors: ['label', 'rowHeight', 'showCheck', 'showSeq', 'subTableColumns'],
    },
  ]
}
