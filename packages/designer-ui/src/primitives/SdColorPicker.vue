<script setup lang="ts">
/**
 * 通用颜色选择器（氚云式）
 * - 属性面板选项色 / 颜色控件 / 其它取色场景复用
 * - 预设圆点 + 末位自定义 + 重置
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import SdIcon from '../icons/SdIcon.vue'
import {
  OPTION_COLOR_PRESETS,
  isPresetOptionColor,
  normalizeOptionColor,
} from '../optionColors'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    /** sm：选项行等紧凑场景 */
    size?: 'sm' | 'md'
    disabled?: boolean
    title?: string
  }>(),
  {
    size: 'sm',
    disabled: false,
    title: '选择颜色',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string | undefined]
}>()

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const customInputRef = ref<HTMLInputElement | null>(null)
const panelPos = ref({ top: 0, left: 0 })
const themeAttr = ref<'light' | 'dark'>('light')

function syncThemeAttr() {
  themeAttr.value =
    typeof document !== 'undefined' &&
    document.documentElement.dataset.sdTheme === 'dark'
      ? 'dark'
      : 'light'
}

const current = computed(() => normalizeOptionColor(props.modelValue))
const isCustom = computed(
  () => Boolean(current.value) && !isPresetOptionColor(current.value),
)

function placePanel() {
  const el = rootRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const width = 220
  const left = Math.min(
    Math.max(8, r.left + r.width / 2 - width / 2),
    window.innerWidth - width - 8,
  )
  const top = Math.min(r.bottom + 6, window.innerHeight - 200)
  panelPos.value = { top, left }
}

function toggle() {
  if (props.disabled) return
  open.value = !open.value
  if (open.value) {
    syncThemeAttr()
    placePanel()
  }
}

function pick(color: string) {
  emit('update:modelValue', normalizeOptionColor(color) || undefined)
  open.value = false
}

function reset() {
  emit('update:modelValue', undefined)
  open.value = false
}

async function openCustom() {
  await nextTick()
  customInputRef.value?.click()
}

function onCustomInput(e: Event) {
  const v = (e.target as HTMLInputElement).value
  emit('update:modelValue', normalizeOptionColor(v) || undefined)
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
    class="sd-color-picker"
    :class="{ 'is-md': size === 'md', 'is-disabled': disabled }"
  >
    <button
      type="button"
      class="sd-color-picker__swatch"
      :class="{ 'is-empty': !current }"
      :style="current ? { background: current } : undefined"
      :title="title"
      :aria-label="title"
      :disabled="disabled"
      @click.stop="toggle"
    />
    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="sd-color-picker__panel"
        role="dialog"
        aria-label="请选择颜色"
        :data-sd-theme="themeAttr"
        :style="{ top: `${panelPos.top}px`, left: `${panelPos.left}px` }"
        @click.stop
      >
        <header class="sd-color-picker__head">
          <strong>请选择颜色</strong>
          <button type="button" class="sd-color-picker__reset" @click="reset">
            <SdIcon name="undo" :size="12" />
            重置
          </button>
        </header>
        <div class="sd-color-picker__grid">
          <button
            v-for="c in OPTION_COLOR_PRESETS"
            :key="c"
            type="button"
            class="sd-color-picker__dot"
            :class="{ 'is-on': current === c.toUpperCase() }"
            :style="{ background: c }"
            :title="c"
            @click="pick(c)"
          />
          <button
            type="button"
            class="sd-color-picker__dot is-custom"
            :class="{ 'is-on': isCustom }"
            :style="isCustom ? { background: current } : undefined"
            title="自定义"
            @click="openCustom"
          >
            <span v-if="!isCustom" class="sd-color-picker__custom-mark">+</span>
          </button>
          <input
            ref="customInputRef"
            type="color"
            class="sd-color-picker__native"
            :value="current || '#2D7BFF'"
            tabindex="-1"
            @input="onCustomInput"
          />
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.sd-color-picker {
  position: relative;
  flex: none;
}

.sd-color-picker.is-disabled {
  opacity: 0.55;
  pointer-events: none;
}

.sd-color-picker__swatch {
  width: 22px;
  height: 22px;
  margin: 0;
  padding: 0;
  border: 1px solid var(--sd-color-border, #dee0e3);
  border-radius: 4px;
  background: var(--sd-color-surface, #f7f8fa);
  cursor: pointer;
  box-sizing: border-box;
}

.sd-color-picker.is-md .sd-color-picker__swatch {
  width: 32px;
  height: 32px;
  border-radius: 6px;
}

.sd-color-picker__swatch.is-empty {
  background:
    linear-gradient(45deg, var(--sd-color-hover) 25%, transparent 25%) 0 0 / 8px
      8px,
    linear-gradient(-45deg, var(--sd-color-hover) 25%, transparent 25%) 0 4px /
      8px 8px,
    var(--sd-color-bg);
}

.sd-color-picker__panel {
  position: fixed;
  z-index: 3300;
  width: 220px;
  padding: 10px 12px 12px;
  box-sizing: border-box;
  background: var(--sd-color-bg, #fff);
  border: 1px solid var(--sd-color-border, #dee0e3);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
}

.sd-color-picker__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.sd-color-picker__head strong {
  font-size: 13px;
  font-weight: 600;
  color: var(--sd-color-fg);
}

.sd-color-picker__reset {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--sd-color-primary, #3370ff);
  font-size: 12px;
  cursor: pointer;
}

.sd-color-picker__grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px 8px;
  justify-items: center;
}

.sd-color-picker__dot {
  width: 22px;
  height: 22px;
  margin: 0;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--sd-color-border);
  background: var(--sd-color-hover);
  cursor: pointer;
  box-sizing: border-box;
}

.sd-color-picker__dot.is-on {
  border-color: color-mix(
    in srgb,
    var(--sd-color-primary, #3370ff) 55%,
    transparent
  );
  box-shadow:
    0 0 0 2px var(--sd-color-bg, #fff),
    0 0 0 3px
      color-mix(in srgb, var(--sd-color-primary, #3370ff) 40%, transparent);
}

.sd-color-picker__dot.is-custom {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: conic-gradient(
    from 0deg,
    #ff5722,
    #ffc107,
    #4caf50,
    #2196f3,
    #9c27b0,
    #ff5722
  );
}

.sd-color-picker__custom-mark {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--sd-color-bg);
  color: var(--sd-color-secondary, #646a73);
  font-size: 12px;
  font-weight: 600;
  line-height: 14px;
  text-align: center;
}

.sd-color-picker__native {
  position: absolute;
  width: 0;
  height: 0;
  opacity: 0;
  pointer-events: none;
}
</style>
