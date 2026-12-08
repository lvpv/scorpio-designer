<script setup lang="ts">
/**
 * Cascader 原语（对标 EP Cascader / 氚云地址）
 * 面板 Teleport → body + fixed，避免画布字段 z-index 穿透
 */
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import SdIcon from '../icons/SdIcon.vue'
import type { RegionNode } from '../regionData'

const props = withDefaults(
  defineProps<{
    modelValue?: string[] | null
    options?: RegionNode[]
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    clearable?: boolean
    /** 展示几级，默认 3（省市区） */
    level?: number
    /** EP：面板内过滤 */
    filterable?: boolean
    /** EP separator */
    separator?: string
    /** EP show-all-levels */
    showAllLevels?: boolean
    /** EP check-strictly：任一级即可确认 */
    checkStrictly?: boolean
  }>(),
  {
    modelValue: () => [],
    options: () => [],
    placeholder: '请选择',
    disabled: false,
    readonly: false,
    clearable: true,
    level: 3,
    filterable: false,
    separator: ' / ',
    showAllLevels: true,
    checkStrictly: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  change: [value: string[], labels: string[]]
  clear: []
}>()

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const draftPath = ref<string[]>([])
const panelStyle = ref<Record<string, string>>({})
const panelId = `sd-cascader-panel-${Math.random().toString(36).slice(2, 9)}`
const filterText = ref('')
watch(open, (v) => {
  if (!v) filterText.value = ''
})

const locked = computed(() => props.disabled || props.readonly)
const path = computed(() =>
  Array.isArray(props.modelValue) ? props.modelValue.map(String) : [],
)
const hasValue = computed(() => path.value.length > 0)

function findLabels(nodes: RegionNode[], values: string[]): string[] {
  const labels: string[] = []
  let cur: RegionNode[] | undefined = nodes
  for (const v of values) {
    const hit: RegionNode | undefined = cur?.find((n) => n.value === v)
    if (!hit) break
    labels.push(hit.label)
    cur = hit.children
  }
  return labels
}

const displayText = computed(() => {
  if (!hasValue.value) return ''
  const labels = findLabels(props.options, path.value)
  if (!props.showAllLevels && labels.length) {
    return labels[labels.length - 1] ?? ''
  }
  return labels.join(props.separator)
})

function filterNodes(nodes: RegionNode[], q: string): RegionNode[] {
  if (!q) return nodes
  const lower = q.toLowerCase()
  return nodes.filter(
    (n) =>
      n.label.toLowerCase().includes(lower) ||
      String(n.value).toLowerCase().includes(lower),
  )
}

const columns = computed(() => {
  const cols: RegionNode[][] = []
  let cur: RegionNode[] | undefined = props.options
  const walk = draftPath.value.length ? draftPath.value : path.value
  const q = props.filterable ? filterText.value.trim() : ''
  for (let i = 0; i < props.level; i++) {
    if (!cur?.length) break
    cols.push(filterNodes(cur, i === 0 ? q : ''))
    const v = walk[i]
    const hit: RegionNode | undefined =
      v != null ? cur.find((n) => n.value === v) : undefined
    cur = hit?.children
    if (!cur?.length) break
  }
  return cols
})

function placePanel() {
  const el = triggerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const width = Math.max(rect.width, 160)
  const spaceBelow = window.innerHeight - rect.bottom
  const openUp = spaceBelow < 240 && rect.top > spaceBelow
  panelStyle.value = {
    position: 'fixed',
    left: `${Math.round(rect.left)}px`,
    minWidth: `${Math.round(width)}px`,
    zIndex: '2600',
    ...(openUp
      ? { bottom: `${Math.round(window.innerHeight - rect.top + 4)}px` }
      : { top: `${Math.round(rect.bottom + 4)}px` }),
  }
}

async function setOpen(next: boolean) {
  if (locked.value) return
  open.value = next
  if (next) {
    draftPath.value = [...path.value]
    await nextTick()
    placePanel()
  }
}

function toggle() {
  void setOpen(!open.value)
}

function pick(colIndex: number, node: RegionNode) {
  const next = draftPath.value.slice(0, colIndex)
  next[colIndex] = node.value
  draftPath.value = next
  const depth = colIndex + 1
  const leaf = !node.children?.length || depth >= props.level
  if (leaf || props.checkStrictly) {
    const labels = findLabels(props.options, next)
    emit('update:modelValue', [...next])
    emit('change', [...next], labels)
  }
  if (leaf) {
    void setOpen(false)
  } else {
    void nextTick().then(placePanel)
  }
}

function isActive(colIndex: number, value: string) {
  const walk = draftPath.value.length ? draftPath.value : path.value
  return walk[colIndex] === value
}

function onClear(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  if (locked.value) return
  emit('update:modelValue', [])
  emit('change', [], [])
  emit('clear')
  draftPath.value = []
}

function onDocPointer(e: Event) {
  if (!open.value) return
  const t = e.target as Node | null
  if (rootRef.value?.contains(t)) return
  const panel = document.getElementById(panelId)
  if (panel?.contains(t as Node)) return
  void setOpen(false)
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) {
    e.stopPropagation()
    void setOpen(false)
  }
}

watch(
  () => columns.value.length,
  () => {
    if (open.value) placePanel()
  },
)

onMounted(() => {
  document.addEventListener('mousedown', onDocPointer, true)
  document.addEventListener('keydown', onKeydown, true)
  window.addEventListener('resize', placePanel)
  window.addEventListener('scroll', placePanel, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocPointer, true)
  document.removeEventListener('keydown', onKeydown, true)
  window.removeEventListener('resize', placePanel)
  window.removeEventListener('scroll', placePanel, true)
})
</script>

<template>
  <div
    ref="rootRef"
    class="sd-cascader"
    :class="{
      'is-open': open,
      'is-disabled': locked,
      'has-value': hasValue,
      'is-clearable': clearable,
    }"
  >
    <button
      ref="triggerRef"
      type="button"
      class="sd-cascader__trigger sd-control"
      :disabled="locked"
      :aria-expanded="open"
      :aria-controls="open ? panelId : undefined"
      @click="toggle"
    >
      <span
        class="sd-cascader__text"
        :class="{ 'is-placeholder': !hasValue }"
      >
        {{ hasValue ? displayText : placeholder }}
      </span>
      <span class="sd-cascader__suffix">
        <span
          v-if="clearable && hasValue && !locked"
          class="sd-input__clear is-visible"
          role="button"
          tabindex="-1"
          aria-label="清除"
          @mousedown.prevent="onClear"
        >
          <SdIcon name="circleX" :size="14" />
        </span>
        <SdIcon name="chevronDown" :size="14" class="sd-cascader__arrow" />
      </span>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        :id="panelId"
        class="sd-cascader__panel"
        role="listbox"
        :style="panelStyle"
      >
        <div v-if="filterable" class="sd-cascader__filter" @mousedown.stop>
          <input
            v-model="filterText"
            type="text"
            class="sd-cascader__filter-input sd-control"
            placeholder="搜索"
            @keydown.stop
          />
        </div>
        <div class="sd-cascader__cols">
          <div
            v-for="(col, ci) in columns"
            :key="ci"
            class="sd-cascader__col"
          >
            <button
              v-for="node in col"
              :key="node.value"
              type="button"
              class="sd-cascader__option"
              :class="{ 'is-active': isActive(ci, node.value) }"
              @click="pick(ci, node)"
            >
              <span>{{ node.label }}</span>
              <SdIcon
                v-if="node.children?.length && ci < level - 1"
                name="chevronRight"
                :size="12"
              />
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
