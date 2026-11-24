<script setup lang="ts">
/**
 * 功能按钮齿轮 · CommentConfig（docs/12 §6.4）
 * Text / Signature / Picture / Attachment · Active + Require
 */
import { reactive, watch } from 'vue'

type CommentItem = { active?: boolean; require?: boolean }
type CommentConfig = {
  text?: CommentItem
  signature?: CommentItem
  picture?: CommentItem
  attachment?: CommentItem
  Text?: CommentItem
  Signature?: CommentItem
  Picture?: CommentItem
  Attachment?: CommentItem
}

const ITEMS = [
  { key: 'text', label: '审批意见', code: 'Text' },
  { key: 'signature', label: '签名', code: 'Signature' },
  { key: 'picture', label: '图片', code: 'Picture' },
  { key: 'attachment', label: '附件', code: 'Attachment' },
] as const

const props = defineProps<{
  open: boolean
  actionKey: string
  actionLabel?: string
  modelValue?: CommentConfig
}>()
const emit = defineEmits<{
  'update:open': [v: boolean]
  confirm: [cfg: CommentConfig]
}>()

const draft = reactive<Record<string, CommentItem>>({
  text: { active: true, require: false },
  signature: { active: false, require: false },
  picture: { active: false, require: false },
  attachment: { active: false, require: false },
})

watch(
  () => props.open,
  (o) => {
    if (!o) return
    const src = (props.modelValue || {}) as Record<string, CommentItem>
    const hasAny = ITEMS.some(
      (item) => src[item.key] || src[item.code],
    )
    if (!hasAny) {
      draft.text = { active: true, require: false }
      draft.signature = { active: false, require: false }
      draft.picture = { active: false, require: false }
      draft.attachment = { active: false, require: false }
      return
    }
    for (const item of ITEMS) {
      const row = src[item.key] || src[item.code] || {}
      draft[item.key] = {
        active: row.active !== false,
        require: Boolean(row.require),
      }
    }
  },
)

function onActive(key: string, value: boolean) {
  draft[key].active = value
  if (!value) draft[key].require = false
}

function close() {
  emit('update:open', false)
}
function ok() {
  emit('confirm', JSON.parse(JSON.stringify(draft)))
  close()
}
</script>

<template>
  <div v-if="open" class="sd-modal" @click.self="close">
    <div class="sd-modal__card">
      <header>
        <strong>{{ actionLabel || actionKey }} · 意见项配置</strong>
        <button type="button" @click="close">×</button>
      </header>
      <div class="sd-modal__body">
        <p class="tip">对应氚云 CommentConfig.Items：Active / Require</p>
        <table>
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
                <input
                  type="checkbox"
                  :checked="draft[item.key]?.active"
                  @change="
                    onActive(
                      item.key,
                      ($event.target as HTMLInputElement).checked,
                    )
                  "
                />
              </td>
              <td>
                <input
                  type="checkbox"
                  :checked="draft[item.key]?.require"
                  :disabled="!draft[item.key]?.active"
                  @change="
                    draft[item.key]!.require = (
                      $event.target as HTMLInputElement
                    ).checked
                  "
                />
              </td>
            </tr>
          </tbody>
        </table>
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
  width: min(420px, 92vw);
  background: var(--sd-color-bg, #fff);
  border-radius: 8px;
}
header,
footer {
  display: flex;
  justify-content: space-between;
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
.tip {
  margin: 0 0 12px;
  color: #8f959e;
  font-size: 12px;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
th,
td {
  padding: 10px 8px;
  border-bottom: 1px solid #e5e6eb;
  text-align: left;
}
th {
  color: #646a73;
  font-weight: 520;
  font-size: 12px;
}
.code {
  margin-left: 8px;
  color: #9aa0a6;
  font-size: 11px;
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
