<script setup lang="ts">
/**
 * Select 原语 · 对齐 Element Plus Select
 * Reka Portal + filterable / clearable / multiple / collapseTags / allowCreate
 */
import { computed, ref, watch } from 'vue'
import {
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from 'reka-ui'
import type { SelectOption } from '../types'
import { optionTagTextColor } from '../optionColors'
import { Select as SelectRoot } from '../shadcn'
import SdIcon from '../icons/SdIcon.vue'

defineOptions({ inheritAttrs: false })

export type SelectModel = string | string[]

/** Reka SelectItem 禁止 value=""；空串用哨兵往返映射 */
const EMPTY_VALUE = '__sd_empty__'

function toItemValue(v: string): string {
  return v === '' ? EMPTY_VALUE : v
}
function fromItemValue(v: string): string {
  return v === EMPTY_VALUE ? '' : v
}

const props = withDefaults(
  defineProps<{
    modelValue?: string | number | string[] | null
    options?: SelectOption[]
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    size?: 'sm' | 'md' | 'lg'
    id?: string
    name?: string
    clearable?: boolean
    filterable?: boolean
    colorful?: boolean
    /** EP multiple */
    multiple?: boolean
    /** EP collapse-tags */
    collapseTags?: boolean
    /** EP allow-create（需配合 filterable） */
    allowCreate?: boolean
    /** EP remote：本地不过滤，向外抛 remote-method */
    remote?: boolean
    /** 远程加载中 */
    remoteLoading?: boolean
  }>(),
  {
    modelValue: '',
    options: () => [],
    placeholder: '请选择',
    disabled: false,
    readonly: false,
    size: 'md',
    clearable: true,
    filterable: false,
    colorful: false,
    multiple: false,
    collapseTags: false,
    allowCreate: false,
    remote: false,
    remoteLoading: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: SelectModel]
  change: [value: SelectModel]
  clear: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  /** EP remote-method */
  'remote-method': [query: string]
}>()

const open = ref(false)
const hovered = ref(false)
const focused = ref(false)
const filterText = ref('')

watch(open, (v) => {
  if (!v) filterText.value = ''
  else if (props.remote) emit('remote-method', '')
})

watch(filterText, (q) => {
  if (props.remote) emit('remote-method', q)
})

const locked = computed(() => props.disabled || props.readonly)
/** 只读不打 disabled，设计态默认值/彩色可正常显示 */
const nativeDisabled = computed(() => props.disabled)

const selectedValues = computed<string[]>(() => {
  const v = props.modelValue
  if (props.multiple) {
    if (Array.isArray(v)) return v.map(String)
    if (v == null || v === '') return []
    return [String(v)]
  }
  if (Array.isArray(v)) {
    return v[0] == null ? [] : [String(v[0])]
  }
  // 单选：'' 可能是「空选项」合法值，勿直接当成未选
  if (v == null) return []
  return [String(v)]
})

const hasEmptyOption = computed(() =>
  props.options.some((o) => String(o.value ?? '') === ''),
)

const hasValue = computed(() => {
  if (!selectedValues.value.length) return false
  const only = selectedValues.value[0]
  // 无空选项时，'' 表示未选（占位）
  if (only === '' && !hasEmptyOption.value) return false
  return true
})
const canClear = computed(
  () => props.clearable && hasValue.value && !locked.value,
)
const clearVisible = computed(
  () => canClear.value && (hovered.value || focused.value || open.value),
)

const filteredOptions = computed(() => {
  if (props.remote) return props.options
  const q = filterText.value.trim().toLowerCase()
  if (!props.filterable || !q) return props.options
  return props.options.filter((o) => {
    const label = String(o.label ?? '').toLowerCase()
    const value = String(o.value ?? '').toLowerCase()
    return label.includes(q) || value.includes(q)
  })
})

const canCreate = computed(() => {
  if (!props.allowCreate || !props.filterable) return false
  const q = filterText.value.trim()
  if (!q) return false
  return !props.options.some(
    (o) => String(o.value) === q || String(o.label) === q,
  )
})

const selectedLabel = computed(() => {
  if (props.multiple) {
    const labels = selectedValues.value.map((v) => {
      const hit = props.options.find((o) => String(o.value) === v)
      return hit?.label ?? v
    })
    if (!labels.length) return ''
    if (props.collapseTags && labels.length > 1) {
      return `${labels[0]} +${labels.length - 1}`
    }
    return labels.join('、')
  }
  const v = selectedValues.value[0]
  if (v == null) return ''
  return props.options.find((o) => String(o.value) === v)?.label ?? v
})

/** 触发器内标签：多选始终；单选+彩色也对标氚云色块 */
const showTags = computed(
  () => hasValue.value && (props.multiple || props.colorful),
)

type SelectTag = {
  value: string
  label: string
  color?: string
}

const displayTags = computed<SelectTag[]>(() => {
  const all = selectedValues.value.map((v) => {
    const hit = props.options.find((o) => String(o.value) === v)
    return {
      value: v,
      label: String(hit?.label ?? v),
      color: hit?.color,
    }
  })
  if (props.multiple && props.collapseTags && all.length > 1) {
    return all.slice(0, 1)
  }
  return all
})

const collapsedCount = computed(() => {
  if (!props.multiple || !props.collapseTags) return 0
  return Math.max(0, selectedValues.value.length - 1)
})

function optColor(opt: SelectOption) {
  return opt.color || '#FFDFDF'
}

function tagStyle(tag: SelectTag) {
  if (!props.colorful) {
    return undefined
  }
  const bg = tag.color || '#FFDFDF'
  return {
    background: bg,
    color: optionTagTextColor(bg),
  }
}

function badgeStyle(opt: SelectOption) {
  const bg = optColor(opt)
  return {
    background: bg,
    color: optionTagTextColor(bg),
  }
}

function removeTag(value: string, e: Event) {
  e.preventDefault()
  e.stopPropagation()
  /* 阻止冒泡到 SelectTrigger，避免关掉标签却打开面板 */
  if (typeof (e as MouseEvent).stopImmediatePropagation === 'function') {
    ;(e as MouseEvent).stopImmediatePropagation()
  }
  if (locked.value) return
  open.value = false
  if (props.multiple) {
    emitValue(selectedValues.value.filter((v) => v !== value))
    return
  }
  emitValue('')
  emit('clear')
}

function emitValue(next: SelectModel) {
  emit('update:modelValue', next)
  emit('change', next)
}

function onUpdate(v: unknown) {
  if (locked.value) return
  if (props.multiple) {
    const arr = Array.isArray(v)
      ? v.map((x) => fromItemValue(String(x)))
      : v == null || v === ''
        ? []
        : [fromItemValue(String(v))]
    emitValue(arr)
    return
  }
  emitValue(v == null ? '' : fromItemValue(String(v)))
  open.value = false
}

function onCreate() {
  if (locked.value || !canCreate.value) return
  const q = filterText.value.trim()
  if (props.multiple) {
    const next = [...selectedValues.value]
    if (!next.includes(q)) next.push(q)
    emitValue(next)
  } else {
    emitValue(q)
    open.value = false
  }
  filterText.value = ''
}

function onClear(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  emitValue(props.multiple ? [] : '')
  emit('clear')
  open.value = false
}

function onOpenChange(v: boolean) {
  if (locked.value) {
    open.value = false
    return
  }
  open.value = v
}

function onFocus(e: FocusEvent) {
  focused.value = true
  emit('focus', e)
}

function onBlur(e: FocusEvent) {
  focused.value = false
  emit('blur', e)
}

const rootModel = computed(() => {
  if (props.multiple) {
    return selectedValues.value.length
      ? selectedValues.value.map(toItemValue)
      : undefined
  }
  if (!hasValue.value) return undefined
  const v = selectedValues.value[0]
  if (v == null) return undefined
  return toItemValue(v)
})

const itemOptions = computed(() =>
  filteredOptions.value.map((o) => ({
    ...o,
    itemValue: toItemValue(String(o.value ?? '')),
  })),
)
</script>

<template>
  <SelectRoot
    :model-value="rootModel"
    :open="open"
    :disabled="nativeDisabled"
    :name="name"
    :multiple="multiple"
    :class="[
      `sd-select--${size}`,
      {
        'is-open': open,
        'is-disabled': disabled,
        'is-readonly': readonly && !disabled,
        'has-value': hasValue,
        'is-clear-visible': clearVisible,
        'is-filterable': filterable,
        'is-colorful': colorful,
        'is-multiple': multiple,
      },
    ]"
    @update:model-value="onUpdate"
    @update:open="onOpenChange"
  >
    <div
      class="sd-select__control"
      @mouseenter="hovered = true"
      @mouseleave="hovered = false"
    >
      <SelectTrigger
        class="sd-select__trigger sd-input sd-control"
        :class="[
          `sd-input--${size}`,
          { 'is-tags': showTags, 'is-multiple': multiple },
        ]"
        :id="id"
        :disabled="nativeDisabled"
        @focus="onFocus"
        @blur="onBlur"
      >
        <div v-if="showTags" class="sd-select__tags">
          <span
            v-for="tag in displayTags"
            :key="tag.value"
            class="sd-select__tag"
            :class="{ 'is-colorful': colorful }"
            :style="tagStyle(tag)"
          >
            <span class="sd-select__tag-text">{{ tag.label }}</span>
            <button
              type="button"
              class="sd-select__tag-close"
              tabindex="-1"
              :disabled="locked"
              :aria-label="`移除 ${tag.label}`"
              @pointerdown.stop.prevent="removeTag(tag.value, $event)"
              @mousedown.stop.prevent="removeTag(tag.value, $event)"
              @click.stop.prevent
            >
              <SdIcon name="close" :size="10" />
            </button>
          </span>
          <span v-if="collapsedCount > 0" class="sd-select__tag is-more">
            +{{ collapsedCount }}
          </span>
        </div>
        <SelectValue
          v-else
          class="sd-select__value"
          :class="{ 'is-placeholder': !hasValue }"
          :placeholder="placeholder"
        >
          {{ hasValue ? selectedLabel : placeholder }}
        </SelectValue>
        <SelectIcon class="sd-select__icon-slot">
          <SdIcon name="chevronDown" class="sd-select__chevron" :size="14" />
        </SelectIcon>
      </SelectTrigger>
      <div class="sd-select__suffix" aria-hidden="false">
        <button
          v-if="clearVisible"
          type="button"
          class="sd-affix-btn"
          tabindex="-1"
          aria-label="清除"
          title="清除"
          @mousedown.prevent="onClear"
        >
          <SdIcon name="circleX" :size="14" />
        </button>
        <SdIcon
          v-else
          name="chevronDown"
          class="sd-select__chevron"
          :size="14"
        />
      </div>
    </div>

    <SelectPortal>
      <SelectContent
        class="sd-select__panel"
        position="popper"
        :side-offset="4"
        :avoid-collisions="true"
      >
        <div v-if="filterable || remote" class="sd-select__filter" @mousedown.stop>
          <input
            v-model="filterText"
            type="text"
            class="sd-select__filter-input sd-control"
            placeholder="搜索"
            @keydown.stop
            @keydown.enter.prevent="onCreate"
          />
        </div>
        <SelectViewport class="sd-select__viewport">
          <div v-if="remote && remoteLoading" class="sd-select__empty">加载中…</div>
          <div
            v-else-if="remote && !itemOptions.length"
            class="sd-select__empty"
          >
            无匹配选项
          </div>
          <button
            v-if="canCreate"
            type="button"
            class="sd-select__option sd-select__create"
            @mousedown.prevent="onCreate"
          >
            创建「{{ filterText.trim() }}」
          </button>
          <SelectItem
            v-for="opt in itemOptions"
            :key="opt.itemValue"
            class="sd-select__option"
            :class="{ 'is-colorful': colorful }"
            :value="opt.itemValue"
          >
            <SelectItemText class="sd-select__option-label">
              <span
                v-if="colorful"
                class="sd-select__badge"
                :style="badgeStyle(opt)"
              >
                {{ opt.label }}
              </span>
              <template v-else>{{ opt.label }}</template>
            </SelectItemText>
            <SelectItemIndicator class="sd-select__check">
              <SdIcon name="check" :size="14" />
            </SelectItemIndicator>
          </SelectItem>
          <div v-if="!itemOptions.length && !canCreate" class="sd-select__empty">
            暂无选项
          </div>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
