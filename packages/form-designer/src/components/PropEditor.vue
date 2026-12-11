<script setup lang="ts">
/**
 * 属性面板（inspector-skin）：控件属性 / 表单属性
 * 多列占比、页签编辑对标验证仓 ColumnLayoutBasicPanel / TabsBasicPanel
 */
import { computed, ref, watch } from 'vue'
import type {
  FieldPlugin,
  FormConfig,
  FormFieldNode,
  FormLabelPosition,
  FormRule,
  FormSize,
} from '@scorpio/designer-core'
import { buildFieldCatalog, formulaToDisplay } from '@scorpio/designer-core'
import {
  DATE_RANGE_OPTIONS,
  DATE_SINGLE_OPTIONS,
  INPUT_FORMAT_OPTIONS,
  NUMBER_FORMAT_OPTIONS,
  defaultDisplayFormatForPicker,
  defaultMaxlengthForFormat,
  displayFormatOptionsForPicker,
  inputTypeForFormat,
  isDateRangeKind,
  normalizeDatePickerKind,
  normalizeInputFormat,
  normalizeNumberFormat,
  sanitizeInputByFormat,
  validateInputByFormat,
  SdButton,
  SdCheckbox,
  SdColorPicker,
  SdDatePrimitive,
  SdFormulaEditorModal,
  SdIcon,
  SdIconSelectPrimitive,
  SdInputPrimitive,
  SdLabel,
  SdMarkdownModal,
  SdNumberPrimitive,
  SdOrgDefaultModal,
  SdOrgScopeModal,
  normalizeOrgSelection,
  SdRatePrimitive,
  SdSelectControl,
  SdSeqPreview,
  SdTextControl,
  RATE_CATEGORY_OPTIONS,
  RATE_ICON_OPTIONS,
  USER_FILL_FIELD_OPTIONS,
  isOrgDeptType,
  isOrgFieldType,
  isOrgUserType,
  normalizeOrgScopeConfig,
  normalizeRateIcon,
  normalizeSeqSegments,
  orgFieldMultiple,
  orgScopeConfigToProps,
  rateIconGlyph,
  rateIconSelectNames,
  type DateModel,
  type FormulaOrgItem,
  type OrgDefaultConfirm,
  type OrgScopeItem,
  type SeqSegment,
} from '@scorpio/designer-ui'

const rateIconGlyphNames = rateIconSelectNames()
const rateCategoryOptions = RATE_CATEGORY_OPTIONS.map((o) => ({
  value: o.value || '__none__',
  label: o.label,
}))

function rateIconPropValue(raw: unknown): string {
  return rateIconGlyph(normalizeRateIcon(raw))
}

function onRateIconChange(glyph: string) {
  const hit = RATE_ICON_OPTIONS.find((o) => o.glyph === glyph)
  setProp('icon', hit?.value ?? 'star')
}

const inputFormatOptions = INPUT_FORMAT_OPTIONS
const numberFormatOptions = NUMBER_FORMAT_OPTIONS

import {
  normalizeColumnCount,
  ratioPresetsOf,
} from '../layout/columnLayout'
import { normalizeTabs, type TabItem } from '../layout/tabsLayout'
import { COLUMN_SUMMARY_OPTIONS } from '../subtable/columnSummary'
import OptionsEditor, { type OptionRow } from './OptionsEditor.vue'
import SeqFormatModal from './SeqFormatModal.vue'

const props = defineProps<{
  pane: 'field' | 'form'
  node: FormFieldNode | null
  plugin: FieldPlugin | null
  rules: FormRule[]
  fieldCandidates?: FormFieldNode[]
  /** 数据标题候选（不排除当前选中） */
  dataTitleCandidates?: FormFieldNode[]
  /** 公式左栏树（含子表分组） */
  formulaTree?: Array<{
    code: string
    label: string
    fieldType?: string
    children?: Array<{ code: string; label: string; fieldType?: string }>
  }>
  /** 公式左栏组织 / 角色（宿主注入） */
  formulaOrgItems?: FormulaOrgItem[]
  formulaRoleItems?: Array<{ id: string; name: string }>
  formTitle?: string
  formCode?: string
  formConfig?: FormConfig
  /** 数据标题字段 code */
  dataTitleField?: string
  fieldCount?: number
}>()

const emit = defineEmits<{
  patch: [patch: Partial<FormFieldNode>]
  /** 隐藏条件公式；null=清除（旧 eq 规则运行时仍可读，设计端只写 formula） */
  'set-visibility': [
    payload: { mode: 'formula'; expression: string } | null,
  ]
  'set-title': [title: string]
  /** 输入中实时同步顶栏，不入撤销栈；失焦用 set-title */
  'set-title-live': [title: string]
  'patch-config': [patch: Partial<FormConfig>]
  'set-data-title-field': [code: string | undefined]
  'set-column-count': [columns: number]
  'set-column-ratio': [ratio: string]
  'set-tabs-list': [tabs: TabItem[]]
  'add-tab-item': []
  'select-field': [code: string]
}>()

const formulaOpen = ref(false)
const formulaMode = ref<'condition' | 'expression'>('expression')
const formulaDraft = ref('')
/** expression 写入目标：visibility | defaultFormula | defaultFormulaEnd | expression */
const formulaTarget = ref<
  'visibility' | 'defaultFormula' | 'defaultFormulaEnd' | 'expression'
>('expression')
const seqFormatOpen = ref(false)

/** 氚云：流水号可引用主表 单行文本 / 单选 / 下拉 / 数字 */
const SEQ_FIELD_TYPES = new Set(['input', 'radio', 'select', 'number'])

/** 计算公式写入目标时的期望结果类型（隐藏条件不传） */
const formulaTargetResultType = computed(() => {
  if (formulaMode.value === 'condition') return ''
  if (formulaTarget.value === 'expression') {
    const rt = String(props.node?.props?.resultType || '').trim()
    if (rt) return rt
  }
  // 日期范围起止公式按单日期校验（NOW/TODAY/ADDDAY…）
  if (
    formulaTarget.value === 'defaultFormula' ||
    formulaTarget.value === 'defaultFormulaEnd'
  ) {
    if (props.node?.type === 'dateRange') return 'date'
  }
  return String(props.node?.type || '')
})

/**
 * 公式左栏：日期范围拆成 start/end；
 * 编辑本字段开始公式时仍露出结束日期变量（反之亦然）。
 */
const formulaFields = computed(() => {
  const self = props.node?.code
  const excludeRangePart =
    props.node?.type === 'dateRange'
      ? formulaTarget.value === 'defaultFormula'
        ? ('start' as const)
        : formulaTarget.value === 'defaultFormulaEnd'
          ? ('end' as const)
          : null
      : null

  const source = props.formulaTree?.length
    ? props.formulaTree
    : (props.fieldCandidates ?? []).map((f) => ({
        code: f.code,
        label: f.label || f.code,
        fieldType: f.type,
      }))

  const filterNode = (
    n: (typeof source)[number],
  ): (typeof source)[number] | null => {
    const isRange =
      n.fieldType === 'dateRange' ||
      (Array.isArray(n.children) &&
        n.children.some((c) => c.code === 'start' || c.code === 'end'))

    if (isRange && n.children?.length) {
      let kids = n.children
      if (n.code === self) {
        if (excludeRangePart === 'start') {
          kids = kids.filter((c) => c.code === 'end')
        } else if (excludeRangePart === 'end') {
          kids = kids.filter((c) => c.code === 'start')
        } else {
          // 隐藏条件等：不引用自身起止
          return null
        }
      }
      if (!kids.length) return null
      return { ...n, children: kids }
    }

    if (n.code === self) return null
    if (n.children?.length) {
      const kids = n.children.filter((c) => c.code !== self)
      return { ...n, children: kids }
    }
    return n
  }

  return source.map(filterNode).filter(Boolean) as typeof source
})

const formulaOrgItems = computed(() => props.formulaOrgItems ?? [])
const formulaRoleItems = computed(() => props.formulaRoleItems ?? [])

/** 预览/互转用扁平目录（含子表列 D.F） */
const formulaFlatForCatalog = computed(() => {
  const out: Array<{ code: string; label: string; fieldType?: string }> = []
  for (const f of formulaFields.value) {
    if (f.children?.length) {
      out.push({
        code: f.code,
        label: f.label,
        fieldType: f.fieldType || 'subTable',
      })
      for (const c of f.children) {
        out.push({
          code: `${f.code}.${c.code}`,
          label: `${f.label}.${c.label}`,
          fieldType: c.fieldType,
        })
      }
    } else {
      out.push({
        code: f.code,
        label: f.label,
        fieldType: f.fieldType,
      })
    }
  }
  return out
})

const visibilityFormulaPreview = computed(() => {
  const rule = props.rules.find(
    (r) => r.kind === 'visibility' && r.target === props.node?.code,
  )
  if (!rule) return ''
  if (rule.when.operator === 'formula') {
    return formulaToDisplay(
      rule.when.expression,
      buildFieldCatalog(formulaFlatForCatalog.value),
    )
  }
  if (rule.when.operator === 'eq' || rule.when.operator === 'neq') {
    const when = rule.when
    const hit = formulaFlatForCatalog.value.find((f) => f.code === when.field)
    return `${hit?.label || when.field} ${when.operator === 'neq' ? '!=' : '=='} ${String(when.value ?? '')}`
  }
  return ''
})

const defaultValueMode = computed(() =>
  String(props.node?.props?.defaultValueMode ?? 'static'),
)

const isOrgField = computed(() =>
  props.node ? isOrgFieldType(props.node.type) : false,
)
const isOrgUserField = computed(() =>
  props.node ? isOrgUserType(props.node.type) : false,
)
const isOrgDeptField = computed(() =>
  props.node ? isOrgDeptType(props.node.type) : false,
)
const orgMultiple = computed(() =>
  props.node ? orgFieldMultiple(props.node.type) : false,
)

/**
 * 氚云：默认值规则类型只有「固定值 / 数据联动」；
 * 「当前用户」在固定值弹窗的「动态参数」里选，不单独占下拉项。
 * 我们一期保留「计算公式」，数据联动暂缓。
 */
const orgDefaultModeOptions = [
  { value: 'static', label: '固定值' },
  { value: 'formula', label: '计算公式' },
]

/** 属性面板展示用：currentUser/currentDept 仍显示为「固定值」 */
const orgDefaultRuleType = computed(() => {
  const m = defaultValueMode.value
  return m === 'formula' ? 'formula' : 'static'
})

const orgDefaultOpen = ref(false)

const orgDefaultSummary = computed(() => {
  const m = defaultValueMode.value
  if (m === 'currentUser') return '当前用户'
  if (m === 'currentDept') return '当前用户部门'
  const list = normalizeOrgSelection(
    props.node?.props?.defaultValue,
    orgMultiple.value,
  )
  if (!list.length) return ''
  return list.map((e) => e.name || e.id).join('、')
})

function setOrgDefaultRuleType(v: string) {
  if (v === 'formula') {
    setProps({
      defaultValueMode: 'formula',
      defaultValue: orgMultiple.value ? [] : undefined,
    })
    return
  }
  const cur = defaultValueMode.value
  if (cur === 'currentUser' || cur === 'currentDept' || cur === 'static') {
    setProps({ defaultFormula: '' })
    return
  }
  setProps({
    defaultValueMode: 'static',
    defaultFormula: '',
  })
}

function onOrgDefaultConfirm(payload: OrgDefaultConfirm) {
  if (payload.mode === 'currentUser' || payload.mode === 'currentDept') {
    setProps({
      defaultValueMode: payload.mode,
      defaultValue: orgMultiple.value ? [] : undefined,
      defaultFormula: '',
    })
    return
  }
  setProps({
    defaultValueMode: 'static',
    defaultValue: payload.value,
    defaultFormula: '',
  })
}

