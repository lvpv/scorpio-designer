<script setup lang="ts">
/**
 * 系统字段 · 对标氚云
 * 设计态：创建人/时间 = 灰底「系统自动生成」；所属部门 = 下拉壳
 * 运行态：所属部门预填当前用户部门且可改；创建人芯片；时间无值占位
 */
import { computed, inject, onMounted, watch } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import { fieldAdaptersKey } from '../fieldAdapters'
import {
  normalizeOrgSelection,
  type OrgEntity,
  type OrgSelectValue,
} from '../orgCatalog'
import { systemValueKey } from '../seqCatalog'
import SdFieldLabel from './SdFieldLabel.vue'
import SdIcon from '../icons/SdIcon.vue'
import SdOrgSelectPrimitive from '../primitives/SdOrgSelectPrimitive.vue'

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
  kind?: string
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

/** 所属部门 → OrgSelect 模型 */
const ownerDeptModel = computed<OrgSelectValue>(() => {
  const raw = props.modelValue ?? rawValue.value
  if (raw == null || raw === '') return null
  if (typeof raw === 'string' || typeof raw === 'number') {
    return {
      id: String(raw),
      name: String(raw),
      kind: 'dept',
    } satisfies OrgEntity
  }
  if (typeof raw === 'object') {
    const o = raw as SystemEntityValue
    const id = String(o.id ?? '').trim()
    if (!id) return null
    return {
      id,
      name: String(o.name || o.label || id),
      kind: 'dept',
    } satisfies OrgEntity
  }
  return null
})

function onOwnerDeptUpdate(v: OrgSelectValue) {
  const selected = normalizeOrgSelection(v, false)
  const e = selected[0]
  emit(
    'update:modelValue',
    e ? { id: e.id, name: e.name, kind: 'dept' } : null,
  )
}

function hasFilledModel() {
  if (props.modelValue == null || props.modelValue === '') return false
  if (typeof props.modelValue === 'object') {
    const id = String((props.modelValue as SystemEntityValue).id ?? '').trim()
    return Boolean(id)
  }
  return true
}

/** 新增态把当前用户部门写入 model，保证可改可提交 */
async function seedOwnerDept() {
  if (designing.value || !isOwnerDept.value) return
  if (hasFilledModel()) return

  let next: SystemEntityValue | string | null | undefined =
    adapters?.getSystemValue?.('ownerDept') as SystemEntityValue | string | ''

  if (!next || next === '') {
    const ctx = await adapters?.getCurrentUserContext?.()
    if (ctx?.orgId) {
      next = {
        id: ctx.orgId,
        name: String(ctx.orgName || ctx.orgId),
        kind: 'dept',
      }
    }
  }

  if (!next || next === '') return
  if (typeof next === 'string') {
    emit('update:modelValue', { id: next, name: next, kind: 'dept' })
    return
  }
  const id = String(next.id ?? '').trim()
  if (!id) return
  emit('update:modelValue', {
    id,
    name: String(next.name || next.label || id),
    kind: 'dept',
  })
}

onMounted(() => {
  void seedOwnerDept()
})

watch(
  () => [designing.value, isOwnerDept.value, props.modelValue] as const,
  () => {
    void seedOwnerDept()
  },
)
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

    <!-- 设计态：创建人 / 时间 = 灰底「系统自动生成」 -->
    <div
      v-else-if="designing"
      class="sd-system-box is-placeholder"
      aria-readonly="true"
    >
      <span class="sd-system-plain is-in-box">{{ PLACEHOLDER }}</span>
    </div>

    <!-- 运行态：所属部门 · 预填当前部门，可改 -->
    <SdOrgSelectPrimitive
      v-else-if="isOwnerDept"
      mode="dept"
      :multiple="false"
      :model-value="ownerDeptModel"
      :clearable="!required"
      :disabled="locked"
      placeholder="请选择"
      @update:model-value="onOwnerDeptUpdate"
    />

    <!-- 运行态：创建人芯片；无值灰底占位 -->
    <div
      v-else-if="isCreatedBy"
      class="sd-system-box"
      :class="{ 'is-placeholder': !hasValue }"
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

    <!-- 运行态：时间；新增无值时灰底「系统自动生成」 -->
    <div
      v-else-if="isTimeField"
      class="sd-system-box"
      :class="{ 'is-placeholder': !hasValue }"
      aria-readonly="true"
    >
      <span v-if="hasValue" class="sd-system-time">{{ displayName }}</span>
      <span v-else class="sd-system-plain is-in-box">{{ PLACEHOLDER }}</span>
    </div>

    <!-- 其它 / 旧 system -->
    <div
      v-else
      class="sd-system-box"
      :class="{ 'is-placeholder': !hasValue }"
      aria-readonly="true"
    >
      <span v-if="hasValue">{{ displayName }}</span>
      <span v-else class="sd-system-plain is-in-box">{{ PLACEHOLDER }}</span>
    </div>
  </div>
</template>
