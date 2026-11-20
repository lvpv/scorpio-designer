<script setup>
import { computed, inject } from 'vue'
import PropEditor from './PropEditor.vue'
import { designerKey } from '@forge/designer-core'

const designer = inject(designerKey)
const groups = computed(() => {
  const buckets = []
  for (const property of designer.selectedSpec?.properties || []) {
    // 已在「基础」页签 FieldTypeExtras 展示的不重复
    if (property.surface === 'basic')
      continue
    const name = property.group || '属性'
    let bucket = buckets.find(item => item.name === name)
    if (!bucket) {
      bucket = { name, advanced: true, items: [] }
      buckets.push(bucket)
    }
    if (property.priority !== 'advanced')
      bucket.advanced = false
    bucket.items.push(property)
  }
  return buckets.filter(item => item.items.length)
})
const expanded = computed(() => groups.value.filter(item => !item.advanced).map(item => item.name))
</script>

<template>
  <n-collapse :key="designer.selected?.id" :default-expanded-names="expanded">
    <n-collapse-item v-for="group in groups" :key="group.name" :title="group.name" :name="group.name">
      <n-form label-placement="top" size="small" :show-feedback="false">
        <n-form-item
          v-for="property in group.items"
          :key="property.key"
          :label="property.type === 'options' ? '' : property.title"
        >
          <PropEditor
            :property="property"
            :model-value="designer.selected.props?.[property.key]"
            :colorful="!!designer.selected.props?.colorful"
            @update:model-value="designer.setProp(property.key, $event)"
            @update:colorful="designer.setProp('colorful', $event)"
          />
        </n-form-item>
      </n-form>
    </n-collapse-item>
  </n-collapse>
</template>
