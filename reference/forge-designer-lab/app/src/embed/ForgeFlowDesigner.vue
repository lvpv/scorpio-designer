<script setup>
/**
 * 可嵌入流程设计器薄壳（T3）：透传 plugins。
 */
import { ref } from 'vue'
import FlowDesigner from '@/flow/FlowDesigner.vue'

defineProps({
  plugins: { type: Array, default: () => [] },
})

const emit = defineEmits(['save'])
const inner = ref(null)

defineExpose({
  getSchema: () => inner.value?.getSchema?.(),
  openSchema: () => inner.value?.openSchema?.(),
})
</script>

<template>
  <FlowDesigner ref="inner" :plugins="plugins" @save="payload => emit('save', payload)" />
</template>
