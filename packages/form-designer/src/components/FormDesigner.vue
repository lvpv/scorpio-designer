<script setup lang="ts">
/**
 * 表单设计器壳 · 对标验证仓 AppShell 子栏 + WorkBench（左货架 / 中画布 / 右属性）
 */
import {
  computed,
  onBeforeUnmount,
  onMounted,
  provide,
  reactive,
  ref,
  watch,
} from 'vue'
import type { FieldPlugin, FormConfig, FormFieldNode, FormSchema } from '@scorpio/designer-core'
import { useFormDesigner } from '../composables/useFormDesigner'
import { usePanelResize } from '../composables/usePanelResize'
import {
  findNode,
  formulaFieldTree,
  visibilityFieldCandidates,
} from '../composables/tree'
import { bindCanvasFieldHover } from '../dnd/canvasFieldHover'
import { shouldIgnoreCanvasSelectClick } from '../dnd/shelfDrop'
import { designerRuntimeKey, type DesignerRuntime } from '../runtime'
import {
  buildPreviewFormulaContext,
  collectPreviewValues,
  findPreviewNode,
  validatePreviewField,
  validatePreviewFields,
} from '../previewValidate'
import Shelf from './Shelf.vue'
import FieldList from './FieldList.vue'
import PropEditor from './PropEditor.vue'
import FieldDeleteConfirm from './FieldDeleteConfirm.vue'
import SideTabs from './SideTabs.vue'
import {
  SdIcon,
  COMPACT_LAYOUT_MAX_WIDTH,
  compactLayoutKey,
  fieldAdaptersKey,
  labelPositionVars,
  pluginRegistryKey,
  type FieldAdapters,
  type FormulaOrgItem,
} from '@scorpio/designer-ui'

const DEVICES = [
  { id: 'desktop' as const, label: '桌面', icon: 'desktop', width: '100%' },
  { id: 'tablet' as const, label: '平板', icon: 'tablet', width: '720px' },
  { id: 'phone' as const, label: '手机', icon: 'phone', width: '375px' },
]
type DeviceId = (typeof DEVICES)[number]['id']

const props = defineProps<{
  schema?: FormSchema
  plugins?: FieldPlugin[]
  shelfTypes?: string[]
  /** 宿主字段适配器（扫码/地图/上传/附件预览等） */
  fieldAdapters?: FieldAdapters
  /** 公式编辑器：组织 / 角色（宿主注入） */
  formulaOrgItems?: FormulaOrgItem[]
  formulaRoleItems?: Array<{ id: string; name: string }>
}>()

const emit = defineEmits<{
  save: [schema: FormSchema]
  'update:schema': [schema: FormSchema]
  preview: [schema: FormSchema]
  export: [schema: FormSchema]
}>()

const mode = ref<'design' | 'preview'>('design')
const device = ref<DeviceId>('desktop')
const inspectorTab = ref<'field' | 'form'>('form')
const leftCollapsed = ref(false)
const rightCollapsed = ref(false)
const designing = computed(() => mode.value === 'design')
const deviceWidth = computed(
  () => DEVICES.find((d) => d.id === device.value)?.width ?? '100%',
)
/** 画布实测宽度是否过窄（桌面缩窄 / 侧栏挤压） */
const sheetNarrow = ref(false)
const compactLayout = computed(
  () => device.value === 'phone' || sheetNarrow.value,
)

const benchRef = ref<HTMLElement | null>(null)
const sheetRef = ref<HTMLElement | null>(null)
let unbindCanvasHover: (() => void) | null = null
let sheetResizeObserver: ResizeObserver | null = null

/** 对侧宽度延迟绑定，避免左右 composable 初始化循环依赖 */
let getRightOccupied = () => 0
let getLeftOccupied = () => 0

const leftPanel = usePanelResize({
  side: 'left',
  defaultWidth: 248,
  minWidth: 200,
  maxWidth: 400,
  canvasMin: 360,
  storageKey: 'scorpio.form-designer.panel.left',
  getBenchEl: () => benchRef.value,
  getOtherWidth: () => getRightOccupied(),
  collapsed: leftCollapsed,
})
const rightPanel = usePanelResize({
  side: 'right',
  defaultWidth: 320,
  minWidth: 260,
  maxWidth: 480,
  canvasMin: 360,
  storageKey: 'scorpio.form-designer.panel.right',
  getBenchEl: () => benchRef.value,
  getOtherWidth: () => getLeftOccupied(),
  collapsed: rightCollapsed,
})
getRightOccupied = () =>
  rightCollapsed.value || !designing.value ? 0 : rightPanel.width.value
getLeftOccupied = () =>
  leftCollapsed.value || !designing.value ? 0 : leftPanel.width.value

const benchStyle = computed(() => ({
  '--sd-panel-left': `${leftPanel.width.value}px`,
  '--sd-panel-right': `${rightPanel.width.value}px`,
}))
const panelResizing = computed(() => leftPanel.resizing.value || rightPanel.resizing.value)

