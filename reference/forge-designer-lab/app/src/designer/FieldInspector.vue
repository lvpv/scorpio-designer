<script setup>
import { computed, inject, ref, watch } from 'vue'
import { registryKey } from '@forge/designer-core'
import { createDefaultFieldInspectors } from '@/plugins/defaultFieldInspectors'
import { designerKey } from './designerContext'
import './inspectorForm.css'

const designer = inject(designerKey)
const registry = inject(registryKey, null)
const tab = ref('basic')

const FALLBACK_BLOCKS = createDefaultFieldInspectors()

const inspectorBlocks = computed(() => {
  const field = designer.selected
  if (!field)
    return FALLBACK_BLOCKS
  const plugin = registry?.getField?.(field.componentKey)
    || registry?.getField?.(field.shelfType)
  const blocks = plugin?.inspectors?.filter((block) => {
    if (typeof block.when === 'function')
      return block.when({ field, designer })
    return true
  })
  return blocks?.length ? blocks : FALLBACK_BLOCKS
})

watch(() => designer.state.selectedId, () => {
  tab.value = inspectorBlocks.value[0]?.id || 'basic'
})

watch(inspectorBlocks, (blocks) => {
  if (!blocks.some(b => b.id === tab.value))
    tab.value = blocks[0]?.id || 'basic'
})

const activeBlock = computed(() =>
  inspectorBlocks.value.find(b => b.id === tab.value) || inspectorBlocks.value[0],
)
</script>

<template>
  <div v-if="designer.selected" class="inspector-skin" @focusin="designer.commitBefore()">
    <div class="inspector-skin__subtabs" role="tablist" aria-label="控件属性分组">
      <button
        v-for="item in inspectorBlocks"
        :key="item.id"
        type="button"
        role="tab"
        :class="{ on: tab === item.id }"
        :aria-selected="tab === item.id"
        @click="tab = item.id"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="inspector-skin__body">
      <component :is="activeBlock?.component" v-if="activeBlock" />
    </div>
  </div>
  <p v-else class="inspector-skin__hint">点选画布上的控件，或切换到「表单属性」。</p>
</template>
