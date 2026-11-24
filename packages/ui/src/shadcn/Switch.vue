<script setup lang="ts">
/**
 * shadcn Switch · Reka SwitchRoot + SwitchThumb
 */
import { SwitchRoot, SwitchThumb } from 'reka-ui'

withDefaults(
  defineProps<{
    modelValue?: boolean
    disabled?: boolean
    id?: string
    name?: string
  }>(),
  {
    modelValue: false,
    disabled: false,
  },
)

defineEmits<{
  'update:modelValue': [value: boolean]
}>()
</script>

<template>
  <SwitchRoot
    class="sd-switch"
    :class="{ 'is-on': modelValue, 'is-disabled': disabled }"
    :model-value="modelValue"
    :disabled="disabled"
    :id="id"
    :name="name"
    @update:model-value="$emit('update:modelValue', Boolean($event))"
  >
    <slot />
    <SwitchThumb class="sd-switch__thumb" />
  </SwitchRoot>
</template>