const {
  schema,
  selectedCode,
  selectedNode,
  shelfPlugins,
  usedFieldTypes,
  registry,
  getSchema,
  setSchema,
  registerPlugin,
  select,
  addField,
  copySelected,
  duplicateField,
  removeField,
  setDataTitleField,
  clearForm,
  setTitle,
  patchConfig,
  patchSelected,
  replaceRules,
  commitBefore,
  createFieldNode,
  discardField,
  setRootFields,
  stripRootCodesFromContainers,
  setContainerChildren,
  commitColumnSlots,
  commitSubTableColumns,
  commitTabPaneChildren,
  rescueFieldsToRoot,
  swapAdjacentColumns,
  setColumnCount,
  setColumnRatio,
  setTabsList,
  addTabItem,
  patchNode,
  previewValues,
  setPreviewValue,
  clearPreviewValues,
  undo,
  redo,
  canUndo,
  canRedo,
} = useFormDesigner({
  schema: props.schema,
  plugins: props.plugins,
  shelfTypes: props.shelfTypes,
})

const previewErrors = ref<Record<string, string>>({})
const lastSubmitPayload = ref<Record<string, unknown> | null>(null)
const lastSubmitOk = ref(false)
const lastSubmitAt = ref('')

function clearPreviewErrors() {
  previewErrors.value = {}
}

/** 选文件后对话框关闭会 focusout；条目仍是 uploading 时失焦校验会闪红字 */
function hasUploadingFiles(value: unknown): boolean {
  if (!Array.isArray(value)) return false
  return value.some(
    (item) =>
      item &&
      typeof item === 'object' &&
      String((item as Record<string, unknown>).status || '') === 'uploading',
  )
}

function validatePreviewFieldByCode(code: string) {
  if (!code) return
  const node = findPreviewNode(schema.value.fields, code)
  if (!node) return
  const values = collectPreviewValues(schema.value.fields, previewValues)
  // 提交整表校验仍会拦「仍在上传中」；仅失焦跳过，避免红字一闪
  if (hasUploadingFiles(values[code])) return
  const msg = validatePreviewField(
    node,
    values[code],
    values,
    registry.value,
  )
  const next = { ...previewErrors.value }
  if (msg) next[code] = msg
  else delete next[code]
  previewErrors.value = next
}

const rootFields = computed({
  get: () => schema.value.fields,
  set: (v: FormFieldNode[]) => setRootFields(v),
})

const deleteConfirm = ref<{
  code: string
  label: string
  isDataTitle: boolean
} | null>(null)

function requestRemoveField(code: string) {
  if (!code) return
  const node = findNode(schema.value.fields, code)
  if (!node) return
  const plugin = registry.value.get(node.type)
  deleteConfirm.value = {
    code,
    label: String(node.label || plugin?.shelf?.title || node.type || '未命名'),
    isDataTitle: schema.value.dataTitleField === code,
  }
}

function confirmRemoveField() {
  const pending = deleteConfirm.value
  if (!pending) return
  deleteConfirm.value = null
  removeField(pending.code)
}

function cancelRemoveField() {
  deleteConfirm.value = null
}

function removeSelected() {
  if (!selectedCode.value) return
  requestRemoveField(selectedCode.value)
}

const designerRuntime: DesignerRuntime = {
  selectedCode,
  registry,
  previewValues,
  previewErrors,
  compactLayout,
  select,
  removeField: requestRemoveField,
  duplicateField,
  commitBefore,
  createFieldNode,
  discardField,
  commitColumnSlots,
  commitSubTableColumns,
  commitTabPaneChildren,
  rescueFieldsToRoot,
  swapAdjacentColumns,
  setRootFields,
  stripRootCodesFromContainers,
  setContainerChildren,
  patchNode,
  setPreviewValue,
  clearPreviewValues,
  clearPreviewErrors,
  validatePreviewField: validatePreviewFieldByCode,
  getPreviewMergedValues: () =>
    collectPreviewValues(schema.value.fields, previewValues),
}
provide(designerRuntimeKey, designerRuntime)
provide(compactLayoutKey, compactLayout)
provide(pluginRegistryKey, registry)

/** 预览/公式控件：注入求值上下文 */
provide(fieldAdaptersKey, {
  get scan() {
    return props.fieldAdapters?.scan
  },
  get voiceInput() {
    return props.fieldAdapters?.voiceInput
  },
  get pickLocation() {
    return props.fieldAdapters?.pickLocation
  },
  get upload() {
    return props.fieldAdapters?.upload
  },
  get previewFile() {
    return props.fieldAdapters?.previewFile
  },
  get disabledDate() {
    return props.fieldAdapters?.disabledDate
  },
  get getSystemValue() {
    return props.fieldAdapters?.getSystemValue
  },
  get pickDept() {
    return props.fieldAdapters?.pickDept
  },
  get listUsers() {
    return props.fieldAdapters?.listUsers
  },
  get listOrgs() {
    return props.fieldAdapters?.listOrgs
  },
  get getCurrentUserContext() {
    return props.fieldAdapters?.getCurrentUserContext
  },
  get listDictItems() {
    return props.fieldAdapters?.listDictItems
  },
  get remoteOptions() {
    return props.fieldAdapters?.remoteOptions
  },
  getFormulaContext() {
    /* 直接读 reactive previewValues，供渲染器/自算路径订阅 */
    for (const k of Object.keys(previewValues)) void previewValues[k]
    const values = collectPreviewValues(schema.value.fields, previewValues)
    return buildPreviewFormulaContext(values)
  },
  setFormValues(patch) {
    for (const [code, value] of Object.entries(patch)) {
      setPreviewValue(code, value)
    }
  },
  getFormFields() {
    return schema.value.fields
  },
  get pickRelatedRecord() {
    return props.fieldAdapters?.pickRelatedRecord
  },
  get resolveUserProfile() {
    return props.fieldAdapters?.resolveUserProfile
  },
} as FieldAdapters)