/** 人员信息填充 · 同类型目标（对标氚云） */
const FILL_COMPAT: Record<string, string[]> = {
  department: ['deptSelect', 'deptMulti', 'ownerDept'],
  gender: ['input', 'textarea', 'select', 'radio', 'dictSelect'],
  email: ['input', 'textarea'],
  mobile: ['input', 'textarea'],
  employeeNo: ['input', 'textarea', 'number'],
  position: ['input', 'textarea', 'select', 'dictSelect'],
  joinDate: ['date', 'dateRange'],
}

function collectOrgFillTargets(allowed: string[]) {
  const allow = new Set(allowed)
  const out: Array<{ value: string; label: string }> = [
    { value: '', label: '当前表单控件' },
  ]
  const self = props.node?.code
  const walk = (list: FormFieldNode[] | undefined, prefix = '') => {
    for (const f of list || []) {
      if (!f) continue
      if (f.type === 'subTable') {
        walk(f.children, f.label ? `${f.label}.` : '')
        continue
      }
      if (
        f.type === 'column' ||
        f.type === 'tabs' ||
        f.type === 'groupTitle' ||
        f.type === 'description'
      ) {
        walk(f.children, prefix)
        continue
      }
      if (f.code === self || !f.label) continue
      if (!allow.has(f.type)) continue
      out.push({ value: f.code, label: `${prefix}${f.label}` })
    }
  }
  walk(props.fieldCandidates || props.dataTitleCandidates || [])
  return out
}

const orgFillMap = computed(
  () =>
    (props.node?.props?.fillMap as Record<string, string> | undefined) || {},
)

function setOrgFillTarget(attrKey: string, fieldCode: string) {
  const next = { ...orgFillMap.value, [attrKey]: fieldCode || '' }
  setProp('fillMap', next)
}

/** 关联表单回填行：源属性 → 目标控件 */
const relatedFillRows = computed(() => {
  const map =
    (props.node?.props?.fillMap as Record<string, string> | undefined) || {}
  const rows = Object.entries(map).map(([from, to]) => ({ from, to }))
  return rows.length ? rows : [{ from: '', to: '' }]
})

function setRelatedFillRows(
  rows: Array<{ from: string; to: string }>,
) {
  const next: Record<string, string> = {}
  for (const r of rows) {
    const from = r.from.trim()
    if (!from) continue
    next[from] = r.to || ''
  }
  setProp('fillMap', next)
}

function updateRelatedFillRow(
  index: number,
  patch: Partial<{ from: string; to: string }>,
) {
  const rows = relatedFillRows.value.map((r, i) =>
    i === index ? { ...r, ...patch } : { ...r },
  )
  setRelatedFillRows(rows)
}

function addRelatedFillRow() {
  setRelatedFillRows([...relatedFillRows.value, { from: '', to: '' }])
}

function removeRelatedFillRow(index: number) {
  const rows = relatedFillRows.value.filter((_, i) => i !== index)
  setRelatedFillRows(rows.length ? rows : [{ from: '', to: '' }])
}

function collectRelatedFillTargets() {
  const out: Array<{ value: string; label: string }> = [
    { value: '', label: '选择目标控件' },
  ]
  const self = props.node?.code
  const walk = (list: FormFieldNode[] | undefined, prefix = '') => {
    for (const f of list || []) {
      if (!f) continue
      if (
        f.type === 'column' ||
        f.type === 'tabs' ||
        f.type === 'groupTitle' ||
        f.type === 'description' ||
        f.type === 'subTable'
      ) {
        walk(f.children, f.type === 'subTable' && f.label ? `${f.label}.` : prefix)
        continue
      }
      if (f.code === self || !f.label) continue
      out.push({ value: f.code, label: `${prefix}${f.label}` })
    }
  }
  walk(props.fieldCandidates || props.dataTitleCandidates || [])
  return out
}

const orgScopeOpen = ref(false)

const orgScopeConfig = computed(() =>
  normalizeOrgScopeConfig(
    props.node?.props as Record<string, unknown> | undefined,
    isOrgDeptField.value ? 'dept' : 'user',
  ),
)

const orgScopeSummary = computed(() => {
  const items = orgScopeConfig.value.items
  if (!items.length) return ''
  return items.map((x) => x.name).join('、')
})

/** 选人/部门范围弹窗 · 可关联的部门控件 */
const orgScopeDeptFields = computed(() => {
  const out: Array<{ id: string; name: string }> = []
  const self = props.node?.code
  const allow = new Set(['deptSelect', 'deptMulti', 'ownerDept'])
  const walk = (list: FormFieldNode[] | undefined, prefix = '') => {
    for (const f of list || []) {
      if (!f) continue
      if (f.type === 'subTable') {
        walk(f.children, f.label ? `${f.label}.` : '')
        continue
      }
      if (
        f.type === 'column' ||
        f.type === 'tabs' ||
        f.type === 'groupTitle' ||
        f.type === 'description'
      ) {
        walk(f.children, prefix)
        continue
      }
      if (f.code === self || !f.label) continue
      if (!allow.has(f.type)) continue
      out.push({ id: f.code, name: `${prefix}${f.label}` })
    }
  }
  walk(props.fieldCandidates || props.dataTitleCandidates || [])
  return out
})

function onOrgScopeConfirm(items: OrgScopeItem[], includeChildren: boolean) {
  const next = orgScopeConfigToProps({ items, includeChildren })
  setProp('selectScope', next.selectScope)
  setProp('selectScopeIncludeChildren', next.selectScopeIncludeChildren)
  setProp('selectScopeIds', next.selectScopeIds)
  setProp('selectScopeField', next.selectScopeField)
}
const defaultFormulaPreview = computed(() => {
  const raw = String(props.node?.props?.defaultFormula ?? '')
  if (!raw) return ''
  return formulaToDisplay(raw, buildFieldCatalog(formulaFlatForCatalog.value))
})

const defaultFormulaEndPreview = computed(() => {
  const raw = String(props.node?.props?.defaultFormulaEnd ?? '')
  if (!raw) return ''
  return formulaToDisplay(raw, buildFieldCatalog(formulaFlatForCatalog.value))
})

const expressionFormulaPreview = computed(() => {
  const raw = String(props.node?.props?.expression ?? '')
  if (!raw) return ''
  return formulaToDisplay(raw, buildFieldCatalog(formulaFlatForCatalog.value))
})

/** 固定默认值：日期控件沿用 props.picker / displayFormat */
const staticDefaultDatePicker = computed(() => {
  const raw = props.node?.props?.picker
  if (raw != null && String(raw) !== '') {
    return normalizeDatePickerKind(raw)
  }
  return props.node?.type === 'dateRange' ? 'daterange' : 'date'
})
const staticDefaultDateValue = computed<DateModel>(() => {
  const v = props.node?.props?.defaultValue
  if (v == null || v === '') return null
  return v as DateModel
})
function setStaticDefaultDate(v: DateModel) {
  const rangeOrMulti =
    isDateRangeKind(staticDefaultDatePicker.value) ||
    ['dates', 'months', 'years'].includes(String(staticDefaultDatePicker.value))
  if (v == null || v === '' || (Array.isArray(v) && v.length === 0)) {
    setProp('defaultValue', rangeOrMulti ? [] : undefined)
    return
  }
  setProp('defaultValue', v)
}

/** 固定默认值：单行文本 input type / 长度 / 校验 跟 format */
const staticDefaultInputFormat = computed(() =>
  normalizeInputFormat(props.node?.props?.format),
)
const staticDefaultInputType = computed(() =>
  inputTypeForFormat(staticDefaultInputFormat.value),
)
const staticDefaultInputMaxlength = computed(() => {
  const explicit = props.node?.props?.maxlength ?? props.node?.props?.maxLength
  if (explicit != null && explicit !== '') return Number(explicit)
  return defaultMaxlengthForFormat(staticDefaultInputFormat.value)
})
const staticDefaultInputError = computed(() =>
  props.node?.type === 'input'
    ? validateInputByFormat(
        props.node?.props?.defaultValue,
        staticDefaultInputFormat.value,
      )
    : null,
)
function sanitizeStaticDefaultInput(raw: string) {
  return sanitizeInputByFormat(raw, staticDefaultInputFormat.value)
}
function onStaticDefaultInput(raw: string) {
  setProp('defaultValue', sanitizeStaticDefaultInput(raw))
}
const staticDefaultNumberSuffix = computed(() =>
  normalizeNumberFormat(props.node?.props?.format) === 'percent' ? '%' : '',
)
function setStaticDefaultNumber(v: number | null) {
  setProp('defaultValue', v)
}

function openFormulaEditor(
  mode: 'condition' | 'expression',
  target: 'visibility' | 'defaultFormula' | 'defaultFormulaEnd' | 'expression',
  current = '',
) {
  formulaMode.value = mode
  formulaTarget.value = target
  formulaDraft.value = current
  formulaOpen.value = true
}

/** 简单 eq/neq/empty（显示条件）→ 隐藏条件公式；formula 原样 */
function currentVisibilityExpression(): string {
  const rule = props.rules.find(
    (r) => r.kind === 'visibility' && r.target === props.node?.code,
  )
  if (!rule) return ''
  const when = rule.when
  if (when.operator === 'formula') return when.expression
  const lit = (v: unknown) =>
    `"${String(v ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
  /* 简单条件成立则显示 → 取反写成「成立则隐藏」 */
  if (when.operator === 'eq') return `{${when.field}}!=${lit(when.value)}`
  if (when.operator === 'neq') return `{${when.field}}==${lit(when.value)}`
  if (when.operator === 'empty') return `{${when.field}}!=""`
  return ''
}

function openVisibilityFormula() {
  openFormulaEditor('condition', 'visibility', currentVisibilityExpression())
}

function onFormulaConfirm(stored: string) {
  if (formulaTarget.value === 'visibility') {
    if (!stored.trim()) {
      emit('set-visibility', null)
    } else {
      emit('set-visibility', { mode: 'formula', expression: stored })
    }
    return
  }
  if (formulaTarget.value === 'defaultFormula') {
    setProps({
      defaultValueMode: 'formula',
      defaultFormula: stored,
    })
    return
  }
  if (formulaTarget.value === 'defaultFormulaEnd') {
    setProps({
      defaultValueMode: 'formula',
      defaultFormulaEnd: stored,
    })
    return
  }
  setProp('expression', stored)
}

const editors = computed(() => props.plugin?.propEditors ?? ['label'])
const typeTag = computed(() => props.plugin?.shelf?.title || props.node?.type || '')
const isColumn = computed(() => props.node?.type === 'column')
const isTabs = computed(() => props.node?.type === 'tabs')

const columnCount = computed(() =>
  normalizeColumnCount(props.node?.props?.columns),
)
const ratioPresets = computed(() => ratioPresetsOf(columnCount.value))
const currentRatio = computed(
  () => String(props.node?.props?.ratio || '') || ratioPresets.value[0]?.value || '1-1',
)

const tabList = computed(() => normalizeTabs(props.node?.props?.tabs))

const markdownModalOpen = ref(false)
const contentPreview = computed(() => {
  const raw = String(props.node?.props?.content ?? '').trim()
  if (!raw) return '尚未填写说明内容'
  const flat = raw
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '[图片]')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#*_`>~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!flat) return '尚未填写说明内容'
  return flat.length > 72 ? `${flat.slice(0, 72)}…` : flat
})

watch(
  () => props.node?.code,
  () => {
    markdownModalOpen.value = false
  },
)

