<script setup>
import { computed } from 'vue'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const ph = computed(() =>
  props.field.componentKey === 'createdTime' ? '自动填充创建时间' : '自动填充修改时间',
)
</script>

<template>
  <n-date-picker type="datetime" disabled :placeholder="ph" />
</template>