const formConfig = computed<FormConfig>(() => schema.value.config ?? {})
const fieldCount = computed(() => {
  const walk = (list: FormFieldNode[]): number =>
    list.reduce((n, f) => n + 1 + (f.children ? walk(f.children) : 0), 0)
  return walk(schema.value.fields)
})

watch(selectedCode, (code) => {
  inspectorTab.value = code ? 'field' : 'form'
})

function configShellStyle(
  cfg: FormConfig,
  forceTop: boolean,
): Record<string, string> {
  const size = cfg.size ?? 'medium'
  const labelWidthPx = cfg.labelWidth ?? 100
  /* medium 对标氚云 ≈ 32 */
  const controlH = size === 'small' ? '28px' : size === 'large' ? '40px' : '32px'
  return {
    '--sd-control-height': controlH,
    '--sd-field-height': controlH,
    '--sd-label-width': `${labelWidthPx}px`,
    ...labelPositionVars(cfg.labelPosition ?? 'top', {
      labelWidthPx,
      controlHeight: controlH,
      forceTop,
    }),
  }
}

const sheetStyle = computed(() => {
  const cfg = formConfig.value
  const isPhone = device.value === 'phone'
  /* 手机：上下略留、左右收紧，给控件更多宽度 */
  const padY = isPhone ? 12 : (cfg.padding ?? 12)
  const padX = isPhone ? 8 : (cfg.padding ?? 12)
  const gap = isPhone ? 8 : (cfg.rowGap ?? 4)
  return {
    width: deviceWidth.value,
    maxWidth: '100%',
    padding: `${padY}px ${padX}px`,
    '--sd-sheet-gap': `${gap}px`,
    ...configShellStyle(cfg, compactLayout.value),
  } as Record<string, string>
})

const selectedPlugin = computed(() =>
  selectedNode.value ? registry.value.get(selectedNode.value.type) ?? null : null,
)

const fieldCandidates = computed(() =>
  visibilityFieldCandidates(schema.value.fields, selectedCode.value),
)
const dataTitleCandidates = computed(() =>
  visibilityFieldCandidates(schema.value.fields, null),
)

/** 含全部字段；弹层内再按当前编辑目标排除自身（日期范围保留另一侧） */
const formulaTree = computed(() => formulaFieldTree(schema.value.fields, null))
const formulaOrgItems = computed(() => props.formulaOrgItems ?? [])
const formulaRoleItems = computed(() => props.formulaRoleItems ?? [])

const tabItems = [
  { value: 'field', label: '组件' },
  { value: 'form', label: '表单' },
]

function setVisibility(
  payload: { mode: 'formula'; expression: string } | null,
) {
  const target = selectedCode.value
  if (!target) return
  const rest = (schema.value.rules ?? []).filter(
    (r) => !(r.kind === 'visibility' && r.target === target),
  )
  if (!payload) {
    replaceRules(rest)
    return
  }
  replaceRules([
    ...rest,
    {
      kind: 'visibility',
      target,
      when: { operator: 'formula', expression: payload.expression },
    },
  ])
}

function askClear() {
  if (!schema.value.fields.length) return
  if (window.confirm('清空画布上的全部字段？')) clearForm()
}

function onSave() {
  const s = getSchema()
  emit('update:schema', s)
  emit('save', s)
}

/** 失焦提交表单名（入撤销栈）并回传宿主 */
function onSetTitle(title: string) {
  setTitle(title)
  emit('update:schema', getSchema())
}

/** 输入中实时改名：不入撤销栈，仅同步顶栏 */
function onSetTitleLive(title: string) {
  if (schema.value.title === title) return
  schema.value = { ...schema.value, title }
  emit('update:schema', getSchema())
}

function enterPreview() {
  select(null)
  inspectorTab.value = 'form'
  clearPreviewValues()
  clearPreviewErrors()
  lastSubmitPayload.value = null
  lastSubmitOk.value = false
  lastSubmitAt.value = ''
  mode.value = 'preview'
  emit('preview', getSchema())
}

function exitPreview() {
  clearPreviewValues()
  clearPreviewErrors()
  lastSubmitPayload.value = null
  lastSubmitOk.value = false
  lastSubmitAt.value = ''
  mode.value = 'design'
}

function onPreviewReset() {
  clearPreviewValues()
  clearPreviewErrors()
  lastSubmitPayload.value = null
  lastSubmitOk.value = false
  lastSubmitAt.value = ''
}

function onPreviewSubmit() {
  const values = collectPreviewValues(schema.value.fields, previewValues)
  const errors = validatePreviewFields({
    fields: schema.value.fields,
    values,
    registry: registry.value,
  })
  previewErrors.value = { ...errors }
  lastSubmitPayload.value = values
  lastSubmitOk.value = Object.keys(errors).length === 0
  lastSubmitAt.value = new Date().toLocaleString()
}

