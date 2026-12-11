<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { SdCheckbox } from '@scorpio/designer-ui'
import { flowDesignerKey } from '../keys'
import { participantLabel } from '../defaults'
import ActionCommentModal from './ActionCommentModal.vue'
import ActivityRuleModal from './ActivityRuleModal.vue'

const ctx = inject(flowDesignerKey)!
const node = computed(() => ctx.selectedNode.value)
const cfg = computed(() => (node.value?.props || {}) as Record<string, unknown>)
const isFill = computed(
  () => node.value?.type === 'fillSheet' || node.value?.type === 'start',
)
const isApprove = computed(() => node.value?.type === 'approver')
const roleName = computed(() =>
  node.value ? participantLabel(node.value.type) : '参与者',
)

const COMMENT_ACTIONS = new Set(['agree', 'disagree', 'reject', 'submit'])

const actions = computed(
  () => (cfg.value.actions || {}) as Record<string, boolean>,
)
const commentConfig = computed(
  () =>
    (cfg.value.commentConfig || {}) as Record<
      string,
      Record<string, { active?: boolean; require?: boolean }>
    >,
)

const commentOpen = ref(false)
const commentKey = ref('')
const commentLabel = ref('')
const showRule = ref(false)

const actionEntries = computed(() => {
  const defs = isFill.value
    ? ([
        ['save', '暂存'],
        ['submit', '提交'],
        ['forward', '转交'],
        ['reject', '退回'],
        ['print', '打印'],
      ] as const)
    : ([
        ['agree', '同意'],
        ['disagree', '不同意'],
        ['forward', '转交'],
        ['save', '暂存'],
        ['addSign', '加签'],
        ['reject', '退回'],
        ['print', '打印'],
      ] as const)
  return defs.map(([key, label]) => ({
    key,
    label,
    value: Boolean(actions.value[key]),
    hasGear: COMMENT_ACTIONS.has(key),
  }))
})

const ruleSummary = computed(() => {
  const approve = String(cfg.value.approveExit || '100%')
  if (isFill.value)
    return `所有人提交时进入下一节点（出口 ${approve}）`
  const dis = String(cfg.value.disapproveExit || '1')
  const dest = (
    {
      0: '驳回到第一个经办节点',
      1: '驳回到前一个经办节点',
      2: '驳回到指定节点',
      3: '直接否决流程且不再流转',
    } as Record<number, string>
  )[Number(cfg.value.disapproveExitType ?? 1)]
  const approveText = String(approve).includes('%')
    ? '所有人同意'
    : `${approve}人同意`
  const disText = String(cfg.value.disapproveExit || '').includes('%')
    ? `${dis}不同意`
    : `有${dis}人不同意`
  return `${approveText}时进入下一节点，${disText}时${dest}`
})

function setProp(key: string, value: unknown) {
  if (!node.value) return
  ctx.patchNodeProps(node.value.id, { [key]: value }, { commit: true })
}

function setAction(key: string, on: boolean) {
  if (!node.value) return
  ctx.patchNodeProps(
    node.value.id,
    { actions: { ...actions.value, [key]: on } },
    { commit: true },
  )
}

function openComment(item: { key: string; label: string }) {
  commentKey.value = item.key
  commentLabel.value = item.label
  commentOpen.value = true
}

function saveComment(
  cfgPart: Record<string, { active?: boolean; require?: boolean }>,
) {
  if (!node.value) return
  setProp('commentConfig', {
    ...commentConfig.value,
    [commentKey.value]: cfgPart,
  })
}

function onRule(payload: Record<string, unknown>) {
  if (!node.value) return
  ctx.patchNodeProps(node.value.id, payload, { commit: true })
}
</script>

