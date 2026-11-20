<script setup>
import { computed, inject } from 'vue'
import { designerKey } from '@forge/designer-core'
import { normalizeColumnCount, ratioPresetsOf } from '../layout/columnLayout.js'

const designer = inject(designerKey)
const columnCount = computed(() => normalizeColumnCount(designer.selected?.props?.columns))
const ratioPresets = computed(() => ratioPresetsOf(columnCount.value))
const currentRatio = computed(() => designer.selected?.props?.ratio || ratioPresets.value[0]?.value)

function setColumns(count) {
  designer.setProp('columns', count)
}
function setRatio(value) {
  designer.setProp('ratio', value)
}
</script>

<template>
  <n-form v-if="designer.selected" label-placement="top" size="small" :show-feedback="false">
    <n-form-item label="控件编码">
      <n-input :value="designer.selected.fieldBinding.fieldCode || designer.selected.id" disabled />
    </n-form-item>
    <n-form-item label="控件名称">
      <n-input v-model:value="designer.selected.label" />
    </n-form-item>
    <n-form-item label="布局">
      <div class="layout-tabs">
        <button
          v-for="count in [2, 3, 4]"
          :key="count"
          type="button"
          :class="{ on: columnCount === count }"
          @click="setColumns(count)"
        >
          {{ count === 2 ? '两列' : count === 3 ? '三列' : '四列' }}
        </button>
      </div>
    </n-form-item>
    <n-form-item label="占比">
      <div class="ratio-list">
        <button
          v-for="preset in ratioPresets"
          :key="preset.value"
          type="button"
          class="ratio-item"
          :class="{ on: currentRatio === preset.value }"
          @click="setRatio(preset.value)"
        >
          <span
            v-for="(flex, index) in preset.flex"
            :key="index"
            class="ratio-block"
            :style="{ flex }"
          >{{ preset.label[index] }}</span>
        </button>
      </div>
    </n-form-item>
    <n-form-item label="隐藏条件">
      <n-input
        v-model:value="designer.selected.visibility.when"
        type="textarea"
        :rows="2"
        placeholder="当满足条件时隐藏"
      />
    </n-form-item>
  </n-form>
</template>

<style scoped>
.layout-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  width: 100%;
}
.layout-tabs button {
  height: var(--control-h, 32px);
  border: 1px solid var(--line);
  border-radius: var(--radius-xs, 4px);
  background: #fff;
  color: var(--text);
  font-size: 12px;
  cursor: pointer;
}
.layout-tabs button.on {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 600;
}
.ratio-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}
.ratio-item {
  display: flex;
  width: 100%;
  height: 36px;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs, 4px);
  background: #fff;
  cursor: pointer;
}
.ratio-item.on {
  border-color: var(--accent);
  box-shadow: inset 0 0 0 1px var(--accent);
}
.ratio-block {
  display: grid;
  place-items: center;
  border-right: 1px solid var(--line);
  color: var(--text-secondary);
  font-size: 12px;
  background: var(--bg-muted);
}
.ratio-block:last-child { border-right: 0; }
.ratio-item.on .ratio-block {
  background: var(--accent-soft);
  color: var(--accent);
}
</style>
