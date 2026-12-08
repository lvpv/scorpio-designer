<script setup lang="ts">
/**
 * 流水号 · 实时预览面板（对标氚云「不会消耗真实流水号」）
 */
import { computed, ref, watch } from 'vue'
import SdIcon from '../icons/SdIcon.vue'
import SdTextControl from '../primitives/SdTextControl.vue'
import {
  buildSeqPreview,
  ensureSeqSegment,
  type SeqSegment,
} from '../seqCatalog'

const props = withDefaults(
  defineProps<{
    segments: SeqSegment[]
    fieldValues?: Record<string, string>
    fieldLabels?: Record<string, string>
    /** 紧凑模式：仅编码结果 + 标签 */
    compact?: boolean
  }>(),
  {
    fieldValues: () => ({}),
    fieldLabels: () => ({}),
    compact: false,
  },
)

const sampleSeq = ref(1)
const tick = ref(0)

watch(
  () => props.segments,
  () => {
    /* 规则变化时保持 sampleSeq，仅刷新时间相关 */
    tick.value += 1
  },
  { deep: true },
)

const preview = computed(() => {
  void tick.value
  return buildSeqPreview({
    segments: ensureSeqSegment(props.segments || []),
    sampleSeq: sampleSeq.value,
    at: new Date(),
    fieldValues: props.fieldValues,
    fieldLabels: props.fieldLabels,
  })
})

function refresh() {
  tick.value += 1
}
</script>

<template>
  <div class="sd-seq-preview" :class="{ 'is-compact': compact }">
    <header class="sd-seq-preview__head">
      <div>
        <strong class="sd-seq-preview__title">实时预览</strong>
        <p class="sd-seq-preview__sub">不会消耗真实流水号</p>
      </div>
      <button
        type="button"
        class="sd-seq-preview__refresh"
        title="刷新预览"
        aria-label="刷新预览"
        @click="refresh"
      >
        <SdIcon name="refreshCw" :size="14" />
      </button>
    </header>

    <div class="sd-seq-preview__result">
      <span class="sd-seq-preview__result-label">编码结果</span>
      <p class="sd-seq-preview__code" aria-live="polite">
        <span
          v-for="part in preview.parts"
          :key="part.id"
          :style="{ color: part.color }"
          >{{ part.text }}</span
        >
        <span v-if="!preview.text" class="sd-seq-preview__empty">—</span>
      </p>
      <p class="sd-seq-preview__tags">{{ preview.formatTags }}</p>
    </div>

    <template v-if="!compact">
      <div class="sd-seq-preview__stats">
        <div>
          <span>实际长度</span>
          <strong>{{ preview.length }}</strong>
        </div>
        <div>
          <span>示例流水</span>
          <strong>{{ preview.sampleSeq }}</strong>
        </div>
        <div>
          <span>重置周期</span>
          <strong>{{ preview.resetPeriod }}</strong>
        </div>
      </div>

      <div class="sd-seq-preview__sample">
        <label class="sd-seq-preview__sample-label">预览流水值</label>
        <SdTextControl
          size="sm"
          type="number"
          :model-value="sampleSeq"
          @update:model-value="
            sampleSeq = Math.max(1, Number($event) || 1)
          "
        />
      </div>

      <div class="sd-seq-preview__parts">
        <p class="sd-seq-preview__parts-title">分段解析</p>
        <ul>
          <li v-for="(part, i) in preview.parts" :key="part.id">
            <span
              class="sd-seq-preview__dot"
              :style="{ background: part.color }"
            />
            <span class="sd-seq-preview__part-idx"
              >{{ i + 1 }} · {{ part.label }}</span
            >
            <span class="sd-seq-preview__part-val">{{ part.text || '—' }}</span>
          </li>
        </ul>
      </div>
    </template>
  </div>
</template>

<style>
.sd-seq-preview {
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: 8px;
  background: var(--sd-color-surface, #f7f8fa);
}

.sd-seq-preview__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.sd-seq-preview__title {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--sd-color-fg, #1f1f1f);
}

.sd-seq-preview__sub {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}

.sd-seq-preview__refresh {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--sd-color-muted, #8f959e);
  cursor: pointer;
}

.sd-seq-preview__refresh:hover {
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-primary, #3370ff);
}

.sd-seq-preview__result-label {
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}

.sd-seq-preview__code {
  margin: 4px 0 0;
  font-size: 20px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  word-break: break-all;
  line-height: 1.35;
}

.sd-seq-preview__empty {
  color: var(--sd-color-muted, #8f959e);
  font-weight: 500;
}

.sd-seq-preview__tags {
  margin: 6px 0 0;
  font-size: 11px;
  color: var(--sd-color-secondary, #646a73);
  word-break: break-all;
}

.sd-seq-preview__stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
  padding: 8px 0;
  border-top: 1px solid var(--sd-color-border, #e5e6eb);
  border-bottom: 1px solid var(--sd-color-border, #e5e6eb);
}

.sd-seq-preview__stats > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.sd-seq-preview__stats span {
  font-size: 11px;
  color: var(--sd-color-muted, #8f959e);
}

.sd-seq-preview__stats strong {
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--sd-color-fg, #1f1f1f);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sd-seq-preview__sample {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 12px;
}

.sd-seq-preview__sample-label {
  font-size: 12px;
  color: var(--sd-color-secondary, #646a73);
}

.sd-seq-preview__parts {
  margin-top: 12px;
}

.sd-seq-preview__parts-title {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--sd-color-fg, #1f1f1f);
}

.sd-seq-preview__parts ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.sd-seq-preview__parts li {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 28px;
  padding: 2px 0;
  font-size: 12px;
}

.sd-seq-preview__dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.sd-seq-preview__part-idx {
  flex: 1;
  min-width: 0;
  color: var(--sd-color-secondary, #646a73);
}

.sd-seq-preview__part-val {
  flex: none;
  max-width: 50%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--sd-color-fg, #1f1f1f);
}

.sd-seq-preview.is-compact .sd-seq-preview__code {
  font-size: 16px;
}
</style>
