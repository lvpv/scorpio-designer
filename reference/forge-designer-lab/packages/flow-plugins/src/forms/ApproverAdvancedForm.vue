<script setup>
import { computed, inject, ref } from 'vue'
import { flowKey } from '@forge/designer-core'
import { participantLabel } from '../flowHelpers.js'
import ActivityRuleModal from './ActivityRuleModal.vue'
import ActionCommentModal from './ActionCommentModal.vue'

const flow = inject(flowKey)
const showRule = ref(false)
const showComment = ref(false)
const commentAction = ref({ key: 'agree', label: '同意' })

/** 带 CommentConfig 的按钮 */
const COMMENT_ACTIONS = new Set(['agree', 'disagree', 'reject', 'submit'])

const node = computed(() => flow.selected)
const isFill = computed(() => node.value?.nodeType === 'fillSheet')
const isApprove = computed(() => node.value?.nodeType === 'approver')
const roleName = computed(() => participantLabel(node.value?.nodeType))

const actionEntries = computed(() => {
  const actions = node.value?.config?.actions || {}
  const defs = isFill.value
    ? [['save', '暂存'], ['submit', '提交'], ['forward', '转交'], ['reject', '退回'], ['print', '打印']]
    : [['agree', '同意'], ['disagree', '不同意'], ['forward', '转交'], ['save', '暂存'], ['addSign', '加签'], ['reject', '退回'], ['print', '打印']]
  return defs.map(([key, label]) => ({
    key,
    label,
    value: !!actions[key],
    hasGear: COMMENT_ACTIONS.has(key),
  }))
})

const commentValue = computed(() => {
  const map = node.value?.config?.commentConfig || {}
  return map[commentAction.value.key] || {}
})

const ruleSummary = computed(() => {
  const c = node.value?.config || {}
  const approve = c.approveExit || '100%'
  if (isFill.value)
    return `所有人提交时进入下一节点（出口 ${approve}）`
  const dis = c.disapproveExit || '1'
  const dest = ({
    0: '驳回到第一个经办节点',
    1: '驳回到前一个经办节点',
    2: '驳回到指定节点',
    3: '直接否决流程且不再流转',
  })[c.disapproveExitType ?? 1]
  const approveText = String(approve).includes('%') ? `所有人同意` : `${approve}人同意`
  const disText = String(c.disapproveExit || '').includes('%') ? `${dis}不同意` : `有${dis}人不同意`
  return `${approveText}时进入下一节点，${disText}时${dest}`
})

function setAction(key, value) {
  flow.commitBefore()
  node.value.config.actions ||= {}
  node.value.config.actions[key] = value
}

function openComment(item) {
  commentAction.value = { key: item.key, label: item.label }
  showComment.value = true
}

function onCommentConfirm(cfg) {
  flow.commitBefore()
  node.value.config.commentConfig ||= {}
  node.value.config.commentConfig[commentAction.value.key] = cfg
}

function onRuleConfirm(patch) {
  flow.commitBefore()
  Object.assign(node.value.config, patch)
}
</script>

