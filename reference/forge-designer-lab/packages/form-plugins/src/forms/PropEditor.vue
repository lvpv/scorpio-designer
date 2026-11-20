<script setup>
import OptionsEditor from './OptionsEditor.vue'

const props = defineProps({
  property: { type: Object, required: true },
  modelValue: { default: undefined },
  colorful: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'update:colorful'])

function commit(value) {
  emit('update:modelValue', value)
}
</script>

<template>
  <n-input
    v-if="property.type === 'string' || property.type === 'icon'"
    :value="modelValue ?? ''"
    size="small"
    clearable
    @update:value="commit"
  />
  <n-input-number
    v-else-if="property.type === 'number'"
    :value="modelValue ?? null"
    size="small"
    :min="property.min"
    :max="property.max"
    style="width: 100%"
    @update:value="commit"
  />
  <n-switch
    v-else-if="property.type === 'boolean'"
    :value="Boolean(modelValue)"
    size="small"
    @update:value="commit"
  />
  <n-select
    v-else-if="property.type === 'select'"
    :value="modelValue ?? null"
    size="small"
    clearable
    :options="(property.options || []).map(item => ({ label: item.label, value: item.value }))"
    @update:value="commit"
  />
  <OptionsEditor
    v-else-if="property.type === 'options'"
    :model-value="Array.isArray(modelValue) ? modelValue : []"
    :colorful="colorful"
    @update:model-value="commit"
    @update:colorful="emit('update:colorful', $event)"
  />
  <n-input
    v-else
    type="textarea"
    :value="typeof modelValue === 'string' ? modelValue : JSON.stringify(modelValue ?? '', null, 2)"
    size="small"
    :autosize="{ minRows: 2, maxRows: 6 }"
    @update:value="commit"
  />
</template>
