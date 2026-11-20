<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  colorful: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'update:colorful'])

const batchOpen = ref(false)
const batchText = ref('')

const COLORS = ['#2D7BFF', '#34C759', '#FF9500', '#F54A45', '#8B5CF6', '#00C2C7', '#8F959E']

const options = computed({
  get: () => (Array.isArray(props.modelValue) ? props.modelValue : []),
  set: (value) => emit('update:modelValue', value),
})

function addOption() {
  const next = options.value.length + 1
  options.value = [
    ...options.value,
    { label: `选项${next}`, value: `opt_${next}`, color: COLORS[(next - 1) % COLORS.length] },
  ]
}

function removeOption(index) {
  options.value = options.value.filter((_, i) => i !== index)
}

function patch(index, key, value) {
  options.value = options.value.map((item, i) => (i === index ? { ...item, [key]: value } : item))
}

function openBatch() {
  batchText.value = options.value.map(item => item.label).join('\n')
  batchOpen.value = true
}

function applyBatch() {
  const lines = batchText.value.split(/\n+/).map(line => line.trim()).filter(Boolean)
  options.value = lines.map((label, index) => ({
    label,
    value: options.value[index]?.value || `opt_${index + 1}`,
    color: options.value[index]?.color || COLORS[index % COLORS.length],
  }))
  batchOpen.value = false
}
</script>

<template>
  <div class="opts">
    <div class="toolbar">
      <label class="color-switch">
        <span>彩色</span>
        <n-switch :value="colorful" size="small" @update:value="emit('update:colorful', $event)" />
      </label>
      <button type="button" class="link" @click="openBatch">批量编辑</button>
      <button type="button" class="link primary" @click="addOption">添加选项</button>
    </div>
    <div v-for="(item, index) in options" :key="index" class="row">
      <button
        v-if="colorful"
        type="button"
        class="swatch"
        :style="{ background: item.color || COLORS[index % COLORS.length] }"
        title="切换颜色"
        @click="patch(index, 'color', COLORS[(COLORS.indexOf(item.color) + 1 + COLORS.length) % COLORS.length] || COLORS[0])"
      />
      <n-input :value="item.label" size="small" placeholder="选项名" @update:value="patch(index, 'label', $event)" />
      <n-input :value="String(item.value ?? '')" size="small" placeholder="值" @update:value="patch(index, 'value', $event)" />
      <button type="button" class="remove" title="删除" @click="removeOption(index)">×</button>
    </div>
    <p v-if="!options.length" class="empty">暂无选项，点击「添加选项」</p>

    <n-modal v-model:show="batchOpen" preset="card" title="批量编辑选项" style="width: min(420px, 92vw)">
      <p class="hint">每行一个选项名称</p>
      <n-input v-model:value="batchText" type="textarea" :rows="8" placeholder="选项一&#10;选项二" />
      <template #footer>
        <n-space justify="end">
          <n-button @click="batchOpen = false">取消</n-button>
          <n-button type="primary" @click="applyBatch">确定</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<style scoped>
.opts { width: 100%; }
.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
.color-switch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-right: auto;
  font-size: 12px;
  color: var(--text-secondary);
}
.link {
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
  padding: 0;
}
.link.primary { color: var(--accent); }
.row {
  display: grid;
  grid-template-columns: auto 1fr 1fr auto;
  gap: 6px;
  align-items: center;
  margin-bottom: 6px;
}
.swatch {
  width: 18px;
  height: 18px;
  border: 1px solid var(--line);
  border-radius: 3px;
  padding: 0;
  cursor: pointer;
}
.remove {
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-tertiary);
  font-size: 16px;
  cursor: pointer;
}
.remove:hover { color: var(--danger); background: var(--danger-soft); }
.empty {
  margin: 0;
  color: var(--text-tertiary);
  font-size: 12px;
}
.hint {
  margin: 0 0 8px;
  color: var(--text-tertiary);
  font-size: 12px;
}
</style>
