<script setup lang="ts">
/**
 * 系统字段 · 对标氚云
 * 设计态（preview）：创建人/时间 = 纯文案「系统自动生成」；所属部门 = 下拉壳「请选择」
 * 运行/预览填报：有值展示芯片/标签/时间；无值仍占位；所属部门可改（宿主 pickDept）
 */
import { computed, inject } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import { fieldAdaptersKey } from '../fieldAdapters'
import { systemValueKey } from '../seqCatalog'
import SdFieldLabel from './SdFieldLabel.vue'
import SdIcon from '../icons/SdIcon.vue'

const PLACEHOLDER = '系统自动生成'

const DEFAULT_LABEL: Record<string, string> = {
  createdBy: '创建人',
  ownerDept: '所属部门',
  createdTime: '创建时间',
  modifiedTime: '修改时间',
  seqNo: '流水号',
}

export type SystemEntityValue = {
  id?: string
  name?: string
  label?: string
}

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: unknown] }>()
const adapters = inject(fieldAdaptersKey, null)

const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const required = computed(() => Boolean(props.node.props?.required))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node))

/** 设计器画布：preview=true；表单预览/运行：preview=false */
const designing = computed(() => Boolean(props.preview))

const valueKey = computed(() =>
  systemValueKey(props.node.type, props.node.props?.systemKey),
)

const labelText = computed(
  () =>
    props.node.label ||
    DEFAULT_LABEL[valueKey.value] ||
    '系统字段',
)

const isOwnerDept = computed(() => valueKey.value === 'ownerDept')
const isCreatedBy = computed(() => valueKey.value === 'createdBy')
const isTimeField = computed(
  () =>
    valueKey.value === 'createdTime' || valueKey.value === 'modifiedTime',
)

const rawValue = computed(() => {
  if (props.modelValue != null && props.modelValue !== '') {
    return props.modelValue
  }
  const fn = adapters?.getSystemValue
  if (fn) {
    const v = fn(valueKey.value)
    if (v != null && v !== '') return v
  }
  return null
})

function entityName(raw: unknown): string {
  if (raw == null || raw === '') return ''
  if (typeof raw === 'string' || typeof raw === 'number') return String(raw)
  if (typeof raw === 'object') {
    const o = raw as SystemEntityValue
    return String(o.name || o.label || o.id || '').trim()
  }
  return ''
}

const displayName = computed(() => entityName(rawValue.value))
const hasValue = computed(() => Boolean(displayName.value))

const avatarText = computed(() => {
  const n = displayName.value
  return n ? n.slice(0, 1) : ''
})

const locked = computed(
  () => isDisabled.value || readonly.value || designing.value,
)

async function onPickDept() {
  if (locked.value || !isOwnerDept.value) return
  const pick = adapters?.pickDept
  if (!pick) return
  const next = await pick()
  if (next === undefined) return
  emit('update:modelValue', next)
}

function clearDept() {
  if (locked.value || !isOwnerDept.value) return
  emit('update:modelValue', null)
}
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="labelText"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />

    <!-- 设计态：所属部门 = 选择器壳 -->
    <button
      v-if="isOwnerDept && designing"
      type="button"
      class="sd-system-select"
      disabled
      tabindex="-1"
    >
      <span class="sd-system-select__ph">请选择</span>
      <SdIcon name="chevronDown" :size="14" class="sd-system-select__chevron" />
    </button>

    <!-- 设计态：创建人 / 时间 = 无框占位文案 -->
    <div
      v-else-if="designing"
      class="sd-system-plain"
      aria-readonly="true"
    >
      {{ PLACEHOLDER }}
    </div>

    <!-- 运行态：所属部门 -->
    <div
      v-else-if="isOwnerDept"
      class="sd-system-box sd-system-box--dept"
      :class="{ 'is-empty': !hasValue, 'is-disabled': locked }"
    >
      <button
        v-if="!hasValue"
        type="button"
        class="sd-system-select sd-system-select--embed"
        :disabled="locked"
        @click="onPickDept"
      >
        <span class="sd-system-select__ph">请选择</span>
        <SdIcon
          name="chevronDown"
          :size="14"
          class="sd-system-select__chevron"
        />
      </button>
      <template v-else>
        <span class="sd-system-dept-tag">
          <SdIcon name="layout" :size="12" />
          <span class="sd-system-dept-tag__text">{{ displayName }}</span>
          <button
            v-if="!locked"
            type="button"
            class="sd-system-dept-tag__clear"
            title="清除"
            aria-label="清除"
            @click.stop="clearDept"
          >
            <SdIcon name="close" :size="12" />
          </button>
        </span>
        <button
          v-if="!locked"
          type="button"
          class="sd-system-box__edit"
          title="重新选择"
          @click="onPickDept"
        >
          <SdIcon name="chevronDown" :size="14" />
        </button>
      </template>
    </div>

    <!-- 运行态：创建人芯片 -->
    <div
      v-else-if="isCreatedBy"
      class="sd-system-box"
      aria-readonly="true"
    >
      <span v-if="hasValue" class="sd-system-user">
        <span class="sd-system-user__avatar" aria-hidden="true">{{
          avatarText
        }}</span>
        <span class="sd-system-user__name">{{ displayName }}</span>
      </span>
      <span v-else class="sd-system-plain is-in-box">{{ PLACEHOLDER }}</span>
    </div>

    <!-- 运行态：时间 -->
    <div
      v-else-if="isTimeField"
      class="sd-system-box"
      aria-readonly="true"
    >
      <span v-if="hasValue" class="sd-system-time">{{ displayName }}</span>
      <span v-else class="sd-system-plain is-in-box">{{ PLACEHOLDER }}</span>
    </div>

    <!-- 其它 / 旧 system -->
    <div v-else class="sd-system-box" aria-readonly="true">
      <span v-if="hasValue">{{ displayName }}</span>
      <span v-else class="sd-system-plain is-in-box">{{ PLACEHOLDER }}</span>
    </div>
  </div>
</template>
