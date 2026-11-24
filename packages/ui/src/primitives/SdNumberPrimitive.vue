<script setup lang="ts">
/**
 * Number 原语 · 对标 Element Plus InputNumber（真步进）
 * + 氚云：precision / thousandSeparator
 */
import { computed, ref, watch } from 'vue'
import SdIcon from '../icons/SdIcon.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: number | null
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    min?: number
    max?: number
    step?: number
    stepStrictly?: boolean
    precision?: number | null
    thousandSeparator?: boolean
    controls?: boolean
    controlsPosition?: 'right' | ''
    size?: 'sm' | 'md' | 'lg'
    id?: string
    name?: string
    clearable?: boolean
    /** EP：清除后的值，默认 null */
    valueOnClear?: number | null
    /** 右侧后缀（百分比为 `%`） */
    suffix?: string
  }>(),
  {
    modelValue: null,
    placeholder: '',
    disabled: false,
    readonly: false,
    step: 1,
    stepStrictly: false,
    precision: null,
    thousandSeparator: false,
    controls: true,
    controlsPosition: 'right',
    size: 'md',
    clearable: true,
    valueOnClear: null,
    suffix: '',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
  change: [value: number | null]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  clear: []
}>()

const focused = ref(false)
const hovered = ref(false)
const draft = ref('')

const stepNum = computed(() => {
  const s = Number(props.step)
  return Number.isFinite(s) && s !== 0 ? Math.abs(s) : 1
})

const precisionNum = computed(() => {
  if (props.precision == null || props.precision === ('' as unknown as null)) {
    return null
  }
  const n = Number(props.precision)
  return Number.isFinite(n) && n >= 0 ? Math.min(8, Math.floor(n)) : null
})

function clamp(n: number): number {
  let v = n
  if (props.min != null && Number.isFinite(props.min) && v < props.min) v = props.min
  if (props.max != null && Number.isFinite(props.max) && v > props.max) v = props.max
  return v
}

function applyPrecision(n: number): number {
  const p = precisionNum.value
  if (p == null) return n
  const f = 10 ** p
  return Math.round(n * f) / f
}

function applyStepStrict(n: number): number {
  if (!props.stepStrictly) return n
  const s = stepNum.value
  const base = props.min != null && Number.isFinite(props.min) ? props.min : 0
  const steps = Math.round((n - base) / s)
  return base + steps * s
}

function normalize(n: number): number {
  return applyPrecision(clamp(applyStepStrict(n)))
}

function formatDisplay(n: number | null, forEdit: boolean): string {
  if (n == null || Number.isNaN(n)) return ''
  let s =
    precisionNum.value != null ? n.toFixed(precisionNum.value) : String(n)
  if (!forEdit && props.thousandSeparator) {
    const [intPart, dec] = s.split('.')
    const sign = intPart.startsWith('-') ? '-' : ''
    const abs = intPart.replace('-', '')
    const withSep = abs.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    s = dec != null ? `${sign}${withSep}.${dec}` : `${sign}${withSep}`
  }
  return s
}

function parseDraft(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim()
  if (cleaned === '' || cleaned === '-' || cleaned === '.') return null
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : null
}

function syncFromModel() {
  draft.value = formatDisplay(props.modelValue ?? null, focused.value)
}

watch(
  () => [props.modelValue, props.precision, props.thousandSeparator] as const,
  () => {
    if (!focused.value) syncFromModel()
  },
  { immediate: true },
)

const hasValue = computed(
  () => props.modelValue != null && !Number.isNaN(props.modelValue),
)
const canClear = computed(
  () =>
    props.clearable &&
    hasValue.value &&
    !props.disabled &&
    !props.readonly,
)
const clearVisible = computed(
  () => canClear.value && (hovered.value || focused.value),
)

const hasSuffix = computed(() => Boolean(String(props.suffix || '').trim()))

const atMin = computed(() => {
  if (props.modelValue == null || props.min == null) return false
  return props.modelValue <= props.min
})
const atMax = computed(() => {
  if (props.modelValue == null || props.max == null) return false
  return props.modelValue >= props.max
})

function commit(n: number | null, asChange = false) {
  const next = n == null ? null : normalize(n)
  emit('update:modelValue', next)
  if (asChange) emit('change', next)
  if (!focused.value) {
    draft.value = formatDisplay(next, false)
  } else if (next != null) {
    draft.value = formatDisplay(next, true)
  }
}

