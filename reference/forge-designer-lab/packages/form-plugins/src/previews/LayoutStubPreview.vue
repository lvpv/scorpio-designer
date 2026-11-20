<script setup>
import { computed } from 'vue'
import './previewShared.css'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const key = computed(() => props.field.componentKey)
const columnCount = computed(() => Math.min(4, Math.max(2, Number(props.field.props?.columns) || 2)))
const tabItems = computed(() => {
  const tabs = props.field.props?.tabs
  if (Array.isArray(tabs) && tabs.length)
    return tabs.map((item, index) => ({ label: item.label || `页签${index + 1}`, value: String(index) }))
  return [{ label: '页签1', value: '0' }, { label: '页签2', value: '1' }]
})
</script>

<template>
  <div v-if="key === 'columnLayout'" class="columns" :style="{ '--cols': columnCount }">
    <div v-for="n in columnCount" :key="n" class="col-slot">列 {{ n }}</div>
  </div>
  <div v-else-if="key === 'subTable'" class="subtable">
    <div class="sub-head">子表</div>
    <div class="sub-row">
      <span>列1</span><span>列2</span><span>列3</span>
    </div>
    <div class="sub-empty">可在属性中配置子表字段</div>
  </div>
  <div v-else-if="key === 'tabs'" class="tabs-box">
    <div class="tab-bar">
      <span
        v-for="item in tabItems"
        :key="item.value"
        class="tab"
        :class="{ on: item.value === '0' }"
      >{{ item.label }}</span>
    </div>
    <div class="tab-body">页签内容区</div>
  </div>
  <div v-else class="desc-preview">
    {{ field.props?.content || '请填写说明文字' }}
  </div>
</template>
