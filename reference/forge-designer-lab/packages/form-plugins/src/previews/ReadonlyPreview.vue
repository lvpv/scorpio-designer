<script setup>
import { computed } from 'vue'
import './previewShared.css'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const key = computed(() => props.field.componentKey)

const seqPreview = computed(() => {
  const p = props.field.props || {}
  const digits = Math.max(1, Number(p.digits) || 4)
  const num = '1'.padStart(digits, '0')
  const prefix = p.prefix || ''
  const df = p.dateFormat || 'yyyyMMdd'
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  let datePart = `${y}${m}${d}`
  if (df === 'yyyyMM') datePart = `${y}${m}`
  else if (df === 'yyyy') datePart = `${y}`
  else if (df === 'none') datePart = ''
  return `${prefix}${datePart}${num}`
})

const text = computed(() => {
  const f = props.field
  if (key.value === 'seqNo')
    return seqPreview.value
  if (key.value === 'formula')
    return f.props?.expression ? `= ${f.props.expression}` : '公式计算结果'
  if (key.value === 'summary')
    return f.props?.expression ? `∑ ${f.props.expression}` : '汇总计算结果'
  if (key.value === 'refProp')
    return f.props?.refField ? `关联：${f.props.refField}` : '关联属性值'
  if (key.value === 'extension')
    return f.props?.extKey ? `扩展：${f.props.extKey}` : '扩展控件'
  if (key.value === 'location')
    return f.props?.placeholder || '请选择位置'
  return f.label || ''
})

const mono = computed(() => key.value === 'formula' || key.value === 'summary')
const showTag = computed(() => (key.value === 'formula' || key.value === 'summary') && props.field.props?.resultType)
const isLocation = computed(() => key.value === 'location')
</script>

<template>
  <div v-if="isLocation" class="picker-box">
    <span class="picker-text">{{ text }}</span>
    <span class="picker-icon" aria-hidden="true">⌖</span>
  </div>
  <div v-else class="readonly-box" :class="{ mono }">
    <span>{{ text }}</span>
    <span v-if="showTag" class="tag">{{ field.props.resultType }}</span>
  </div>
</template>
