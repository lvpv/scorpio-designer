<script setup lang="ts">
/**
 * 位置 · 氚云 location + 宿主地图钩子
 * provide(fieldAdaptersKey, { pickLocation })；无钩子时 mock 并 console 提示
 */
import { computed, inject, ref } from 'vue'
import type { SdFieldProps, LocationValue } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import {
  fieldAdaptersKey,
  missingAdapterHint,
} from '../fieldAdapters'
import SdFieldLabel from './SdFieldLabel.vue'
import SdButton from '../primitives/SdButton.vue'
import SdIcon from '../icons/SdIcon.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: LocationValue | null] }>()

const adapters = inject(fieldAdaptersKey, null)
const picking = ref(false)

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node))
const locked = computed(
  () => isDisabled.value || (readonly.value && !isDisabled.value),
)
const placeholder = computed(() =>
  String(props.node.props?.placeholder ?? '请选择位置'),
)

const value = computed<LocationValue | null>(() => {
  const v = props.modelValue
  if (v && typeof v === 'object' && !Array.isArray(v)) return v as LocationValue
  return null
})

const display = computed(() => {
  if (!value.value) return ''
  if (value.value.address) return value.value.address
  if (value.value.lng != null && value.value.lat != null) {
    return `${value.value.lng.toFixed(5)}, ${value.value.lat.toFixed(5)}`
  }
  return ''
})

async function pick() {
  if (locked.value || picking.value || props.preview) return
  const fn = adapters?.pickLocation
  picking.value = true
  try {
    if (fn) {
      const res = await fn()
      if (!res) return
      emit('update:modelValue', {
        lng: res.lng,
        lat: res.lat,
        address: res.address,
      })
      return
    }
    console.warn(`[SdLocation] ${missingAdapterHint('pickLocation')}；使用演示坐标`)
    emit('update:modelValue', {
      lng: 116.397428,
      lat: 39.90923,
      address: '北京市东城区天安门广场',
    })
  } finally {
    picking.value = false
  }
}

function clear() {
  if (locked.value) return
  emit('update:modelValue', null)
}
</script>

<template>
  <div class="sd-field sd-location">
    <SdFieldLabel
      :label="node.label || '位置'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <div class="sd-location__row">
      <div
        class="sd-location__display sd-control"
        :class="{ 'is-empty': !display }"
      >
        <SdIcon name="mapPin" :size="14" class="sd-location__icon" />
        <span>{{ display || placeholder }}</span>
      </div>
      <SdButton
        type="button"
        size="sm"
        variant="outline"
        :disabled="locked || picking"
        @click="pick"
      >
        {{ picking ? '选点中…' : '选点' }}
      </SdButton>
      <SdButton
        v-if="display && !locked"
        type="button"
        size="sm"
        variant="ghost"
        @click="clear"
      >
        清除
      </SdButton>
    </div>
  </div>
</template>
