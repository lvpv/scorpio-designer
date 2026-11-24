<script setup lang="ts">
/**
 * 多行文本 = SdFieldLabel + SdTextareaPrimitive
 * 氚云：rows / AI 语音 · EP：autosize / resize / 字数 / clearable
 */
import { computed, inject, ref } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import {
  fieldAdaptersKey,
  missingAdapterHint,
} from '../fieldAdapters'
import type { TextareaAutosize } from '../primitives/SdTextareaPrimitive.vue'
import SdFieldLabel from './SdFieldLabel.vue'
import SdTextareaPrimitive from '../primitives/SdTextareaPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: [event: FocusEvent]
}>()

const adapters = inject(fieldAdaptersKey, null)
const voiceBusy = ref(false)

const required = computed(() => Boolean(props.node.props?.required))
const placeholder = computed(() => String(props.node.props?.placeholder ?? ''))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const readonly = computed(() => fieldReadonly(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const rows = computed(() => {
  const v = Number(props.node.props?.rows ?? 3)
  return Number.isFinite(v) && v >= 2 ? v : 3
})
const maxlength = computed(() => {
  const v = props.node.props?.maxlength ?? props.node.props?.maxLength
  return v == null || v === '' ? undefined : Number(v)
})
const minlength = computed(() => {
  const v = props.node.props?.minlength ?? props.node.props?.minLength
  return v == null || v === '' ? undefined : Number(v)
})
const clearable = computed(() => props.node.props?.clearable !== false)
const showWordLimit = computed(() => Boolean(props.node.props?.showWordLimit))
const showVoice = computed(() => Boolean(props.node.props?.aiVoice))

const autosize = computed<TextareaAutosize>(() => {
  const raw = props.node.props?.autosize
  if (raw === true || raw === 'true') return true
  if (raw && typeof raw === 'object') {
    const obj = raw as { minRows?: unknown; maxRows?: unknown }
    const minRows = obj.minRows != null ? Number(obj.minRows) : undefined
    const maxRows = obj.maxRows != null ? Number(obj.maxRows) : undefined
    return { minRows, maxRows }
  }
  if (props.node.props?.minRows != null || props.node.props?.maxRows != null) {
    return {
      minRows:
        props.node.props?.minRows != null
          ? Number(props.node.props.minRows)
          : undefined,
      maxRows:
        props.node.props?.maxRows != null
          ? Number(props.node.props.maxRows)
          : undefined,
    }
  }
  return false
})

const resize = computed(() => {
  const v = String(props.node.props?.resize ?? 'vertical')
  if (v === 'none' || v === 'both' || v === 'horizontal' || v === 'vertical') {
    return v
  }
  return 'vertical' as const
})

async function onVoice() {
  if (isDisabled.value || props.preview) return
  const fn = adapters?.voiceInput
  if (!fn) {
    console.warn(`[SdTextarea] ${missingAdapterHint('voiceInput')}`)
    return
  }
  voiceBusy.value = true
  try {
    const text = await fn()
    if (text == null || text === '') return
    const cur = String(props.modelValue ?? '')
    const next = cur ? `${cur}${cur.endsWith('\n') ? '' : '\n'}${text}` : text
    emit('update:modelValue', next)
  } finally {
    voiceBusy.value = false
  }
}
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '多行文本'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdTextareaPrimitive
      :model-value="String(modelValue ?? '')"
      :placeholder="placeholder"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      :rows="rows"
      :autosize="autosize"
      :resize="resize"
      :maxlength="maxlength"
      :minlength="minlength"
      :clearable="clearable"
      :show-word-limit="showWordLimit"
      :show-voice="showVoice"
      :voice-busy="voiceBusy"
      @update:model-value="emit('update:modelValue', $event)"
      @blur="emit('blur', $event)"
      @voice="onVoice"
    />
  </div>
</template>
