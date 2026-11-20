<script setup>
import { computed } from 'vue'
import SubTableCell from './SubTableCell.vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '子表' },
  columns: { type: Array, default: () => [] },
  row: { type: Object, default: null },
  canPrev: { type: Boolean, default: false },
  canNext: { type: Boolean, default: false },
})

const emit = defineEmits(['update:show', 'prev', 'next'])

const open = computed({
  get: () => props.show,
  set: (v) => emit('update:show', v),
})

function setValue(colId, value) {
  if (!props.row)
    return
  props.row.values = { ...(props.row.values || {}), [colId]: value }
}
</script>

<template>
  <n-drawer v-model:show="open" :width="420" placement="right" :trap-focus="false">
    <n-drawer-content :title="title" closable>
      <div v-if="row" class="drawer-body">
        <div v-for="col in columns" :key="col.id" class="drawer-field">
          <div class="drawer-label">{{ col.label || '未命名' }}</div>
          <SubTableCell
            :field="col"
            :model-value="row.values?.[col.id]"
            :compact="false"
            @update:model-value="setValue(col.id, $event)"
          />
        </div>
      </div>
      <template #footer>
        <div class="drawer-footer">
          <n-button :disabled="!canPrev" @click="emit('prev')">上一条</n-button>
          <n-button :disabled="!canNext" @click="emit('next')">下一条</n-button>
        </div>
      </template>
    </n-drawer-content>
  </n-drawer>
</template>

<style scoped>
.drawer-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 12px;
}
.drawer-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.drawer-label {
  color: #1f1f1f;
  font-size: 13px;
  font-weight: 500;
  line-height: 22px;
}
.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
