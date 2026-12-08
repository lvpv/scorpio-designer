<script setup lang="ts">
/**
 * shadcn Radio Group Item · Reka RadioGroupItem + Indicator
 */
import { RadioGroupIndicator, RadioGroupItem } from 'reka-ui'
import type { AcceptableValue } from 'reka-ui'

defineProps<{
  value: AcceptableValue
  disabled?: boolean
  id?: string
}>()
</script>

<template>
  <RadioGroupItem
    class="sd-radio"
    :class="{ 'is-disabled': disabled }"
    :value="value"
    :disabled="disabled"
    :id="id"
  >
    <span class="sd-radio__control" aria-hidden="true">
      <RadioGroupIndicator class="sd-radio__indicator" />
    </span>
    <span v-if="$slots.default" class="sd-radio__label">
      <slot />
    </span>
  </RadioGroupItem>
</template>
