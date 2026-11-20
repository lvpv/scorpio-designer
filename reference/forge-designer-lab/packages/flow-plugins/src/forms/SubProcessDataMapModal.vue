<script setup>
/**
 * 子流程数据流转规则 · 父↔子字段相互填充（docs/12 §6.5.2）
 * dataMaps: [{ parentField, childField, direction: 'parentToChild'|'childToParent'|'both' }]
 */
import { computed, ref, watch } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  value: { type: Array, default: () => [] },
  parentFields: { type: Array, default: () => [] },
  childFields: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:show', 'confirm'])

const rows = ref([])

watch(() => props.show, (open) => {
  if (!open)
    return
  const src = Array.isArray(props.value) ? props.value : []
  rows.value = src.length
    ? src.map(r => ({
      parentField: r.parentField || '',
      childField: r.childField || '',
      direction: r.direction || 'parentToChild',
    }))
    : [{ parentField: '', childField: '', direction: 'parentToChild' }]
})

const parentOptions = computed(() => (props.parentFields || []).map(f => ({
  label: f.label || f.fieldCode,
  value: f.fieldCode,
})))

const childOptions = computed(() => (props.childFields || []).map(f => ({
  label: f.label || f.fieldCode,
  value: f.fieldCode,
})))

function addRow() {
  rows.value.push({ parentField: '', childField: '', direction: 'parentToChild' })
}

function removeRow(i) {
  rows.value.splice(i, 1)
  if (!rows.value.length)
    addRow()
}

function close() {
  emit('update:show', false)
}

function confirm() {
  const cleaned = rows.value.filter(r => r.parentField && r.childField)
  emit('confirm', cleaned)
  emit('update:show', false)
}
</script>

<template>
  <n-modal
    :show="show"
    preset="card"
    title="数据流转规则"
    style="width: 640px"
    :mask-closable="false"
    @update:show="v => !v && close()"
  >
    <p class="tip">父流程与子流程间的数据相互填充。可配置发起时父→子，或结束后子→父回写。</p>
    <table class="map-table">
      <thead>
        <tr>
          <th>父流程字段</th>
          <th>方向</th>
          <th>子流程字段</th>
          <th />
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in rows" :key="i">
          <td>
            <n-select
              v-model:value="row.parentField"
              filterable
              clearable
              size="small"
              :options="parentOptions"
              placeholder="父字段"
            />
          </td>
          <td>
            <n-select
              v-model:value="row.direction"
              size="small"
              :options="[
                { label: '父 → 子', value: 'parentToChild' },
                { label: '子 → 父', value: 'childToParent' },
                { label: '双向', value: 'both' },
              ]"
            />
          </td>
          <td>
            <n-select
              v-model:value="row.childField"
              filterable
              clearable
              size="small"
              :options="childOptions"
              placeholder="子字段"
            />
          </td>
          <td>
            <n-button text type="error" size="tiny" @click="removeRow(i)">删除</n-button>
          </td>
        </tr>
      </tbody>
    </table>
    <n-button dashed block class="add" @click="addRow">添加映射</n-button>
    <template #footer>
      <div class="footer">
        <n-button @click="close">取消</n-button>
        <n-button type="primary" @click="confirm">确定</n-button>
      </div>
    </template>
  </n-modal>
</template>

<style scoped>
.tip {
  margin: 0 0 12px;
  color: var(--text-tertiary);
  font-size: 12px;
  line-height: 1.5;
}
.map-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 10px;
}
.map-table th,
.map-table td {
  padding: 6px 4px;
  text-align: left;
  font-size: 12px;
  border-bottom: 1px solid var(--line, #e5e6eb);
}
.map-table th {
  color: var(--text-secondary);
  font-weight: 520;
}
.add { margin-top: 4px; }
.footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
