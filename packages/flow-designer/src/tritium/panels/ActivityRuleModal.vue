<script setup lang="ts">
/**
 * 审批流转规则弹层（氚云 docs/12 §6.4.1）
 */
import { reactive, watch } from 'vue'

const props = defineProps<{
  open: boolean
  kind?: 'approver' | 'fillSheet'
  approveExit?: string
  approveExitMode?: string
  disapproveExit?: string
  disapproveExitMode?: string
  disapproveExitType?: number
  disapproveExitActivityCode?: string
  nodes?: { id: string; name: string; type: string }[]
}>()

const emit = defineEmits<{
  'update:open': [v: boolean]
  confirm: [
    payload: {
      approveExit: string
      approveExitMode: string
      disapproveExit: string
      disapproveExitMode: string
      disapproveExitType: number
      disapproveExitActivityCode: string
    },
  ]
}>()

const draft = reactive({
  approveExitMode: 'percent',
  approveExit: '100',
  disapproveExitMode: 'count',
  disapproveExit: '1',
  disapproveExitType: 1,
  disapproveExitActivityCode: '',
})

watch(
  () => props.open,
  (o) => {
    if (!o) return
    draft.approveExitMode = props.approveExitMode || 'percent'
    draft.approveExit = String(props.approveExit || '100%').replace('%', '')
    draft.disapproveExitMode = props.disapproveExitMode || 'count'
    draft.disapproveExit = String(props.disapproveExit || '1').replace('%', '')
    draft.disapproveExitType = Number(props.disapproveExitType ?? 1)
    draft.disapproveExitActivityCode = props.disapproveExitActivityCode || ''
  },
)

function close() {
  emit('update:open', false)
}
function ok() {
  const approveExit =
    draft.approveExitMode === 'percent'
      ? `${draft.approveExit}%`
      : draft.approveExit
  const disapproveExit =
    draft.disapproveExitMode === 'percent'
      ? `${draft.disapproveExit}%`
      : draft.disapproveExit
  emit('confirm', {
    approveExit,
    approveExitMode: draft.approveExitMode,
    disapproveExit,
    disapproveExitMode: draft.disapproveExitMode,
    disapproveExitType: draft.disapproveExitType,
    disapproveExitActivityCode:
      draft.disapproveExitType === 2 ? draft.disapproveExitActivityCode : '',
  })
  close()
}

const isApprove = () => (props.kind || 'approver') === 'approver'
const activityOptions = () =>
  (props.nodes || []).filter((n) =>
    ['fillSheet', 'approver', 'start'].includes(n.type),
  )
</script>

<template>
  <div v-if="open" class="sd-modal" @click.self="close">
    <div class="sd-modal__card">
      <header>
        <strong>修改规则</strong>
        <button type="button" @click="close">×</button>
      </header>
      <div class="sd-modal__body">
        <div class="row">
          <select v-model="draft.approveExitMode">
            <option value="percent">按百分比</option>
            <option value="count">按人数</option>
          </select>
          <input v-model="draft.approveExit" type="number" min="1" />
          <span>{{
            isApprove() ? '同意时进入下一节点' : '提交时进入下一节点'
          }}</span>
        </div>
        <template v-if="isApprove()">
          <div class="row">
            <select v-model="draft.disapproveExitMode">
              <option value="count">按人数</option>
              <option value="percent">按百分比</option>
            </select>
            <input v-model="draft.disapproveExit" type="number" min="1" />
            <span>不同意时</span>
          </div>
          <div class="radios">
            <label>
              <input
                v-model.number="draft.disapproveExitType"
                type="radio"
                :value="0"
              />
              驳回到第一个经办节点
            </label>
            <label>
              <input
                v-model.number="draft.disapproveExitType"
                type="radio"
                :value="1"
              />
              驳回到前一个经办节点
            </label>
            <label>
              <input
                v-model.number="draft.disapproveExitType"
                type="radio"
                :value="2"
              />
              驳回到指定节点
            </label>
            <label>
              <input
                v-model.number="draft.disapproveExitType"
                type="radio"
                :value="3"
              />
              直接否决流程且不再流转
            </label>
          </div>
          <div v-if="draft.disapproveExitType === 2" class="row">
            <select v-model="draft.disapproveExitActivityCode">
              <option value="">选择驳回目标节点</option>
              <option
                v-for="n in activityOptions()"
                :key="n.id"
                :value="n.id"
              >
                {{ n.name || n.id }}
              </option>
            </select>
          </div>
        </template>
      </div>
      <footer>
        <button type="button" @click="close">取消</button>
        <button type="button" class="primary" @click="ok">确定</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.sd-modal {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  background: rgba(31, 35, 41, 0.45);
}
.sd-modal__card {
  width: min(480px, 92vw);
  background: var(--sd-color-bg, #fff);
  border-radius: 8px;
}
header,
footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e6eb;
}
footer {
  border-bottom: 0;
  border-top: 1px solid #e5e6eb;
  justify-content: flex-end;
  gap: 8px;
}
.sd-modal__body {
  padding: 12px 16px;
}
h4 {
  margin: 0 0 8px;
  font-size: 13px;
}
.row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 13px;
}
.row select,
.row input {
  height: 32px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  padding: 0 8px;
}
.row input {
  width: 64px;
}
.radios {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
}
.radios label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
}
footer button,
header button {
  height: 32px;
  padding: 0 14px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  cursor: pointer;
}
footer button.primary {
  background: #2d7bff;
  border-color: #2d7bff;
  color: #fff;
}
header button {
  border: none;
  font-size: 18px;
}
</style>