<template>
  <div v-if="node" class="sd-flow-panel advanced">
    <section>
      <h3>功能按钮</h3>
      <div class="actions">
        <div v-for="item in actionEntries" :key="item.key" class="action-row">
          <label>
            <SdCheckbox
              :model-value="item.value"
              @update:model-value="setAction(item.key, $event)"
            />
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
      <select
        :value="String(cfg.participateMethod || 'parallel')"
        @change="
          setProp('participateMethod', ($event.target as HTMLSelectElement).value);
          setProp(
            'multiInstanceType',
            ($event.target as HTMLSelectElement).value === 'sequential'
              ? 'sequential'
              : 'parallel',
          )
        "
      >
        <option value="parallel">所有{{ roleName }}同时处理</option>
        <option value="sequential">按{{ roleName }}设置顺序依次处理</option>
      </select>
    </section>

    <section>
      <h3>节点流转规则</h3>
      <p class="summary">{{ ruleSummary }}</p>
      <button type="button" class="link-btn" @click="showRule = true">
        修改规则
      </button>
    </section>

    <section>
      <h3>找不到{{ roleName }}时</h3>
      <select
        :value="String(cfg.noParticipantPolicy || 'admin')"
        @change="setProp('noParticipantPolicy', ($event.target as HTMLSelectElement).value)"
      >
        <option value="admin">
          {{ isApprove ? '交给管理员审批' : '交给管理员经办' }}
        </option>
        <option value="skip">自动进入下一节点</option>
      </select>
    </section>

    <section>
      <h3>节点消息通知</h3>
      <div class="sd-flow-panel__row">
        <span>进入此节点时给{{ roleName }}发消息通知</span>
        <SdCheckbox
          :model-value="Boolean(cfg.notify)"
          @update:model-value="setProp('notify', $event)"
        />
      </div>
      <template v-if="cfg.notify">
        <select
          :value="String(cfg.notifyMode || 'system')"
          @change="setProp('notifyMode', ($event.target as HTMLSelectElement).value)"
        >
          <option value="system">使用系统默认通知</option>
          <option value="custom">自定义通知</option>
        </select>
        <p v-if="cfg.notifyMode === 'system'" class="tip">
          默认消息为「&#123;发起人&#125;+的+&#123;表单名称&#125;+需要您{{
            isApprove ? '审批' : '处理'
          }}」
        </p>
        <textarea
          v-else
          rows="2"
          placeholder="自定义通知内容"
          :value="String(cfg.notifyTemplate || '')"
          @change="
            setProp('notifyTemplate', ($event.target as HTMLTextAreaElement).value)
          "
        />
      </template>
    </section>

    <section>
      <h3>{{ isApprove ? '审批' : '经办' }}限时</h3>
      <select
        :value="String(cfg.timeoutMode || 'none')"
        @change="setProp('timeoutMode', ($event.target as HTMLSelectElement).value)"
      >
        <option value="none">不限时</option>
        <option value="custom">自定义时间</option>
      </select>
      <template v-if="cfg.timeoutMode === 'custom'">
        <div class="time-row">
          <input
            type="number"
            min="0"
            :value="Number(cfg.overdueDays || 0)"
            @change="
              setProp('overdueDays', Number(($event.target as HTMLInputElement).value))
            "
          />
          <span>天</span>
          <input
            type="number"
            min="0"
            max="23"
            :value="Number(cfg.overdueHours || 0)"
            @change="
              setProp('overdueHours', Number(($event.target as HTMLInputElement).value))
            "
          />
          <span>小时</span>
        </div>
        <label>超时处理方式</label>
        <select
          :value="String(cfg.overtimePolicy || 'remind')"
          @change="setProp('overtimePolicy', ($event.target as HTMLSelectElement).value)"
        >
          <template v-if="isApprove">
            <option value="autoAgree">超时自动同意</option>
            <option value="remind">超时自动提醒</option>
            <option value="rejectPrev">超时自动驳回到上一节点</option>
            <option value="rejectStart">超时自动驳回到发起节点</option>
          </template>
          <template v-else>
            <option value="autoSubmit">超时自动提交</option>
            <option value="remind">超时自动提醒</option>
            <option value="rejectPrev">超时自动驳回到上一节点</option>
            <option value="rejectStart">超时自动驳回到发起节点</option>
          </template>
        </select>
      </template>
    </section>

    <ActionCommentModal
      :open="commentOpen"
      :action-key="commentKey"
      :action-label="commentLabel"
      :model-value="commentConfig[commentKey]"
      @update:open="commentOpen = $event"
      @confirm="saveComment"
    />
    <ActivityRuleModal
      :open="showRule"
      :kind="isApprove ? 'approver' : 'fillSheet'"
      :approve-exit="String(cfg.approveExit || '100%')"
      :approve-exit-mode="String(cfg.approveExitMode || 'percent')"
      :disapprove-exit="String(cfg.disapproveExit || '1')"
      :disapprove-exit-mode="String(cfg.disapproveExitMode || 'count')"
      :disapprove-exit-type="Number(cfg.disapproveExitType ?? 1)"
      :disapprove-exit-activity-code="
        String(cfg.disapproveExitActivityCode || '')
      "
      :nodes="ctx.schema.value.nodes"
      @update:open="showRule = $event"
      @confirm="onRule"
    />
  </div>
</template>

<style scoped>
.advanced {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
section h3 {
  margin: 12px 0 8px;
  color: var(--sd-color-fg, #1f2329);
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
  min-height: 28px;
}
.actions label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--sd-color-fg, #1f2329);
}
.gear {
  flex: none;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: var(--sd-radius-xs, 4px);
  background: transparent;
  color: var(--sd-color-muted, #9aa0a6);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.gear:hover:not(:disabled) {
  background: var(--sd-color-primary-soft, #e8f1ff);
  color: var(--sd-color-primary, #2d7bff);
}
.gear:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.summary {
  margin: 0 0 8px;
  color: var(--sd-color-secondary, #646a73);
  font-size: 12px;
  line-height: 1.6;
}
.tip {
  margin: -4px 0 12px;
  color: var(--sd-color-muted, #8f959e);
  font-size: 12px;
  line-height: 1.5;
}
.link-btn {
  margin-bottom: 4px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--sd-color-primary, #2d7bff);
  border-radius: var(--sd-radius-xs, 4px);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-primary, #2d7bff);
  cursor: pointer;
  font: inherit;
}
.link-btn:hover {
  background: var(--sd-color-primary-soft, #eef3ff);
}
.time-row {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
  color: var(--sd-color-fg, #1f2329);
}
.time-row input {
  width: 72px;
  margin-bottom: 0 !important;
}
</style>
