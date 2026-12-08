<script setup lang="ts">
/**
 * Input 原语 · 能力对标 Element Plus Input + shadcn Input Group
 *
 * EP：clearable / show-password / show-word-limit / prefix·suffix / prepend·append /
 *     formatter·parser / size / disabled·readonly / events
 * 扩展按钮：scan / voice（氚云，由字段壳打开）
 */
import { computed, ref, useAttrs, useSlots, watch } from 'vue'
import SdIcon from '../icons/SdIcon.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: string | number | null
    type?: 'text' | 'password' | 'search' | 'email' | 'tel' | 'url' | 'number' | (string & {})
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    size?: 'sm' | 'md' | 'lg'
    id?: string
    name?: string
    maxlength?: number | string
    minlength?: number | string
    autocomplete?: string
    clearable?: boolean
    showPassword?: boolean
    showWordLimit?: boolean
    prefixIcon?: string
    suffixIcon?: string
    prefixText?: string
    suffixText?: string
    prepend?: string
    append?: string
    formatter?: (value: string) => string
    parser?: (value: string) => string
    showScan?: boolean
    showVoice?: boolean
    scanBusy?: boolean
    voiceBusy?: boolean
  }>(),
  {
    modelValue: '',
    type: 'text',
    placeholder: '',
    disabled: false,
    readonly: false,
    size: 'md',
    clearable: true,
    showPassword: false,
    showWordLimit: false,
    prefixIcon: '',
    suffixIcon: '',
    prefixText: '',
    suffixText: '',
    prepend: '',
    append: '',
    showScan: false,
    showVoice: false,
    scanBusy: false,
    voiceBusy: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
  clear: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  scan: []
  voice: []
}>()

const attrs = useAttrs()
const slots = useSlots()

const modelDraft = ref(props.modelValue == null ? '' : String(props.modelValue))
const displayDraft = ref(formatOut(modelDraft.value))

watch(
  () => props.modelValue,
  (v) => {
    const next = v == null ? '' : String(v)
    /* 父级校正（如手机号过滤掉汉字）时，即使聚焦也必须回写，否则屏上仍是非法字符 */
    if (next === modelDraft.value && next === displayDraft.value) return
    modelDraft.value = next
    displayDraft.value = focused.value ? next : formatOut(next)
  },
)

const hovered = ref(false)
const focused = ref(false)
const passwordVisible = ref(false)

function formatOut(raw: string): string {
  return props.formatter ? props.formatter(raw) : raw
}

function parseIn(display: string): string {
  return props.parser ? props.parser(display) : display
}

const hasValue = computed(() => modelDraft.value !== '')

const canClear = computed(
  () => props.clearable && hasValue.value && !props.disabled && !props.readonly,
)

const clearVisible = computed(() => canClear.value && (hovered.value || focused.value))

const maxLen = computed(() => {
  if (props.maxlength == null || props.maxlength === '') return undefined
  const n = Number(props.maxlength)
  return Number.isFinite(n) && n >= 0 ? n : undefined
})

/** 开启字数统计即显示；有 maxlength 时显示 n / max，否则仅当前字数 */
const showCount = computed(() => Boolean(props.showWordLimit))

const countText = computed(() => {
  const n = modelDraft.value.length
  return maxLen.value != null ? `${n} / ${maxLen.value}` : String(n)
})

const nativeType = computed(() => {
  if (props.showPassword) return passwordVisible.value ? 'text' : 'password'
  return props.type || 'text'
})

const hasPrefix = computed(
  () => Boolean(slots.prefix || props.prefixIcon || props.prefixText),
)

const hasSuffixExtras = computed(
  () =>
    Boolean(
      slots.suffix ||
        props.suffixIcon ||
        props.suffixText ||
        canClear.value ||
        props.showPassword ||
        showCount.value ||
        props.showScan ||
        props.showVoice,
    ),
)

const hasPrepend = computed(() => Boolean(slots.prepend || props.prepend))
const hasAppend = computed(() => Boolean(slots.append || props.append))
const isGroup = computed(() => hasPrepend.value || hasAppend.value)

const suffixPadClass = computed(() => {
  let n = 0
  if (canClear.value) n += 1
  if (props.showPassword) n += 1
  if (showCount.value) n += 1
  if (props.showScan) n += 1
  if (props.showVoice) n += 1
  if (slots.suffix || props.suffixIcon || props.suffixText) n += 1
  if (n <= 1) return 'has-suffix-1'
  if (n === 2) return 'has-suffix-2'
  if (n === 3) return 'has-suffix-3'
  return 'has-suffix-4'
})

function commitDisplay(display: string, asChange = false) {
  let parsed = parseIn(display)
  if (maxLen.value != null && parsed.length > maxLen.value) {
    parsed = parsed.slice(0, maxLen.value)
  }
  modelDraft.value = parsed
  /*
   * 有 formatter 时聚焦态保留用户键入（千分位等）；无 formatter 时立刻用 parsed
   * 回写，否则手机号等 parser 滤掉汉字后屏上仍显示脏值，且父级空→空时 watch 不触发。
   */
  displayDraft.value = props.formatter
    ? focused.value
      ? display
      : formatOut(parsed)
    : focused.value
      ? parsed
      : formatOut(parsed)
  emit('update:modelValue', parsed)
  if (asChange) emit('change', parsed)
}