const lastSubmitJson = computed(() => {
  if (!lastSubmitPayload.value) return ''
  try {
    return JSON.stringify(lastSubmitPayload.value, null, 2)
  } catch {
    return String(lastSubmitPayload.value)
  }
})

const previewErrorCount = computed(
  () => Object.keys(previewErrors.value).length,
)

function onExport() {
  emit('export', getSchema())
}

/** 货架点击添加：写入后强制选中并切到组件属性 */
function onShelfAdd(type: string) {
  const node = addField(type)
  if (node?.code) {
    select(node.code)
    inspectorTab.value = 'field'
  }
}

/** 画布空白（非字段）→ 取消选中，右侧回表单设置 */
function onSheetClick(e: MouseEvent) {
  e.stopPropagation()
  if (shouldIgnoreCanvasSelectClick()) return
  const t = e.target as HTMLElement | null
  if (!t) return
  if (t.closest('.sd-canvas-field, .sd-field, [data-field-id]')) return
  select(null)
  inspectorTab.value = 'form'
}

function onStageBlank() {
  if (shouldIgnoreCanvasSelectClick()) return
  select(null)
  inspectorTab.value = 'form'
}

function toggleLeft() {
  leftCollapsed.value = !leftCollapsed.value
}

function toggleRight() {
  rightCollapsed.value = !rightCollapsed.value
}

function onKeydown(event: KeyboardEvent) {
  const typing =
    event.target instanceof HTMLElement &&
    event.target.closest('input, textarea, select, [contenteditable="true"]')
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    if (event.shiftKey) redo()
    else undo()
    return
  }
  if (!typing && designing.value && (event.key === 'Backspace' || event.key === 'Delete')) {
    if (selectedCode.value) {
      event.preventDefault()
      removeSelected()
    }
  }
}

function onWindowResize() {
  leftPanel.reclamp()
  rightPanel.reclamp()
}

function bindSheetResizeObserver(el: HTMLElement | null) {
  sheetResizeObserver?.disconnect()
  sheetResizeObserver = null
  if (!el || typeof ResizeObserver === 'undefined') {
    sheetNarrow.value = false
    return
  }
  const apply = (width: number) => {
    sheetNarrow.value = width > 0 && width <= COMPACT_LAYOUT_MAX_WIDTH
  }
  apply(el.getBoundingClientRect().width)
  sheetResizeObserver = new ResizeObserver((entries) => {
    const w = entries[0]?.contentRect?.width ?? 0
    apply(w)
  })
  sheetResizeObserver.observe(el)
}

watch(
  [sheetRef, designing],
  ([el, isDesign]) => {
    unbindCanvasHover?.()
    unbindCanvasHover = null
    if (el && isDesign) unbindCanvasHover = bindCanvasFieldHover(el)
  },
  { flush: 'post' },
)

watch(
  sheetRef,
  (el) => bindSheetResizeObserver(el),
  { flush: 'post', immediate: true },
)

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', onWindowResize)
  onWindowResize()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', onWindowResize)
  unbindCanvasHover?.()
  unbindCanvasHover = null
  sheetResizeObserver?.disconnect()
  sheetResizeObserver = null
})

defineExpose({
  getSchema,
  setSchema,
  setTitle,
  registerPlugin,
  undo,
  redo,
  copySelected,
  schema,
})
</script>

