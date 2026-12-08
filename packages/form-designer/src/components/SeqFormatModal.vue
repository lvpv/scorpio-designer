<script setup lang="ts">
/**
 * 流水号 · 设置格式（对标氚云：多段 + 拖拽排序 + 重置）
 */
import { computed, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import {
  SdIcon,
  SdSelectControl,
  SdSeqPreview,
  SdTextControl,
  SEQ_DATE_FORMAT_OPTIONS,
  SEQ_DIGITS_OPTIONS,
  createSeqSegmentId,
  ensureSeqSegment,
  normalizeSeqDateFormat,
  normalizeSeqDigits,
  normalizeSeqResetBy,
  normalizeSeqSegments,
  seqResetOptionsFor,
  type SeqSegment,
} from '@scorpio/designer-ui'

const props = defineProps<{
  open: boolean
  segments?: unknown
  /** 旧 props 兼容 */
  legacy?: {
    dateFormat?: unknown
    digits?: unknown
    resetBy?: unknown
    prefix?: unknown
  }
  /** 可参与流水号的主表字段 */
  fieldOptions?: Array<{ value: string; label: string }>
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  confirm: [segments: SeqSegment[]]
}>()

const draft = ref<SeqSegment[]>([])
const addOpen = ref(false)

const fieldOptions = computed(() => props.fieldOptions ?? [])

const fieldLabels = computed(() => {
  const map: Record<string, string> = {}
  for (const o of fieldOptions.value) map[o.value] = o.label
  return map
})

const hasDate = computed(() => draft.value.some((s) => s.kind === 'date'))
const dateFormat = computed(
  () => draft.value.find((s) => s.kind === 'date')?.dateFormat ?? null,
)

watch(
  () => props.open,
  (o) => {
    if (!o) {
      addOpen.value = false
      if (typeof document !== 'undefined') document.body.style.overflow = ''
      return
    }
    draft.value = normalizeSeqSegments(props.segments, props.legacy).map(
      (s) => ({ ...s }),
    )
    if (typeof document !== 'undefined') document.body.style.overflow = 'hidden'
  },
)

function close() {
  emit('update:open', false)
}

function confirm() {
  emit('confirm', ensureSeqSegment(draft.value.map((s) => ({ ...s }))))
  close()
}

function patchSeg(id: string, partial: Partial<SeqSegment>) {
  draft.value = draft.value.map((s) => {
    if (s.id !== id) return s
    const next = { ...s, ...partial }
    if (next.kind === 'date') {
      next.dateFormat = normalizeSeqDateFormat(next.dateFormat)
    }
    if (next.kind === 'seq') {
      next.digits = normalizeSeqDigits(next.digits)
      next.resetBy = normalizeSeqResetBy(next.resetBy, dateFormat.value)
    }
    if (next.kind === 'fixed') {
      next.value = String(next.value ?? '').slice(0, 4)
    }
    return next
  })
  // 日期变更时校正 seq.resetBy
  if (partial.dateFormat != null || partial.kind === 'date') {
    const df = draft.value.find((s) => s.kind === 'date')?.dateFormat ?? null
    draft.value = draft.value.map((s) =>
      s.kind === 'seq'
        ? { ...s, resetBy: normalizeSeqResetBy(s.resetBy, df) }
        : s,
    )
  }
}

function removeSeg(id: string) {
  const hit = draft.value.find((s) => s.id === id)
  if (!hit || hit.kind === 'seq') return
  draft.value = ensureSeqSegment(draft.value.filter((s) => s.id !== id))
}

function addSeg(kind: 'date' | 'fixed' | 'field') {
  addOpen.value = false
  if (kind === 'date' && hasDate.value) return
  const seg: SeqSegment = {
    id: createSeqSegmentId(),
    kind,
    ...(kind === 'date'
      ? { dateFormat: 'yyyyMMdd' as const }
      : kind === 'fixed'
        ? { value: '' }
        : { fieldCode: fieldOptions.value[0]?.value || '' }),
  }
  // 新增默认追加到末尾，位置靠拖拽调整
  draft.value = ensureSeqSegment([...draft.value, seg])
}

function resetOptionsForDraft() {
  return seqResetOptionsFor(dateFormat.value).map((o) => ({
    value: o.value,
    label: o.label,
  }))
}

function kindLabel(kind: string) {
  if (kind === 'date') return '提交日期'
  if (kind === 'seq') return '自增位数'
  if (kind === 'fixed') return '固定字符'
  if (kind === 'field') return '表单控件'
  return kind
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sd-seq-modal"
      role="dialog"
      aria-modal="true"
      aria-label="设置格式"
      @keydown.esc.prevent="close"
    >
      <div class="sd-seq-modal__mask" @click="close" />
      <div class="sd-seq-modal__card">
        <header class="sd-seq-modal__header">
          <strong>设置格式</strong>
          <button
            type="button"
            class="sd-seq-modal__close"
            title="关闭"
            aria-label="关闭"
            @click="close"
          >
            <SdIcon name="close" :size="16" />
          </button>
        </header>

        <div class="sd-seq-modal__body">
          <draggable
            v-model="draft"
            item-key="id"
            handle=".sd-seq-modal__grip"
            :animation="180"
            class="sd-seq-modal__list"
          >
            <template #item="{ element: seg }">
              <div class="sd-seq-modal__row">
                <button
                  type="button"
                  class="sd-seq-modal__grip"
                  title="拖动排序"
                  aria-label="拖动排序"
                >
                  <SdIcon name="gripVertical" :size="14" />
                </button>
                <span class="sd-seq-modal__kind">{{ kindLabel(seg.kind) }}</span>

                <SdSelectControl
                  v-if="seg.kind === 'date'"
                  size="sm"
                  class="sd-seq-modal__ctl"
                  :model-value="normalizeSeqDateFormat(seg.dateFormat)"
                  :options="[...SEQ_DATE_FORMAT_OPTIONS]"
                  @update:model-value="
                    patchSeg(seg.id, {
                      dateFormat: normalizeSeqDateFormat($event),
                    })
                  "
                />

                <template v-else-if="seg.kind === 'seq'">
                  <SdSelectControl
                    size="sm"
                    class="sd-seq-modal__ctl sd-seq-modal__ctl--digits"
                    :model-value="String(normalizeSeqDigits(seg.digits))"
                    :options="
                      SEQ_DIGITS_OPTIONS.map((n) => ({
                        value: String(n),
                        label: String(n),
                      }))
                    "
                    @update:model-value="
                      patchSeg(seg.id, { digits: normalizeSeqDigits($event) })
                    "
                  />
                  <SdSelectControl
                    size="sm"
                    class="sd-seq-modal__ctl"
                    :model-value="
                      normalizeSeqResetBy(seg.resetBy, dateFormat)
                    "
                    :options="resetOptionsForDraft()"
                    @update:model-value="
                      patchSeg(seg.id, {
                        resetBy: normalizeSeqResetBy($event, dateFormat),
                      })
                    "
                  />
                </template>

                <SdTextControl
                  v-else-if="seg.kind === 'fixed'"
                  size="sm"
                  class="sd-seq-modal__ctl"
                  placeholder="请输入1~4个数字中英文或特殊字符"
                  :model-value="String(seg.value ?? '')"
                  @update:model-value="patchSeg(seg.id, { value: $event })"
                />

                <SdSelectControl
                  v-else-if="seg.kind === 'field'"
                  size="sm"
                  class="sd-seq-modal__ctl"
                  placeholder="选择字段"
                  :model-value="String(seg.fieldCode ?? '')"
                  :options="fieldOptions"
                  @update:model-value="
                    patchSeg(seg.id, { fieldCode: String($event || '') })
                  "
                />

                <button
                  v-if="seg.kind !== 'seq'"
                  type="button"
                  class="sd-seq-modal__del"
                  title="删除"
                  aria-label="删除"
                  @click="removeSeg(seg.id)"
                >
                  <SdIcon name="trash" :size="14" />
                </button>
                <span v-else class="sd-seq-modal__del-spacer" />
              </div>
            </template>
          </draggable>

          <div class="sd-seq-modal__add">
            <button
              type="button"
              class="sd-seq-modal__add-btn"
              @click="addOpen = !addOpen"
            >
              + 新增
            </button>
            <div v-if="addOpen" class="sd-seq-modal__add-menu">
              <button
                type="button"
                :disabled="hasDate"
                @click="addSeg('date')"
              >
                提交日期
              </button>
              <button type="button" @click="addSeg('fixed')">固定字符</button>
              <button
                type="button"
                :disabled="!fieldOptions.length"
                @click="addSeg('field')"
              >
                表单控件
              </button>
            </div>
          </div>

          <div class="sd-seq-modal__preview-box">
            <p class="sd-seq-modal__preview-label">流水号预览</p>
            <SdSeqPreview
              :segments="draft"
              :field-labels="fieldLabels"
              compact
            />
          </div>
        </div>

        <footer class="sd-seq-modal__footer">
          <button type="button" class="sd-seq-modal__btn" @click="close">
            取消
          </button>
          <button
            type="button"
            class="sd-seq-modal__btn sd-seq-modal__btn--primary"
            @click="confirm"
          >
            确定
          </button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.sd-seq-modal {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}

.sd-seq-modal__mask {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
}

.sd-seq-modal__card {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  width: min(560px, 100%);
  max-height: min(840px, 92vh);
  border-radius: 10px;
  background: var(--sd-color-bg, #fff);
  box-shadow: 0 16px 48px rgba(15, 23, 42, 0.18);
  overflow: hidden;
}

.sd-seq-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--sd-color-border, #e5e6eb);
  font-size: 15px;
}

.sd-seq-modal__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--sd-color-muted, #8f959e);
  cursor: pointer;
}

.sd-seq-modal__close:hover {
  background: var(--sd-color-surface, #f7f8fa);
  color: var(--sd-color-fg, #1f1f1f);
}

.sd-seq-modal__body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 16px;
}

.sd-seq-modal__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sd-seq-modal__row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.sd-seq-modal__grip {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--sd-color-muted, #8f959e);
  cursor: grab;
}

.sd-seq-modal__kind {
  flex: none;
  box-sizing: border-box;
  min-width: 72px;
  padding: 0 8px;
  height: 28px;
  line-height: 28px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: 4px;
  background: var(--sd-color-surface, #f7f8fa);
  font-size: 12px;
  color: var(--sd-color-fg, #1f1f1f);
  text-align: center;
}

.sd-seq-modal__ctl {
  flex: 1 1 auto;
  min-width: 0;
}

.sd-seq-modal__ctl--digits {
  flex: 0 0 72px;
}

.sd-seq-modal__del,
.sd-seq-modal__del-spacer {
  flex: none;
  width: 28px;
  height: 28px;
}

.sd-seq-modal__del {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--sd-color-muted, #8f959e);
  cursor: pointer;
}

.sd-seq-modal__del:hover {
  color: var(--sd-color-danger, #f54a45);
  background: rgba(245, 74, 69, 0.08);
}

.sd-seq-modal__add {
  position: relative;
  margin-top: 12px;
}

.sd-seq-modal__add-btn {
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--sd-color-primary, #3370ff);
  font-size: 13px;
  cursor: pointer;
}

.sd-seq-modal__add-menu {
  position: absolute;
  left: 0;
  top: calc(100% + 4px);
  z-index: 2;
  display: flex;
  flex-direction: column;
  min-width: 140px;
  padding: 4px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: 6px;
  background: var(--sd-color-bg, #fff);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
}

.sd-seq-modal__add-menu button {
  margin: 0;
  padding: 8px 10px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--sd-color-fg, #1f1f1f);
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}

.sd-seq-modal__add-menu button:hover:not(:disabled) {
  background: var(--sd-color-primary-soft, #eef3ff);
  color: var(--sd-color-primary, #3370ff);
}

.sd-seq-modal__add-menu button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.sd-seq-modal__preview-box {
  margin-top: 16px;
}

.sd-seq-modal__preview-label {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--sd-color-secondary, #646a73);
}

.sd-seq-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--sd-color-border, #e5e6eb);
}

.sd-seq-modal__btn {
  min-width: 72px;
  height: 32px;
  margin: 0;
  padding: 0 14px;
  border: 1px solid var(--sd-color-border, #d0d3d6);
  border-radius: 6px;
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f1f1f);
  font-size: 13px;
  cursor: pointer;
}

.sd-seq-modal__btn--primary {
  border-color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-primary, #3370ff);
  color: #fff;
}
</style>
