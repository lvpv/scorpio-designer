<script setup lang="ts">
/**
 * 主题编辑器 · 对标 Ant Design Theme Editor
 * 颜色 / 尺寸 / 风格 · 实时 applyTheme · 重置 / 导出 CSS / 本地持久化
 */
import { computed, onMounted, ref, watch } from 'vue'
import SdIcon from '../icons/SdIcon.vue'
import {
  THEME_COMPONENT_PRESETS,
  THEME_EDITOR_TABS,
  THEME_TOKEN_CATALOG,
  countComponentThemeChanges,
  countThemeChanges,
  getDefaultTheme,
  loadThemeComponents,
  loadThemeOverrides,
  saveThemeComponents,
  saveThemeOverrides,
  themeToCss,
  tokensForEditorTab,
  type ThemeComponentOverridesMap,
  type ThemeEditorTab,
  type ThemeOverrides,
  type ThemeTokenDef,
} from './tokenCatalog'
import { createTheme, type ThemeAlgorithm } from './createTheme'
import type { ColorMode } from './colorMode'

const props = withDefaults(
  defineProps<{
    open?: boolean
    /** 作用根；默认 document.documentElement */
    target?: HTMLElement | null
    /** 当前亮/暗色（与顶栏切换同步） */
    colorMode?: ColorMode
  }>(),
  {
    open: false,
    target: null,
    colorMode: 'light',
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  change: [overrides: ThemeOverrides]
  save: [overrides: ThemeOverrides]
}>()

const tab = ref<ThemeEditorTab>('color')
const overrides = ref<ThemeOverrides>({})
const componentOverrides = ref<ThemeComponentOverridesMap>({})
const toast = ref('')
const cssPreview = ref(false)

/** 亮色 catalog 默认（用于判定「是否被用户改过」） */
const lightDefaults = getDefaultTheme()
const tokenByKey = new Map(THEME_TOKEN_CATALOG.map((t) => [t.key, t]))

const targetEl = computed(
  () =>
    props.target ??
    (typeof document !== 'undefined' ? document.documentElement : null),
)

const algorithm = computed<ThemeAlgorithm>(() =>
  props.colorMode === 'dark' ? 'dark' : 'default',
)

/** 当前算法下的展示基准（暗色时显示暗色面，而非亮色默认） */
const modeDefaults = computed(
  () => createTheme({ algorithm: algorithm.value }).token,
)

const changeCount = computed(
  () =>
    countThemeChanges(overrides.value) +
    countComponentThemeChanges(componentOverrides.value),
)

const groups = computed(() =>
  tab.value === 'components' ? [] : tokensForEditorTab(tab.value),
)

const cssText = computed(() =>
  createTheme({
    algorithm: algorithm.value,
    token: overrides.value,
    components: componentOverrides.value,
  }).toCss(),
)

function syncDom() {
  createTheme({
    algorithm: algorithm.value,
    token: overrides.value,
    components: componentOverrides.value,
  }).apply(targetEl.value)
}

onMounted(() => {
  const saved = loadThemeOverrides()
  if (Object.keys(saved).length) overrides.value = { ...saved }
  const comps = loadThemeComponents()
  if (Object.keys(comps).length) componentOverrides.value = { ...comps }
  syncDom()
})

watch(
  () => [props.target, props.colorMode] as const,
  () => syncDom(),
)

function close() {
  emit('update:open', false)
}

function valueOf(token: ThemeTokenDef): string {
  return (
    overrides.value[token.key] ??
    modeDefaults.value[token.key] ??
    token.default
  )
}

function isChanged(token: ThemeTokenDef): boolean {
  const v = overrides.value[token.key]
  return v != null && v !== '' && v !== lightDefaults[token.key]
}

function setToken(token: ThemeTokenDef, raw: string) {
  const next = { ...overrides.value }
  if (!raw || raw === lightDefaults[token.key]) {
    delete next[token.key]
  } else {
    next[token.key] = raw
  }
  overrides.value = next
  syncDom()
  emit('change', next)
}

function resetToken(token: ThemeTokenDef) {
  setToken(token, lightDefaults[token.key])
}

function resetAll() {
  overrides.value = {}
  componentOverrides.value = {}
  saveThemeOverrides({})
  saveThemeComponents({})
  syncDom()
  emit('change', {})
  flash('已重置为默认主题')
}

function save() {
  saveThemeOverrides(overrides.value)
  saveThemeComponents(componentOverrides.value)
  emit('save', overrides.value)
  flash(`已保存 ${changeCount.value} 项修改`)
}

function componentTokenLabel(key: string): string {
  return tokenByKey.get(key)?.label ?? key
}

function componentValue(name: string, key: string): string {
  return (
    componentOverrides.value[name]?.[key] ??
    modeDefaults.value[key] ??
    tokenByKey.get(key)?.default ??
    ''
  )
}

function isComponentChanged(name: string, key: string): boolean {
  const v = componentOverrides.value[name]?.[key]
  return v != null && v !== ''
}

function setComponentToken(name: string, key: string, raw: string) {
  const next: ThemeComponentOverridesMap = { ...componentOverrides.value }
  const map = { ...(next[name] ?? {}) }
  if (!raw) {
    delete map[key]
  } else {
    map[key] = raw
  }
  if (Object.keys(map).length === 0) delete next[name]
  else next[name] = map
  componentOverrides.value = next
  syncDom()
}

function resetComponentToken(name: string, key: string) {
  setComponentToken(name, key, '')
}

async function copyCss() {
  try {
    await navigator.clipboard.writeText(cssText.value)
    flash('CSS 已复制')
  } catch {
    flash('复制失败，请手动选择')
  }
}

function flash(msg: string) {
  toast.value = msg
  window.setTimeout(() => {
    if (toast.value === msg) toast.value = ''
  }, 2000)
}

/** color input 只吃 #rrggbb；rgba 等用文本框 */
function toColorInput(value: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return value
  if (/^#[0-9a-fA-F]{3}$/.test(value)) {
    const r = value[1]
    const g = value[2]
    const b = value[3]
    return `#${r}${r}${g}${g}${b}${b}`
  }
  return '#3370ff'
}

function parseSize(value: string): { num: string; unit: string } {
  const m = String(value).trim().match(/^(-?[\d.]+)(.*)$/)
  if (!m) return { num: '0', unit: 'px' }
  return { num: m[1], unit: m[2] || 'px' }
}

function onSizeNum(token: ThemeTokenDef, num: string) {
  const { unit } = parseSize(valueOf(token))
  if (num === '' || Number.isNaN(Number(num))) return
  setToken(token, `${num}${unit}`)
}

function tokenHint(token: ThemeTokenDef): string {
  return token.cssVar
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sd-theme-editor"
      role="dialog"
      aria-modal="true"
      aria-label="主题编辑器"
    >
      <button type="button" class="sd-theme-editor__mask" aria-label="关闭" @click="close" />

      <aside class="sd-theme-editor__panel">
        <header class="sd-theme-editor__head">
          <div class="sd-theme-editor__title">
            <SdIcon name="palette" :size="18" />
            <div>
              <strong>主题编辑器</strong>
              <p>自定义 Design Token，实时预览</p>
            </div>
          </div>
          <button type="button" class="sd-theme-editor__icon-btn" title="关闭" @click="close">
            <SdIcon name="close" :size="16" />
          </button>
        </header>

        <nav class="sd-theme-editor__tabs" aria-label="令牌分类">
          <button
            v-for="t in THEME_EDITOR_TABS"
            :key="t.id"
            type="button"
            class="sd-theme-editor__tab"
            :class="{ 'is-on': tab === t.id }"
            @click="tab = t.id"
          >
            {{ t.label }}
          </button>
        </nav>

        <div class="sd-theme-editor__body">
          <template v-if="tab === 'components'">
            <section
              v-for="preset in THEME_COMPONENT_PRESETS"
              :key="preset.name"
              class="sd-theme-editor__group"
            >
              <h3>{{ preset.label }}</h3>
              <ul>
                <li v-for="key in preset.keys" :key="`${preset.name}-${key}`">
                  <div class="sd-theme-editor__row-meta">
                    <span class="sd-theme-editor__label">{{
                      componentTokenLabel(key)
                    }}</span>
                    <code :title="`--sd-comp-${preset.name}-${key}`"
                      >{{ preset.name }}.{{ key }}</code
                    >
                  </div>
                  <div class="sd-theme-editor__ctrl">
                    <label class="sd-theme-editor__swatch">
                      <input
                        type="color"
                        :value="toColorInput(componentValue(preset.name, key))"
                        :aria-label="`${preset.label} ${componentTokenLabel(key)}`"
                        @input="
                          setComponentToken(
                            preset.name,
                            key,
                            ($event.target as HTMLInputElement).value,
                          )
                        "
                      />
                    </label>
                    <input
                      class="sd-theme-editor__text"
                      type="text"
                      spellcheck="false"
                      :value="componentValue(preset.name, key)"
                      @change="
                        setComponentToken(
                          preset.name,
                          key,
                          ($event.target as HTMLInputElement).value.trim(),
                        )
                      "
                    />
                    <button
                      v-if="isComponentChanged(preset.name, key)"
                      type="button"
                      class="sd-theme-editor__reset"
                      title="重置"
                      @click="resetComponentToken(preset.name, key)"
                    >
                      <SdIcon name="undo" :size="14" />
                    </button>
                  </div>
                </li>
              </ul>
            </section>
          </template>

          <section
            v-for="g in groups"
            :key="g.group"
            class="sd-theme-editor__group"
          >
            <h3>{{ g.group }}</h3>
            <ul>
              <li v-for="token in g.tokens" :key="token.key">
                <div class="sd-theme-editor__row-meta">
                  <span class="sd-theme-editor__label">{{ token.label }}</span>
                  <code :title="tokenHint(token)">{{ token.key }}</code>
                </div>

                <!-- 颜色 -->
                <div v-if="token.type === 'color'" class="sd-theme-editor__ctrl">
                  <label class="sd-theme-editor__swatch">
                    <input
                      type="color"
                      :value="toColorInput(valueOf(token))"
                      :aria-label="token.label"
                      @input="
                        setToken(
                          token,
                          ($event.target as HTMLInputElement).value,
                        )
                      "
                    />
                  </label>
                  <input
                    class="sd-theme-editor__text"
                    type="text"
                    spellcheck="false"
                    :value="valueOf(token)"
                    @change="
                      setToken(
                        token,
                        ($event.target as HTMLInputElement).value.trim(),
                      )
                    "
                  />
                  <button
                    v-if="isChanged(token)"
                    type="button"
                    class="sd-theme-editor__reset"
                    title="重置"
                    @click="resetToken(token)"
                  >
                    <SdIcon name="undo" :size="14" />
                  </button>
                </div>

                <!-- 尺寸 / 数字 -->
                <div
                  v-else-if="token.type === 'size' || token.type === 'number'"
                  class="sd-theme-editor__ctrl"
                >
                  <input
                    class="sd-theme-editor__num"
                    type="number"
                    step="any"
                    :value="parseSize(valueOf(token)).num"
                    :aria-label="token.label"
                    @change="
                      onSizeNum(
                        token,
                        ($event.target as HTMLInputElement).value,
                      )
                    "
                  />
                  <span class="sd-theme-editor__unit">{{
                    parseSize(valueOf(token)).unit || '—'
                  }}</span>
                  <button
                    v-if="isChanged(token)"
                    type="button"
                    class="sd-theme-editor__reset"
                    title="重置"
                    @click="resetToken(token)"
                  >
                    <SdIcon name="undo" :size="14" />
                  </button>
                </div>

                <!-- 阴影 / 字体 / 缓动等 -->
                <div v-else class="sd-theme-editor__ctrl sd-theme-editor__ctrl--wide">
                  <input
                    class="sd-theme-editor__text sd-theme-editor__text--grow"
                    type="text"
                    spellcheck="false"
                    :value="valueOf(token)"
                    @change="
                      setToken(
                        token,
                        ($event.target as HTMLInputElement).value.trim(),
                      )
                    "
                  />
                  <button
                    v-if="isChanged(token)"
                    type="button"
                    class="sd-theme-editor__reset"
                    title="重置"
                    @click="resetToken(token)"
                  >
                    <SdIcon name="undo" :size="14" />
                  </button>
                </div>
              </li>
            </ul>
          </section>

          <p
            v-if="tab !== 'components' && !groups.length"
            class="sd-theme-editor__empty"
          >
            暂无令牌
          </p>
        </div>

        <footer class="sd-theme-editor__foot">
          <div class="sd-theme-editor__foot-meta">
            <span v-if="changeCount">已改 {{ changeCount }} 项</span>
            <span v-else>未修改</span>
            <button type="button" class="sd-theme-editor__link" @click="cssPreview = !cssPreview">
              {{ cssPreview ? '隐藏 CSS' : '查看 CSS' }}
            </button>
          </div>
          <div class="sd-theme-editor__foot-actions">
            <button type="button" class="sd-theme-editor__btn" @click="resetAll">
              重置
            </button>
            <button type="button" class="sd-theme-editor__btn" @click="copyCss">
              复制 CSS
            </button>
            <button
              type="button"
              class="sd-theme-editor__btn sd-theme-editor__btn--primary"
              @click="save"
            >
              保存
            </button>
          </div>
          <pre v-if="cssPreview" class="sd-theme-editor__css">{{ cssText }}</pre>
        </footer>

        <p v-if="toast" class="sd-theme-editor__toast" role="status">{{ toast }}</p>
      </aside>
    </div>
  </Teleport>
</template>

<style scoped>
.sd-theme-editor {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  justify-content: flex-end;
  pointer-events: none;
}
.sd-theme-editor__mask {
  position: absolute;
  inset: 0;
  border: 0;
  padding: 0;
  margin: 0;
  background: rgba(15, 23, 42, 0.28);
  cursor: pointer;
  pointer-events: auto;
}
.sd-theme-editor__panel {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  width: min(420px, 100vw);
  height: 100%;
  background: var(--sd-color-chrome, #fff);
  border-left: 1px solid var(--sd-color-border, #e5e6eb);
  box-shadow: var(--sd-shadow-pop);
  pointer-events: auto;
  font-family: var(--sd-font-family);
  color: var(--sd-color-fg, #1f2329);
}
.sd-theme-editor__head {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--sd-color-divider, #eff0f1);
}
.sd-theme-editor__title {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  min-width: 0;
}
.sd-theme-editor__title strong {
  display: block;
  font: 600 15px/1.3 var(--sd-font-family);
}
.sd-theme-editor__title p {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}
.sd-theme-editor__icon-btn {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: var(--sd-radius-xs, 4px);
  background: transparent;
  color: var(--sd-color-secondary, #646a73);
  cursor: pointer;
}
.sd-theme-editor__icon-btn:hover {
  background: var(--sd-color-surface, #f7f8fa);
  color: var(--sd-color-fg);
}
.sd-theme-editor__tabs {
  flex: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2px;
  margin: 12px 16px 0;
  padding: 3px;
  border-radius: var(--sd-radius-md, 8px);
  background: var(--sd-color-surface, #f7f8fa);
  border: 1px solid var(--sd-color-divider, #eff0f1);
}
.sd-theme-editor__tab {
  height: 30px;
  border: 0;
  border-radius: var(--sd-radius-sm, 6px);
  background: transparent;
  font: 500 13px var(--sd-font-family);
  color: var(--sd-color-secondary, #646a73);
  cursor: pointer;
}
.sd-theme-editor__tab.is-on {
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-primary, #3370ff);
  font-weight: 600;
  box-shadow: var(--sd-shadow-xs);
}
.sd-theme-editor__body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 8px 0 16px;
}
.sd-theme-editor__group {
  padding: 12px 16px 4px;
}
.sd-theme-editor__group h3 {
  margin: 0 0 8px;
  font: 600 12px/1.4 var(--sd-font-family);
  color: var(--sd-color-muted, #8f959e);
  letter-spacing: 0.02em;
  text-transform: none;
}
.sd-theme-editor__group ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sd-theme-editor__group li {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sd-theme-editor__row-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}
.sd-theme-editor__label {
  font: 500 13px/1.3 var(--sd-font-family);
  color: var(--sd-color-fg, #1f2329);
}
.sd-theme-editor__row-meta code {
  font: 11px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--sd-color-muted, #8f959e);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 52%;
}
.sd-theme-editor__ctrl {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sd-theme-editor__ctrl--wide {
  width: 100%;
}
.sd-theme-editor__swatch {
  position: relative;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: var(--sd-radius-xs, 4px);
  border: 1px solid var(--sd-color-border, #e5e6eb);
  overflow: hidden;
  cursor: pointer;
  background:
    linear-gradient(45deg, #eee 25%, transparent 25%) 0 0 / 8px 8px,
    linear-gradient(-45deg, #eee 25%, transparent 25%) 0 4px / 8px 8px,
    linear-gradient(45deg, transparent 75%, #eee 75%) 4px -4px / 8px 8px,
    linear-gradient(-45deg, transparent 75%, #eee 75%) -4px 0 / 8px 8px,
    #fff;
}
.sd-theme-editor__swatch input[type='color'] {
  position: absolute;
  inset: -4px;
  width: calc(100% + 8px);
  height: calc(100% + 8px);
  border: 0;
  padding: 0;
  cursor: pointer;
  background: transparent;
}
.sd-theme-editor__text {
  flex: 1;
  min-width: 0;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-xs, 4px);
  background: var(--sd-color-bg, #fff);
  font: 12px/30px ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--sd-color-fg);
}
.sd-theme-editor__text:focus,
.sd-theme-editor__num:focus {
  outline: none;
  border-color: var(--sd-color-primary);
  box-shadow: 0 0 0 3px var(--sd-color-ring);
}
.sd-theme-editor__text--grow {
  flex: 1;
}
.sd-theme-editor__num {
  width: 88px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-xs, 4px);
  background: var(--sd-color-bg, #fff);
  font: 13px/30px var(--sd-font-family);
  color: var(--sd-color-fg);
}
.sd-theme-editor__unit {
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
  min-width: 28px;
}
.sd-theme-editor__reset {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  margin-left: auto;
  border: 0;
  border-radius: var(--sd-radius-xs, 4px);
  background: transparent;
  color: var(--sd-color-secondary, #646a73);
  cursor: pointer;
}
.sd-theme-editor__reset:hover {
  background: var(--sd-color-surface, #f7f8fa);
  color: var(--sd-color-primary);
}
.sd-theme-editor__empty {
  margin: 24px 16px;
  color: var(--sd-color-muted);
  font-size: 13px;
}
.sd-theme-editor__foot {
  flex: none;
  padding: 12px 16px 16px;
  border-top: 1px solid var(--sd-color-divider, #eff0f1);
  background: var(--sd-color-chrome, #fff);
}
.sd-theme-editor__foot-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}
.sd-theme-editor__link {
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--sd-color-primary, #3370ff);
  font: 500 12px var(--sd-font-family);
  cursor: pointer;
}
.sd-theme-editor__foot-actions {
  display: flex;
  gap: 8px;
}
.sd-theme-editor__btn {
  flex: 1;
  height: 34px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-xs, 4px);
  background: var(--sd-color-bg, #fff);
  font: 500 13px var(--sd-font-family);
  color: var(--sd-color-fg);
  cursor: pointer;
}
.sd-theme-editor__btn:hover {
  background: var(--sd-color-surface, #f7f8fa);
  border-color: var(--sd-color-border-strong);
}
.sd-theme-editor__btn--primary {
  border-color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-primary, #3370ff);
  color: #fff;
}
.sd-theme-editor__btn--primary:hover {
  border-color: var(--sd-color-primary-hover, #4e83fd);
  background: var(--sd-color-primary-hover, #4e83fd);
}
.sd-theme-editor__css {
  margin: 10px 0 0;
  max-height: 160px;
  overflow: auto;
  padding: 10px 12px;
  border-radius: var(--sd-radius-sm, 6px);
  border: 1px solid var(--sd-color-border);
  background: var(--sd-color-surface, #f7f8fa);
  font: 11px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: pre-wrap;
  word-break: break-all;
}
.sd-theme-editor__toast {
  position: absolute;
  bottom: 72px;
  left: 50%;
  transform: translateX(-50%);
  margin: 0;
  padding: 8px 12px;
  border-radius: var(--sd-radius-sm, 6px);
  background: rgba(31, 35, 41, 0.9);
  color: #fff;
  font-size: 12px;
  white-space: nowrap;
  box-shadow: var(--sd-shadow-pop);
  pointer-events: none;
}
</style>
