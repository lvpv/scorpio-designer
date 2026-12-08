<script setup lang="ts">
/**
 * 图标选择原语 · 触发器 + 浮层网格（可搜索 / 可清除）
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SdIcon from '../icons/SdIcon.vue'
import { hasIcon } from '../icons/registry'
import {
  defaultIconSelectNames,
  resolveIconSelectNames,
} from '../iconSelectCatalog'

const props = withDefaults(
  defineProps<{
    modelValue?: string | null
    icons?: unknown
    placeholder?: string
    clearable?: boolean
    searchable?: boolean
    /** 触发器是否显示图标名；评分等场景可只留字形 */
    showName?: boolean
    disabled?: boolean
    readonly?: boolean
    size?: 'sm' | 'md'
  }>(),
  {
    modelValue: '',
    placeholder: '选择图标',
    clearable: true,
    searchable: true,
    showName: true,
    disabled: false,
    readonly: false,
    size: 'md',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()

const open = ref(false)
const query = ref('')
const rootRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelPos = ref({ top: 0, left: 0 })

const locked = computed(() => props.disabled || props.readonly)
const current = computed(() => {
  const v = String(props.modelValue ?? '').trim()
  return v && hasIcon(v) ? v : ''
})

const allIcons = computed(() => {
  const list = resolveIconSelectNames(props.icons)
  return list.length ? list : defaultIconSelectNames()
})

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return allIcons.value
  return allIcons.value.filter((n) => n.toLowerCase().includes(q))
})

function placePanel() {
  const el = rootRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const width = 280
  const left = Math.min(
    Math.max(8, r.left),
    window.innerWidth - width - 8,
  )
  const top = Math.min(r.bottom + 6, window.innerHeight - 280)
  panelPos.value = { top, left }
}

function toggle() {
  if (locked.value) return
  open.value = !open.value
  if (open.value) {
    query.value = ''
    placePanel()
  }
}

function pick(name: string) {
  emit('update:modelValue', name)
  emit('change', name)
  open.value = false
}

function clear(e?: Event) {
  e?.preventDefault()
  e?.stopPropagation()
  if (locked.value || !props.clearable) return
  emit('update:modelValue', '')
  emit('change', '')
  open.value = false
}

function onDocPointer(e: PointerEvent) {
  if (!open.value) return
  const t = e.target as Node
  if (rootRef.value?.contains(t) || panelRef.value?.contains(t)) return
  open.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocPointer, true)
  window.addEventListener(
    'scroll',
    () => {
      if (open.value) placePanel()
    },
    true,
  )
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointer, true)
})
</script>

<template>
  <div
    ref="rootRef"
    class="sd-icon-select"
    :class="[
      `is-${size}`,
      {
        'is-disabled': disabled,
        'is-readonly': readonly && !disabled,
        'is-open': open,
      },
    ]"
  >
    <button
      type="button"
      class="sd-icon-select__trigger"
      :disabled="disabled"
      :title="current || placeholder"
      @click="toggle"
    >
      <span v-if="current" class="sd-icon-select__value">
        <SdIcon :name="current" :size="size === 'sm' ? 16 : 18" />
        <span v-if="showName" class="sd-icon-select__name">{{ current }}</span>
      </span>
      <span v-else class="sd-icon-select__placeholder">{{ placeholder }}</span>
      <button
        v-if="clearable && current && !locked"
        type="button"
        class="sd-icon-select__clear"
        title="清除"
        aria-label="清除"
        @click="clear"
      >
        <SdIcon name="circleX" :size="14" />
      </button>
      <SdIcon
        v-else
        name="chevronDown"
        class="sd-icon-select__chevron"
        :size="14"
      />
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="sd-icon-select__panel"
        :style="{ top: `${panelPos.top}px`, left: `${panelPos.left}px` }"
      >
        <div v-if="searchable" class="sd-icon-select__search">
          <SdIcon name="search" :size="14" />
          <input
            v-model="query"
            type="search"
            placeholder="搜索图标名"
            autocomplete="off"
          />
        </div>
        <div v-if="filtered.length" class="sd-icon-select__grid">
          <button
            v-for="name in filtered"
            :key="name"
            type="button"
            class="sd-icon-select__cell"
            :class="{ 'is-active': name === current }"
            :title="name"
            @click="pick(name)"
          >
            <SdIcon :name="name" :size="18" />
          </button>
        </div>
        <p v-else class="sd-icon-select__empty">无匹配图标</p>
      </div>
    </Teleport>
  </div>
</template>
