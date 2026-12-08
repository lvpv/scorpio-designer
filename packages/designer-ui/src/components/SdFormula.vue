<script setup lang="ts">
/**
 * 公式 / 汇总只读结果
 * - 优先用父级传入的 modelValue（设计器 preview 合并层已求值，响应式可靠）
 * - 否则走 fieldAdapters.getFormulaContext 自算（渲染器）
 */
import { computed, inject, watch } from 'vue'
import { evaluateFormula } from '@scorpio/designer-core'
import type { SdFieldProps } from '../types'
import { fieldSubtitle, fieldTooltip } from '../fieldChrome'
import { fieldAdaptersKey, missingAdapterHint } from '../fieldAdapters'
import SdFieldLabel from './SdFieldLabel.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: unknown] }>()
const adapters = inject(fieldAdaptersKey, null)

const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const expression = computed(() => String(props.node.props?.expression ?? ''))
const isSummary = computed(() => props.node.type === 'summary')

const display = computed(() => {
  const expr = expression.value.trim()
  if (!expr) {
    return isSummary.value ? '汇总计算结果' : '公式计算结果'
  }

  /*
   * 设计器预览：CanvasField 已用 collectPreviewValues 算出 modelValue，
   * 且对 previewValues 建了依赖；优先展示，避免 adapters 闭包漏订阅。
   */
  if (props.modelValue !== undefined && props.modelValue !== null) {
    return String(props.modelValue)
  }

  const ctx = adapters?.getFormulaContext?.()
  if (!ctx) {
    console.info(`[SdFormula] ${missingAdapterHint('getFormulaContext')}`)
    return expr
  }
  if (ctx.values) {
    for (const k of Object.keys(ctx.values)) void ctx.values[k]
  }
  const v = evaluateFormula(expr, ctx)
  return v == null ? '—' : String(v)
})

watch(
  display,
  (text) => {
    if (!adapters?.getFormulaContext && props.modelValue === undefined) return
    const n = Number(text)
    emit('update:modelValue', Number.isFinite(n) && text !== '—' ? n : text)
  },
  { immediate: true },
)
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || (isSummary ? '汇总' : '公式')"
      :subtitle="subtitle"
      :tooltip="tooltip"
    />
    <div class="sd-formula sd-control" aria-readonly="true">
      <span class="sd-formula__mark">∑</span>
      <span>{{ display }}</span>
    </div>
  </div>
</template>
