<script setup lang="ts">
/**
 * Textarea 原语（shadcn 思路 · 源码内置 · 全 --sd-*）
 * 对标 EP：rows / autosize / resize / clearable / show-word-limit / maxlength
 * 氚云扩展：voice（由字段壳打开）
 */
import {
  computed,
  nextTick,
  onMounted,
  ref,
  useAttrs,
  watch,
} from 'vue'
import SdIcon from '../icons/SdIcon.vue'

defineOptions({ inheritAttrs: false })

/**
 * class/style 挂外层 wrap（尺寸修饰如 sd-input--sm / sd-input--area）。
 * 禁止落到 textarea：否则属性面板 height:!important 会盖掉原生 resize。
 */
const attrs = useAttrs()
const fallthroughClass = computed(() => attrs.class)
const fallthroughStyle = computed(() => attrs.style)
const textareaAttrs = computed(() => {
  const next: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class' || k === 'style') continue
    next[k] = v
  }
  return next
})

export type TextareaAutosize =
  | boolean
  | {
      minRows?: number
      maxRows?: number
    }

const props = withDefaults(
  defineProps<{
    modelValue?: string | null
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    rows?: number
    autosize?: TextareaAutosize
    resize?: 'none' | 'both' | 'horizontal' | 'vertical'
    maxlength?: number | string
    minlength?: number | string
    id?: string
    name?: string
    clearable?: boolean
    showWordLimit?: boolean
    showVoice?: boolean
    voiceBusy?: boolean
  }>(),
  {
    modelValue: '',
    placeholder: '',
    disabled: false,
    readonly: false,
    rows: 3,
    autosize: false,
    resize: 'vertical',
    clearable: true,
    showWordLimit: false,
    showVoice: false,
    voiceBusy: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
  clear: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  voice: []
}>()

const textareaRef = ref<HTMLTextAreaElement | null>(null)

const draft = ref(props.modelValue == null ? '' : String(props.modelValue))
watch(
  () => props.modelValue,
  (v) => {
    draft.value = v == null ? '' : String(v)
  },
)

const hovered = ref(false)
const focused = ref(false)
const hasValue = computed(() => draft.value !== '')
const canClear = computed(
  () => props.clearable && hasValue.value && !props.disabled && !props.readonly,
)
const clearVisible = computed(() => canClear.value && (hovered.value || focused.value))

const maxLen = computed(() => {
  if (props.maxlength == null || props.maxlength === '') return undefined
  const n = Number(props.maxlength)
  return Number.isFinite(n) && n >= 0 ? n : undefined
})

const minLen = computed(() => {
  if (props.minlength == null || props.minlength === '') return undefined
  const n = Number(props.minlength)
  return Number.isFinite(n) && n >= 0 ? n : undefined
})

/** 开启字数统计即显示；有 maxlength 时显示 n / max */
const showCount = computed(() => Boolean(props.showWordLimit))

const countText = computed(() => {
  const n = draft.value.length
  return maxLen.value != null ? `${n} / ${maxLen.value}` : String(n)
})

const autosizeEnabled = computed(() => Boolean(props.autosize))

const autosizeBounds = computed(() => {
  if (!props.autosize || props.autosize === true) {
    return { minRows: props.rows, maxRows: undefined as number | undefined }
  }
  return {
    minRows: props.autosize.minRows ?? props.rows,
    maxRows: props.autosize.maxRows,
  }
})

/** 原生 resize；autosize 开启时关闭 */
const resizeStyle = computed(() => {
  if (autosizeEnabled.value) return 'none'
  return props.resize
})

const hasToolbar = computed(() => canClear.value || props.showVoice)

async function syncAutosize() {
  if (!autosizeEnabled.value) return
  const el = textareaRef.value
  if (!el) return
  await nextTick()
  const style = window.getComputedStyle(el)
  const lineHeight = parseFloat(style.lineHeight) || 20
  const paddingY =
    (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0)
  const borderY =
    (parseFloat(style.borderTopWidth) || 0) +
    (parseFloat(style.borderBottomWidth) || 0)
  const { minRows, maxRows } = autosizeBounds.value
  const minH = minRows * lineHeight + paddingY + borderY
  const maxH =
    maxRows != null ? maxRows * lineHeight + paddingY + borderY : undefined

  el.style.height = 'auto'
  let next = el.scrollHeight
  if (next < minH) next = minH
  if (maxH != null && next > maxH) {
    next = maxH
    el.style.overflowY = 'auto'
  } else {
    el.style.overflowY = 'hidden'
  }
  el.style.height = `${next}px`
}

watch(
  () => [draft.value, props.autosize, props.rows] as const,
  () => {
    void syncAutosize()
  },
)

onMounted(() => {
  void syncAutosize()
})

function onInput(e: Event) {
  const v = (e.target as HTMLTextAreaElement).value
  draft.value = v
  emit('update:modelValue', v)
  void syncAutosize()
}

function onChange(e: Event) {
  emit('change', (e.target as HTMLTextAreaElement).value)
}

function onFocus(e: FocusEvent) {
  focused.value = true
  emit('focus', e)
}

function onBlur(e: FocusEvent) {
  focused.value = false
  emit('blur', e)
}

function onClear(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  draft.value = ''
  emit('update:modelValue', '')
  emit('change', '')
  emit('clear')
  void syncAutosize()
}

function onVoice(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  if (props.disabled) return
  emit('voice')
}
</script>

<template>
  <div
    class="sd-input-wrap sd-textarea-wrap"
    :class="[
      fallthroughClass,
      {
        'is-clearable': clearable,
        'has-value': hasValue,
        'is-clear-visible': clearVisible,
        'is-disabled': disabled,
        'is-focused': focused,
        'has-count': showCount,
        'has-voice': showVoice,
        'is-autosize': autosizeEnabled,
      },
    ]"
    :style="fallthroughStyle"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
  >
    <textarea
      ref="textareaRef"
      class="sd-input sd-control sd-textarea"
      :id="id"
      :name="name"
      :value="draft"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :rows="rows"
      :maxlength="maxLen"
      :minlength="minLen"
      :class="{
        'is-resize-none': resizeStyle === 'none',
        'is-resize-both': resizeStyle === 'both',
        'is-resize-horizontal': resizeStyle === 'horizontal',
        'is-resize-vertical': resizeStyle === 'vertical',
      }"
      v-bind="textareaAttrs"
      @input="onInput"
      @change="onChange"
      @focus="onFocus"
      @blur="onBlur"
    />
    <div v-if="hasToolbar" class="sd-textarea__toolbar">
      <button
        v-if="canClear"
        type="button"
        class="sd-input__clear sd-input__clear--textarea"
        :class="{ 'is-visible': clearVisible }"
        tabindex="-1"
        aria-label="清除"
        title="清除"
        @mousedown.prevent="onClear"
      >
        <SdIcon name="circleX" :size="14" />
      </button>
      <button
        v-if="showVoice"
        type="button"
        class="sd-input__action sd-textarea__voice"
        tabindex="-1"
        :disabled="disabled || voiceBusy"
        aria-label="AI 语音录入"
        title="AI 语音录入"
        @mousedown.prevent="onVoice"
      >
        <SdIcon name="mic" :size="14" />
      </button>
    </div>
    <span v-if="showCount" class="sd-input__count" aria-live="polite">{{
      countText
    }}</span>
  </div>
</template>