<template>
  <div v-if="node" class="advanced">
    <section>
      <h3>功能按钮</h3>
      <div class="actions">
        <div v-for="item in actionEntries" :key="item.key" class="action-row">
          <label>
            <n-switch :value="item.value" size="small" @update:value="v => setAction(item.key, v)" />
            <span>{{ item.label }}</span>
          </label>
          <button
            v-if="item.hasGear"
            type="button"
            class="gear"
            title="意见项配置"
            :disabled="!item.value"
            @click="openComment(item)"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <path
                fill="currentColor"
                d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.2 7.2 0 0 0-1.62-.94l-.36-2.54A.48.48 0 0 0 14 2h-4a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.55-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.65 8.87a.49.49 0 0 0 .12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94L2.77 14.5a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.39.3.59.22l2.39-.96c.5.39 1.04.71 1.62.94l.36 2.54c.05.24.24.41.48.41h4c.24 0 .43-.17.48-.41l.36-2.54c.59-.24 1.13-.55 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.03-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>

    <section>
      <h3>节点{{ roleName }}为多人时，业务处理顺序</h3>
      <n-select
        v-model:value="node.config.participateMethod"
        :options="[
          { label: `所有${roleName}同时处理`, value: 'parallel' },
          { label: `按${roleName}设置顺序依次处理`, value: 'sequential' },
        ]"
      />
    </section>

    <section>
      <h3>节点流转规则</h3>
      <p class="summary">{{ ruleSummary }}</p>
      <n-button text type="primary" @click="showRule = true">修改规则</n-button>
    </section>

    <section>
      <h3>找不到{{ roleName }}时</h3>
      <n-select
        v-model:value="node.config.noParticipantPolicy"
        :options="[
          { label: isApprove ? '交给管理员审批' : '交给管理员经办', value: 'admin' },
          { label: '自动进入下一节点', value: 'skip' },
        ]"
      />
    </section>

    <section>
      <h3>节点消息通知</h3>
      <n-checkbox v-model:checked="node.config.notify">
        进入此节点时给{{ roleName }}发消息通知
      </n-checkbox>
      <n-select
        v-if="node.config.notify"
        v-model:value="node.config.notifyMode"
        class="mt"
        :options="[
          { label: '使用系统默认通知', value: 'system' },
          { label: '自定义通知', value: 'custom' },
        ]"
      />
      <p v-if="node.config.notify && node.config.notifyMode === 'system'" class="tip">
        默认消息为「{'{创建人}+的+{表单名称}+需要您'}{{ isApprove ? '审批' : '处理' }}」
      </p>
      <n-input
        v-if="node.config.notify && node.config.notifyMode === 'custom'"
        v-model:value="node.config.notifyTemplate"
        class="mt"
        type="textarea"
        :rows="2"
        placeholder="自定义通知内容"
      />
    </section>

    <section>
      <h3>{{ isApprove ? '审批' : '经办' }}限时</h3>
      <n-select
        v-model:value="node.config.timeoutMode"
        :options="[
          { label: '不限时', value: 'none' },
          { label: '自定义时间', value: 'custom' },
        ]"
      />
      <template v-if="node.config.timeoutMode === 'custom'">
        <div class="time-row mt">
          <n-input-number v-model:value="node.config.overdueDays" :min="0" placeholder="天" />
          <span>天</span>
          <n-input-number v-model:value="node.config.overdueHours" :min="0" :max="23" placeholder="小时" />
          <span>小时</span>
        </div>
        <n-form-item label="超时处理方式" class="mt" label-placement="top">
          <n-select
            v-model:value="node.config.overtimePolicy"
            :options="isApprove
              ? [
                { label: '超时自动同意', value: 'autoAgree' },
                { label: '超时自动提醒', value: 'remind' },
                { label: '超时自动驳回到上一节点', value: 'rejectPrev' },
                { label: '超时自动驳回到发起节点', value: 'rejectStart' },
              ]
              : [
                { label: '超时自动提交', value: 'autoSubmit' },
                { label: '超时自动提醒', value: 'remind' },
                { label: '超时自动驳回到上一节点', value: 'rejectPrev' },
                { label: '超时自动驳回到发起节点', value: 'rejectStart' },
              ]"
          />
        </n-form-item>
      </template>
    </section>

    <ActivityRuleModal
      v-model:show="showRule"
      :kind="isApprove ? 'approver' : 'fillSheet'"
      :config="node.config"
      :nodes="flow.model.nodes"
      @confirm="onRuleConfirm"
    />
    <ActionCommentModal
      v-model:show="showComment"
      :action-key="commentAction.key"
      :action-label="commentAction.label"
      :value="commentValue"
      @confirm="onCommentConfirm"
    />
  </div>
</template>

<style scoped>
.advanced { display: flex; flex-direction: column; gap: 18px; }
section h3 {
  margin: 0 0 8px;
  color: var(--text);
  font-size: 13px;
  font-weight: 560;
}
.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 12px;
}
.action-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}
.actions label { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.gear {
  flex: none;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-tertiary, #9aa0a6);
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}
.gear:hover:not(:disabled) {
  background: var(--accent-soft, #e8f1ff);
  color: var(--accent, #2d7bff);
}
.gear:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.summary {
  margin: 0 0 4px;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
}
.tip {
  margin: 6px 0 0;
  color: var(--text-tertiary);
  font-size: 12px;
  line-height: 1.5;
}
.mt { margin-top: 8px; }
.time-row {
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
