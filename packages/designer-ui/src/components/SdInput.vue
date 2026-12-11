<script setup lang="ts">
/**
 * 单行文本 = SdFieldLabel + SdInputPrimitive
 * 氚云：format / 扫码 / AI 语音 · EP：Input Group / formatter·parser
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
  inputTypeForFormat,
  normalizeInputFormat,
  resolveInputMaxlength,
  sanitizeInputByFormat,
  validateInputByFormat,
  validateInputMaxlength,
} from '../inputFormat'
import {
  fieldAdaptersKey,
  missingAdapterHint,
} from '../fieldAdapters'
import SdFieldLabel from './SdFieldLabel.vue'
import SdInputPrimitive from '../primitives/SdInputPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: [event: FocusEvent]
}>()

const adapters = inject(fieldAdaptersKey, null)
const scanBusy = ref(false)
const voiceBusy = ref(false)
/** 扫码写入后若不允许修改，临时锁编辑 */
const scanLocked = ref(false)

const required = computed(() => Boolean(props.node.props?.required))
const placeholder = computed(() => String(props.node.props?.placeholder ?? ''))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const readonly = computed(() => {
  if (fieldReadonly(props.node)) return true
  if (scanLocked.value && props.node.props?.scanEditable === false) return true
  return false
})
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)

const format = computed(() => normalizeInputFormat(props.node.props?.format))
const inputType = computed(() => {
  if (props.node.props?.showPassword) return 'password'
  return inputTypeForFormat(format.value)
})

const maxlength = computed(() =>
  resolveInputMaxlength(
    props.node.props as Record<string, unknown> | undefined,
    format.value,
  ),
)

const minlength = computed(() => {
  const v = props.node.props?.minlength ?? props.node.props?.minLength
  return v == null || v === '' ? undefined : Number(v)
})

const clearable = computed(() => props.node.props?.clearable !== false)
const showPassword = computed(() => Boolean(props.node.props?.showPassword))
/** 未配置时默认开字数统计，便于看见 当前/上限 */
const showWordLimit = computed(() => props.node.props?.showWordLimit !== false)
const showScan = computed(() => Boolean(props.node.props?.scanInput))
const showVoice = computed(() => Boolean(props.node.props?.aiVoice))

const prefixIcon = computed(() => String(props.node.props?.prefixIcon ?? ''))
const suffixIcon = computed(() => String(props.node.props?.suffixIcon ?? ''))
const prefixText = computed(() =>
  String(props.node.props?.prefix ?? props.node.props?.prefixText ?? ''),
)
const suffixText = computed(() =>
  String(props.node.props?.suffix ?? props.node.props?.suffixText ?? ''),
)
const prepend = computed(() => String(props.node.props?.prepend ?? ''))
const append = computed(() => String(props.node.props?.append ?? ''))

const formatError = computed(() => {
  const byFormat = validateInputByFormat(props.modelValue, format.value)
  if (byFormat) return byFormat
  return validateInputMaxlength(
    props.modelValue,
    props.node.props as Record<string, unknown> | undefined,
  )
})

function sanitizeRaw(raw: string) {
  let text = sanitizeInputByFormat(raw, format.value)
  const max = maxlength.value
  if (max > 0 && text.length > max) text = text.slice(0, max)
  return text
}

function onInputValue(raw: string) {
  emit('update:modelValue', sanitizeRaw(raw))
}

async function onScan() {
  if (isDisabled.value || props.preview) return
  const fn = adapters?.scan
  if (!fn) {
    console.warn(`[SdInput] ${missingAdapterHint('scan')}`)
    return
  }
  scanBusy.value = true
  try {
    const res = await fn()
    if (!res?.text) return
    emit('update:modelValue', sanitizeRaw(res.text))
    if (props.node.props?.scanEditable === false) scanLocked.value = true
  } finally {
    scanBusy.value = false
  }
}

async function onVoice() {
  if (isDisabled.value || props.preview) return
  const fn = adapters?.voiceInput
  if (!fn) {
    console.warn(`[SdInput] ${missingAdapterHint('voiceInput')}`)
    return
  }
  voiceBusy.value = true
  try {
    const text = await fn()
    if (text == null || text === '') return
    emit('update:modelValue', sanitizeRaw(text))
  } finally {
    voiceBusy.value = false
  }
}
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '单行文本'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdInputPrimitive
      :model-value="String(modelValue ?? '')"
      :type="inputType"
      :placeholder="placeholder"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      :maxlength="maxlength"
      :minlength="minlength"
      :clearable="clearable"
      :show-password="showPassword"
      :show-word-limit="showWordLimit"
      :prefix-icon="prefixIcon"
      :suffix-icon="suffixIcon"
      :prefix-text="prefixText"
      :suffix-text="suffixText"
      :prepend="prepend"
      :append="append"
      :parser="sanitizeRaw"
      :show-scan="showScan"
      :show-voice="showVoice"
      :scan-busy="scanBusy"
      :voice-busy="voiceBusy"
      @update:model-value="onInputValue"
      @blur="emit('blur', $event)"
      @scan="onScan"
      @voice="onVoice"
    />
    <p v-if="formatError && !preview" class="sd-field__error">
      {{ formatError }}
    </p>
  </div>
</template>
