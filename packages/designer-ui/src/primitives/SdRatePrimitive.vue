<script setup lang="ts">
/**
 * 评分原语 · 对标钉钉 Rate
 * max / allowHalf / clearable / showScore / icon / category / disabled·readonly
 */
import { computed, ref } from 'vue'
import SdIcon from '../icons/SdIcon.vue'
import {
  isRateNumberIcon,
  normalizeRateCategory,
  normalizeRateIcon,
  rateCategoryText,
  rateIconColor,
  rateIconGlyph,
} from '../rateCatalog'

const props = withDefaults(
  defineProps<{
    modelValue?: number | null
    /** 星级上限，默认 5 */
    max?: number
    allowHalf?: boolean
    /** 再点当前分清空为 0 */
    clearable?: boolean
    disabled?: boolean
    readonly?: boolean
    showScore?: boolean
    /** 预设图标：star / number / heart / … */
    icon?: string
    /** 评分类别：satisfaction 等；空为无 */
    category?: string
    size?: 'sm' | 'md'
  }>(),
  {
    modelValue: 0,
    max: 5,
    allowHalf: false,
    clearable: true,
    disabled: false,
    readonly: false,
    showScore: false,
    icon: 'star',
    category: '',
    size: 'md',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
  change: [value: number]
}>()

const hoverValue = ref<number | null>(null)

const starCount = computed(() => {
  const n = Number(props.max)
  if (!Number.isFinite(n) || n < 1) return 5
  return Math.min(10, Math.floor(n))
})

const iconKey = computed(() => normalizeRateIcon(props.icon))
const glyphName = computed(() => rateIconGlyph(iconKey.value))
const numberMode = computed(() => isRateNumberIcon(iconKey.value))
const fillColor = computed(() => rateIconColor(iconKey.value))
const categoryKey = computed(() => normalizeRateCategory(props.category))

const iconSize = computed(() => (props.size === 'sm' ? 16 : 20))

const current = computed(() => {
  const n = Number(props.modelValue)
  return Number.isFinite(n) ? n : 0
})

const displayValue = computed(() =>
  hoverValue.value == null ? current.value : hoverValue.value,
)

const categoryLabel = computed(() =>
  rateCategoryText(categoryKey.value, displayValue.value, starCount.value),
)

const showCategory = computed(
  () => Boolean(categoryKey.value) && Boolean(categoryLabel.value),
)

const locked = computed(() => props.disabled || props.readonly)

function scoreFromEvent(index: number, e: MouseEvent): number {
  if (!props.allowHalf) return index + 1
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const half = e.clientX - rect.left < rect.width / 2
  return half ? index + 0.5 : index + 1
}

function onMove(index: number, e: MouseEvent) {
  if (locked.value) return
  hoverValue.value = scoreFromEvent(index, e)
}

function onLeave() {
  hoverValue.value = null
}

function onClick(index: number, e: MouseEvent) {
  if (locked.value) return
  let next = scoreFromEvent(index, e)
  if (props.clearable && Object.is(next, current.value)) next = 0
  emit('update:modelValue', next)
  emit('change', next)
  hoverValue.value = null
}

function itemState(index: number): 'full' | 'half' | 'void' {
  const v = displayValue.value
  if (v >= index + 1) return 'full'
  if (v >= index + 0.5) return 'half'
  return 'void'
}
</script>

<template>
  <div
    class="sd-rate"
    :class="[
      `is-${size}`,
      {
        'is-disabled': disabled,
        'is-readonly': readonly && !disabled,
        'is-number': numberMode,
      },
    ]"
    :style="{ '--sd-rate-fill': fillColor }"
    role="slider"
    :aria-valuemin="0"
    :aria-valuemax="starCount"
    :aria-valuenow="current"
    :aria-disabled="disabled || undefined"
    :aria-readonly="readonly || undefined"
    @mouseleave="onLeave"
  >
    <button
      v-for="i in starCount"
      :key="i"
      type="button"
      class="sd-rate__item"
      :class="`is-${itemState(i - 1)}`"
      :disabled="disabled"
      :tabindex="locked ? -1 : 0"
      @mousemove="onMove(i - 1, $event)"
      @click="onClick(i - 1, $event)"
    >
      <template v-if="numberMode">
        <span class="sd-rate__digit sd-rate__digit--void" aria-hidden="true">{{
          i
        }}</span>
        <span class="sd-rate__digit sd-rate__digit--fill" aria-hidden="true">{{
          i
        }}</span>
      </template>
      <template v-else>
        <span class="sd-rate__icon sd-rate__icon--void" aria-hidden="true">
          <SdIcon :name="glyphName" :size="iconSize" />
        </span>
        <span class="sd-rate__icon sd-rate__icon--fill" aria-hidden="true">
          <SdIcon :name="glyphName" :size="iconSize" />
        </span>
      </template>
    </button>
    <span v-if="showCategory" class="sd-rate__texts">{{ categoryLabel }}</span>
    <span v-else-if="showScore" class="sd-rate__score">{{ current || 0 }}</span>
  </div>
</template>
