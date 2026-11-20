<script setup lang="ts">
/**
 * 小核属性面板：按 plugin.propEditors 渲染可编辑项。
 */
import { computed, ref, watch } from 'vue'
import type { FieldPlugin, FormFieldNode, FormRule } from '@scorpio/core'

const props = defineProps<{
  node: FormFieldNode | null
  plugin: FieldPlugin | null
  rules: FormRule[]
}>()

const emit = defineEmits<{
  patch: [patch: Partial<FormFieldNode>]
  /** payload 为 null 表示清除该 target 的 visibility 规则 */
  'set-visibility': [payload: { field: string; value: string } | null]
}>()

const editors = computed(() => props.plugin?.propEditors ?? ['label'])

const visField = ref('')
const visValue = ref('')

watch(
  () => props.node?.code,
  () => {
    if (!props.node) {
      visField.value = ''
      visValue.value = ''
      return
    }
    const rule = props.rules.find(
      (r) => r.kind === 'visibility' && r.target === props.node!.code,
    )
    if (rule && rule.when.operator === 'eq') {
      visField.value = rule.when.field
      visValue.value = String(rule.when.value ?? '')
    } else {
      visField.value = ''
      visValue.value = ''
    }
  },
  { immediate: true },
)

function setProp(key: string, value: unknown) {
  if (!props.node) return
  emit('patch', { props: { ...props.node.props, [key]: value } })
}

function setLabel(label: string) {
  emit('patch', { label })
}

const optionsText = computed({
  get() {
    const opts = props.node?.props?.options
    if (!Array.isArray(opts)) return ''
    return opts
      .map((o: { label?: string; value?: unknown }) => `${o.label ?? ''}=${o.value ?? ''}`)
      .join('\n')
  },
  set(text: string) {
    const options = text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, value] = line.split('=')
        return { label: (label ?? '').trim(), value: (value ?? label ?? '').trim() }
      })
    setProp('options', options)
  },
})

function applyVisibility() {
  if (!visField.value.trim() || visValue.value === '') {
    emit('set-visibility', null)
    return
  }
  emit('set-visibility', {
    field: visField.value.trim(),
    value: visValue.value,
  })
}
</script>

<template>
  <aside class="sd-props">
    <div class="sd-props__title">属性</div>
    <template v-if="node">
      <p class="sd-props__meta">code: {{ node.code }} · type: {{ node.type }}</p>

      <label v-if="editors.includes('label')" class="sd-props__row">
        <span>标题</span>
        <input :value="node.label ?? ''" @input="setLabel(($event.target as HTMLInputElement).value)" />
      </label>

      <label v-if="editors.includes('required')" class="sd-props__row sd-props__row--check">
        <input
          type="checkbox"
          :checked="Boolean(node.props?.required)"
          @change="setProp('required', ($event.target as HTMLInputElement).checked)"
        />
        <span>必填</span>
      </label>

      <label v-if="editors.includes('placeholder')" class="sd-props__row">
        <span>占位符</span>
        <input
          :value="String(node.props?.placeholder ?? '')"
          @input="setProp('placeholder', ($event.target as HTMLInputElement).value)"
        />
      </label>

      <label v-if="editors.includes('defaultValue')" class="sd-props__row">
        <span>默认值</span>
        <input
          :value="String(node.props?.defaultValue ?? '')"
          @input="setProp('defaultValue', ($event.target as HTMLInputElement).value)"
        />
      </label>

      <label v-if="editors.includes('options')" class="sd-props__row">
        <span>选项（每行 label=value）</span>
        <textarea v-model="optionsText" rows="5" />
      </label>

      <div v-if="editors.includes('visibility')" class="sd-props__block">
        <div class="sd-props__subtitle">显示条件（依赖字段等于某值时显示）</div>
        <label class="sd-props__row">
          <span>依赖字段 code</span>
          <input v-model="visField" placeholder="F0000001" @change="applyVisibility" />
        </label>
        <label class="sd-props__row">
          <span>等于</span>
          <input v-model="visValue" placeholder="留空并失焦可清除" @change="applyVisibility" />
        </label>
        <button type="button" class="sd-props__btn" @click="applyVisibility">应用显隐规则</button>
      </div>
    </template>
    <p v-else class="sd-props__empty">选中画布字段以编辑属性</p>
  </aside>
</template>

<style scoped>
.sd-props {
  width: 260px;
  border-left: 1px solid var(--sd-color-border, #d0d7de);
  padding: 12px;
  overflow: auto;
  background: var(--sd-color-bg, #fff);
  font-family: var(--sd-font-family, system-ui);
  font-size: 13px;
}
.sd-props__title {
  font-weight: 600;
  margin-bottom: 8px;
}
.sd-props__meta,
.sd-props__empty {
  color: var(--sd-color-muted, #656d76);
  font-size: 12px;
}
.sd-props__row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;
}
.sd-props__row--check {
  flex-direction: row;
  align-items: center;
}
.sd-props__row input,
.sd-props__row textarea {
  border: 1px solid var(--sd-color-border, #d0d7de);
  border-radius: 6px;
  padding: 6px 8px;
  font: inherit;
}
.sd-props__block {
  margin-top: 12px;
  padding-top: 8px;
  border-top: 1px solid var(--sd-color-border, #d0d7de);
}
.sd-props__subtitle {
  font-size: 12px;
  color: var(--sd-color-muted, #656d76);
  margin-bottom: 6px;
}
.sd-props__btn {
  border: 1px solid var(--sd-color-primary, #0969da);
  background: var(--sd-color-primary, #0969da);
  color: #fff;
  border-radius: 6px;
  padding: 6px 10px;
  cursor: pointer;
  font: inherit;
}
</style>
