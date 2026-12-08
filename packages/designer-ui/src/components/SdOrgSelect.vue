<script setup lang="ts">
/**
 * 人员 / 部门选择字段
 * type: userSelect | userMulti | deptSelect | deptMulti
 * props: selectScope / selectScopeIncludeChildren（兼容 selectScopeIds + selectScopeField）
 */
import { computed, inject, onMounted, ref, watch } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import { fieldAdaptersKey } from '../fieldAdapters'
import {
  ORG_SCOPE_NONE,
  isOrgDeptType,
  isOrgUserType,
  normalizeOrgSelection,
  orgFieldKind,
  orgFieldMultiple,
  orgSelectionModel,
  type OrgEntity,
  type OrgSelectValue,
} from '../orgCatalog'
import {
  normalizeOrgScopeConfig,
  resolveOrgScopeNodeIds,
} from '../orgScope'
import { buildUserFillPatch } from '../userFill'
import SdFieldLabel from './SdFieldLabel.vue'
import SdOrgSelectPrimitive from '../primitives/SdOrgSelectPrimitive.vue'

const DEFAULT_LABEL: Record<string, string> = {
  userSelect: '人员单选',
  userMulti: '人员多选',
  deptSelect: '部门单选',
  deptMulti: '部门多选',
}

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: OrgSelectValue] }>()
const adapters = inject(fieldAdaptersKey, null)

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node))
const clearable = computed(() => props.node.props?.clearable !== false)
const placeholder = computed(() =>
  String(props.node.props?.placeholder ?? '请选择'),
)

const multiple = computed(() => orgFieldMultiple(props.node.type))
const mode = computed(() => orgFieldKind(props.node.type))
const isDept = computed(() => isOrgDeptType(props.node.type))

const scopeConfig = computed(() =>
  normalizeOrgScopeConfig(
    props.node.props as Record<string, unknown> | undefined,
    mode.value,
  ),
)

const scopeIncludeChildren = computed(
  () => scopeConfig.value.includeChildren !== false,
)

/**
 * 有效选择范围节点 id（部门/人员/控件解析结果）。
 * 依赖 getFormulaContext，随关联部门控件取值变更重算。
 */
const scopeIds = computed(() => {
  const cfg = scopeConfig.value
  const ctx = adapters?.getFormulaContext?.()
  const values = ctx?.values
  if (values) {
    for (const k of Object.keys(values)) void values[k]
    for (const it of cfg.items) {
      if (it.kind === 'field') void values[it.id]
    }
  }
  /* currentOrgId：preset -1；异步上下文用缓存 */
  return resolveOrgScopeNodeIds(cfg, {
    values,
    currentOrgId: currentOrgId.value || undefined,
  })
})

const currentOrgId = ref('')

const defaultMode = computed(() =>
  String(props.node.props?.defaultValueMode ?? 'static'),
)

const resolvedCurrent = ref<OrgEntity | null>(null)

const labelText = computed(
  () =>
    props.node.label ||
    DEFAULT_LABEL[props.node.type] ||
    (isDept.value ? '部门' : '人员'),
)

const displayValue = computed((): OrgSelectValue => {
  if (
    defaultMode.value === 'currentUser' ||
    defaultMode.value === 'currentDept'
  ) {
    if (props.modelValue != null && props.modelValue !== '') {
      return props.modelValue as OrgSelectValue
    }
    if (resolvedCurrent.value) {
      return orgSelectionModel([resolvedCurrent.value], multiple.value)
    }
  }
  return (props.modelValue as OrgSelectValue) ?? null
})

async function resolveCurrent() {
  const ctx = await adapters?.getCurrentUserContext?.()
  currentOrgId.value = ctx?.orgId || ''
  if (
    defaultMode.value !== 'currentUser' &&
    defaultMode.value !== 'currentDept'
  ) {
    resolvedCurrent.value = null
    return
  }
  if (!ctx) {
    resolvedCurrent.value = null
    return
  }
  if (defaultMode.value === 'currentUser' && !isDept.value) {
    resolvedCurrent.value = {
      id: ctx.userId,
      name: ctx.userName,
      kind: 'user',
      parentId: ctx.orgId,
      deptName: ctx.orgName,
    }
  } else if (defaultMode.value === 'currentDept' && isDept.value) {
    if (!ctx.orgId) {
      resolvedCurrent.value = null
      return
    }
    resolvedCurrent.value = {
      id: ctx.orgId,
      name: ctx.orgName || ctx.orgId,
      kind: 'dept',
    }
  } else {
    resolvedCurrent.value = null
  }
}

onMounted(() => {
  void resolveCurrent()
})

watch(defaultMode, () => {
  void resolveCurrent()
})

/** 范围收窄时剔除越界已选项 */
watch(scopeIds, (ids) => {
  if (!ids || !ids.length || ids[0] === ORG_SCOPE_NONE) {
    if (ids?.[0] === ORG_SCOPE_NONE && displayValue.value != null) {
      emit('update:modelValue', multiple.value ? [] : null)
    }
    return
  }
  const allow = new Set(ids)
  const cur = normalizeOrgSelection(displayValue.value, multiple.value)
  if (!cur.length) return
  const next = cur.filter(
    (e) => allow.has(e.id) || (e.parentId && allow.has(e.parentId)),
  )
  if (next.length === cur.length) return
  emit('update:modelValue', orgSelectionModel(next, multiple.value))
})

async function applyFillMap(v: OrgSelectValue) {
  if (!isOrgUserType(props.node.type)) return
  const fillMap = props.node.props?.fillMap as
    | Record<string, string>
    | undefined
  if (!fillMap || !Object.values(fillMap).some(Boolean)) return
  const setValues = adapters?.setFormValues
  const fields = adapters?.getFormFields?.() ?? []
  if (!setValues) return
  const multiple = orgFieldMultiple(props.node.type)
  const selected = normalizeOrgSelection(v, multiple)
  const primary = selected[0] || null
  let profile = null
  if (primary && adapters?.resolveUserProfile) {
    profile = await adapters.resolveUserProfile(primary.id)
  }
  const patch = buildUserFillPatch(fillMap, primary, fields, profile)
  if (Object.keys(patch).length) setValues(patch)
}

function onUpdate(v: OrgSelectValue) {
  emit('update:modelValue', v)
  void applyFillMap(v)
}

const interactiveReadonly = computed(
  () => (readonly.value && !isDisabled.value) || false,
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
    <SdOrgSelectPrimitive
      :model-value="displayValue"
      :mode="mode"
      :multiple="multiple"
      :placeholder="placeholder"
      :clearable="clearable"
      :disabled="isDisabled"
      :readonly="interactiveReadonly"
      :scope-ids="scopeIds"
      :scope-include-children="scopeIncludeChildren"
      @update:model-value="onUpdate"
    />
  </div>
</template>
