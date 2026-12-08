<script setup lang="ts">
/**
 * 删除控件确认 · 普通提示 / 数据标题额外知晓勾选
 */
import { ref, watch } from 'vue'
import { SdButton, SdCheckbox } from '@scorpio/designer-ui'

const props = defineProps<{
  open: boolean
  /** 控件显示名 */
  fieldLabel: string
  /** 是否被配置为数据标题 */
  isDataTitle?: boolean
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const acknowledged = ref(false)

watch(
  () => props.open,
  (v) => {
    if (v) acknowledged.value = false
  },
)

const canConfirm = () => !props.isDataTitle || acknowledged.value

function onConfirm() {
  if (!canConfirm()) return
  emit('confirm')
}

function onCancel() {
  emit('cancel')
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sd-field-delete"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sd-field-delete-title"
      @keydown.esc.prevent="onCancel"
    >
      <div class="sd-field-delete__mask" @click="onCancel" />
      <div class="sd-field-delete__card">
        <div class="sd-field-delete__body">
          <span class="sd-field-delete__badge" aria-hidden="true">!</span>
          <div class="sd-field-delete__copy">
            <p id="sd-field-delete-title" class="sd-field-delete__title">
              确定删除控件「{{ fieldLabel || '未命名' }}」？
            </p>
            <p class="sd-field-delete__desc">
              删除后该控件中的所有数据将无法恢复
            </p>
            <p v-if="isDataTitle" class="sd-field-delete__desc">
              该控件被配置为数据标题，删除后数据标题将被修改
            </p>
          </div>
        </div>
        <footer class="sd-field-delete__foot">
          <SdCheckbox
            v-if="isDataTitle"
            class="sd-field-delete__ack"
            :model-value="acknowledged"
            label="我已知晓"
            @update:model-value="acknowledged = $event"
          />
          <span v-else class="sd-field-delete__ack-spacer" />
          <div class="sd-field-delete__actions">
            <SdButton type="button" variant="outline" size="sm" @click="onCancel">
              取消
            </SdButton>
            <SdButton
              type="button"
              variant="destructive"
              size="sm"
              :disabled="!canConfirm()"
              @click="onConfirm"
            >
              确定删除
            </SdButton>
          </div>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.sd-field-delete {
  position: fixed;
  inset: 0;
  z-index: 4200;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sd-field-delete__mask {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.36);
}

.sd-field-delete__card {
  position: relative;
  z-index: 1;
  width: min(440px, calc(100vw - 32px));
  padding: 20px 20px 16px;
  border-radius: 8px;
  background: var(--sd-color-bg, #fff);
  box-shadow: 0 12px 40px rgba(15, 23, 42, 0.18);
}

.sd-field-delete__body {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.sd-field-delete__badge {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-top: 1px;
  border-radius: 999px;
  background: var(--sd-color-warning, #ff7d00);
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
}

.sd-field-delete__copy {
  flex: 1 1 auto;
  min-width: 0;
}

.sd-field-delete__title {
  margin: 0;
  color: var(--sd-color-fg, #1f1f1f);
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.sd-field-delete__desc {
  margin: 6px 0 0;
  color: var(--sd-color-secondary, #646a73);
  font-size: 13px;
  line-height: 20px;
}

.sd-field-delete__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 20px;
}

.sd-field-delete__ack {
  flex: none;
}

.sd-field-delete__ack-spacer {
  flex: 1 1 auto;
}

.sd-field-delete__actions {
  display: inline-flex;
  flex: none;
  gap: 8px;
  margin-left: auto;
}
</style>