/**
 * 只发增量 props，由 updateNode 与现有 props 合并。
 * 禁止展开整份 props.node.props 再 emit：同 tick 多次 setProp 会用旧快照互相覆盖
 * （例如彩色开关同时写 colorful + options 时后者把前者冲掉）。
 */
function setProp(key: string, value: unknown) {
  if (!props.node) return
  emit('patch', { props: { [key]: value } })
}

function setProps(partial: Record<string, unknown>) {
  if (!props.node) return
  emit('patch', { props: { ...partial } })
}

/** 开关 active/inactive 字面量：true/false / 数字 / 字符串 */
function parseSwitchLiteral(raw: string): unknown {
  const t = raw.trim()
  if (t === '') return undefined
  if (t === 'true') return true
  if (t === 'false') return false
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t)
  return t
}
function formatSwitchLiteral(v: unknown, fallback: string): string {
  if (v === undefined || v === null) return fallback
  return String(v)
}
function switchActiveValue(): unknown {
  const v = props.node?.props?.activeValue ?? props.node?.props?.checkedValue
  return v === undefined ? true : v
}
function switchInactiveValue(): unknown {
  const v = props.node?.props?.inactiveValue ?? props.node?.props?.uncheckedValue
  return v === undefined ? false : v
}
function onSwitchDefaultChange(on: boolean) {
  setProp('defaultValue', on ? switchActiveValue() : switchInactiveValue())
}

/** 下拉等多选开关：同步 defaultValue 形态 string ↔ string[] */
function onMultipleChange(v: boolean) {
  if (!props.node) return
  if (props.node.type === 'imageUpload') {
    setProp('multiple', v)
    return
  }
  const raw = props.node.props?.defaultValue
  if (v) {
    const arr = Array.isArray(raw)
      ? raw.map(String)
      : raw == null || raw === ''
        ? []
        : [String(raw)]
    setProps({ multiple: true, defaultValue: arr })
    return
  }
  const single = Array.isArray(raw)
    ? raw[0] == null || raw[0] === ''
      ? undefined
      : String(raw[0])
    : raw == null || raw === ''
      ? undefined
      : raw
  setProps({ multiple: false, defaultValue: single })
}

/** 对齐 EP DatePicker：改 type(=picker) 时同步默认 format / 区间默认值 */
function onDatePickerChange(picker: string) {
  if (!props.node) return
  const kind = normalizeDatePickerKind(picker)
  const next: Record<string, unknown> = {
    ...props.node.props,
    picker: kind,
  }
  // 格式选项随类型切换；默认值必须落在新选项内，避免下拉空白/错位
  next.displayFormat = defaultDisplayFormatForPicker(kind)
  const rangeKinds = new Set([
    'daterange',
    'datetimerange',
    'monthrange',
    'yearrange',
    'quarterrange',
  ])
  const multiKinds = new Set(['dates', 'months', 'years'])
  if (rangeKinds.has(kind) || multiKinds.has(kind)) {
    if (!Array.isArray(next.defaultValue)) next.defaultValue = []
  } else if (Array.isArray(next.defaultValue)) {
    next.defaultValue = ''
  }
  emit('patch', { props: next })
}

function setLabel(label: string) {
  emit('patch', { label })
}

const optionRows = computed<OptionRow[]>({
  get() {
    const opts = props.node?.props?.options
    if (!Array.isArray(opts)) return []
    return opts.map((o: { label?: string; value?: unknown; color?: string }) => ({
      label: String(o.label ?? ''),
      value: String(o.value ?? ''),
      color: o.color ? String(o.color) : undefined,
    }))
  },
  set(rows) {
    const same = props.node?.props?.optionsLabelEqualsValue !== false
    setProp(
      'options',
      rows.map((r) => {
        const label = r.label
        const value = same ? label : r.value === '' ? label : r.value
        return {
          label,
          value,
          ...(r.color ? { color: r.color } : {}),
        }
      }),
    )
  },
})

const optionsColorful = computed({
  get: () => Boolean(props.node?.props?.colorful),
  set: (v: boolean) => setProp('colorful', v),
})

const optionsLabelEqualsValue = computed({
  get: () => props.node?.props?.optionsLabelEqualsValue !== false,
  set: (v: boolean) => setProp('optionsLabelEqualsValue', v),
})

const optionsMultiple = computed(
  () =>
    props.node?.type === 'checkbox' ||
    Boolean(props.node?.props?.multiple),
)

const optionsDefaultValue = computed({
  get: () => props.node?.props?.defaultValue,
  set: (v: string | string[] | undefined) => {
    if (optionsMultiple.value) {
      setProp('defaultValue', Array.isArray(v) ? v : v == null ? [] : [v])
    } else {
      setProp('defaultValue', v == null || v === '' ? undefined : v)
    }
  },
})

function clearVisibility() {
  emit('set-visibility', null)
}

function clearDefaultFormula() {
  setProps({ defaultFormula: '' })
}

function clearDefaultFormulaEnd() {
  setProps({ defaultFormulaEnd: '' })
}

function clearExpressionFormula() {
  setProp('expression', '')
}

const datePickerOptions = computed(() => {
  const list =
    props.node?.type === 'dateRange' ? DATE_RANGE_OPTIONS : DATE_SINGLE_OPTIONS
  return list.map((o) => ({ value: o.value, label: o.label }))
})
const isRangeField = computed(
  () =>
    props.node?.type === 'dateRange' ||
    isDateRangeKind(String(props.node?.props?.picker ?? '') as never),
)
/** 当前日期 picker；面板条件展示用 */
const datePickerKind = computed(() => {
  const fallback = props.node?.type === 'dateRange' ? 'daterange' : 'date'
  return normalizeDatePickerKind(props.node?.props?.picker ?? fallback)
})
/**
 * 日格日历才吃 firstDayOfWeek / 禁用过去·未来·周末
 *（月/年/季面板未接 min/max·周末，可见=必须可用 → 先藏）
 */
const dateShowsDayConstraints = computed(() =>
  (
    [
      'date',
      'datetime',
      'week',
      'daterange',
      'datetimerange',
    ] as const
  ).includes(datePickerKind.value as never),
)
/** 内置快捷项非空的类型才展示「快捷选项」开关 */
const dateShowsShortcuts = computed(() =>
  (
    [
      'date',
      'datetime',
      'month',
      'year',
      'week',
      'daterange',
      'datetimerange',
      'monthrange',
      'yearrange',
    ] as const
  ).includes(datePickerKind.value as never),
)
/** 默认当天：周/多选/区间不适用 */
const dateShowsDefaultToday = computed(() => {
  if (isRangeField.value) return false
  const p = datePickerKind.value
  return p !== 'week' && p !== 'dates' && p !== 'months' && p !== 'years'
})
const displayFormatOptions = computed(() => {
  if (
    props.node?.type === 'createdTime' ||
    props.node?.type === 'modifiedTime'
  ) {
    return [
      { value: 'yyyy-MM-dd HH:mm:ss', label: '年-月-日 时:分:秒' },
      { value: 'yyyy-MM-dd HH:mm', label: '年-月-日 时:分' },
      { value: 'yyyy-MM-dd', label: '年-月-日' },
    ]
  }
  const fallback =
    props.node?.type === 'dateRange' ? 'daterange' : 'date'
  const p = normalizeDatePickerKind(props.node?.props?.picker ?? fallback)
  return displayFormatOptionsForPicker(p)
})

/** 当前显示格式：若不在选项内（历史脏数据），回落到该类型默认值，避免下拉空白 */
const displayFormatModel = computed(() => {
  const opts = displayFormatOptions.value
  const raw = String(
    props.node?.props?.displayFormat ?? opts[0]?.value ?? 'yyyy-MM-dd',
  )
  if (opts.some((o) => o.value === raw)) return raw
  return opts[0]?.value ?? 'yyyy-MM-dd'
})

const seqSegments = computed(() =>
  normalizeSeqSegments(props.node?.props?.segments, {
    dateFormat: props.node?.props?.dateFormat,
    digits: props.node?.props?.digits,
    resetBy: props.node?.props?.resetBy,
    prefix: props.node?.props?.prefix,
  }),
)

const seqFieldOptions = computed(() =>
  (props.fieldCandidates ?? [])
    .filter(
      (f) =>
        f.code !== props.node?.code && SEQ_FIELD_TYPES.has(String(f.type)),
    )
    .map((f) => ({
      value: f.code,
      label: String(f.label || f.code),
    })),
)

const seqFieldLabels = computed(() => {
  const map: Record<string, string> = {}
  for (const o of seqFieldOptions.value) map[o.value] = o.label
  return map
})

function onSeqFormatConfirm(segments: SeqSegment[]) {
  // 写入 segments，并清掉旧扁平字段避免双源
  setProps({
    segments,
    dateFormat: undefined,
    digits: undefined,
    resetBy: undefined,
    prefix: undefined,
  })
}

const cfg = computed(() => props.formConfig ?? {})
const DATA_TITLE_NONE = '__none__'
const dataTitleOptions = computed(() => [
  { value: DATA_TITLE_NONE, label: '不设置' },
  ...(props.dataTitleCandidates ?? props.fieldCandidates ?? []).map((f) => ({
    value: f.code,
    label: String(f.label || f.code),
  })),
])
const capacity = computed(() => {
  const used = props.fieldCount ?? 0
  const max = 200
  return { used, max, percent: Math.min(100, Math.round((used / max) * 100)) }
})

function patchCfg(key: keyof FormConfig, value: unknown) {
  emit('patch-config', { [key]: value } as Partial<FormConfig>)
}

function renameTab(index: number, label: string) {
  emit(
    'set-tabs-list',
    tabList.value.map((tab, i) => (i === index ? { ...tab, label } : tab)),
  )
}

function removeTab(index: number) {
  if (tabList.value.length <= 1) return
  emit(
    'set-tabs-list',
    tabList.value.filter((_, i) => i !== index),
  )
}

function moveTab(index: number, delta: number) {
  const next = index + delta
  if (next < 0 || next >= tabList.value.length) return
  const list = [...tabList.value]
  const tmp = list[index]!
  list[index] = list[next]!
  list[next] = tmp
  emit('set-tabs-list', list)
}
</script>

