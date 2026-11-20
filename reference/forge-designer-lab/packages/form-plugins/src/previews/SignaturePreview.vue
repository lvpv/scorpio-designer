<script setup>
import { ref } from 'vue'
import './previewShared.css'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const signCanvas = ref(null)
const signing = ref(false)

function signCtx() {
  const canvas = signCanvas.value
  if (!canvas)
    return null
  const ctx = canvas.getContext('2d')
  if (!ctx)
    return null
  ctx.strokeStyle = props.field.props?.penColor || '#1f2329'
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  return ctx
}

function onSignStart(event) {
  if (props.designing || props.field.readonly)
    return
  const ctx = signCtx()
  if (!ctx)
    return
  signing.value = true
  const rect = signCanvas.value.getBoundingClientRect()
  ctx.beginPath()
  ctx.moveTo(event.clientX - rect.left, event.clientY - rect.top)
  event.currentTarget?.setPointerCapture?.(event.pointerId)
}

function onSignMove(event) {
  if (!signing.value)
    return
  const ctx = signCtx()
  if (!ctx || !signCanvas.value)
    return
  const rect = signCanvas.value.getBoundingClientRect()
  ctx.lineTo(event.clientX - rect.left, event.clientY - rect.top)
  ctx.stroke()
}

function onSignEnd() {
  signing.value = false
}
</script>

<template>
  <div
    class="sign"
    :style="{ '--pen': field.props?.penColor || '#1f2329' }"
  >
    <canvas
      v-if="!designing"
      ref="signCanvas"
      class="sign-canvas"
      width="320"
      height="96"
      @pointerdown="onSignStart"
      @pointermove="onSignMove"
      @pointerup="onSignEnd"
      @pointerleave="onSignEnd"
    />
    <span v-else>点击签署</span>
  </div>
</template>
