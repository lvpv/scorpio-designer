<script setup>
import { computed, inject } from 'vue'
import { formRuntimeKey } from '@forge/designer-core'
import FieldColumnLayout from '../layout/FieldColumnLayout.vue'
import FieldTabsLayout from '../layout/FieldTabsLayout.vue'
import FieldSubTableLayout from '../layout/FieldSubTableLayout.vue'
import FieldGroupTitle from '../layout/FieldGroupTitle.vue'
import PluginFieldPreview from '../PluginFieldPreview.vue'
import {
  isLayoutField,
  isGroupTitleField,
  isColumnLayoutField,
  isSubTableField,
  isTabsField,
  fieldBoxStyle,
} from '../fieldKinds.js'

const props = defineProps({
  field: { type: Object, required: true },
  active: { type: Boolean, default: false },
  designing: { type: Boolean, default: true },
  dragging: { type: Boolean, default: false },
  collapsed: { type: Boolean, default: false },
  nestedChildren: { type: Array, default: null },
})

const emit = defineEmits(['select', 'remove', 'duplicate', 'toggle-collapse'])

const formRuntime = inject(formRuntimeKey, {})
const Icon = computed(() => formRuntime?.Icon)

const isLayout = computed(() => isLayoutField(props.field))
const isGroupTitle = computed(() => isGroupTitleField(props.field))
const isColumn = computed(() => isColumnLayoutField(props.field))
const isSubTable = computed(() => isSubTableField(props.field))
const isTabs = computed(() => isTabsField(props.field))
const boxStyle = computed(() => fieldBoxStyle(props.field))
</script>

<template>
  <article
    class="field"
    :class="{ active, hidden: field.visibility?.hidden || field.hidden, designing, layout: isLayout, dragging }"
    :data-field-id="field.id"
    @click.stop="emit('select')"
  >
    <div v-if="designing && active" class="tools">
      <button
        type="button"
        title="复制"
        aria-label="复制"
        @click.stop="emit('duplicate')"
        @mousedown.stop
        @pointerdown.stop
      >
        <component :is="Icon" v-if="Icon" name="copy" :size="13" />
      </button>
      <button
        type="button"
        class="danger"
        title="删除"
        aria-label="删除"
        @click.stop="emit('remove')"
        @mousedown.stop
        @pointerdown.stop
      >
        <component :is="Icon" v-if="Icon" name="trash" :size="13" />
      </button>
    </div>
    <div class="box" :class="field.style?.className" :style="boxStyle">
      <FieldGroupTitle
        v-if="isGroupTitle"
        :field="field"
        :designing="designing"
        :collapsed="collapsed"
        :nested-children="nestedChildren || []"
        @toggle-collapse="emit('toggle-collapse')"
      />
      <div
        v-else-if="field.componentKey === 'description'"
        class="desc"
        :class="{ html: !!field.props?.contentIsHtml }"
      >
        <div v-if="field.props?.contentIsHtml" v-html="field.props?.content || '请填写说明文字'" />
        <template v-else>{{ field.props?.content || field.props?.subtitle || '请填写说明文字' }}</template>
      </div>

      <FieldColumnLayout
        v-else-if="isColumn"
        :field="field"
        :designing="designing"
      />

      <FieldTabsLayout
        v-else-if="isTabs"
        :field="field"
        :designing="designing"
        @select="emit('select')"
      />

      <FieldSubTableLayout
        v-else-if="isSubTable"
        :field="field"
        :designing="designing"
        @select="emit('select')"
      />

      <PluginFieldPreview v-else-if="isLayout" :field="field" :designing="designing" />
      <n-form-item
        v-else
        :label="field.label"
        :required="field.required"
        :show-feedback="false"
      >
        <template v-if="field.props?.subtitle" #label>
          <span class="label-main">{{ field.label }}</span>
          <span class="label-sub">{{ field.props.subtitle }}</span>
        </template>
        <PluginFieldPreview :field="field" :designing="designing" />
      </n-form-item>

      <div
        v-if="designing && !isColumn && !isGroupTitle && !isSubTable && !isTabs"
        class="control-adapter__mask"
        aria-hidden="true"
      />
    </div>
  </article>
</template>

<script>
export default { name: 'CanvasField' }
</script>

<style scoped>
.field {
  position: relative;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px dashed transparent;
  border-radius: 2px;
  background: transparent;
  overflow: visible;
  transition: border-color 120ms var(--ease), background 120ms var(--ease);
}
.field.layout {
  overflow: visible;
}
.designing {
  cursor: grab;
  -webkit-user-select: none;
  user-select: none;
}
.designing:hover:not(.active) {
  background: var(--accent-soft);
  border-color: transparent;
}
.field.active {
  border-color: var(--accent);
  background: transparent;
  z-index: 2;
}
.field.active:hover { cursor: grab; }
.field.dragging,
.field.dragging:hover,
.field:active { cursor: grabbing; }
.field.hidden { opacity: 0.45; }
.box {
  position: relative;
  min-width: 0;
  max-width: 100%;
  overflow: visible;
}
.control-adapter__mask {
  position: absolute;
  inset: 0;
  z-index: 2;
  cursor: grab;
  background: transparent;
}
.box :deep(.n-form-item),
.box :deep(.n-form-item-blank),
.box :deep(.n-input),
.box :deep(.n-base-selection),
.box :deep(.n-input-number),
.box :deep(.n-date-picker),
.box :deep(.n-color-picker) {
  width: 100%;
  max-width: 100%;
  min-width: 0;
}
.label-main { display: block; }
.label-sub {
  display: block;
  margin-top: 2px;
  color: var(--text-tertiary);
  font-size: 12px;
  font-weight: 400;
}
.desc {
  padding: 2px 0;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
}
.desc.html {
  white-space: normal;
}
.desc.html :deep(p) {
  margin: 0 0 6px;
}
.desc.html :deep(a) {
  color: var(--accent);
}
.tools {
  position: absolute;
  z-index: 14;
  top: 0;
  right: 8px;
  display: flex;
  transform: translateY(-50%);
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs);
  background: var(--bg-chrome);
  box-shadow: var(--shadow-paper);
}
.tools button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 24px;
  padding: 0;
  border: 0;
  border-left: 1px solid var(--line);
  background: #fff;
  color: var(--text-secondary);
  cursor: pointer;
}
.tools button:first-child { border-left: 0; }
.tools button:hover {
  background: var(--accent-soft);
  color: var(--accent);
}
.tools button.danger { color: var(--danger); }
.tools button.danger:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
</style>
