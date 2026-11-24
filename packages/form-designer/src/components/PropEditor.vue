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
} from '@scorpio/core'
import {
  DATE_RANGE_OPTIONS,
  DATE_SINGLE_OPTIONS,
  INPUT_FORMAT_OPTIONS,
  NUMBER_FORMAT_OPTIONS,
  isDateRangeKind,
  listBuiltinIcons,
  SdButton,
  SdCheckbox,
  SdColorPicker,
  SdLabel,
  SdMarkdownModal,
  SdSelectControl,
  SdTextControl,
} from '@scorpio/ui'

const inputFormatOptions = INPUT_FORMAT_OPTIONS
const numberFormatOptions = NUMBER_FORMAT_OPTIONS

/** 输入框前后缀图标候选（SdIcon 内置名） */
const AFFIX_ICON_PICK = [
  'search',
  'mail',
  'phone',
  'users',
  'link',
  'info',
  'calendar',
  'lock',
  'eye',
] as const
const builtinIconSet = new Set(listBuiltinIcons())
const AFFIX_NONE = '__none__'
const affixIconOptions = [
  { value: AFFIX_NONE, label: '无' },
  ...AFFIX_ICON_PICK.filter((n) => builtinIconSet.has(n)).map((n) => ({
    value: n,
    label: n,
  })),
]
import {
  normalizeColumnCount,
  ratioPresetsOf,
} from '../layout/columnLayout'
import { normalizeTabs, type TabItem } from '../layout/tabsLayout'
import { COLUMN_SUMMARY_OPTIONS } from '../subtable/columnSummary'
import OptionsEditor, { type OptionRow } from './OptionsEditor.vue'

const props = defineProps<{
  pane: 'field' | 'form'
  node: FormFieldNode | null
  plugin: FieldPlugin | null
  rules: FormRule[]
  fieldCandidates?: FormFieldNode[]
  formTitle?: string
  formCode?: string
  formConfig?: FormConfig
  fieldCount?: number
}>()

const emit = defineEmits<{
  patch: [patch: Partial<FormFieldNode>]
  'set-visibility': [payload: { field: string; value: string } | null]
  'set-title': [title: string]
  'patch-config': [patch: Partial<FormConfig>]
  'set-column-count': [columns: number]
  'set-column-ratio': [ratio: string]
  'set-tabs-list': [tabs: TabItem[]]
  'add-tab-item': []
  'select-field': [code: string]
}>()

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

const visField = ref('')
const visValue = ref('')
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

