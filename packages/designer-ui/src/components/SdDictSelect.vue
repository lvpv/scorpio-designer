<script setup lang="ts">
/** 字典下拉 · props.dictType + fieldAdapters.listDictItems */
import { computed, inject, ref, watch } from 'vue'
import type { SdFieldProps, SelectOption } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import { fieldAdaptersKey, missingAdapterHint } from '../fieldAdapters'
import SdFieldLabel from './SdFieldLabel.vue'
import SdSelectPrimitive from '../primitives/SdSelectPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string | string[]] }>()
const adapters = inject(fieldAdaptersKey, null)

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, false),
)
const readonly = computed(
  () => fieldReadonly(props.node) || Boolean(props.preview),
)
const dictType = computed(() => String(props.node.props?.dictType ?? ''))
const multiple = computed(() => Boolean(props.node.props?.multiple))
const options = ref<SelectOption[]>([])
const loading = ref(false)

async function loadDict() {
  const type = dictType.value.trim()
  if (!type) {
    options.value = []
    return
  }
  const fn = adapters?.listDictItems
  if (!fn) {
    console.info(`[SdDictSelect] ${missingAdapterHint('listDictItems')}`)
    options.value = []
    return
  }
  loading.value = true
  try {
    const list = await fn(type)
    options.value = Array.isArray(list) ? list : []
  } catch (err) {
    console.warn('[SdDictSelect] listDictItems 失败', err)
    options.value = []
  } finally {
    loading.value = false
  }
}

watch(dictType, () => void loadDict(), { immediate: true })

const model = computed(() => {
  const v = props.modelValue
  if (multiple.value) {
    if (Array.isArray(v)) return v.map(String)
    if (v == null || v === '') return [] as string[]
    return [String(v)]
  }
  return v == null ? '' : String(v)
})
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '字典下拉'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdSelectPrimitive
      :model-value="model"
      :options="options"
      :placeholder="
        loading
          ? '加载中…'
          : !dictType.trim()
            ? '请先配置字典类型'
            : String(node.props?.placeholder ?? '请选择')
      "
      :disabled="isDisabled || !dictType.trim()"
      :readonly="readonly"
      :filterable="node.props?.filterable !== false"
      :multiple="multiple"
      :clearable="node.props?.clearable !== false"
      @update:model-value="emit('update:modelValue', $event as any)"
    />
    <p v-if="!dictType.trim() && !readonly" class="sd-dict__hint">
      请在属性面板填写字典类型（dictType）
    </p>
  </div>
</template>

<style scoped>
.sd-dict__hint {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--sd-color-warning, #ff7d00);
}
</style>
