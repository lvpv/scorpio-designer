<script setup lang="ts">
/**
 * 画布字段壳：选中浮层 + 叶子控件预览 / 容器自渲染
 * 视觉样式见 styles/canvasField.css（全局，对标氚云截图）
 */
import { computed, defineAsyncComponent, inject } from 'vue'
import type { FieldPlugin, FormFieldNode } from '@scorpio/designer-core'
import { isContainerType } from '../composables/tree'
import { shouldIgnoreCanvasSelectClick } from '../dnd/shelfDrop'
import { designerRuntimeKey } from '../runtime'
import { SdIcon } from '@scorpio/designer-ui'

const ColumnSlots = defineAsyncComponent(() => import('./ColumnSlots.vue'))
const TabsLayout = defineAsyncComponent(() => import('./TabsLayout.vue'))
const SubTableLayout = defineAsyncComponent(() => import('./SubTableLayout.vue'))

const props = defineProps<{
  node: FormFieldNode
  designing?: boolean
  dragging?: boolean
  /** 分组标题折叠态（仅 groupTitle） */
  collapsed?: boolean
}>()

const emit = defineEmits<{
  select: [code: string]
  remove: [code: string]
  duplicate: [code: string]
  'toggle-collapse': []
}>()

const runtime = inject(designerRuntimeKey, null)
const designing = computed(() => props.designing !== false)

const plugin = computed<FieldPlugin | undefined>(() =>
  runtime?.registry.value.get(props.node.type),
)

const Comp = computed(() => plugin.value?.preview ?? plugin.value?.component)
const selected = computed(
  () => runtime?.selectedCode.value === props.node.code,
)
const container = computed(() => isContainerType(props.node.type))

/** 预览态：空多列/空页签不占位（对标氚云渲染） */
const visibleInPreview = computed(() => {
  if (designing.value) return true
  if (
    props.node.type === 'column' ||
    props.node.type === 'tabs' ||
    props.node.type === 'subTable'
  ) {
    /* 子表设计态始终可见；预览态即使无列也显示运行空态 */
    if (props.node.type === 'subTable') return true
    return (props.node.children?.length ?? 0) > 0
  }
  return true
})

/** 各类型空值形态（避免 number 收到 "" 触发 Vue prop 告警） */
function emptyValueForType(type: string): unknown {
  switch (type) {
    case 'number':
      return null
    case 'rate':
      return 0
    case 'switch':
      return false
    case 'checkbox':
    case 'fileUpload':
    case 'imageUpload':
    case 'userMulti':
    case 'deptMulti':
      return []
    case 'userSelect':
    case 'deptSelect':
      return null
    case 'select':
      return props.node.props?.multiple ? [] : ''
    case 'dateRange':
      return null
    case 'address':
      return { province: '', city: '', district: '', detail: '' }
    case 'location':
      return null
    default:
      return ''
  }
}

/**
 * 设计态展示默认值；预览态走合并值（含 defaultFormula / expression 求值）。
 * 手改写入 previewValues 后优先用手改值。
 */
const fieldValue = computed(() => {
  const code = props.node.code
  const store = runtime?.previewValues

  if (!designing.value && runtime) {
    /* 依赖 store 任意键/值变更以重算公式（仅 watch keys.length 会漏掉同 key 改值） */
    if (store) {
      for (const k of Object.keys(store)) void store[k]
    }
    const merged = runtime.getPreviewMergedValues()
    if (code in merged) return merged[code]
  }

  if (!designing.value && store && code in store) {
    return store[code]
  }

  const raw = props.node.props?.defaultValue
  if (raw === undefined || raw === '') {
    return emptyValueForType(props.node.type)
  }
  if (props.node.type === 'number') {
    if (raw == null || raw === '') return null
    const n = typeof raw === 'number' ? raw : Number(raw)
    return Number.isFinite(n) ? n : null
  }
  if (props.node.type === 'select' && props.node.props?.multiple) {
    if (Array.isArray(raw)) return raw.map(String)
    return raw == null || raw === '' ? [] : [String(raw)]
  }
  return raw
})

