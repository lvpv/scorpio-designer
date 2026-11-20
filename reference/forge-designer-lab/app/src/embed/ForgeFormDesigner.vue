<script setup>
/**
 * 可嵌入表单设计器薄壳（T3）：透传 plugins，内部仍用现有 FormDesigner。
 * playground / 宿主均可挂载本组件，避免直接依赖 AppShell 路由。
 */
import { ref } from 'vue'
import FormDesigner from '@/designer/FormDesigner.vue'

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
  <FormDesigner ref="inner" :plugins="plugins" @save="payload => emit('save', payload)" />
</template>
