<script setup lang="ts">
/**
 * Switch 原语
 * - 无障碍：shadcn / Reka Switch
 * - 氚云：文案默认写在开关轨道内（是/否）
 * - EP：inline-prompt 时两侧同时显示文案
 */
import { computed } from 'vue'
import { Switch } from '../shadcn'

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    disabled?: boolean
    readonly?: boolean
    onText?: string
    offText?: string
    /** EP inline-prompt：同时显示开/关文案（轨道外） */
    inlinePrompt?: boolean
    /** sm：属性面板等紧凑场景 */
    size?: 'sm' | 'md'
    id?: string
    name?: string
  }>(),
  {
    modelValue: false,
    disabled: false,
    readonly: false,
    onText: '是',
    offText: '否',
    inlinePrompt: false,
    size: 'md',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  change: [value: boolean]
}>()

const locked = computed(() => props.disabled || props.readonly)
const innerText = computed(() =>
  props.modelValue ? props.onText : props.offText,
)
const showInner = computed(() => Boolean(String(innerText.value || '').trim()))
const labeled = computed(() => showInner.value && !props.inlinePrompt)

function onUpdate(v: boolean) {
  if (locked.value) return
  emit('update:modelValue', v)
  emit('change', v)
}
</script>

<template>
  <div
    class="sd-switch-row"
    :class="{
      'is-disabled': locked,
      'is-inline-prompt': inlinePrompt,
      'is-on': !!modelValue,
      'is-sm': size === 'sm',
    }"
  >
    <span
      v-if="inlinePrompt"
      class="sd-switch__text sd-switch__text--off"
      :class="{ 'is-active': !modelValue }"
    >{{ offText }}</span>
    <Switch
      :class="{ 'sd-switch--labeled': labeled }"
      :model-value="!!modelValue"
      :disabled="locked"
      :id="id"
      :name="name"
      @update:model-value="onUpdate"
    >
      <span v-if="labeled" class="sd-switch__inner" aria-hidden="true">
        {{ innerText }}
      </span>
    </Switch>
    <span
      v-if="inlinePrompt"
      class="sd-switch__text sd-switch__text--on"
      :class="{ 'is-active': modelValue }"
    >{{ onText }}</span>
  </div>
</template>