function onPreviewUpdate(value: unknown) {
  if (designing.value || !runtime) return
  /* 公式/汇总/默认值公式由合并层重算，禁止回写钉死 */
  const t = props.node.type
  if (t === 'formula' || t === 'summary') return
  if (String(props.node.props?.defaultValueMode ?? '') === 'formula') return
  runtime.setPreviewValue(props.node.code, value)
  /* 输入中先清掉本字段错误；失焦再校验（对标氚云） */
  const errs = runtime.previewErrors.value
  if (errs[props.node.code]) {
    const next = { ...errs }
    delete next[props.node.code]
    runtime.previewErrors.value = next
  }
}

function runPreviewBlurValidate() {
  if (designing.value || !runtime || container.value) return
  /* nextTick：等 input 的 update:modelValue 落盘后再验（对标氚云失焦校验） */
  queueMicrotask(() => {
    runtime?.validatePreviewField(props.node.code)
  })
}

function onPreviewFocusOut(e: FocusEvent) {
  if (designing.value || !runtime || container.value) return
  const box = e.currentTarget as HTMLElement
  const next = e.relatedTarget as Node | null
  if (next && box.contains(next)) return
  runPreviewBlurValidate()
}

/** 控件显式 blur（如 SdInput）；与 focusout 互补 */
function onPreviewControlBlur() {
  runPreviewBlurValidate()
}

const previewError = computed(() => {
  if (designing.value || !runtime) return ''
  return runtime.previewErrors.value[props.node.code] || ''
})

function onSelect() {
  if (!designing.value) return
  if (shouldIgnoreCanvasSelectClick()) return
  runtime?.select(props.node.code)
}
</script>

<template>
  <article
    v-if="visibleInPreview"
    class="sd-canvas-field"
    :class="{
      'is-selected': designing && selected,
      'is-container': container,
      'is-group-title': node.type === 'groupTitle',
      'is-designing': designing,
      'is-dragging': dragging,
      'is-error': Boolean(previewError),
    }"
    :data-field-id="node.code"
    :data-field-type="node.type"
    @click.stop="onSelect"
  >
    <div v-if="designing && selected" class="sd-canvas-field__tools">
      <button
        type="button"
        title="复制"
        aria-label="复制"
        @click.stop="runtime?.duplicateField(node.code)"
        @mousedown.stop
        @pointerdown.stop
      >
        <SdIcon name="copy" :size="13" />
      </button>
      <button
        type="button"
        class="is-danger"
        title="删除"
        aria-label="删除"
        @click.stop="runtime?.removeField(node.code)"
        @mousedown.stop
        @pointerdown.stop
      >
        <SdIcon name="trash" :size="13" />
      </button>
    </div>

    <div class="sd-canvas-field__box" @focusout="onPreviewFocusOut">
      <ColumnSlots
        v-if="node.type === 'column'"
        :node="node"
        :designing="designing"
      />
      <TabsLayout
        v-else-if="node.type === 'tabs'"
        :node="node"
        :designing="designing"
        @select="onSelect"
      />
      <SubTableLayout
        v-else-if="node.type === 'subTable'"
        :node="node"
        :designing="designing"
        @select="onSelect"
      />
      <template v-else-if="node.type === 'groupTitle'">
        <component
          :is="Comp"
          v-if="Comp"
          :node="node"
          :preview="designing"
          :designing="designing"
          :collapsed="collapsed"
          @toggle-collapse="emit('toggle-collapse')"
        />
        <div v-else class="sd-canvas-field__missing">未知类型：{{ node.type }}</div>
      </template>
      <template v-else>
        <component
          :is="Comp"
          v-if="Comp"
          :node="node"
          :preview="designing"
          :model-value="fieldValue"
          @update:model-value="onPreviewUpdate"
          @blur="onPreviewControlBlur"
        />
        <div v-else class="sd-canvas-field__missing">未知类型：{{ node.type }}</div>
        <p v-if="previewError" class="sd-canvas-field__error">{{ previewError }}</p>
        <div
          v-if="designing"
          class="sd-canvas-field__mask"
          aria-hidden="true"
        />
      </template>
    </div>
  </article>
</template>
