<script setup lang="ts">
/**
 * 描述说明 · 弹窗编辑器
 * - 一体所见即所得（非左右分栏）
 * - 编辑过程实时 emit → 调用方实时落盘，避免误关丢内容
 * - 「确定」仅关闭；画布已随实时保存刷新
 * - Teleport 到 body，同步 data-sd-theme 以跟随当前主题
 */
import { ref, watch } from 'vue'
import SdIcon from '../icons/SdIcon.vue'
import SdMarkdownEditor from './SdMarkdownEditor.vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    modelValue?: string
    title?: string
  }>(),
  {
    modelValue: '',
    title: '编辑说明内容',
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  'update:modelValue': [value: string]
  confirm: [value: string]
}>()

/** Teleport 节点同步 html 主题标记（变量仍走 :root） */
const themeAttr = ref<'light' | 'dark'>('light')

function syncThemeAttr() {
  if (typeof document === 'undefined') return
  themeAttr.value =
    document.documentElement.dataset.sdTheme === 'dark' ? 'dark' : 'light'
}

watch(
  () => props.open,
  (o) => {
    if (typeof document === 'undefined') return
    if (o) {
      syncThemeAttr()
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  },
)

function onInput(v: string) {
  emit('update:modelValue', v)
}

function close() {
  emit('update:open', false)
}

function confirm() {
  emit('confirm', props.modelValue || '')
  close()
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sd-md-modal"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      :data-sd-theme="themeAttr"
      @keydown.esc.prevent="confirm"
    >
      <div class="sd-md-modal__mask" @click="confirm" />
      <div class="sd-md-modal__card">
        <header class="sd-md-modal__header">
          <strong>{{ title }}</strong>
          <span class="sd-md-modal__hint">编辑即时保存</span>
          <button
            type="button"
            class="sd-md-modal__close"
            title="关闭"
            aria-label="关闭"
            @click="confirm"
          >
            <SdIcon name="close" :size="16" />
          </button>
        </header>
        <div class="sd-md-modal__body">
          <SdMarkdownEditor
            :model-value="modelValue"
            placeholder="输入说明内容，支持标题、列表、链接与图片…"
            @update:model-value="onInput"
          />
        </div>
        <footer class="sd-md-modal__footer">
          <button type="button" class="sd-md-modal__btn" @click="confirm">
            确定
          </button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style>
.sd-md-modal {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
  color: var(--sd-color-fg, #1f1f1f);
  color-scheme: inherit;
  font-family: var(--sd-font-family);
}
.sd-md-modal[data-sd-theme='dark'] {
  color-scheme: dark;
}
.sd-md-modal[data-sd-theme='light'] {
  color-scheme: light;
}
.sd-md-modal__mask {
  position: absolute;
  inset: 0;
  background: var(--sd-color-mask, rgba(0, 0, 0, 0.45));
}
.sd-md-modal__card {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(840px, 100%);
  height: min(720px, calc(100vh - 48px));
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: var(--sd-radius-md, 8px);
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
  color: var(--sd-color-fg, #1f1f1f);
  box-shadow: var(--sd-shadow-pop, 0 8px 24px rgba(0, 0, 0, 0.18));
  overflow: hidden;
}
.sd-md-modal__header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--sd-color-divider, #eff0f1);
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
}
.sd-md-modal__header strong {
  color: var(--sd-color-fg, #1f1f1f);
  font: 600 14px var(--sd-font-family);
}
.sd-md-modal__hint {
  margin-right: auto;
  color: var(--sd-color-muted, #8f959e);
  font: 12px var(--sd-font-family);
}
.sd-md-modal__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--sd-color-icon, #1f1f1f);
  cursor: pointer;
}
.sd-md-modal__close:hover {
  background: var(--sd-color-hover, #f2f3f5);
}
.sd-md-modal__body {
  flex: 1;
  min-height: 0;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
}
.sd-md-modal__body .sd-md-editor {
  flex: 1;
  min-height: 0;
}
.sd-md-modal__body .sd-md-editor__body {
  flex: 1;
  min-height: 0;
}
.sd-md-modal__body .sd-md-editor__prose {
  min-height: 100%;
}
.sd-md-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--sd-color-divider, #eff0f1);
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
}
.sd-md-modal__btn {
  height: 32px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--sd-radius-xs, 6px);
  background: var(--sd-color-primary, #107fff);
  color: var(--sd-color-primary-fg, #fff);
  font: 500 13px var(--sd-font-family);
  cursor: pointer;
}
.sd-md-modal__btn:hover {
  background: var(--sd-color-primary-hover, #3d96ff);
}
</style>
