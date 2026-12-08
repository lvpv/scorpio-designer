<script setup lang="ts">
/**
 * 公式 / 汇总只读结果（复刻精简版）
 * - 优先用父级传入的 modelValue（设计器 preview 已求值）
 * - 否则用 props.formulaContext 自算
 */
import { computed, watch } from 'vue'
import { evaluateFormula, type FormulaContext } from '../core/index'

const props = defineProps<{
  label?: string
  expression?: string
  /** formula | summary */
  kind?: 'formula' | 'summary'
  modelValue?: unknown
  formulaContext?: FormulaContext
}>()
const emit = defineEmits<{ 'update:modelValue': [value: unknown] }>()

const isSummary = computed(() => props.kind === 'summary')
const expression = computed(() => String(props.expression ?? ''))

const display = computed(() => {
  const expr = expression.value.trim()
  if (!expr) return isSummary.value ? '汇总计算结果' : '公式计算结果'
  if (props.modelValue !== undefined && props.modelValue !== null) {
    return String(props.modelValue)
  }
  const ctx = props.formulaContext
  if (!ctx) return expr
  const v = evaluateFormula(expr, ctx)
  return v == null ? '—' : String(v)
})

watch(
  display,
  (text) => {
    if (!props.formulaContext && props.modelValue === undefined) return
    const n = Number(text)
    emit('update:modelValue', Number.isFinite(n) && text !== '—' ? n : text)
  },
  { immediate: true },
)
</script>

<template>
  <div class="sd-field">
    <div class="sd-field__label">{{ label || (isSummary ? '汇总' : '公式') }}</div>
    <div class="sd-formula sd-control" aria-readonly="true">
      <span class="sd-formula__mark">∑</span>
      <span>{{ display }}</span>
    </div>
  </div>
</template>

<style scoped>
.sd-field__label {
  margin-bottom: 6px;
  font-size: 14px;
  color: #1f1f1f;
}
.sd-formula {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 10px;
  border: 1px solid #dfdfdf;
  border-radius: 4px;
  background: #fafafa;
  color: #1f1f1f;
  font-size: 14px;
}
.sd-formula__mark {
  color: #107fff;
  font-weight: 600;
}
</style>