<template>
  <!-- 工作台：左组件 | 中(工具栏+画布) | 右属性；应用顶栏由宿主提供 -->
  <div class="sd-designer" :class="{ 'is-preview': !designing }">
    <div
      ref="benchRef"
      class="sd-designer__bench"
      :class="{
        'no-left': !designing || leftCollapsed,
        'no-right': !designing || rightCollapsed,
        'left-collapsed': designing && leftCollapsed,
        'right-collapsed': designing && rightCollapsed,
        'is-resizing': panelResizing,
      }"
      :style="benchStyle"
    >
      <aside v-if="designing && !leftCollapsed" class="sd-designer__left">
        <Shelf
          :plugins="shelfPlugins"
          :used-types="usedFieldTypes"
          :create-field-node="createFieldNode"
          :discard-field="discardField"
          :select="(code) => { select(code); if (code) inspectorTab = 'field' }"
          @add="onShelfAdd"
        />
      </aside>

      <section class="sd-designer__center">
        <header class="sd-designer__canvas-bar" role="toolbar" aria-label="画布工具栏">
          <template v-if="designing">
            <div class="sd-designer__bar-left">
              <div class="sd-designer__segment" role="group" aria-label="设备尺寸">
                <button
                  v-for="d in DEVICES"
                  :key="d.id"
                  type="button"
                  :class="{ 'is-on': device === d.id }"
                  :title="d.label"
                  :aria-label="d.label"
                  @click="device = d.id"
                >
                  <SdIcon :name="d.icon" :size="14" />
                  <span class="sd-designer__tool-label">{{ d.label }}</span>
                </button>
              </div>
              <span class="sd-designer__sep" aria-hidden="true" />
              <button
                type="button"
                class="sd-designer__tool"
                :disabled="!canUndo"
                title="撤销 ⌘Z"
                aria-label="撤销"
                @click="undo()"
              >
                <SdIcon name="undo" :size="14" />
                <span class="sd-designer__tool-label">撤销</span>
              </button>
              <button
                type="button"
                class="sd-designer__tool"
                :disabled="!canRedo"
                title="重做 ⌘⇧Z"
                aria-label="重做"
                @click="redo()"
              >
                <SdIcon name="redo" :size="14" />
                <span class="sd-designer__tool-label">重做</span>
              </button>
              <button
                type="button"
                class="sd-designer__tool"
                :disabled="!selectedCode"
                title="复制选中字段"
                aria-label="复制"
                @click="copySelected()"
              >
                <SdIcon name="copy" :size="14" />
                <span class="sd-designer__tool-label">复制</span>
              </button>
              <button
                type="button"
                class="sd-designer__tool"
                :disabled="!selectedCode"
                title="删除选中字段"
                aria-label="删除"
                @click="removeSelected()"
              >
                <SdIcon name="trash" :size="14" />
                <span class="sd-designer__tool-label">删除</span>
              </button>
              <button
                type="button"
                class="sd-designer__tool"
                :disabled="!schema.fields.length"
                title="清空画布"
                aria-label="清空"
                @click="askClear"
              >
                <SdIcon name="clear" :size="14" />
                <span class="sd-designer__tool-label">清空</span>
              </button>
              <slot name="toolbar-left" />
            </div>
            <div class="sd-designer__bar-right">
              <slot name="toolbar-right">
                <button
                  type="button"
                  class="sd-designer__tool"
                  title="预览表单"
                  aria-label="预览"
                  @click="enterPreview"
                >
                  <SdIcon name="eye" :size="14" />
                  <span class="sd-designer__tool-label">预览</span>
                </button>
                <button
                  type="button"
                  class="sd-designer__tool"
                  title="导出 Schema"
                  aria-label="导出"
                  @click="onExport"
                >
                  <SdIcon name="export" :size="14" />
                  <span class="sd-designer__tool-label">导出</span>
                </button>
              </slot>
            </div>
          </template>
          <template v-else>
            <div class="sd-designer__bar-left">
              <span class="sd-designer__preview-label">预览</span>
            </div>
            <div class="sd-designer__bar-right">
              <button
                type="button"
                class="sd-designer__tool sd-designer__tool--primary"
                title="关闭预览"
                aria-label="关闭预览"
                @click="exitPreview"
              >
                <SdIcon name="close" :size="14" />
                <span class="sd-designer__tool-label">关闭</span>
              </button>
            </div>
          </template>
        </header>

        <main
          class="sd-designer__stage"
          :class="[`is-${device}`, { 'is-compact': compactLayout }]"
          @click="onStageBlank"
        >
          <div
            ref="sheetRef"
            class="sd-designer__sheet"
            :class="[
              `is-${device}`,
              {
                'is-empty': !schema.fields.length,
                'is-compact': compactLayout,
              },
            ]"
            :style="sheetStyle"
            @click="onSheetClick"
          >
            <div v-if="!schema.fields.length" class="sd-designer__empty">
              <div class="sd-designer__empty-illust" aria-hidden="true" />
              <p class="sd-designer__empty-title">开始设计表单</p>
              <p class="sd-designer__empty-desc">从左侧拖入或点击控件，添加到画布</p>
            </div>
            <FieldList v-model="rootFields" :designing="designing" />
          </div>

          <!-- 预览最外层：重置 / 提交 + 提交数据 -->
          <aside v-if="!designing" class="sd-designer__preview-dock">
            <div class="sd-designer__preview-actions">
              <button
                type="button"
                class="sd-designer__preview-btn"
                @click="onPreviewReset"
              >
                重置
              </button>
              <button
                type="button"
                class="sd-designer__preview-btn is-primary"
                @click="onPreviewSubmit"
              >
                提交
              </button>
              <span
                v-if="lastSubmitPayload"
                class="sd-designer__preview-status"
                :class="lastSubmitOk ? 'is-ok' : 'is-bad'"
              >
                {{
                  lastSubmitOk
                    ? `校验通过 · ${lastSubmitAt}`
                    : `校验失败 ${previewErrorCount} 项 · ${lastSubmitAt}`
                }}
              </span>
            </div>
            <div class="sd-designer__preview-data">
              <header class="sd-designer__preview-data-head">
                <strong>提交数据</strong>
                <span v-if="!lastSubmitPayload" class="sd-designer__preview-data-hint">
                  点击「提交」后在此查看表单值（含必填校验）
                </span>
              </header>
              <pre
                v-if="lastSubmitPayload"
                class="sd-designer__preview-json"
              >{{ lastSubmitJson }}</pre>
            </div>
          </aside>
        </main>
      </section>

      <aside v-if="designing && !rightCollapsed" class="sd-designer__right">
        <SideTabs v-model="inspectorTab" :items="tabItems">
          <PropEditor
            :pane="inspectorTab"
            :node="selectedNode"
            :plugin="selectedPlugin"
            :rules="schema.rules || []"
            :field-candidates="fieldCandidates"
            :data-title-candidates="dataTitleCandidates"
            :formula-tree="formulaTree"
            :formula-org-items="formulaOrgItems"
            :formula-role-items="formulaRoleItems"
            :form-title="schema.title"
            :form-code="schema.code"
            :form-config="formConfig"
            :data-title-field="schema.dataTitleField"
            :field-count="fieldCount"
            @patch="patchSelected"
            @set-visibility="setVisibility"
            @set-title="onSetTitle"
            @set-title-live="onSetTitleLive"
            @patch-config="patchConfig"
            @set-data-title-field="setDataTitleField"
            @set-column-count="(n) => selectedCode && setColumnCount(selectedCode, n)"
            @set-column-ratio="(r) => selectedCode && setColumnRatio(selectedCode, r)"
            @set-tabs-list="(tabs) => selectedCode && setTabsList(selectedCode, tabs)"
            @add-tab-item="() => selectedCode && addTabItem(selectedCode)"
            @select-field="select"
          />
        </SideTabs>
      </aside>

      <!-- 拖宽条：贴在面板与画布缝上 -->
      <div
        v-if="designing && !leftCollapsed"
        class="sd-designer__resize sd-designer__resize--left"
        role="separator"
        aria-orientation="vertical"
        aria-label="调整组件面板宽度"
        @pointerdown="leftPanel.onPointerDown"
      />
      <div
        v-if="designing && !rightCollapsed"
        class="sd-designer__resize sd-designer__resize--right"
        role="separator"
        aria-orientation="vertical"
        aria-label="调整属性面板宽度"
        @pointerdown="rightPanel.onPointerDown"
      />

      <!-- 折叠钮始终在面板外侧（贴缝靠画布一侧），收起/展开同款样式 -->
      <button
        v-if="designing"
        type="button"
        class="sd-designer__fold sd-designer__fold--left"
        :title="leftCollapsed ? '展开组件面板' : '收起组件面板'"
        @click="toggleLeft"
      >
        <SdIcon :name="leftCollapsed ? 'caretRight' : 'caretLeft'" :size="10" />
      </button>
      <button
        v-if="designing"
        type="button"
        class="sd-designer__fold sd-designer__fold--right"
        :title="rightCollapsed ? '展开属性面板' : '收起属性面板'"
        @click="toggleRight"
      >
        <SdIcon :name="rightCollapsed ? 'caretLeft' : 'caretRight'" :size="10" />
      </button>
    </div>

    <FieldDeleteConfirm
      :open="Boolean(deleteConfirm)"
      :field-label="deleteConfirm?.label || ''"
      :is-data-title="Boolean(deleteConfirm?.isDataTitle)"
      @confirm="confirmRemoveField"
      @cancel="cancelRemoveField"
    />
  </div>
