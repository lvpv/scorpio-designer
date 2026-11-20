<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  /** fillSheet | approver */
  kind: { type: String, default: 'approver' },
  config: { type: Object, required: true },
  nodes: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:show', 'confirm'])

const draft = ref({})

watch(() => props.show, (open) => {
  if (!open)
    return
  const c = props.config || {}
  draft.value = {
    approveExitMode: c.approveExitMode || (String(c.approveExit || '').includes('%') ? 'percent' : 'count'),
    approveExitValue: String(c.approveExit || '100').replace('%', '') || '100',
    disapproveExitMode: c.disapproveExitMode || 'count',
    disapproveExitValue: String(c.disapproveExit || '1').replace('%', '') || '1',
    disapproveExitType: c.disapproveExitType ?? 1,
    disapproveExitActivityCode: c.disapproveExitActivityCode || '',
  }
})

const isApprove = computed(() => props.kind === 'approver')

const activityOptions = computed(() => (props.nodes || [])
  .filter(n => ['fillSheet', 'approver', 'start'].includes(n.nodeType))
  .map(n => ({ label: n.name || n.id, value: n.id })))

function close() {
  emit('update:show', false)
}

function confirm() {
  const d = draft.value
  const approveExit = d.approveExitMode === 'percent'
    ? `${d.approveExitValue || 100}%`
    : String(d.approveExitValue || '1')
  const patch = {
    approveExitMode: d.approveExitMode,
    approveExit,
  }
  if (isApprove.value) {
    patch.disapproveExitMode = d.disapproveExitMode
    patch.disapproveExit = d.disapproveExitMode === 'percent'
      ? `${d.disapproveExitValue || 1}%`
      : String(d.disapproveExitValue || '1')
    patch.disapproveExitType = d.disapproveExitType
    patch.disapproveExitActivityCode = d.disapproveExitType === 2 ? d.disapproveExitActivityCode : ''
  }
  emit('confirm', patch)
  emit('update:show', false)
}
</script>

<template>
  <n-modal
    :show="show"
    preset="card"
    title="节点流转规则"
    style="width: 420px"
    :mask-closable="false"
    @update:show="v => emit('update:show', v)"
  >
    <div class="rule">
      <div class="row">
        <n-select
          v-model:value="draft.approveExitMode"
          style="width: 120px"
          :options="[
            { label: '按百分比', value: 'percent' },
            { label: '按人数', value: 'count' },
          ]"
        />
        <n-input v-model:value="draft.approveExitValue" style="width: 72px" />
        <span>{{ isApprove ? '同意时进入下一节点' : '提交时进入下一节点' }}</span>
      </div>

      <template v-if="isApprove">
        <div class="row">
          <n-select
            v-model:value="draft.disapproveExitMode"
            style="width: 120px"
            :options="[
              { label: '按百分比', value: 'percent' },
              { label: '按人数', value: 'count' },
            ]"
          />
          <n-input v-model:value="draft.disapproveExitValue" style="width: 72px" />
          <span>不同意时</span>
        </div>
        <div class="row wide">
          <n-select
            v-model:value="draft.disapproveExitType"
            :options="[
              { label: '驳回到第一个经办节点', value: 0 },
              { label: '驳回到前一个经办节点', value: 1 },
              { label: '驳回到指定节点', value: 2 },
              { label: '直接否决流程且不再流转', value: 3 },
            ]"
          />
        </div>
        <div v-if="draft.disapproveExitType === 2" class="row wide">
          <n-select
            v-model:value="draft.disapproveExitActivityCode"
            placeholder="选择驳回目标节点"
            :options="activityOptions"
          />
        </div>
      </template>
    </div>
    <template #footer>
      <div class="footer">
        <n-button @click="close">取 消</n-button>
        <n-button type="primary" @click="confirm">确 定</n-button>
      </div>
    </template>
  </n-modal>
</template>

<style scoped>
.rule { display: flex; flex-direction: column; gap: 12px; padding: 4px 0 8px; }
.row {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 13px;
  color: var(--text);
}
.row.wide :deep(.n-select) { flex: 1; width: 100%; }
.footer { display: flex; justify-content: flex-end; gap: 8px; }
</style>
