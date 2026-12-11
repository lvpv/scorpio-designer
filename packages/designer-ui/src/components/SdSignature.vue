<script setup lang="ts">
/**
 * 手写签名 · canvas → PNG → adapters.upload；值与图片上传一致：文件条目数组
 */
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import type { SdFieldProps, UploadFileItem } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import { fieldAdaptersKey, missingAdapterHint } from '../fieldAdapters'
import SdFieldLabel from './SdFieldLabel.vue'
import SdButton from '../primitives/SdButton.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: UploadFileItem[] | null] }>()

const adapters = inject(fieldAdaptersKey, null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const signing = ref(false)
const uploading = ref(false)

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node) || Boolean(props.preview))
const locked = computed(() => isDisabled.value || readonly.value)
const penColor = computed(() => String(props.node.props?.penColor || '#1f2329'))

const files = computed<UploadFileItem[]>(() => {
  const v = props.modelValue
  if (Array.isArray(v)) return v as UploadFileItem[]
  if (v && typeof v === 'object' && 'url' in (v as object)) {
    return [v as UploadFileItem]
  }
  if (typeof v === 'string' && v.trim()) {
    return [{ uid: 'sig', name: 'signature.png', url: v.trim() }]
  }
  return []
})
const previewUrl = computed(() => {
  const f = files.value[0]
  return f?.url ? String(f.url) : ''
})

function clearCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, canvas.width, canvas.height)
}

function clear() {
  if (locked.value) return
  clearCanvas()
  emit('update:modelValue', null)
}

function getCtx() {
  const canvas = canvasRef.value
  if (!canvas) return null
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.strokeStyle = penColor.value
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  return ctx
}

function onStart(event: PointerEvent) {
  if (locked.value || uploading.value) return
  const ctx = getCtx()
  const canvas = canvasRef.value
  if (!ctx || !canvas) return
  signing.value = true
  const rect = canvas.getBoundingClientRect()
  ctx.beginPath()
  ctx.moveTo(event.clientX - rect.left, event.clientY - rect.top)
  ;(event.currentTarget as HTMLElement)?.setPointerCapture?.(event.pointerId)
}

function onMove(event: PointerEvent) {
  if (!signing.value) return
  const ctx = getCtx()
  const canvas = canvasRef.value
  if (!ctx || !canvas) return
  const rect = canvas.getBoundingClientRect()
  ctx.lineTo(event.clientX - rect.left, event.clientY - rect.top)
  ctx.stroke()
}

function onEnd() {
  signing.value = false
}

async function confirm() {
  if (locked.value || uploading.value) return
  const canvas = canvasRef.value
  if (!canvas) return
  uploading.value = true
  try {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    )
    if (!blob) throw new Error('签名导出失败')
    const file = new File([blob], `signature_${Date.now()}.png`, {
      type: 'image/png',
    })
    const upload = adapters?.upload
    if (!upload) {
      console.warn(`[SdSignature] ${missingAdapterHint('upload')}`)
      const dataUrl = canvas.toDataURL('image/png')
      emit('update:modelValue', [
        {
          uid: `sig_${Date.now()}`,
          name: file.name,
          size: blob.size,
          url: dataUrl,
          type: 'image/png',
        },
      ])
      return
    }
    const uploaded = await upload(file)
    if (!uploaded?.url || String(uploaded.url).startsWith('blob:')) {
      throw new Error('上传未返回有效地址')
    }
    emit('update:modelValue', [
      {
        uid: uploaded.uid || `sig_${Date.now()}`,
        name: uploaded.name || file.name,
        size: uploaded.size ?? blob.size,
        url: uploaded.url,
        type: uploaded.type || 'image/png',
      },
    ])
  } catch (err) {
    console.warn('[SdSignature] 保存失败', err)
  } finally {
    uploading.value = false
  }
}

watch(
  () => props.preview,
  () => {
    if (!previewUrl.value) clearCanvas()
  },
)

onBeforeUnmount(() => {
  signing.value = false
})
</script>

<template>
  <div class="sd-field sd-signature">
    <SdFieldLabel
      :label="node.label || '手写签名'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <div v-if="previewUrl && (readonly || locked)" class="sd-signature__preview">
      <img :src="previewUrl" alt="签名" />
    </div>
    <template v-else>
      <div v-if="previewUrl" class="sd-signature__preview">
        <img :src="previewUrl" alt="签名" />
      </div>
      <canvas
        v-else
        ref="canvasRef"
        class="sd-signature__canvas"
        width="320"
        height="120"
        @pointerdown="onStart"
        @pointermove="onMove"
        @pointerup="onEnd"
        @pointerleave="onEnd"
      />
      <div v-if="!locked" class="sd-signature__actions">
        <SdButton
          v-if="!previewUrl"
          type="button"
          size="sm"
          variant="primary"
          :disabled="uploading"
          @click="confirm"
        >
          {{ uploading ? '保存中…' : '确认签名' }}
        </SdButton>
        <SdButton type="button" size="sm" variant="ghost" @click="clear">
          清除
        </SdButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.sd-signature__canvas {
  display: block;
  width: 100%;
  max-width: 360px;
  height: 120px;
  border: 1px dashed var(--sd-color-border, #dee0e3);
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  touch-action: none;
  cursor: crosshair;
}
.sd-signature__preview {
  max-width: 360px;
}
.sd-signature__preview img {
  display: block;
  max-width: 100%;
  max-height: 120px;
  border: 1px solid var(--sd-color-border, #dee0e3);
  border-radius: 4px;
  background: #fff;
}
.sd-signature__actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
</style>