</template>

<style scoped>
.sd-designer {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--sd-color-chrome, #fff);
  color: var(--sd-color-fg, #1f2329);
  font-family: var(--sd-font-family);
  font-size: var(--sd-font-size-sm, 13px);
}
.sd-designer__bench {
  --sd-panel-left: 248px;
  --sd-panel-right: 320px;
  position: relative;
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: var(--sd-panel-left) minmax(0, 1fr) var(--sd-panel-right);
  grid-template-rows: minmax(0, 1fr);
  background: var(--sd-color-app, #eef0f4);
  overflow: hidden;
}
.sd-designer__bench.is-resizing {
  cursor: col-resize;
}
.sd-designer__bench.is-resizing * {
  cursor: col-resize !important;
  user-select: none !important;
}
.sd-designer__bench.no-left {
  grid-template-columns: minmax(0, 1fr) var(--sd-panel-right);
}
.sd-designer__bench.no-right {
  grid-template-columns: var(--sd-panel-left) minmax(0, 1fr);
}
.sd-designer__bench.no-left.no-right,
.sd-designer.is-preview .sd-designer__bench {
  grid-template-columns: minmax(0, 1fr);
}
.sd-designer__bench.left-collapsed.no-right {
  grid-template-columns: minmax(0, 1fr);
}
.sd-designer__bench.right-collapsed.no-left {
  grid-template-columns: minmax(0, 1fr);
}
.sd-designer__center {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  height: 100%;
  /* 画布栏窄宽仅图标：以中栏宽度为准 */
  container-type: inline-size;
  container-name: designer-center;
}
.sd-designer__canvas-bar {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 44px;
  padding: 0 14px;
  border-bottom: 1px solid var(--sd-color-border, #dfdfdf);
  background: var(--sd-color-panel, #fff);
}
.sd-designer__bar-left,
.sd-designer__bar-right {
  display: flex;
  align-items: center;
  gap: 2px;
  min-width: 0;
  flex-wrap: nowrap;
}
.sd-designer__bar-left {
  flex: 1 1 auto;
  overflow: hidden;
}
.sd-designer__segment {
  display: inline-flex;
  gap: 1px;
  padding: 2px;
  border-radius: var(--sd-radius-sm, 6px);
  background: var(--sd-color-surface, #f7f8fa);
  border: 1px solid var(--sd-color-divider, #eff0f1);
}
.sd-designer__segment button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--sd-radius-xs, 4px);
  background: transparent;
  color: var(--sd-color-secondary);
  font: 500 12px var(--sd-font-family);
  cursor: pointer;
  transition:
    color 140ms var(--sd-ease),
    background 140ms var(--sd-ease),
    box-shadow 140ms var(--sd-ease);
}
.sd-designer__segment button:hover:not(.is-on) {
  color: var(--sd-color-fg);
}
.sd-designer__segment button.is-on {
  color: var(--sd-color-primary);
  background: var(--sd-color-bg, #fff);
  box-shadow: var(--sd-shadow-xs);
  font-weight: 600;
}
.sd-designer__sep {
  width: 1px;
  height: 16px;
  background: var(--sd-color-divider, #eff0f1);
  margin: 0 8px;
}
.sd-designer__tool {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--sd-radius-xs, 4px);
  background: transparent;
  color: var(--sd-color-icon, #1f1f1f);
  font: 500 12px var(--sd-font-family);
  cursor: pointer;
  transition:
    color 140ms var(--sd-ease),
    background 140ms var(--sd-ease);
}
.sd-designer__tool:hover:not(:disabled) {
  color: var(--sd-color-fg);
  background: var(--sd-color-hover, #f2f3f5);
}
.sd-designer__tool:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}
.sd-designer__tool--primary {
  color: var(--sd-color-primary);
  font-weight: 600;
}
.sd-designer__tool--primary:hover:not(:disabled) {
  background: var(--sd-color-primary-soft, #eef3ff);
}
.sd-designer__preview-label {
  font: 600 13px var(--sd-font-family);
  color: var(--sd-color-fg);
}

/* 中栏偏窄：隐藏文字，只留图标（悬停 title 提示） */
@container designer-center (max-width: 640px) {
  .sd-designer__tool-label {
    display: none;
  }
  .sd-designer__tool {
    width: 28px;
    padding: 0;
    gap: 0;
    justify-content: center;
  }
  .sd-designer__segment button {
    width: 26px;
    padding: 0;
    gap: 0;
    justify-content: center;
  }
  .sd-designer__sep {
    margin: 0 4px;
  }
  .sd-designer__canvas-bar {
    gap: 6px;
    padding: 0 8px;
  }
}

@container designer-center (max-width: 420px) {
  .sd-designer__bar-left,
  .sd-designer__bar-right {
    gap: 0;
  }
  .sd-designer__segment {
    padding: 1px;
  }
  .sd-designer__sep {
    margin: 0 2px;
  }
}

.sd-designer__resize {
  position: absolute;
  z-index: 11;
  top: 0;
  bottom: 0;
  width: 6px;
  cursor: col-resize;
  touch-action: none;
  background: transparent;
}
.sd-designer__resize::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 2px;
  width: 2px;
  background: transparent;
  transition: background 120ms ease;
}
.sd-designer__resize:hover::after,
.sd-designer__bench.is-resizing .sd-designer__resize::after {
  background: var(--sd-color-primary, #2d7bff);
}
.sd-designer__resize--left {
  left: calc(var(--sd-panel-left) - 3px);
}
.sd-designer__resize--right {
  right: calc(var(--sd-panel-right) - 3px);
}
/* 分隔线上的胶囊折叠钮（对标氚云） */
.sd-designer__fold {
  position: absolute;
  z-index: 12;
  top: 50%;
  display: grid;
  place-items: center;
  width: var(--sd-fold-width, 14px);
  height: var(--sd-fold-height, 40px);
  padding: 0;
  border: 1px solid var(--sd-fold-border, var(--sd-color-border, #e5e6eb));
  border-radius: var(--sd-fold-radius, 999px);
  background: var(--sd-fold-bg, var(--sd-color-bg, #fff));
  color: var(--sd-fold-fg, var(--sd-color-secondary, #646a73));
  cursor: pointer;
  box-shadow: var(--sd-fold-shadow, 0 1px 3px rgba(31, 35, 41, 0.08));
  transition:
    color 140ms var(--sd-ease),
    border-color 140ms var(--sd-ease),
    background 140ms var(--sd-ease),
    box-shadow 140ms var(--sd-ease);
}
.sd-designer__fold:hover {
  color: var(--sd-color-primary);
  border-color: var(--sd-color-primary-soft-2, #dce6ff);
  background: var(--sd-color-primary-soft, #eef3ff);
  box-shadow: 0 2px 8px rgba(51, 112, 255, 0.14);
}
/* 骑在左缝上（中心对齐分隔线） */
.sd-designer__fold--left {
  left: var(--sd-panel-left);
  transform: translate(-50%, -50%);
}
.sd-designer__bench.no-left .sd-designer__fold--left {
  left: 0;
  transform: translate(0, -50%);
}
.sd-designer__fold--right {
  right: var(--sd-panel-right);
  transform: translate(50%, -50%);
}
.sd-designer__bench.no-right .sd-designer__fold--right {
  right: 0;
  transform: translate(0, -50%);
}
.sd-designer__left,
.sd-designer__right,
.sd-designer__stage {
  min-width: 0;
  min-height: 0;
}
.sd-designer__left {
  height: 100%;
  min-width: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--sd-color-panel, #fff);
  border-right: 1px solid var(--sd-color-border, #dfdfdf);
  container-type: inline-size;
  container-name: sd-left-panel;
}
.sd-designer__right {
  height: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--sd-color-panel, #fff);
  border-left: 1px solid var(--sd-color-border, #dfdfdf);
  container-type: inline-size;
  container-name: sd-right-panel;
}
.sd-designer__stage {
  box-sizing: border-box;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  /* 仅内容真正超出时才出滚动条；勿用 min-height:100% 表单纸顶破 padding */
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 16px 20px;
  /* 氚云舞台：纯 #eef0f4，无点阵 */
  background: var(--sd-color-app, #eef0f4);
  isolation: isolate;
}
.sd-designer__stage.is-phone {
  padding: 10px 6px;
}
/* 窄屏/手机：任意嵌套（含页签内）多列强制单列堆叠 */
.sd-designer__sheet.is-compact :deep(.control-form-layout) {
  flex-direction: column;
  align-items: stretch;
  gap: var(--sd-sheet-gap, 4px);
}
.sd-designer__sheet.is-compact :deep(.control-form-layout > .control-layout__content) {
  flex: 1 1 auto !important;
  width: 100% !important;
  max-width: 100%;
}
.sd-designer__sheet.is-compact :deep(.control-form-layout .btn-change) {
  display: none;
}
.sd-designer__sheet.is-compact :deep(.sd-column__body) {
  grid-template-columns: 1fr !important;
}
.sd-designer__sheet.is-compact :deep(.tabs-pane__draggable) {
  padding-left: 6px;
  padding-right: 6px;
}
.sd-designer__preview-dock {
  flex: none;
  position: sticky;
  bottom: 0;
  z-index: 6;
  margin-top: 16px;
  padding: 12px 14px 14px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-md, 8px);
  background: var(--sd-color-panel, #fff);
  box-shadow: 0 -4px 16px rgba(31, 35, 41, 0.06);
}
.sd-designer__preview-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}
.sd-designer__preview-btn {
  height: 32px;
  padding: 0 16px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-xs, 4px);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f2329);
  font: 500 13px var(--sd-font-family);
  cursor: pointer;
}
.sd-designer__preview-btn:hover {
  border-color: var(--sd-color-border-strong, #c0c4cc);
  background: var(--sd-color-surface, #f7f8fa);
}
.sd-designer__preview-btn.is-primary {
  border-color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-primary, #3370ff);
  color: var(--sd-color-primary-fg, #fff);
}
.sd-designer__preview-btn.is-primary:hover {
  border-color: var(--sd-color-primary-hover, #4e83fd);
  background: var(--sd-color-primary-hover, #4e83fd);
}
.sd-designer__preview-status {
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}
.sd-designer__preview-status.is-ok {
  color: var(--sd-color-success, #00b42a);
}
.sd-designer__preview-status.is-bad {
  color: var(--sd-color-danger, #f54a45);
}
.sd-designer__preview-data-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 8px;
}
.sd-designer__preview-data-head strong {
  font-size: 13px;
  font-weight: 600;
}
.sd-designer__preview-data-hint {
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}
.sd-designer__preview-json {
  margin: 0;
  max-height: 220px;
  overflow: auto;
  padding: 10px 12px;
  border-radius: var(--sd-radius-xs, 4px);
  background: var(--sd-color-surface, #f7f8fa);
  color: var(--sd-color-fg, #1f2329);
  font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  white-space: pre-wrap;
  word-break: break-word;
}
.sd-designer__sheet {
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  /* 用 flex 撑满舞台内容区（已扣 padding），避免 min-height:100% 造成假滚动 */
  flex: 1 0 auto;
  margin: 0 auto;
  padding: 12px;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  /* 氚云表单纸：轻边，几乎无投影 */
  box-shadow: 0 0 0 1px rgba(31, 35, 41, 0.06);
  transition: width 0.15s ease, box-shadow 180ms var(--sd-ease);
  row-gap: var(--sd-sheet-gap, 4px);
}
.sd-designer__sheet.is-desktop {
  width: 100%;
  margin: 0;
}
.sd-designer__empty {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 6px;
  padding: 32px 20px;
  text-align: center;
  pointer-events: none;
}
.sd-designer__empty-illust {
  width: 112px;
  height: 80px;
  margin-bottom: 10px;
  border-radius: var(--sd-radius-md, 8px);
  background: linear-gradient(165deg, var(--sd-color-primary-soft-2, #dce6ff) 0%, #f5f8ff 100%);
  position: relative;
  box-shadow:
    inset 0 0 0 1px rgba(51, 112, 255, 0.1),
    0 8px 20px rgba(51, 112, 255, 0.08);
}
.sd-designer__empty-illust::before,
.sd-designer__empty-illust::after {
  content: '';
  position: absolute;
  left: 18px;
  height: 7px;
  border-radius: 4px;
  background: rgba(51, 112, 255, 0.22);
}
.sd-designer__empty-illust::before {
  top: 22px;
  right: 18px;
}
.sd-designer__empty-illust::after {
  top: 38px;
  width: 48%;
}
.sd-designer__empty-title {
  margin: 0;
  color: var(--sd-color-fg);
  font: 600 14px/1.4 var(--sd-font-family);
}
.sd-designer__empty-desc {
  margin: 0;
  color: var(--sd-color-muted);
  font: 400 12px/1.5 var(--sd-font-family);
}
.sd-designer__sheet:not(.is-empty) .sd-designer__empty {
  display: none;
}
</style>