function onInput(e: Event) {
  const el = e.target as HTMLInputElement
  commitDisplay(el.value, false)
  /* 同一次 input 里浏览器可能仍保留键入字符，强制与滤后 draft 对齐 */
  if (el.value !== displayDraft.value) el.value = displayDraft.value
}

function onChange(e: Event) {
  commitDisplay((e.target as HTMLInputElement).value, true)
}

function onFocus(e: FocusEvent) {
  focused.value = true
  displayDraft.value = modelDraft.value
  emit('focus', e)
}

function onBlur(e: FocusEvent) {
  focused.value = false
  displayDraft.value = formatOut(modelDraft.value)
  emit('blur', e)
}

function onClear(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  modelDraft.value = ''
  displayDraft.value = ''
  emit('update:modelValue', '')
  emit('change', '')
  emit('clear')
}

function togglePassword(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  passwordVisible.value = !passwordVisible.value
}

function onScan(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  if (props.disabled) return
  emit('scan')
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
    class="sd-input-group"
    :class="[
      `sd-input-group--${size}`,
      {
        'is-group': isGroup,
        'is-disabled': disabled,
        'is-focused': focused,
        'has-prepend': hasPrepend,
        'has-append': hasAppend,
      },
    ]"
  >
    <div v-if="hasPrepend" class="sd-input-group__addon sd-input-group__prepend">
      <slot name="prepend">{{ prepend }}</slot>
    </div>

    <div
      class="sd-input-wrap"
      :class="[
        `sd-input-wrap--${size}`,
        suffixPadClass,
        {
          'is-clearable': clearable,
          'has-value': hasValue,
          'is-clear-visible': clearVisible,
          'is-disabled': disabled,
          'is-focused': focused,
          'has-prefix': hasPrefix,
          'has-suffix': hasSuffixExtras,
          'has-count': showCount,
          'is-password': showPassword,
        },
      ]"
      @mouseenter="hovered = true"
      @mouseleave="hovered = false"
    >
      <span v-if="hasPrefix" class="sd-input__prefix">
        <slot name="prefix">
          <SdIcon v-if="prefixIcon" :name="prefixIcon" :size="14" class="sd-input__affix-icon" />
          <span v-if="prefixText" class="sd-input__affix-text">{{ prefixText }}</span>
        </slot>
      </span>

      <input
        class="sd-input sd-control"
        :class="[`sd-input--${size}`]"
        :type="nativeType"
        :id="id"
        :name="name"
        :value="displayDraft"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :maxlength="maxLen"
        :minlength="minlength != null && minlength !== '' ? Number(minlength) : undefined"
        :autocomplete="autocomplete"
        v-bind="attrs"
        @input="onInput"
        @change="onChange"
        @focus="onFocus"
        @blur="onBlur"
      />

      <span v-if="hasSuffixExtras" class="sd-input__suffix">
        <button
          v-if="canClear"
          type="button"
          class="sd-input__clear"
          :class="{ 'is-visible': clearVisible }"
          tabindex="-1"
          aria-label="清除"
          title="清除"
          @mousedown.prevent="onClear"
        >
          <SdIcon name="circleX" :size="14" />
        </button>

        <button
          v-if="showPassword"
          type="button"
          class="sd-input__eye"
          tabindex="-1"
          :aria-label="passwordVisible ? '隐藏密码' : '显示密码'"
          :title="passwordVisible ? '隐藏密码' : '显示密码'"
          @mousedown.prevent="togglePassword"
        >
          <SdIcon :name="passwordVisible ? 'eyeOff' : 'eye'" :size="14" />
        </button>

        <button
          v-if="showScan"
          type="button"
          class="sd-input__action"
          tabindex="-1"
          :disabled="disabled || scanBusy"
          aria-label="扫码输入"
          title="扫码输入"
          @mousedown.prevent="onScan"
        >
          <SdIcon name="scan" :size="14" />
        </button>

        <button
          v-if="showVoice"
          type="button"
          class="sd-input__action"
          tabindex="-1"
          :disabled="disabled || voiceBusy"
          aria-label="AI 语音录入"
          title="AI 语音录入"
          @mousedown.prevent="onVoice"
        >
          <SdIcon name="mic" :size="14" />
        </button>

        <slot name="suffix">
          <SdIcon v-if="suffixIcon" :name="suffixIcon" :size="14" class="sd-input__affix-icon" />
          <span v-if="suffixText" class="sd-input__affix-text">{{ suffixText }}</span>
        </slot>

        <span v-if="showCount" class="sd-input__count" aria-live="polite">{{ countText }}</span>
      </span>
    </div>

    <div v-if="hasAppend" class="sd-input-group__addon sd-input-group__append">
      <slot name="append">{{ append }}</slot>
    </div>
  </div>
</template>