watch(
  () => props.node?.code,
  () => {
    if (!props.node) {
      visField.value = ''
      visValue.value = ''
      return
    }
    const rule = props.rules.find(
      (r) => r.kind === 'visibility' && r.target === props.node!.code,
    )
    if (rule && rule.when.operator === 'eq') {
      visField.value = rule.when.field
      visValue.value = String(rule.when.value ?? '')
    } else {
      visField.value = ''
      visValue.value = ''
    }
  },
  { immediate: true },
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
  const next: Record<string, unknown> = {
    ...props.node.props,
    picker,
  }
  const formatByPicker: Record<string, string> = {
    date: 'yyyy-MM-dd',
    datetime: 'yyyy-MM-dd HH:mm:ss',
    month: 'yyyy-MM',
    year: 'yyyy',
    week: 'yyyy-MM-dd',
    dates: 'yyyy-MM-dd',
    months: 'yyyy-MM',
    years: 'yyyy',
    quarter: 'yyyy-[Q]Q',
    daterange: 'yyyy-MM-dd',
    datetimerange: 'yyyy-MM-dd HH:mm:ss',
    monthrange: 'yyyy-MM',
    yearrange: 'yyyy',
    quarterrange: 'yyyy-[Q]Q',
  }
  next.displayFormat = formatByPicker[picker] ?? 'yyyy-MM-dd'
  const rangeKinds = new Set([
    'daterange',
    'datetimerange',
    'monthrange',
    'yearrange',
    'quarterrange',
  ])
  const multiKinds = new Set(['dates', 'months', 'years'])
  if (rangeKinds.has(picker) || multiKinds.has(picker)) {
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

function applyVisibility() {
  if (!visField.value.trim() || visValue.value === '') {
    emit('set-visibility', null)
    return
  }
  emit('set-visibility', {
    field: visField.value.trim(),
    value: visValue.value,
  })
}

function clearVisibility() {
  visField.value = ''
  visValue.value = ''
  emit('set-visibility', null)
}

const candidates = computed(() => props.fieldCandidates ?? [])
const VIS_NONE = '__none__'
const visibilityFieldOptions = computed(() => [
  { value: VIS_NONE, label: '不限制（始终显示）' },
  ...candidates.value.map((f) => ({
    value: f.code,
    label: String(f.label || f.code),
  })),
])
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
const displayFormatOptions = computed(() => {
  const p = String(props.node?.props?.picker ?? 'date')
  if (p === 'datetime' || p === 'datetimerange') {
    return [
      { value: 'yyyy-MM-dd HH:mm', label: '年-月-日 时:分' },
      { value: 'yyyy-MM-dd HH:mm:ss', label: '年-月-日 时:分:秒' },
    ]
  }
  if (p === 'month' || p === 'monthrange') {
    return [{ value: 'yyyy-MM', label: '年-月' }]
  }
  if (p === 'year' || p === 'yearrange') {
    return [{ value: 'yyyy', label: '年' }]
  }
  if (p === 'week') {
    return [{ value: 'yyyy-MM-dd', label: '周（ISO）' }]
  }
  return [{ value: 'yyyy-MM-dd', label: '年-月-日' }]
})
const prefixIconOptions = computed(() =>
  affixIconOptions.map((o) => ({
    value: o.value,
    label: o.value === AFFIX_NONE ? '前：无' : `前：${o.label}`,
  })),
)
const suffixIconOptions = computed(() =>
  affixIconOptions.map((o) => ({
    value: o.value,
    label: o.value === AFFIX_NONE ? '后：无' : `后：${o.label}`,
  })),
)
const cfg = computed(() => props.formConfig ?? {})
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
        <!-- 通用：名称 / 副标题 / 悬浮提示（对标氚云） -->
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
              editors.includes('checkStrictly')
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
            <SdLabel class="inspector-skin__label">字数限制</SdLabel>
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
                placeholder="最大"
                :model-value="node.props?.maxlength ?? node.props?.maxLength ?? ''"
                @update:model-value="
                  setProp('maxlength', $event === '' ? undefined : Number($event))
                "
              />
            </div>
          </div>
          <div
            v-if="editors.includes('prefixIcon') || editors.includes('suffixIcon')"
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">框内图标</SdLabel>
            <div class="inspector-skin__actions">
              <SdSelectControl
                v-if="editors.includes('prefixIcon')"
                size="sm"
                :model-value="String(node.props?.prefixIcon || AFFIX_NONE)"
                :options="prefixIconOptions"
                @update:model-value="
                  setProp(
                    'prefixIcon',
                    $event === AFFIX_NONE || $event === ''
                      ? undefined
                      : $event,
                  )
                "
              />
              <SdSelectControl
                v-if="editors.includes('suffixIcon')"
                size="sm"
                :model-value="String(node.props?.suffixIcon || AFFIX_NONE)"
                :options="suffixIconOptions"
                @update:model-value="
                  setProp(
                    'suffixIcon',
                    $event === AFFIX_NONE || $event === ''
                      ? undefined
                      : $event,
                  )
                "
              />
            </div>
          </div>
          <div
            v-if="editors.includes('prefix') || editors.includes('suffix')"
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
              :model-value="String(node.props?.displayFormat ?? 'yyyy-MM-dd')"
              :options="displayFormatOptions"
              @update:model-value="setProp('displayFormat', $event)"
            />
          </div>
          <div
            v-if="editors.includes('firstDayOfWeek')"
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
            v-if="editors.includes('defaultToday') && !isRangeField"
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
              editors.includes('shortcuts') ||
              editors.includes('disablePast') ||
              editors.includes('disableFuture') ||
              editors.includes('disableWeekends') ||
              editors.includes('unlinkPanels')
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">日期约束</SdLabel>
            <div class="inspector-skin__checks">
              <SdCheckbox
                v-if="editors.includes('shortcuts')"
                :model-value="Boolean(node.props?.shortcuts)"
                label="快捷选项"
                @update:model-value="setProp('shortcuts', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('disablePast')"
                :model-value="Boolean(node.props?.disablePast)"
                label="禁用过去"
                @update:model-value="setProp('disablePast', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('disableFuture')"
                :model-value="Boolean(node.props?.disableFuture)"
                label="禁用未来"
                @update:model-value="setProp('disableFuture', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('disableWeekends')"
                :model-value="Boolean(node.props?.disableWeekends)"
                label="禁用周末"
                @update:model-value="setProp('disableWeekends', $event)"
              />
              <SdCheckbox
                v-if="editors.includes('unlinkPanels') && isRangeField"
                :model-value="Boolean(node.props?.unlinkPanels)"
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
            >公式</SdLabel>
            <SdTextControl
              size="sm"
              placeholder="SUM({sub.amount})"
              :model-value="String(node.props?.expression ?? '')"
              @update:model-value="setProp('expression', $event)"
            />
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
          <div v-if="editors.includes('systemKey')" class="inspector-skin__row">
            <SdLabel class="inspector-skin__label">系统键</SdLabel>
            <SdSelectControl
              size="sm"
              :model-value="String(node.props?.systemKey ?? 'createdAt')"
              :options="[
                { value: 'createdAt', label: '创建时间' },
                { value: 'updatedAt', label: '更新时间' },
                { value: 'createdBy', label: '创建人' },
                { value: 'updatedBy', label: '更新人' },
                { value: 'seqNo', label: '序号' },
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
          <div
            v-if="
              editors.includes('defaultValue') &&
              node.type !== 'radio' &&
              node.type !== 'checkbox' &&
              node.type !== 'select'
            "
            class="inspector-skin__row"
          >
            <SdLabel class="inspector-skin__label">默认值</SdLabel>
            <SdCheckbox
              v-if="node.type === 'switch'"
              :model-value="
                Object.is(node.props?.defaultValue, switchActiveValue()) ||
                String(node.props?.defaultValue) === String(switchActiveValue())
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
            <SdTextControl
              v-else-if="node.type === 'number'"
              size="sm"
              type="number"
              placeholder="无"
              :model-value="
                node.props?.defaultValue == null ||
                node.props?.defaultValue === ''
                  ? ''
                  : node.props.defaultValue
              "
              @update:model-value="
                setProp(
                  'defaultValue',
                  $event === '' ? undefined : Number($event),
                )
              "
            />
            <SdTextControl
              v-else
              size="sm"
              :model-value="String(node.props?.defaultValue ?? '')"
              @update:model-value="setProp('defaultValue', $event)"
            />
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
            <SdLabel class="inspector-skin__label">最大值</SdLabel>
            <SdTextControl
              size="sm"
              type="number"
              placeholder="不限"
              :model-value="node.props?.max ?? ''"
              @update:model-value="
                setProp('max', $event === '' ? undefined : Number($event))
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
            <p class="inspector-skin__section">显示条件</p>
            <p class="inspector-skin__meta">依赖字段等于某值时显示本字段</p>
            <div class="inspector-skin__row">
              <SdLabel
                class="inspector-skin__label"
                tip="选择作为条件的其它字段；等于右侧值时本控件才显示"
              >
                依赖字段
              </SdLabel>
              <SdSelectControl
                size="sm"
                :model-value="visField || VIS_NONE"
                :options="visibilityFieldOptions"
                @update:model-value="
                  (v) => {
                    visField = v === VIS_NONE ? '' : v
                    applyVisibility()
                  }
                "
              />
            </div>
            <div class="inspector-skin__row">
              <SdLabel class="inspector-skin__label">等于</SdLabel>
              <SdTextControl
                size="sm"
                v-model="visValue"
                placeholder="比较值"
                :disabled="!visField"
                @change="applyVisibility"
              />
            </div>
            <div class="inspector-skin__actions">
              <SdButton size="sm" type="button" @click="applyVisibility">应用</SdButton>
              <SdButton size="sm" variant="outline" type="button" @click="clearVisibility">
                清除
              </SdButton>
            </div>
          </template>
        </template>
      </template>
    </div>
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
