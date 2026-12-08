/**
 * 渲染器状态机：values / 规则显隐 / 校验 / 小面命令式 API。
 */
import { computed, ref, unref, watch, type MaybeRef } from 'vue'
import {
  compileRuleGraph,
  createRegistry,
  evaluateRules,
  evaluateRulesIncremental,
  type FieldPlugin,
  type FormSchema,
  type PluginRegistry,
} from '@scorpio/designer-core'
import { createBuiltinPlugins } from '@scorpio/designer-ui'
import { collectDefaultValues, recomputeFormulaDefaults } from './defaults'
import {
  validateFields,
  validateOneField,
  type FieldErrors,
} from './validate'

export interface UseFormRendererOptions {
  /** 支持传入 ref，便于设计器 schema 变更后同步 */
  schema: MaybeRef<FormSchema>
  /** 初始填报值；与 defaultValue 合并，显式值优先 */
  modelValue?: Record<string, unknown>
  plugins?: FieldPlugin[]
}

export interface ValidateResult {
  ok: boolean
  errors: FieldErrors
}

export function useFormRenderer(options: UseFormRendererOptions) {
  const schemaRef = computed(() => unref(options.schema))

  const registry: PluginRegistry = createRegistry([
    ...createBuiltinPlugins(),
    ...(options.plugins ?? []),
  ])

  const values = ref<Record<string, unknown>>({
    ...collectDefaultValues(schemaRef.value),
    ...(options.modelValue ?? {}),
  })

  /** 命令式强制隐藏（覆盖规则结果） */
  const forcedHidden = ref<Record<string, boolean>>({})
  /** 命令式强制禁用 */
  const forcedDisabled = ref<Record<string, boolean>>({})

  const errors = ref<FieldErrors>({})

  const ruleGraph = computed(() => compileRuleGraph(schemaRef.value))
  const ruleEval = computed(() => evaluateRules(schemaRef.value, values.value))

  const hidden = computed<Record<string, boolean>>(() => ({
    ...ruleEval.value.hidden,
    ...forcedHidden.value,
  }))

  const disabled = computed<Record<string, boolean>>(() => ({
    ...forcedDisabled.value,
  }))

  // schema 结构变化时合并默认值，尽量保留已填值
  watch(
    schemaRef,
    (s) => {
      const defaults = collectDefaultValues(s)
      const next: Record<string, unknown> = { ...defaults }
      for (const [k, v] of Object.entries(values.value)) {
        if (fieldExists(s, k)) next[k] = v
      }
      values.value = next
      errors.value = {}
      prevValuesSnapshot = { ...next }
    },
    { deep: true },
  )

  // linkage set + 默认值公式重算：仅当值真正变化时写回，避免循环
  let applyingPatch = false
  let prevValuesSnapshot: Record<string, unknown> = { ...values.value }
  watch(
    values,
    () => {
      if (applyingPatch) return
      let next = recomputeFormulaDefaults(schemaRef.value, values.value)
      const changedCodes = diffChangedCodes(prevValuesSnapshot, next)
      const patch = evaluateRulesIncremental(
        schemaRef.value,
        next,
        changedCodes.length ? changedCodes : Object.keys(next),
        ruleGraph.value,
      ).valuesPatch
      if (patch && Object.keys(patch).length) {
        next = { ...next, ...patch }
      }
      let changed = false
      for (const [k, v] of Object.entries(next)) {
        if (!Object.is(values.value[k], v)) {
          changed = true
          break
        }
      }
      if (!changed) {
        for (const k of Object.keys(values.value)) {
          if (!(k in next)) {
            changed = true
            break
          }
        }
      }
      if (changed) {
        applyingPatch = true
        values.value = next
        applyingPatch = false
      }
      prevValuesSnapshot = { ...values.value }
    },
    { deep: true },
  )

  function getValues(): Record<string, unknown> {
    return { ...values.value }
  }

  function setValues(partial: Record<string, unknown>) {
    values.value = { ...values.value, ...partial }
  }

  function reset() {
    values.value = {
      ...collectDefaultValues(schemaRef.value),
      ...(options.modelValue ?? {}),
    }
    errors.value = {}
  }

  function setDisabled(codes: string[], disabledFlag: boolean) {
    const next = { ...forcedDisabled.value }
    for (const c of codes) next[c] = disabledFlag
    forcedDisabled.value = next
  }

  function setHidden(codes: string[], hiddenFlag: boolean) {
    const next = { ...forcedHidden.value }
    for (const c of codes) next[c] = hiddenFlag
    forcedHidden.value = next
  }

  async function validate(): Promise<ValidateResult> {
    const result = validateFields({
      fields: schemaRef.value.fields,
      values: values.value,
      hidden: hidden.value,
      getPlugin: (t) => registry.get(t),
    })
    errors.value = result
    return { ok: Object.keys(result).length === 0, errors: result }
  }

  /** 失焦校验单字段（对标氚云） */
  function validateField(code: string) {
    if (!code || hidden.value[code]) return
    const node = findNode(schemaRef.value.fields, code)
    if (!node) return
    const msg = validateOneField({
      node,
      value: values.value[code],
      values: values.value,
      getPlugin: (t) => registry.get(t),
    })
    const next = { ...errors.value }
    if (msg) next[code] = msg
    else delete next[code]
    errors.value = next
  }

  function registerPlugin(plugin: FieldPlugin) {
    registry.register(plugin)
  }

  return {
    schema: schemaRef,
    values,
    errors,
    hidden,
    disabled,
    registry,
    getValues,
    setValues,
    reset,
    setDisabled,
    setHidden,
    validate,
    validateField,
    registerPlugin,
  }
}

function findNode(
  fields: FormSchema['fields'],
  code: string,
): FormSchema['fields'][number] | null {
  for (const node of fields) {
    if (node.code === code) return node
    if (node.children?.length) {
      const hit = findNode(node.children, code)
      if (hit) return hit
    }
  }
  return null
}

function diffChangedCodes(
  prev: Record<string, unknown>,
  next: Record<string, unknown>,
): string[] {
  const keys = new Set([...Object.keys(prev), ...Object.keys(next)])
  const changed: string[] = []
  for (const key of keys) {
    if (!Object.is(prev[key], next[key])) changed.push(key)
  }
  return changed
}

function fieldExists(schema: FormSchema, code: string): boolean {
  const stack = [...schema.fields]
  while (stack.length) {
    const n = stack.pop()!
    if (n.code === code) return true
    if (n.children?.length) stack.push(...n.children)
  }
  return false
}

export type FormRendererApi = ReturnType<typeof useFormRenderer>
