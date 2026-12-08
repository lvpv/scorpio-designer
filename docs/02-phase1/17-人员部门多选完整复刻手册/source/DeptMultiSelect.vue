<script setup lang="ts">
import OrgMultiSelect from './OrgMultiSelect.vue'
import type { OrgEntity, OrgSelectValue } from './orgModel'

withDefaults(
  defineProps<{
    modelValue?: OrgSelectValue
    tree?: OrgEntity[] | null
    load?: () => Promise<OrgEntity[] | null | undefined>
    currentOrgId?: string
    placeholder?: string
    clearable?: boolean
    disabled?: boolean
    readonly?: boolean
    scopeIds?: string[] | null
    scopeIncludeChildren?: boolean
    valueAs?: 'entity' | 'id'
    size?: 'sm' | 'md'
    theme?: 'light' | 'dark'
    label?: string
    required?: boolean
  }>(),
  {
    modelValue: null,
    placeholder: '请选择',
    clearable: true,
    scopeIncludeChildren: true,
    valueAs: 'entity',
    size: 'md',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: OrgSelectValue]
  change: [value: OrgSelectValue]
  pick: [entities: OrgEntity[]]
}>()
</script>

<template>
  <OrgMultiSelect
    mode="dept"
    :multiple="true"
    :model-value="modelValue"
    :tree="tree"
    :load="load"
    :current-org-id="currentOrgId"
    :placeholder="placeholder"
    :clearable="clearable"
    :disabled="disabled"
    :readonly="readonly"
    :scope-ids="scopeIds"
    :scope-include-children="scopeIncludeChildren"
    :value-as="valueAs"
    :size="size"
    :theme="theme"
    :label="label"
    :required="required"
    @update:model-value="emit('update:modelValue', $event)"
    @change="emit('change', $event)"
    @pick="emit('pick', $event)"
  />
</template>