function stepBy(dir: 1 | -1) {
  if (props.disabled || props.readonly) return
  const cur = props.modelValue
  const base =
    cur != null && Number.isFinite(cur)
      ? cur
      : props.min != null && Number.isFinite(props.min)
        ? props.min
        : 0
  commit(normalize(base + dir * stepNum.value), true)
}

function onInput(e: Event) {
  const v = (e.target as HTMLInputElement).value
  draft.value = v
  const parsed = parseDraft(v)
  if (parsed == null && v.replace(/,/g, '').trim() === '') {
    emit('update:modelValue', null)
    return
  }
  if (parsed != null) emit('update:modelValue', parsed)
}

function onFocus(e: FocusEvent) {
  focused.value = true
  draft.value = formatDisplay(props.modelValue ?? null, true)
  emit('focus', e)
}

function onBlur(e: FocusEvent) {
  focused.value = false
  const parsed = parseDraft(draft.value)
  commit(parsed, true)
  emit('blur', e)
}

function onClear(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  const v = props.valueOnClear
  commit(v == null ? null : normalize(Number(v)), true)
  emit('clear')
}

function onKeydown(e: KeyboardEvent) {
  if (props.disabled || props.readonly) return
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    stepBy(1)
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    stepBy(-1)
  }
}
</script>

<template>
  <div
    class="sd-number"
    :class="[
      `sd-number--${size}`,
      {
        'is-disabled': disabled,
        'is-focused': focused,
        'has-controls': controls,
        'controls-right': controls && controlsPosition === 'right',
        'controls-both': controls && controlsPosition !== 'right',
        'has-suffix': hasSuffix,
      },
    ]"
    @mouseenter="hovered = true"
    @mouseleave="hovered = false"
  >
    <!-- EP 默认：左减右增 -->
    <button
      v-if="controls && controlsPosition !== 'right'"
      type="button"
      class="sd-number__side-btn sd-number__side-btn--dec"
      tabindex="-1"
      :disabled="disabled || readonly || atMin"
      aria-label="减少"
      @mousedown.prevent="stepBy(-1)"
    >
      <SdIcon name="minus" :size="12" />
    </button>

    <div
      class="sd-input-wrap sd-number__wrap"
      :class="{
        'is-clearable': clearable,
        'has-value': hasValue,
        'is-clear-visible': clearVisible,
        'is-disabled': disabled,
        'is-focused': focused,
      }"
    >
      <input
        class="sd-input sd-control sd-number__input"
        type="text"
        inputmode="decimal"
        :id="id"
        :name="name"
        :value="draft"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        autocomplete="off"
        @input="onInput"
        @keydown="onKeydown"
        @focus="onFocus"
        @blur="onBlur"
      />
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
    </div>

    <span
      v-if="hasSuffix"
      class="sd-number__suffix"
      :class="{ 'is-disabled': disabled }"
      aria-hidden="true"
    >{{ suffix }}</span>

    <button
      v-if="controls && controlsPosition !== 'right'"
      type="button"
      class="sd-number__side-btn sd-number__side-btn--inc"
      tabindex="-1"
      :disabled="disabled || readonly || atMax"
      aria-label="增加"
      @mousedown.prevent="stepBy(1)"
    >
      <SdIcon name="plus" :size="12" />
    </button>

    <!-- EP controls-position=right：右侧上下叠放 -->
    <div
      v-if="controls && controlsPosition === 'right'"
      class="sd-number__controls"
      aria-hidden="false"
    >
      <button
        type="button"
        class="sd-number__btn sd-number__btn--up"
        tabindex="-1"
        :disabled="disabled || readonly || atMax"
        aria-label="增加"
        @mousedown.prevent="stepBy(1)"
      >
        <SdIcon name="chevronUp" :size="12" />
      </button>
      <button
        type="button"
        class="sd-number__btn sd-number__btn--down"
        tabindex="-1"
        :disabled="disabled || readonly || atMin"
        aria-label="减少"
        @mousedown.prevent="stepBy(-1)"
      >
        <SdIcon name="chevronUp" :size="12" class="sd-number__chevron-down" />
      </button>
    </div>
  </div>
</template>