<template>
  <div class="inspector-skin">
    <!-- 表单属性：未选中控件时默认落这里 -->
    <div v-if="pane === 'form'" class="inspector-skin__body">
      <p class="inspector-skin__section">基本信息</p>
      <div class="inspector-skin__row">
        <SdLabel class="inspector-skin__label">表单编码</SdLabel>
        <SdTextControl size="sm" :model-value="formCode ?? ''" disabled />
      </div>
      <div class="inspector-skin__row">
        <SdLabel class="inspector-skin__label">表单名称</SdLabel>
        <SdTextControl
          size="sm"
          :model-value="formTitle ?? ''"
          @update:model-value="emit('set-title-live', $event)"
          @change="emit('set-title', $event)"
        />
      </div>
      <div class="inspector-skin__row">
        <SdLabel class="inspector-skin__label">表单描述</SdLabel>
        <SdTextControl
          size="sm"
          :model-value="cfg.description ?? ''"
          placeholder="可选说明"
          @change="patchCfg('description', $event)"
        />
      </div>
      <div class="inspector-skin__row">
        <SdLabel
          class="inspector-skin__label"
          tip="用作列表/详情的数据标题；删除该控件时会额外提示"
        >
          数据标题
        </SdLabel>
        <SdSelectControl
          size="sm"
          :model-value="dataTitleField || DATA_TITLE_NONE"
          :options="dataTitleOptions"
          @update:model-value="
            emit(
              'set-data-title-field',
              $event === DATA_TITLE_NONE || $event === ''
                ? undefined
                : String($event),
            )
          "
        />
      </div>

      <p class="inspector-skin__section">布局与样式</p>
      <div class="inspector-skin__row">
        <SdLabel class="inspector-skin__label">标签位置</SdLabel>
        <SdSelectControl
          size="sm"
          :model-value="cfg.labelPosition ?? 'top'"
          @update:model-value="patchCfg('labelPosition', $event as FormLabelPosition)"
          :options="[
            { value: 'top', label: '上方' },
            { value: 'left', label: '左侧' },
            { value: 'right', label: '右侧' }
          ]"
        />
      </div>
      <div class="inspector-skin__row">
        <SdLabel class="inspector-skin__label">控件尺寸</SdLabel>
        <SdSelectControl
          size="sm"
          :model-value="cfg.size ?? 'medium'"
          @update:model-value="patchCfg('size', $event as FormSize)"
          :options="[
            { value: 'small', label: '小' },
            { value: 'medium', label: '中' },
            { value: 'large', label: '大' }
          ]"
        />
      </div>
      <div class="inspector-skin__row">
        <SdLabel class="inspector-skin__label">标签宽度（px）</SdLabel>
        <SdTextControl
          size="sm"
          type="number"
          :model-value="cfg.labelWidth ?? 100"
          @change="patchCfg('labelWidth', Number($event) || 100)"
        />
      </div>
      <div class="inspector-skin__row">
        <SdLabel class="inspector-skin__label">纸面内边距（px）</SdLabel>
        <SdTextControl
          size="sm"
          type="number"
          :model-value="cfg.padding ?? 12"
          @change="patchCfg('padding', Number($event) || 12)"
        />
      </div>
      <div class="inspector-skin__row">
        <SdLabel class="inspector-skin__label">行间距（px）</SdLabel>
        <SdTextControl
          size="sm"
          type="number"
          :model-value="cfg.rowGap ?? 4"
          @change="patchCfg('rowGap', Number($event) || 0)"
        />
      </div>

      <p class="inspector-skin__section">容量</p>
      <div class="inspector-skin__row">
        <div class="sd-cap">
          <div class="sd-cap__bar">
            <i :style="{ width: `${capacity.percent}%` }" />
          </div>
          <span>{{ capacity.used }} / {{ capacity.max }}（{{ capacity.percent }}%）</span>
        </div>
      </div>
    </div>

    <!-- 控件属性 -->
    <div v-else class="inspector-skin__body">
      <p v-if="!node" class="inspector-skin__hint">
        点选画布上的控件，或切换到「表单属性」。
      </p>
      <template v-else>
        <p class="inspector-skin__section">基础</p>
        <div class="inspector-skin__row">
          <SdLabel
            class="inspector-skin__label"
            tip="系统生成的唯一标识，用于规则、可见性与接口映射，设计期不可改"
          >
            控件编码
          </SdLabel>
          <SdTextControl size="sm" :model-value="node.code" disabled />
        </div>
        <!-- 通用：名称 / 副标题 / 悬浮提示 -->
        <div v-if="editors.includes('label')" class="inspector-skin__row">
          <SdLabel class="inspector-skin__label">
            控件名称
            <span v-if="typeTag" class="inspector-skin__type-tag">{{ typeTag }}</span>
          </SdLabel>
          <SdTextControl
            size="sm"
            :model-value="node.label ?? ''"
            @update:model-value="setLabel"
          />
        </div>
        <div v-if="editors.includes('subtitle')" class="inspector-skin__row">
          <SdLabel
            class="inspector-skin__label"
            tip="显示在控件名称下方的辅助说明"
          >
            副标题
          </SdLabel>
          <SdTextControl
            size="sm"
            :model-value="String(node.props?.subtitle ?? '')"
            placeholder="显示在标题下方"
            @update:model-value="setProp('subtitle', $event || undefined)"
          />
        </div>
        <div v-if="editors.includes('tooltip')" class="inspector-skin__row">
          <SdLabel
            class="inspector-skin__label"
            tip="鼠标悬停在画布标题旁 ⓘ 时显示的说明文案"
          >
            悬浮提示
          </SdLabel>
          <SdTextControl
            size="sm"
            multiline
            :rows="3"
            :model-value="String(node.props?.tooltip ?? '')"
            placeholder="鼠标悬停在标题旁 ⓘ 时显示"
            @update:model-value="setProp('tooltip', $event || undefined)"
          />
        </div>

        <!-- 多列布局：列数 + 占比（对标 ColumnLayoutBasicPanel） -->
        <template v-if="isColumn">
          <div class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">布局</SdLabel>
            <div class="inspector-skin__layout-tabs">
              <button
                v-for="count in [2, 3, 4]"
                :key="count"
                type="button"
                :class="{ 'is-on': columnCount === count }"
                @click="emit('set-column-count', count)"
              >
                {{ count === 2 ? '两列' : count === 3 ? '三列' : '四列' }}
              </button>
            </div>
          </div>
          <div class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">占比</SdLabel>
            <div class="inspector-skin__ratio-list">
              <button
                v-for="preset in ratioPresets"
                :key="preset.value"
                type="button"
                class="inspector-skin__ratio-item"
                :class="{ 'is-on': currentRatio === preset.value }"
                @click="emit('set-column-ratio', preset.value)"
              >
                <span
                  v-for="(flex, index) in preset.flex"
                  :key="index"
                  class="inspector-skin__ratio-block"
                  :style="{ flex }"
                >{{ preset.label[index] }}</span>
              </button>
            </div>
          </div>
        </template>

        <!-- 页签：编辑页签列表（对标 TabsBasicPanel） -->
        <template v-else-if="isTabs">
          <div class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">页签</SdLabel>
            <div class="inspector-skin__tab-editor">
              <div
                v-for="(tab, index) in tabList"
                :key="tab.key"
                class="inspector-skin__tab-row"
              >
                <SdTextControl
                  size="sm"
                  :model-value="tab.label"
                  placeholder="页签名称"
                  @change="renameTab(index, $event)"
                />
                <button
                  type="button"
                  class="inspector-skin__tab-btn"
                  title="上移"
                  :disabled="index === 0"
                  @click="moveTab(index, -1)"
                >↑</button>
                <button
                  type="button"
                  class="inspector-skin__tab-btn"
                  title="下移"
                  :disabled="index === tabList.length - 1"
                  @click="moveTab(index, 1)"
                >↓</button>
                <button
                  type="button"
                  class="inspector-skin__tab-btn is-danger"
                  title="删除页签"
                  :disabled="tabList.length <= 1"
                  @click="removeTab(index)"
                >×</button>
              </div>
              <button
                type="button"
                class="inspector-skin__tab-add"
                @click="emit('add-tab-item')"
              >+ 添加页签</button>
            </div>
          </div>
        </template>

        <!-- 普通字段属性 -->
        <template v-else>
          <div
            v-if="
              editors.includes('required') ||
              editors.includes('readonly') ||
              editors.includes('disabled') ||
              editors.includes('clearable') ||
              editors.includes('showPassword') ||
              editors.includes('showWordLimit') ||
              editors.includes('scanInput') ||
              editors.includes('scanEditable') ||
              editors.includes('aiVoice') ||
              editors.includes('filterable') ||
              editors.includes('remote') ||
              editors.includes('multiple') ||
              editors.includes('collapseTags') ||
              editors.includes('allowCreate') ||
              editors.includes('showAllLevels') ||
              editors.includes('checkStrictly') ||
              editors.includes('allowHalf') ||
              editors.includes('showScore') ||
              editors.includes('searchable') ||
              editors.includes('uploadImage')
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">行为</SdLabel>
            <div class="inspector-skin__checks">
              <SdCheckbox
                v-if="editors.includes('required')"
                :model-value="Boolean(node.props?.required)"
                label="必填"
                @update:model-value="setProp('required', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('readonly')"
                :model-value="Boolean(node.props?.readonly)"
                label="只读"
                @update:model-value="setProp('readonly', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('disabled')"
                :model-value="Boolean(node.props?.disabled)"
                label="禁用"
                @update:model-value="setProp('disabled', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('clearable')"
                :model-value="node.props?.clearable !== false"
                label="可清除"
                @update:model-value="setProp('clearable', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('uploadImage')"
                :model-value="node.props?.uploadImage !== false"
                label="允许插图"
                @update:model-value="setProp('uploadImage', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('allowHalf')"
                :model-value="Boolean(node.props?.allowHalf)"
                label="允许半星"
                @update:model-value="setProp('allowHalf', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('showScore')"
                :model-value="Boolean(node.props?.showScore)"
                label="显示分数"
                @update:model-value="setProp('showScore', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('searchable')"
                :model-value="node.props?.searchable !== false"
                label="可搜索"
                @update:model-value="setProp('searchable', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('showPassword')"
                :model-value="Boolean(node.props?.showPassword)"
                label="密码显隐"
                @update:model-value="setProp('showPassword', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('showWordLimit')"
                :model-value="Boolean(node.props?.showWordLimit)"
                label="字数统计"
                @update:model-value="setProp('showWordLimit', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('scanInput')"
                :model-value="Boolean(node.props?.scanInput)"
                label="允许扫码"
                @update:model-value="setProp('scanInput', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('scanEditable')"
                :model-value="node.props?.scanEditable !== false"
                label="可改扫码结果"
                @update:model-value="setProp('scanEditable', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('aiVoice')"
                :model-value="Boolean(node.props?.aiVoice)"
                label="AI 语音"
                @update:model-value="setProp('aiVoice', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('filterable')"
                :model-value="
                  node.type === 'address'
                    ? node.props?.filterable !== false
                    : Boolean(node.props?.filterable) ||
                      Boolean(node.props?.remote)
                "
                label="可搜索"
                @update:model-value="setProp('filterable', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('remote')"
                :model-value="Boolean(node.props?.remote)"
                label="远程搜索"
                @update:model-value="
                  setProps({
                    remote: $event,
                    filterable: $event ? true : node.props?.filterable,
                  })
                "
              />
              <SdCheckbox
                v-if="editors.includes('multiple')"
                :model-value="Boolean(node.props?.multiple)"
                :label="node.type === 'imageUpload' ? '上传多张' : '多选'"
                @update:model-value="onMultipleChange"
              />
              <SdCheckbox
                v-if="editors.includes('collapseTags')"
                :model-value="Boolean(node.props?.collapseTags)"
                label="折叠标签"
                @update:model-value="setProp('collapseTags', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('allowCreate')"
                :model-value="Boolean(node.props?.allowCreate)"
                label="允许创建"
                @update:model-value="setProp('allowCreate', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('showAllLevels')"
                :model-value="node.props?.showAllLevels !== false"
                label="显示完整路径"
                @update:model-value="setProp('showAllLevels', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('checkStrictly')"
                :model-value="Boolean(node.props?.checkStrictly)"
                label="任一级可选"
                @update:model-value="setProp('checkStrictly', $event)"
              />
            </div>
          </div>
          <div v-if="editors.includes('placeholder')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">输入框提示</SdLabel>
            <SdTextControl
              size="sm"
              :model-value="String(node.props?.placeholder ?? '')"
              placeholder="请输入"
              @update:model-value="setProp('placeholder', $event)"
            />
          </div>
          <div v-if="editors.includes('format')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">格式</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="
                String(
                  node.props?.format ??
                    (node.type === 'number' ? 'number' : 'text'),
                )
              "
              @update:model-value="setProp('format', $event)"
              :options="
                node.type === 'number' ? numberFormatOptions : inputFormatOptions
              "
            />
          </div>
          <div
            v-if="editors.includes('maxlength') || editors.includes('minlength')"
            class="inspector-skin__row"
          >
            <SdLabel
              class="inspector-skin__label"
              :tip="
                node.type === 'input'
                  ? '单行默认 255，最大不超过库列 500；录入超长会截断并校验，避免落库丢失'
                  : node.type === 'textarea'
                    ? '多行默认 2000，最大 10000；录入超长会截断并校验，避免内容丢失'
                    : undefined
              "
            >字数限制</SdLabel>
            <div class="inspector-skin__actions">
              <SdTextControl
                v-if="editors.includes('minlength')"
                size="sm"
                type="number"
                placeholder="最小"
                :model-value="node.props?.minlength ?? node.props?.minLength ?? ''"
                @update:model-value="
                  setProp('minlength', $event === '' ? undefined : Number($event))
                "
              />
              <SdTextControl
                v-if="editors.includes('maxlength')"
                size="sm"
                type="number"
                :placeholder="
                  node.type === 'input'
                    ? '最大(默认255)'
                    : node.type === 'textarea'
                      ? '最大(默认2000)'
                      : '最大'
                "
                :model-value="
                  node.props?.maxlength ??
                  node.props?.maxLength ??
                  (node.type === 'input'
                    ? 255
                    : node.type === 'textarea'
                      ? 2000
                      : '')
                "
                @update:model-value="
                  setProp(
                    'maxlength',
                    node.type === 'input'
                      ? Math.max(1, Math.min(500, Number($event) || 255))
                      : node.type === 'textarea'
                        ? Math.max(1, Math.min(10000, Number($event) || 2000))
                        : $event === ''
                          ? undefined
                          : Number($event),
                  )
                "
              />
            </div>
          </div>
          <div
            v-if="editors.includes('prefixIcon') || editors.includes('suffixIcon')"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">框内图标</SdLabel>
            <div class="inspector-skin__actions inspector-skin__affix-icons">
              <div
                v-if="editors.includes('prefixIcon')"
                class="inspector-skin__affix-icon"
              >
                <span class="inspector-skin__affix-tag">前</span>
                <SdIconSelectPrimitive
                  size="sm"
                  placeholder="无"
                  :model-value="String(node.props?.prefixIcon ?? '')"
                  @update:model-value="
                    setProp(
                      'prefixIcon',
                      $event === '' ? undefined : $event,
                    )
                  "
                />
              </div>
              <div
                v-if="editors.includes('suffixIcon')"
                class="inspector-skin__affix-icon"
              >
                <span class="inspector-skin__affix-tag">后</span>
                <SdIconSelectPrimitive
                  size="sm"
                  placeholder="无"
                  :model-value="String(node.props?.suffixIcon ?? '')"
                  @update:model-value="
                    setProp(
                      'suffixIcon',
                      $event === '' ? undefined : $event,
                    )
                  "
                />
              </div>
            </div>
          </div>
          <div
            v-if="
              node.type !== 'seqNo' &&
              (editors.includes('prefix') || editors.includes('suffix'))
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">框内文案</SdLabel>
            <div class="inspector-skin__actions">
              <SdTextControl
                v-if="editors.includes('prefix')"
                size="sm"
                placeholder="前缀"
                :model-value="String(node.props?.prefix ?? '')"
                @update:model-value="
                  setProp('prefix', $event === '' ? undefined : $event)
                "
              />
              <SdTextControl
                v-if="editors.includes('suffix')"
                size="sm"
                placeholder="后缀"
                :model-value="String(node.props?.suffix ?? '')"
                @update:model-value="
                  setProp('suffix', $event === '' ? undefined : $event)
                "
              />
            </div>
          </div>
          <template v-if="node.type === 'seqNo' && editors.includes('seqFormat')">
            <div class="inspector-skin__row">
              <SdLabel class="inspector-skin__label">流水号规则</SdLabel>
              <SdButton size="sm" @click="seqFormatOpen = true"
                >设置格式</SdButton
              >
            </div>
            <div class="inspector-skin__row">
              <SdSeqPreview
                :segments="seqSegments"
                :field-labels="seqFieldLabels"
              />
            </div>
            <SeqFormatModal
              v-model:open="seqFormatOpen"
              :segments="node.props?.segments"
              :legacy="{
                dateFormat: node.props?.dateFormat,
                digits: node.props?.digits,
                resetBy: node.props?.resetBy,
                prefix: node.props?.prefix,
              }"
              :field-options="seqFieldOptions"
              @confirm="onSeqFormatConfirm"
            />
          </template>
          <div
            v-if="editors.includes('prepend') || editors.includes('append')"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">组合框</SdLabel>
            <div class="inspector-skin__actions">
              <SdTextControl
                v-if="editors.includes('prepend')"
                size="sm"
                placeholder="前置 prepend"
                :model-value="String(node.props?.prepend ?? '')"
                @update:model-value="
                  setProp('prepend', $event === '' ? undefined : $event)
                "
              />
              <SdTextControl
                v-if="editors.includes('append')"
                size="sm"
                placeholder="后置 append"
                :model-value="String(node.props?.append ?? '')"
                @update:model-value="
                  setProp('append', $event === '' ? undefined : $event)
                "
              />
            </div>
          </div>
          <div v-if="editors.includes('rows')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">可见行数</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              :model-value="node.props?.rows ?? 3"
              @update:model-value="
                setProp('rows', Math.max(2, Number($event) || 3))
              "
            />
          </div>
          <div
            v-if="editors.includes('autosize')"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">自适应高度</SdLabel>
            <div class="inspector-skin__checks">
              <SdCheckbox
                :model-value="Boolean(node.props?.autosize)"
                label="随内容增高"
                @update:model-value="setProp('autosize', $event || undefined)"
              />
            </div>
          </div>
          <div
            v-if="editors.includes('minRows') && node.props?.autosize"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">最少行数</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              :model-value="node.props?.minRows ?? node.props?.rows ?? 3"
              @update:model-value="
                setProp('minRows', Math.max(1, Number($event) || 1))
              "
            />
          </div>
          <div
            v-if="editors.includes('maxRows') && node.props?.autosize"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">最多行数</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              :model-value="node.props?.maxRows ?? ''"
              placeholder="不限"
              @update:model-value="
                setProp(
                  'maxRows',
                  $event === '' || $event == null
                    ? undefined
                    : Math.max(1, Number($event) || 1),
                )
              "
            />
          </div>
          <div v-if="editors.includes('resize')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">拖拽缩放</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="String(node.props?.resize ?? 'vertical')"
              :options="[
                { value: 'vertical', label: '纵向' },
                { value: 'horizontal', label: '横向' },
                { value: 'both', label: '双向' },
                { value: 'none', label: '禁止' },
              ]"
              @update:model-value="setProp('resize', $event)"
            />
          </div>
          <div v-if="editors.includes('picker')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">类型</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="
                String(
                  node.props?.picker ??
                    (node.type === 'dateRange' ? 'daterange' : 'date'),
                )
              "
              :options="datePickerOptions"
              @update:model-value="onDatePickerChange"
            />
          </div>
          <div
            v-if="editors.includes('displayFormat')"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">显示格式</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="displayFormatModel"
              :options="displayFormatOptions"
              @update:model-value="setProp('displayFormat', $event)"
            />
          </div>
          <div
            v-if="
              editors.includes('firstDayOfWeek') && dateShowsDayConstraints
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">周起始日</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="String(node.props?.firstDayOfWeek ?? 1)"
              :options="[
                { value: '1', label: '周一' },
                { value: '0', label: '周日' },
                { value: '2', label: '周二' },
                { value: '3', label: '周三' },
                { value: '4', label: '周四' },
                { value: '5', label: '周五' },
                { value: '6', label: '周六' },
              ]"
              @update:model-value="setProp('firstDayOfWeek', Number($event))"
            />
          </div>
          <div
            v-if="
              editors.includes('defaultToday') && dateShowsDefaultToday
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">默认当天</SdLabel>
            <div class="inspector-skin__checks">
              <SdCheckbox
                :model-value="Boolean(node.props?.defaultToday)"
                label="空值时用今天"
                @update:model-value="setProp('defaultToday', $event)"
              />
            </div>
          </div>
          <div
            v-if="
              (editors.includes('shortcuts') && dateShowsShortcuts) ||
              (editors.includes('disablePast') && dateShowsDayConstraints) ||
              (editors.includes('disableFuture') &&
                dateShowsDayConstraints) ||
              (editors.includes('disableWeekends') &&
                dateShowsDayConstraints) ||
              (editors.includes('unlinkPanels') && isRangeField)
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">日期约束</SdLabel>
            <div class="inspector-skin__checks">
              <SdCheckbox
                v-if="editors.includes('shortcuts') && dateShowsShortcuts"
                :model-value="Boolean(node.props?.shortcuts)"
                label="快捷选项"
                @update:model-value="setProp('shortcuts', $event)"
              />
              <SdCheckbox
                v-if="
                  editors.includes('disablePast') && dateShowsDayConstraints
                "
                :model-value="Boolean(node.props?.disablePast)"
                label="禁用过去"
                @update:model-value="setProp('disablePast', $event)"
              />
              <SdCheckbox
                v-if="
                  editors.includes('disableFuture') && dateShowsDayConstraints
                "
                :model-value="Boolean(node.props?.disableFuture)"
                label="禁用未来"
                @update:model-value="setProp('disableFuture', $event)"
              />
              <SdCheckbox
                v-if="
                  editors.includes('disableWeekends') &&
                  dateShowsDayConstraints
                "
                :model-value="Boolean(node.props?.disableWeekends)"
                label="禁用周末"
                @update:model-value="setProp('disableWeekends', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('unlinkPanels') && isRangeField"
                :model-value="node.props?.unlinkPanels !== false"
                label="面板独立翻页"
                @update:model-value="setProp('unlinkPanels', $event)"
              />
            </div>
          </div>
          <div
            v-if="
              isRangeField &&
              (editors.includes('startPlaceholder') ||
                editors.includes('endPlaceholder'))
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">区间占位</SdLabel>
            <div class="inspector-skin__actions">
              <SdTextControl
                v-if="editors.includes('startPlaceholder')"
                size="sm"
                placeholder="开始"
                :model-value="String(node.props?.startPlaceholder ?? '')"
                @update:model-value="setProp('startPlaceholder', $event)"
              />
              <SdTextControl
                v-if="editors.includes('endPlaceholder')"
                size="sm"
                placeholder="结束"
                :model-value="String(node.props?.endPlaceholder ?? '')"
                @update:model-value="setProp('endPlaceholder', $event)"
              />
            </div>
          </div>
          <div
            v-if="editors.includes('rangeSeparator') && isRangeField"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">区间分隔符</SdLabel>
            <SdTextControl
              size="sm"
              :model-value="String(node.props?.rangeSeparator ?? '至')"
              @update:model-value="setProp('rangeSeparator', $event)"
            />
          </div>
          <div v-if="editors.includes('separator')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">路径分隔符</SdLabel>
            <SdTextControl
              size="sm"
              :model-value="String(node.props?.separator ?? ' / ')"
              @update:model-value="setProp('separator', $event)"
            />
          </div>
          <div v-if="editors.includes('controlsPosition')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">步进位置</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="
                node.props?.controlsPosition === '' ||
                node.props?.controlsPosition === 'both'
                  ? 'both'
                  : String(node.props?.controlsPosition ?? 'right')
              "
              :options="[
                { value: 'right', label: '右侧' },
                { value: 'both', label: '两侧' },
              ]"
              @update:model-value="
                setProp(
                  'controlsPosition',
                  $event === 'both' ? '' : $event,
                )
              "
            />
          </div>
          <div v-if="editors.includes('direction')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">排列方向</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="String(node.props?.direction ?? 'horizontal')"
              :options="[
                { value: 'horizontal', label: '水平' },
                { value: 'vertical', label: '垂直' },
              ]"
              @update:model-value="setProp('direction', $event)"
            />
          </div>
          <div v-if="editors.includes('optionStyle')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">选项样式</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="String(node.props?.optionStyle ?? 'default')"
              :options="[
                { value: 'default', label: '默认圆点' },
                { value: 'button', label: '按钮组' },
                { value: 'border', label: '描边块' },
              ]"
              @update:model-value="setProp('optionStyle', $event)"
            />
          </div>
          <div
            v-if="
              editors.includes('maxCount') &&
              (node.type !== 'imageUpload' || Boolean(node.props?.multiple))
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">最大数量</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              :model-value="node.props?.maxCount ?? 9"
              @update:model-value="
                setProp('maxCount', Math.max(1, Number($event) || 9))
              "
            />
          </div>
          <div v-if="editors.includes('accept')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">文件类型</SdLabel>
            <SdTextControl
              size="sm"
              placeholder=".pdf,.doc,.xlsx"
              :model-value="String(node.props?.acceptTypes ?? node.props?.accept ?? '')"
              @update:model-value="
                setProp('acceptTypes', $event === '' ? undefined : $event)
              "
            />
          </div>
          <div v-if="editors.includes('showDetail')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">详细地址</SdLabel>
            <SdCheckbox
              :model-value="node.props?.showDetail !== false"
              label="显示详细地址"
              @update:model-value="setProp('showDetail', $event)"
            />
          </div>
          <div v-if="editors.includes('level')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">地址格式</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="String(node.props?.level ?? 3)"
              :options="[
                { value: '1', label: '省' },
                { value: '2', label: '省/市' },
                { value: '3', label: '省/市/县' },
                { value: '4', label: '省/市/县/街道' },
              ]"
              @update:model-value="setProp('level', Number($event) || 3)"
            />
          </div>
          <div v-if="editors.includes('maxSize')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">单文件上限(MB)</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              :model-value="
                node.props?.maxSize ??
                (node.type === 'imageUpload' ? 20 : 10)
              "
              @update:model-value="
                setProp('maxSize', Math.max(1, Number($event) || 1))
              "
            />
          </div>
          <div v-if="editors.includes('enableCamera')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">拍照</SdLabel>
            <SdCheckbox
              :model-value="Boolean(node.props?.enableCamera)"
              label="允许拍照"
              @update:model-value="setProp('enableCamera', $event)"
            />
          </div>
          <div
            v-if="editors.includes('drag') || editors.includes('autoUpload')"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">上传行为</SdLabel>
            <div class="inspector-skin__checks">
              <SdCheckbox
                v-if="editors.includes('drag')"
                :model-value="node.props?.drag !== false"
                label="拖放上传"
                @update:model-value="setProp('drag', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('autoUpload')"
                :model-value="node.props?.autoUpload !== false"
                label="自动上传"
                @update:model-value="setProp('autoUpload', $event)"
              />
            </div>
          </div>
          <div
            v-if="
              editors.includes('checkedText') || editors.includes('uncheckedText')
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">开关文案</SdLabel>
            <div class="inspector-skin__actions">
              <SdTextControl
                v-if="editors.includes('checkedText')"
                size="sm"
                placeholder="开启"
                :model-value="String(node.props?.checkedText ?? '是')"
                @update:model-value="setProp('checkedText', $event)"
              />
              <SdTextControl
                v-if="editors.includes('uncheckedText')"
                size="sm"
                placeholder="关闭"
                :model-value="String(node.props?.uncheckedText ?? '否')"
                @update:model-value="setProp('uncheckedText', $event)"
              />
            </div>
          </div>
          <div
            v-if="editors.includes('inlinePrompt')"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">双文案</SdLabel>
            <SdCheckbox
              :model-value="Boolean(node.props?.inlinePrompt)"
              label="同时显示开/关文案"
              @update:model-value="setProp('inlinePrompt', $event)"
            />
          </div>
          <div
            v-if="editors.includes('columnSummary')"
            class="inspector-skin__row"
          >
            <SdLabel
              class="inspector-skin__label"
              tip="子表预览页脚对该列全部行聚合"
            >列汇总</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="String(node.props?.columnSummary ?? 'none')"
              :options="COLUMN_SUMMARY_OPTIONS"
              @update:model-value="setProp('columnSummary', $event)"
            />
          </div>
          <div v-if="editors.includes('expression')" class="inspector-skin__row">
            <SdLabel
              class="inspector-skin__label"
              tip="如 SUM({D码.F码}) 或 {price}*{qty}"
            >计算公式</SdLabel>
            <div class="inspector-skin__formula inspector-skin__formula--input">
              <button
                type="button"
                class="inspector-skin__formula-preview"
                :class="{ 'is-empty': !expressionFormulaPreview }"
                @click="
                  openFormulaEditor(
                    'expression',
                    'expression',
                    String(node.props?.expression ?? ''),
                  )
                "
              >
                {{ expressionFormulaPreview || '点击设置计算公式' }}
              </button>
              <button
                v-if="expressionFormulaPreview"
                type="button"
                class="inspector-skin__formula-clear"
                title="清除计算公式"
                aria-label="清除计算公式"
                @click.stop="clearExpressionFormula"
              >
                <SdIcon name="circleX" :size="14" />
              </button>
            </div>
          </div>
          <div v-if="editors.includes('dictType')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">字典类型</SdLabel>
            <SdTextControl
              size="sm"
              placeholder="leave_type"
              :model-value="String(node.props?.dictType ?? '')"
              @update:model-value="setProp('dictType', $event)"
            />
          </div>
          <div v-if="editors.includes('height')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">编辑器高度</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              :model-value="Number(node.props?.height ?? 220)"
              @update:model-value="
                setProp(
                  'height',
                  Math.max(80, Math.min(800, Number($event) || 220)),
                )
              "
            />
          </div>
          <div v-if="editors.includes('sourceKey')" class="inspector-skin__row">
            <SdLabel
              class="inspector-skin__label"
              tip="宿主按此标识查询关联数据源"
            >数据源</SdLabel>
            <SdTextControl
              size="sm"
              placeholder="如 leave_request"
              :model-value="String(node.props?.sourceKey ?? '')"
              @update:model-value="setProp('sourceKey', $event)"
            />
          </div>
          <div
            v-if="editors.includes('displayField')"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">显示字段</SdLabel>
            <SdTextControl
              size="sm"
              placeholder="label"
              :model-value="String(node.props?.displayField ?? 'label')"
              @update:model-value="setProp('displayField', $event)"
            />
          </div>
          <div
            v-if="editors.includes('relatedFillMap')"
            class="inspector-skin__row"
          >
            <div class="inspector-skin__label-row">
              <SdLabel class="inspector-skin__label">关联回填</SdLabel>
              <span class="inspector-skin__label-explain"
                >选记录后写入目标控件</span
              >
            </div>
            <div class="inspector-skin__org-fill">
              <div
                v-for="(row, idx) in relatedFillRows"
                :key="idx"
                class="inspector-skin__org-fill-row"
              >
                <SdTextControl
                  size="sm"
                  class="inspector-skin__org-fill-select"
                  placeholder="源属性"
                  :model-value="row.from"
                  @update:model-value="
                    updateRelatedFillRow(idx, { from: String($event ?? '') })
                  "
                />
                <span class="inspector-skin__org-fill-mid">→</span>
                <SdSelectControl
                  size="sm"
                  class="inspector-skin__org-fill-select"
                  :model-value="row.to"
                  :options="collectRelatedFillTargets()"
                  @update:model-value="
                    updateRelatedFillRow(idx, { to: String($event ?? '') })
                  "
                />
                <button
                  type="button"
                  class="inspector-skin__formula-clear"
                  style="position: static; transform: none"
                  title="删除"
                  @click="removeRelatedFillRow(idx)"
                >
                  <SdIcon name="circleX" :size="14" />
                </button>
              </div>
              <SdButton type="button" variant="outline" size="sm" @click="addRelatedFillRow">
                + 添加回填
              </SdButton>
            </div>
          </div>
          <div v-if="editors.includes('systemKey')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">系统键</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="String(node.props?.systemKey ?? 'createdTime')"
              :options="[
                { value: 'createdTime', label: '创建时间' },
                { value: 'modifiedTime', label: '修改时间' },
                { value: 'createdBy', label: '创建人' },
                { value: 'ownerDept', label: '所属部门' },
                { value: 'seqNo', label: '流水号' },
              ]"
              @update:model-value="setProp('systemKey', $event)"
            />
          </div>
          <div
            v-if="editors.includes('currencySymbol')"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">货币符号</SdLabel>
            <SdTextControl
              size="sm"
              placeholder="¥"
              :model-value="String(node.props?.currencySymbol ?? '¥')"
              @update:model-value="setProp('currencySymbol', $event)"
            />
          </div>
          <div
            v-if="
              editors.includes('activeValue') || editors.includes('inactiveValue')
            "
            class="inspector-skin__row"
          >
            <SdLabel
              class="inspector-skin__label"
              tip="可填 true/false、数字或字符串；与表单值对齐 Element Plus active-value"
            >开关取值</SdLabel>
            <div class="inspector-skin__actions">
              <SdTextControl
                v-if="editors.includes('activeValue')"
                size="sm"
                placeholder="开启值 true"
                :model-value="
                  formatSwitchLiteral(
                    node.props?.activeValue ?? node.props?.checkedValue,
                    'true',
                  )
                "
                @update:model-value="
                  setProp(
                    'activeValue',
                    parseSwitchLiteral(String($event ?? '')) ?? true,
                  )
                "
              />
              <SdTextControl
                v-if="editors.includes('inactiveValue')"
                size="sm"
                placeholder="关闭值 false"
                :model-value="
                  formatSwitchLiteral(
                    node.props?.inactiveValue ?? node.props?.uncheckedValue,
                    'false',
                  )
                "
                @update:model-value="
                  setProp(
                    'inactiveValue',
                    parseSwitchLiteral(String($event ?? '')) ?? false,
                  )
                "
              />
            </div>
          </div>
          <div v-if="editors.includes('content')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">说明内容</SdLabel>
            <div class="inspector-skin__md">
              <p class="inspector-skin__md-preview">{{ contentPreview }}</p>
              <SdButton
                type="button"
                variant="outline"
                size="sm"
                @click="markdownModalOpen = true"
              >
                打开编辑器
              </SdButton>
            </div>
            <SdMarkdownModal
              v-model:open="markdownModalOpen"
              :model-value="String(node.props?.content ?? '')"
              title="编辑说明内容"
              @update:model-value="setProp('content', $event)"
            />
          </div>
          <div v-if="editors.includes('alignment')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">标题对齐</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="String(node.props?.alignment ?? 'left')"
              :options="[
                { value: 'left', label: '左对齐' },
                { value: 'center', label: '居中' },
                { value: 'right', label: '右对齐' },
              ]"
              @update:model-value="setProp('alignment', $event)"
            />
          </div>
          <div v-if="editors.includes('rowHeight')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">行高</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="String(node.props?.rowHeight ?? 'common')"
              :options="[
                { value: 'compact', label: '紧凑' },
                { value: 'common', label: '默认' },
                { value: 'medium', label: '适中' },
              ]"
              @update:model-value="setProp('rowHeight', $event)"
            />
          </div>
          <div v-if="editors.includes('showCheck')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">勾选列</SdLabel>
            <SdCheckbox
              :model-value="node.props?.showCheck !== false"
              label="显示勾选"
              @update:model-value="setProp('showCheck', $event)"
            />
          </div>
          <div v-if="editors.includes('showSeq')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">序号列</SdLabel>
            <SdCheckbox
              :model-value="node.props?.showSeq !== false"
              label="显示序号"
              @update:model-value="setProp('showSeq', $event)"
            />
          </div>
          <div
            v-if="editors.includes('subTableColumns')"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">列清单</SdLabel>
            <div v-if="!(node.children?.length)" class="inspector-skin__hint">
              暂无列，从左侧拖入控件
            </div>
            <ul v-else class="inspector-skin__col-list">
              <li v-for="col in node.children" :key="col.code">
                <button
                  type="button"
                  class="inspector-skin__col-item"
                  @click="emit('select-field', col.code)"
                >
                  <span>{{ col.label || '未命名' }}</span>
                  <span class="inspector-skin__col-meta">
                    {{ col.type }} ·
                    {{ Number(col.props?.columnWidth) || '默认宽' }}
                  </span>
                </button>
              </li>
            </ul>
          </div>
          <!-- 人员/部门默认值：对标氚云「默认值」= 规则类型 + 固定值弹窗（含动态参数） -->
          <div
            v-if="editors.includes('defaultValue') && isOrgField"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">默认值</SdLabel>
            <div class="inspector-skin__org-default">
              <SdSelectControl
                size="sm"
                :model-value="orgDefaultRuleType"
                :options="orgDefaultModeOptions"
                @update:model-value="(v) => setOrgDefaultRuleType(String(v))"
              />
              <div
                v-if="orgDefaultRuleType === 'formula'"
                class="inspector-skin__formula inspector-skin__formula--input"
              >
                <button
                  type="button"
                  class="inspector-skin__formula-preview"
                  :class="{ 'is-empty': !defaultFormulaPreview }"
                  @click="
                    openFormulaEditor(
                      'expression',
                      'defaultFormula',
                      String(node.props?.defaultFormula ?? ''),
                    )
                  "
                >
                  {{ defaultFormulaPreview || '点击设置计算公式' }}
                </button>
                <button
                  v-if="defaultFormulaPreview"
                  type="button"
                  class="inspector-skin__formula-clear"
                  title="清除计算公式"
                  aria-label="清除计算公式"
                  @click.stop="clearDefaultFormula"
                >
                  <SdIcon name="circleX" :size="14" />
                </button>
              </div>
              <template v-else>
                <button
                  type="button"
                  class="inspector-skin__org-default-trigger"
                  @click="orgDefaultOpen = true"
                >
                  <span
                    class="inspector-skin__org-default-trigger-text"
                    :class="{ 'is-ph': !orgDefaultSummary }"
                    :title="orgDefaultSummary || undefined"
                  >
                    {{ orgDefaultSummary }}
                  </span>
                  <SdIcon
                    name="plus"
                    :size="12"
                    class="inspector-skin__org-scope-plus"
                  />
                </button>
                <SdOrgDefaultModal
                  v-model:open="orgDefaultOpen"
                  :mode="isOrgDeptField ? 'dept' : 'user'"
                  :multiple="orgMultiple"
                  :value-mode="defaultValueMode"
                  :model-value="
                    (node.props?.defaultValue as
                      | string
                      | string[]
                      | Record<string, unknown>
                      | null
                      | undefined) ?? null
                  "
                  @confirm="onOrgDefaultConfirm"
                />
              </template>
            </div>
          </div>

          <template
            v-else-if="
              editors.includes('defaultValue') &&
              node.type !== 'radio' &&
              node.type !== 'checkbox' &&
              node.type !== 'select'
            "
          >
            <div
              v-if="
                node.type !== 'switch' &&
                node.type !== 'color' &&
                node.type !== 'iconSelect'
              "
              class="inspector-skin__row"
            >
              <SdLabel class="inspector-skin__label">默认值方式</SdLabel>
              <SdSelectControl
                size="sm"
                :model-value="defaultValueMode"
                :options="[
                  { value: 'static', label: '固定值' },
                  { value: 'formula', label: '计算公式' },
                ]"
                @update:model-value="
                  (v) =>
                    setProps({
                      defaultValueMode: v,
                      ...(v === 'static'
                        ? { defaultFormula: '', defaultFormulaEnd: '' }
                        : {}),
                    })
                "
              />
            </div>
            <template v-if="defaultValueMode === 'formula'">
              <!-- 日期范围：起止各一条公式（不能只用 NOW，需成对） -->
              <template v-if="node.type === 'dateRange'">
                <div class="inspector-skin__row">
                  <SdLabel class="inspector-skin__label">开始日期公式</SdLabel>
                  <div
                    class="inspector-skin__formula inspector-skin__formula--input"
                  >
                    <button
                      type="button"
                      class="inspector-skin__formula-preview"
                      :class="{ 'is-empty': !defaultFormulaPreview }"
                      @click="
                        openFormulaEditor(
                          'expression',
                          'defaultFormula',
                          String(node.props?.defaultFormula ?? ''),
                        )
                      "
                    >
                      {{ defaultFormulaPreview || '例：TODAY()' }}
                    </button>
                    <button
                      v-if="defaultFormulaPreview"
                      type="button"
                      class="inspector-skin__formula-clear"
                      title="清除开始日期公式"
                      aria-label="清除开始日期公式"
                      @click.stop="clearDefaultFormula"
                    >
                      <SdIcon name="circleX" :size="14" />
                    </button>
                  </div>
                </div>
                <div class="inspector-skin__row">
                  <SdLabel class="inspector-skin__label">结束日期公式</SdLabel>
                  <div
                    class="inspector-skin__formula inspector-skin__formula--input"
                  >
                    <button
                      type="button"
                      class="inspector-skin__formula-preview"
                      :class="{ 'is-empty': !defaultFormulaEndPreview }"
                      @click="
                        openFormulaEditor(
                          'expression',
                          'defaultFormulaEnd',
                          String(node.props?.defaultFormulaEnd ?? ''),
                        )
                      "
                    >
                      {{
                        defaultFormulaEndPreview || '例：ADDDAY(TODAY(), 7)'
                      }}
                    </button>
                    <button
                      v-if="defaultFormulaEndPreview"
                      type="button"
                      class="inspector-skin__formula-clear"
                      title="清除结束日期公式"
                      aria-label="清除结束日期公式"
                      @click.stop="clearDefaultFormulaEnd"
                    >
                      <SdIcon name="circleX" :size="14" />
                    </button>
                  </div>
                </div>
              </template>
              <div v-else class="inspector-skin__row">
                <SdLabel class="inspector-skin__label">计算公式</SdLabel>
                <div
                  class="inspector-skin__formula inspector-skin__formula--input"
                >
                  <button
                    type="button"
                    class="inspector-skin__formula-preview"
                    :class="{ 'is-empty': !defaultFormulaPreview }"
                    @click="
                      openFormulaEditor(
                        'expression',
                        'defaultFormula',
                        String(node.props?.defaultFormula ?? ''),
                      )
                    "
                  >
                    {{ defaultFormulaPreview || '点击设置计算公式' }}
                  </button>
                  <button
                    v-if="defaultFormulaPreview"
                    type="button"
                    class="inspector-skin__formula-clear"
                    title="清除计算公式"
                    aria-label="清除计算公式"
                    @click.stop="clearDefaultFormula"
                  >
                    <SdIcon name="circleX" :size="14" />
                  </button>
                </div>
              </div>
            </template>
            <div
              v-else
              class="inspector-skin__row"
            >
              <SdLabel class="inspector-skin__label">默认值</SdLabel>
              <SdCheckbox
                v-if="node.type === 'switch'"
                :model-value="
                  Object.is(node.props?.defaultValue, switchActiveValue()) ||
                  String(node.props?.defaultValue) ===
                    String(switchActiveValue())
                "
                label="默认开启"
                @update:model-value="onSwitchDefaultChange"
              />
              <SdColorPicker
                v-else-if="node.type === 'color'"
                size="md"
                :model-value="
                  node.props?.defaultValue
                    ? String(node.props.defaultValue)
                    : undefined
                "
                @update:model-value="setProp('defaultValue', $event)"
              />
              <SdRatePrimitive
                v-else-if="node.type === 'rate'"
                size="sm"
                :max="
                  node.props?.max == null || node.props?.max === ''
                    ? 5
                    : Number(node.props.max)
                "
                :allow-half="Boolean(node.props?.allowHalf)"
                :clearable="node.props?.clearable !== false"
                :show-score="Boolean(node.props?.showScore)"
                :icon="String(node.props?.icon ?? 'star') || 'star'"
                :category="String(node.props?.category ?? '')"
                :model-value="
                  node.props?.defaultValue == null ||
                  node.props?.defaultValue === ''
                    ? 0
                    : Number(node.props.defaultValue)
                "
                @update:model-value="setProp('defaultValue', $event)"
              />
              <SdIconSelectPrimitive
                v-else-if="node.type === 'iconSelect'"
                size="sm"
                :icons="node.props?.icons"
                :searchable="node.props?.searchable !== false"
                :clearable="node.props?.clearable !== false"
                placeholder="无"
                :model-value="String(node.props?.defaultValue ?? '')"
                @update:model-value="setProp('defaultValue', $event)"
              />
              <!-- 日期 / 日期范围：沿用上方 picker + displayFormat -->
              <SdDatePrimitive
                v-else-if="node.type === 'date' || node.type === 'dateRange'"
                size="sm"
                :picker="staticDefaultDatePicker"
                :display-format="
                  String(
                    node.props?.displayFormat ||
                      node.props?.format ||
                      '',
                  ) || undefined
                "
                :first-day-of-week="
                  node.props?.firstDayOfWeek == null
                    ? 1
                    : Number(node.props.firstDayOfWeek)
                "
                :unlink-panels="node.props?.unlinkPanels !== false"
                :start-placeholder="
                  String(node.props?.startPlaceholder ?? '开始日期')
                "
                :end-placeholder="
                  String(node.props?.endPlaceholder ?? '结束日期')
                "
                :range-separator="String(node.props?.rangeSeparator ?? '至')"
                placeholder="无"
                clearable
                :model-value="staticDefaultDateValue"
                @update:model-value="setStaticDefaultDate"
              />
              <!-- 数字 / 金额：跟 precision / 千分位 / 百分比 -->
              <SdNumberPrimitive
                v-else-if="node.type === 'number' || node.type === 'money'"
                size="sm"
                placeholder="无"
                :min="
                  node.props?.min == null || node.props?.min === ''
                    ? undefined
                    : Number(node.props.min)
                "
                :max="
                  node.props?.max == null || node.props?.max === ''
                    ? undefined
                    : Number(node.props.max)
                "
                :step="
                  node.props?.step == null || node.props?.step === ''
                    ? 1
                    : Number(node.props.step)
                "
                :precision="
                  node.props?.precision == null || node.props?.precision === ''
                    ? node.type === 'money'
                      ? 2
                      : null
                    : Number(node.props.precision)
                "
                :thousand-separator="
                  node.type === 'money'
                    ? node.props?.thousandSeparator !== false
                    : Boolean(node.props?.thousandSeparator)
                "
                :suffix="
                  node.type === 'money' ? '' : staticDefaultNumberSuffix
                "
                :controls="node.type === 'number'"
                :model-value="
                  node.props?.defaultValue == null ||
                  node.props?.defaultValue === ''
                    ? null
                    : Number(node.props.defaultValue)
                "
                @update:model-value="setStaticDefaultNumber"
              />
              <!-- 单行文本：type/长度/字符过滤/校验跟 format（手机等） -->
              <div
                v-else-if="node.type === 'input'"
                class="inspector-skin__default-input"
              >
                <SdInputPrimitive
                  size="sm"
                  :type="staticDefaultInputType"
                  placeholder="无"
                  :show-password="Boolean(node.props?.showPassword)"
                  :maxlength="staticDefaultInputMaxlength"
                  clearable
                  :parser="sanitizeStaticDefaultInput"
                  :model-value="String(node.props?.defaultValue ?? '')"
                  @update:model-value="onStaticDefaultInput"
                />
                <p
                  v-if="staticDefaultInputError"
                  class="inspector-skin__error"
                >
                  {{ staticDefaultInputError }}
                </p>
              </div>
              <!-- 多行 / 富文本：多行框 -->
              <SdTextControl
                v-else-if="node.type === 'textarea' || node.type === 'richText'"
                size="sm"
                multiline
                :rows="
                  node.type === 'richText'
                    ? 4
                    : Number(node.props?.rows ?? 3) || 3
                "
                placeholder="无"
                :model-value="String(node.props?.defaultValue ?? '')"
                @update:model-value="setProp('defaultValue', $event)"
              />
              <SdTextControl
                v-else
                size="sm"
                :model-value="String(node.props?.defaultValue ?? '')"
                @update:model-value="setProp('defaultValue', $event)"
              />
            </div>
          </template>

          <!-- 人员/部门 · 选择范围（氚云选人范围弹窗：部门/角色/部门控件/其他） -->
          <div
            v-if="editors.includes('selectScopeIds') && isOrgField"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">
              {{ isOrgDeptField ? '部门选择范围' : '人员选择范围' }}
            </SdLabel>
            <button
              type="button"
              class="inspector-skin__org-scope-trigger"
              @click="orgScopeOpen = true"
            >
              <span
                class="inspector-skin__org-scope-trigger-text"
                :class="{ 'is-ph': !orgScopeSummary }"
                :title="orgScopeSummary || undefined"
              >
                {{ orgScopeSummary || '请选择' }}
              </span>
              <SdIcon name="plus" :size="12" class="inspector-skin__org-scope-plus" />
            </button>
            <p
              v-if="orgScopeConfig.includeChildren === false"
              class="inspector-skin__org-fill-hint"
            >
              未开启「包含下级」
            </p>
            <SdOrgScopeModal
              v-model:open="orgScopeOpen"
              :mode="isOrgDeptField ? 'dept' : 'user'"
              :model-value="orgScopeConfig.items"
              :include-children="orgScopeConfig.includeChildren"
              :dept-fields="orgScopeDeptFields"
              @confirm="onOrgScopeConfirm"
            />
          </div>

          <!-- 人员 · 信息填充（对标氚云 mapping-form） -->
          <div
            v-if="editors.includes('fillMap') && isOrgUserField"
            class="inspector-skin__row"
          >
            <div class="inspector-skin__label-row">
              <SdLabel class="inspector-skin__label">人员信息填充</SdLabel>
              <span class="inspector-skin__label-explain">选择人员后，将</span>
            </div>
            <div class="inspector-skin__org-fill">
              <div
                v-for="item in USER_FILL_FIELD_OPTIONS"
                :key="item.key"
                class="inspector-skin__org-fill-row"
              >
                <div class="inspector-skin__org-fill-meta">
                  <span class="inspector-skin__org-fill-label">{{
                    item.label
                  }}</span>
                  <span class="inspector-skin__org-fill-mid">的值填充到</span>
                </div>
                <SdSelectControl
                  size="sm"
                  class="inspector-skin__org-fill-select"
                  :model-value="orgFillMap[item.key] || ''"
                  :options="collectOrgFillTargets(FILL_COMPAT[item.key] || ['input'])"
                  @update:model-value="
                    setOrgFillTarget(item.key, String($event ?? ''))
                  "
                />
              </div>
            </div>
          </div>

          <!-- 人员 · 允许查看数据 -->
          <div
            v-if="editors.includes('allowViewData') && isOrgUserField"
            class="inspector-skin__row"
          >
            <div class="inspector-skin__org-radio">
              <span class="inspector-skin__org-radio-label"
                >允许控件所选人员查看数据</span
              >
              <label>
                <input
                  type="radio"
                  name="allowViewData"
                  :checked="Boolean(node.props?.allowViewData)"
                  @change="setProp('allowViewData', true)"
                />
                允许
              </label>
              <label>
                <input
                  type="radio"
                  name="allowViewData"
                  :checked="!node.props?.allowViewData"
                  @change="setProp('allowViewData', false)"
                />
                不允许
              </label>
            </div>
          </div>

          <div
            v-if="editors.includes('min')"
            class="inspector-skin__row inspector-skin__row--inline"
          >
            <SdLabel class="inspector-skin__label">最小值</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              placeholder="不限"
              :model-value="node.props?.min ?? ''"
              @update:model-value="
                setProp('min', $event === '' ? undefined : Number($event))
              "
            />
          </div>
          <div
            v-if="editors.includes('max')"
            class="inspector-skin__row inspector-skin__row--inline"
          >
            <SdLabel class="inspector-skin__label">
              {{ node.type === 'rate' ? '星级数量' : '最大值' }}
            </SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              :placeholder="node.type === 'rate' ? '5' : '不限'"
              :model-value="node.props?.max ?? ''"
              @update:model-value="
                setProp(
                  'max',
                  $event === ''
                    ? node.type === 'rate'
                      ? 5
                      : undefined
                    : Number($event),
                )
              "
            />
          </div>
          <div
            v-if="editors.includes('icon') && node.type === 'rate'"
            class="inspector-skin__row inspector-skin__row--inline"
          >
            <SdLabel class="inspector-skin__label">图标</SdLabel>
            <SdIconSelectPrimitive
              size="sm"
              placeholder="star"
              :icons="rateIconGlyphNames"
              :searchable="false"
              :show-name="false"
              :clearable="false"
              :model-value="rateIconPropValue(node.props?.icon)"
              @update:model-value="onRateIconChange"
            />
          </div>
          <div
            v-if="editors.includes('category') && node.type === 'rate'"
            class="inspector-skin__row inspector-skin__row--inline"
          >
            <SdLabel class="inspector-skin__label">评分类别</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="
                node.props?.category
                  ? String(node.props.category)
                  : '__none__'
              "
              :options="rateCategoryOptions"
              @update:model-value="
                setProp(
                  'category',
                  $event === '__none__' || $event === '' ? '' : $event,
                )
              "
            />
          </div>
          <div
            v-if="editors.includes('step')"
            class="inspector-skin__row inspector-skin__row--inline"
          >
            <SdLabel class="inspector-skin__label">步进</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              placeholder="1"
              :model-value="node.props?.step ?? 1"
              @update:model-value="
                setProp('step', $event === '' ? 1 : Number($event))
              "
            />
          </div>
          <div
            v-if="editors.includes('precision')"
            class="inspector-skin__row inspector-skin__row--inline"
          >
            <SdLabel class="inspector-skin__label">小数位</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              placeholder="不限"
              :model-value="node.props?.precision ?? ''"
              @update:model-value="
                setProp(
                  'precision',
                  $event === '' ? undefined : Math.max(0, Number($event) || 0),
                )
              "
            />
          </div>
          <div
            v-if="
              editors.includes('thousandSeparator') ||
              editors.includes('controls') ||
              editors.includes('stepStrictly')
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">数字行为</SdLabel>
            <div class="inspector-skin__checks">
              <SdCheckbox
                v-if="editors.includes('thousandSeparator')"
                :model-value="Boolean(node.props?.thousandSeparator)"
                label="千分位"
                @update:model-value="setProp('thousandSeparator', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('controls')"
                :model-value="node.props?.controls !== false"
                label="步进按钮"
                @update:model-value="setProp('controls', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('stepStrictly')"
                :model-value="Boolean(node.props?.stepStrictly)"
                label="只能步进倍数"
                @update:model-value="setProp('stepStrictly', $event)"
              />
            </div>
          </div>
          <div
            v-if="editors.includes('valueOnClear')"
            class="inspector-skin__row inspector-skin__row--inline"
          >
            <SdLabel
              class="inspector-skin__label"
              tip="点击清除后写入的值；对齐 Element Plus value-on-clear"
            >清除取值</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="
                node.props?.valueOnClear === 'min' ||
                node.props?.valueOnClear === 'max'
                  ? String(node.props.valueOnClear)
                  : node.props?.valueOnClear != null &&
                      node.props?.valueOnClear !== ''
                    ? 'custom'
                    : 'null'
              "
              :options="[
                { value: 'null', label: '空（null）' },
                { value: 'min', label: '最小值' },
                { value: 'max', label: '最大值' },
                { value: 'custom', label: '自定义' },
              ]"
              @update:model-value="
                ($event) => {
                  if ($event === 'null') setProp('valueOnClear', null)
                  else if ($event === 'min' || $event === 'max')
                    setProp('valueOnClear', $event)
                  else
                    setProp(
                      'valueOnClear',
                      typeof node.props?.valueOnClear === 'number'
                        ? node.props.valueOnClear
                        : 0,
                    )
                }
              "
            />
          </div>
          <div
            v-if="
              editors.includes('valueOnClear') &&
              node.props?.valueOnClear != null &&
              node.props?.valueOnClear !== '' &&
              node.props?.valueOnClear !== 'min' &&
              node.props?.valueOnClear !== 'max'
            "
            class="inspector-skin__row inspector-skin__row--inline"
          >
            <SdLabel class="inspector-skin__label">清除自定义值</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              :model-value="node.props?.valueOnClear ?? 0"
              @update:model-value="
                setProp(
                  'valueOnClear',
                  $event === '' ? 0 : Number($event),
                )
              "
            />
          </div>

          <template v-if="editors.includes('options')">
            <OptionsEditor
              v-model="optionRows"
              :colorful="optionsColorful"
              :label-equals-value="optionsLabelEqualsValue"
              :multiple="optionsMultiple"
              :default-value="optionsDefaultValue"
              @patch-props="setProps"
            />
          </template>

          <template v-if="editors.includes('visibility')">
            <p class="inspector-skin__section">隐藏条件</p>
            <p class="inspector-skin__meta">
              当满足以下条件时此控件隐藏
            </p>
            <div class="inspector-skin__formula inspector-skin__formula--input">
              <button
                type="button"
                class="inspector-skin__formula-preview"
                :class="{ 'is-empty': !visibilityFormulaPreview }"
                @click="openVisibilityFormula"
              >
                {{ visibilityFormulaPreview || '点击设置隐藏条件' }}
              </button>
              <button
                v-if="visibilityFormulaPreview"
                type="button"
                class="inspector-skin__formula-clear"
                title="清除隐藏条件"
                aria-label="清除隐藏条件"
                @click.stop="clearVisibility"
              >
                <SdIcon name="circleX" :size="14" />
              </button>
            </div>
          </template>
        </template>
      </template>
    </div>

    <SdFormulaEditorModal
      v-model:open="formulaOpen"
      :model-value="formulaDraft"
      :mode="formulaMode"
      :fields="formulaFields"
      :field-label="node?.label || ''"
      :org-items="formulaOrgItems"
      :role-items="formulaRoleItems"
      :target-result-type="formulaTargetResultType"
      @confirm="onFormulaConfirm"
    />
  </div>
</template>

<style scoped>
.sd-cap {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}
.sd-cap__bar {
  height: 6px;
  border-radius: 999px;
  background: var(--sd-color-surface, #f7f8fa);
  border: 1px solid var(--sd-color-divider, #eff0f1);
  overflow: hidden;
}
.sd-cap__bar i {
  display: block;
  height: 100%;
  background: linear-gradient(
    90deg,
    var(--sd-color-primary, #3370ff),
    var(--sd-color-primary-hover, #4e83fd)
  );
  border-radius: inherit;
  transition: width 180ms var(--sd-ease);
}
</style>
