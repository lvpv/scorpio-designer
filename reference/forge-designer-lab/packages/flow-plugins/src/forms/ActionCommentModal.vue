<script setup>
/**
 * 功能按钮齿轮 · CommentConfig（docs/12 §6.4）
 * Text / Signature / Picture / Attachment · Active + Require
 */
import { ref, watch } from 'vue'

const props = defineProps({
  show: { type: Boolean, default: false },
  /** agree | disagree | reject | submit ... */
  actionKey: { type: String, default: 'agree' },
  actionLabel: { type: String, default: '同意' },
  /** { text?, signature?, picture?, attachment? } each { active, require } */
  value: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:show', 'confirm'])

const ITEMS = [
  { key: 'text', label: '审批意见', code: 'Text' },
  { key: 'signature', label: '签名', code: 'Signature' },
  { key: 'picture', label: '图片', code: 'Picture' },
  { key: 'attachment', label: '附件', code: 'Attachment' },
]

const draft = ref({})

watch(() => props.show, (open) => {
  if (!open)
    return
  const src = props.value || {}
  const next = {}
  for (const item of ITEMS) {
    const row = src[item.key] || {}
    next[item.key] = {
      active: row.active !== false,
      require: !!row.require,
    }
  }
  // 默认：意见开启非必填；签名/图片/附件默认关
  if (!src.text && !src.signature && !src.picture && !src.attachment) {
    next.text = { active: true, require: false }
    next.signature = { active: false, require: false }
    next.picture = { active: false, require: false }
    next.attachment = { active: false, require: false }
  }
  draft.value = next
})

function close() {
  emit('update:show', false)
}

function confirm() {
  emit('confirm', { ...draft.value })
  emit('update:show', false)
}

function onActive(key, value) {
  draft.value[key].active = value
  if (!value)
    draft.value[key].require = false
}
</script>

<template>
  <n-modal
    :show="show"
    preset="card"
    :title="`${actionLabel} · 意见项配置`"
    style="width: 420px"
    :mask-closable="false"
    @update:show="v => !v && close()"
  >
    <p class="tip">对应氚云 CommentConfig.Items：Active / Require</p>
    <table class="cc-table">
      <thead>
        <tr>
          <th>意见项</th>
          <th>启用</th>
          <th>必填</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in ITEMS" :key="item.key">
          <td>
            <span>{{ item.label }}</span>
            <span class="code">{{ item.code }}</span>
          </td>
          <td>
            <n-switch
              :value="draft[item.key]?.active"
              size="small"
              @update:value="v => onActive(item.key, v)"
            />
          </td>
          <td>
            <n-switch
              :value="draft[item.key]?.require"
              size="small"
              :disabled="!draft[item.key]?.active"
              @update:value="v => (draft[item.key].require = v)"
            />
          </td>
        </tr>
      </tbody>
    </table>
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
}
.cc-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.cc-table th,
.cc-table td {
  padding: 10px 8px;
  border-bottom: 1px solid var(--line, #e5e6eb);
  text-align: left;
}
.cc-table th {
  color: var(--text-secondary);
  font-weight: 520;
  font-size: 12px;
}
.code {
  margin-left: 8px;
  color: var(--text-tertiary);
  font-size: 11px;
}
.footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
