<script setup lang="ts">
/**
 * Upload 原语（对标 EP Upload + 氚云附件/图片）
 *
 * 空态（单图/多图相同）：横向虚线拖放条
 * 图片：缩略图悬停预览/下载/删除 + 灯箱
 * 附件：类型图标 + 名称(大小) + 重命名/下载/删除；
 *       图片点开灯箱；其它走 previewFile 适配器，否则下载另存为
 */
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import type { UploadFileItem } from '../types'
import {
  fieldAdaptersKey,
  missingAdapterHint,
} from '../fieldAdapters'
import { resolveFileType, isImageFile } from '../fileTypes'
import SdIcon from '../icons/SdIcon.vue'

const props = withDefaults(
  defineProps<{
    modelValue?: UploadFileItem[] | null
    disabled?: boolean
    readonly?: boolean
    listType?: 'file' | 'image'
    limit?: number
    maxSize?: number
    accept?: string
    multiple?: boolean
    buttonText?: string
    enableCamera?: boolean
    tip?: string
    /** EP drag：是否显示拖放区（默认开） */
    drag?: boolean
    /** EP auto-upload：选文件后是否走宿主 upload 钩子（关则仅本地条目） */
    autoUpload?: boolean
  }>(),
  {
    modelValue: () => [],
    disabled: false,
    readonly: false,
    listType: 'file',
    limit: 9,
    maxSize: 0,
    accept: '',
    multiple: true,
    buttonText: '',
    enableCamera: false,
    tip: '',
    drag: true,
    autoUpload: true,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: UploadFileItem[]]
  change: [value: UploadFileItem[]]
  exceed: [files: File[]]
  'size-reject': [files: File[]]
}>()

const adapters = inject(fieldAdaptersKey, null)
const inputRef = ref<HTMLInputElement | null>(null)
const stripRef = ref<HTMLElement | null>(null)
const busy = ref(false)
const dragOver = ref(false)
/** 氚云：点击加号以外区域进入粘贴就绪态 */
const pasteReady = ref(false)

/**
 * 预览灯箱（对标 Element Plus ImageViewer）
 * - contain：默认，max 限制在视口内；小图保持原图像素，大图缩小，不放大
 * - original：1:1 原尺寸，无 max 限制
 */
const previewOpen = ref(false)
const previewIndex = ref(0)
const previewMode = ref<'contain' | 'original'>('contain')
const scale = ref(1)
const rotate = ref(0)
const flipX = ref(1)
const flipY = ref(1)

const locked = computed(() => props.disabled || props.readonly)
const files = computed(() =>
  Array.isArray(props.modelValue) ? props.modelValue : [],
)

const isImage = computed(() => props.listType === 'image')
const isSingleImage = computed(() => isImage.value && !props.multiple)

const effectiveLimit = computed(() => {
  if (isSingleImage.value) return 1
  const n = Number(props.limit)
  return Number.isFinite(n) && n > 0 ? n : 9
})

const underLimit = computed(() => files.value.length < effectiveLimit.value)
const canAdd = computed(
  () => !locked.value && !busy.value && underLimit.value,
)

/** 单/多图空态相同；满员后单图不再显示顶条；drag=false 时改点选按钮 */
const showDropStrip = computed(
  () => props.drag !== false && underLimit.value && !busy.value,
)
const showPickButton = computed(
  () => props.drag === false && underLimit.value && !busy.value && !locked.value,
)

/** 灯箱可预览的图片条目（图片控件全部；附件控件仅图片后缀） */
const imageFiles = computed(() =>
  files.value.filter((f) => {
    if (!f.url) return false
    if (isImage.value) return true
    return isImageFile(f.name, f.type)
  }),
)

const previewFile = computed(
  () => imageFiles.value[previewIndex.value] ?? null,
)

/** 附件描述编辑（氚云铅笔，非改文件名） */
const descEditingUid = ref<string | null>(null)
const descDraft = ref('')

const previewImgStyle = computed(() => ({
  transform: `translate(-50%, -50%) scale(${scale.value * flipX.value}, ${scale.value * flipY.value}) rotate(${rotate.value}deg)`,
}))

const defaultMaxMb = computed(() => {
  if (props.maxSize && props.maxSize > 0) return props.maxSize
  return props.listType === 'image' ? 20 : 10
})

const sizeHint = computed(() => {
  if (props.tip) return props.tip
  const mb = defaultMaxMb.value
  return props.listType === 'image' ? `图片大小 ≤ ${mb}MB` : `文件大小 ≤ ${mb}MB`
})

const dropPrimary = computed(
  () => props.buttonText || '直接拖拽到这里，或点击粘贴上传',
)

const pasteHint = computed(() => {
  if (typeof navigator === 'undefined') return 'Ctrl+V 粘贴文件'
  const ua = navigator.userAgent || ''
  const platform = navigator.platform || ''
  const isApple =
    /Mac|iPhone|iPad|iPod/i.test(platform) || /Mac OS X/i.test(ua)
  return isApple ? '⌘+V 粘贴文件' : 'Ctrl+V 粘贴文件'
})

const acceptAttr = computed(() => {
  if (props.accept) return props.accept
  return props.listType === 'image' ? 'image/*' : undefined
})

function openPicker() {
  if (!canAdd.value) return
  inputRef.value?.click()
}

function enterPasteReady() {
  if (!canAdd.value) return
  pasteReady.value = true
  void nextTick(() => stripRef.value?.focus())
}

function exitPasteReady() {
  pasteReady.value = false
}

function onPlusClick(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  exitPasteReady()
  openPicker()
}

function onStripClick() {
  if (!canAdd.value) return
  enterPasteReady()
}

function onStripBlur(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  if (next && stripRef.value?.contains(next)) return
  exitPasteReady()
}

function onStripKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    exitPasteReady()
    stripRef.value?.blur()
  }
}

function uid() {
  return `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function filesFromEvent(e: Event): File[] {
  const target = e.target as { files?: ArrayLike<File> | null }
  const list = target?.files
  if (!list || !list.length) return []
  return Array.from(list)
}

function formatSize(n?: number) {
  if (n == null || !Number.isFinite(n)) return ''
  if (n < 1024) return `${n.toFixed(2)} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(2)} KB`
  return `${(n / 1024 / 1024).toFixed(2)} MB`
}

function fileTip(f: UploadFileItem) {
  const size = formatSize(f.size)
  return size ? `${f.name}(${size})` : f.name
}

function fileMeta(f: UploadFileItem) {
  return resolveFileType(f.name, f.type)
}

async function ingestFiles(picked: File[]) {
  if (!picked.length || !canAdd.value) return

  const maxBytes = defaultMaxMb.value * 1024 * 1024
  const oversized = picked.filter((f) => f.size > maxBytes)
  const valid = picked.filter((f) => f.size <= maxBytes)
  if (oversized.length) {
    emit('size-reject', oversized)
    console.warn(
      `[SdUpload] ${oversized.length} 个文件超过 ${defaultMaxMb.value}MB 上限，已忽略`,
    )
  }

  const remain = Math.max(0, effectiveLimit.value - files.value.length)
  if (valid.length > remain) emit('exceed', valid.slice(remain))
  const take = valid.slice(0, remain)
  if (!take.length) return

  const uploadFn =
    props.autoUpload === false ? undefined : adapters?.upload
  if (props.autoUpload !== false && !uploadFn) {
    console.info(`[SdUpload] ${missingAdapterHint('upload')}`)
  }

  busy.value = true
  try {
    for (const f of take) {
      const localUid = uid()
      if (uploadFn) {
        const uploading: UploadFileItem = {
          uid: localUid,
          name: f.name,
          size: f.size,
          type: f.type || undefined,
          status: 'uploading',
          percent: 0,
        }
        patchFiles((list) => [...list, uploading])
        try {
          const res = await uploadFn(f, {
            chunkSize: 256 * 1024,
            onProgress: (info) => {
              patchFiles((list) =>
                list.map((item) =>
                  item.uid === localUid
                    ? {
                        ...item,
                        status: 'uploading',
                        percent: info.percent,
                      }
                    : item,
                ),
              )
            },
          })
          if (res) {
            patchFiles((list) =>
              list.map((item) =>
                item.uid === localUid
                  ? {
                      uid: res.uid || localUid,
                      name: res.name || f.name,
                      size: res.size ?? f.size,
                      url: res.url,
                      type: res.type ?? f.type,
                      status: 'success',
                      percent: 100,
                    }
                  : item,
              ),
            )
            continue
          }
          patchFiles((list) => list.filter((item) => item.uid !== localUid))
        } catch (err: unknown) {
          const tip =
            err instanceof Error
              ? err.message
              : (err as { data?: { msg?: string }; message?: string })?.data
                  ?.msg ||
                (err as { message?: string })?.message ||
                '上传失败'
          console.warn('[SdUpload] 宿主上传失败:', tip)
          // autoUpload 失败不得落 blob:，避免提交无效地址
          patchFiles((list) =>
            list.map((item) =>
              item.uid === localUid
                ? {
                    ...item,
                    url: undefined,
                    status: 'error',
                    percent: undefined,
                  }
                : item,
            ),
          )
          continue
        }
      }
      // 显式关闭 autoUpload 才允许本地 blob 预览条目
      if (props.autoUpload === false) {
        patchFiles((list) => [
          ...list,
          {
            uid: localUid,
            name: f.name,
            size: f.size,
            url: URL.createObjectURL(f),
            type: f.type || undefined,
            status: 'ready',
          },
        ])
      }
    }
  } finally {
    busy.value = false
  }
}

function patchFiles(updater: (list: UploadFileItem[]) => UploadFileItem[]) {
  const next = updater(files.value)
  emit('update:modelValue', next)
  emit('change', next)
}

async function onPick(e: Event) {
  const picked = filesFromEvent(e)
  const input = e.target as HTMLInputElement
  if (input && 'value' in input) input.value = ''
  await ingestFiles(picked)
}

function removeAt(uidKey: string) {
  if (locked.value) return
  const next = files.value.filter((f) => f.uid !== uidKey)
  emit('update:modelValue', next)
  emit('change', next)
  if (previewOpen.value) {
    const idx = imageFiles.value.findIndex((f) => f.uid === uidKey)
    if (idx >= 0) {
      const remain = imageFiles.value.filter((f) => f.uid !== uidKey)
      if (!remain.length) closePreview()
      else previewIndex.value = Math.min(previewIndex.value, remain.length - 1)
    }
  }
}

function onDrop(e: DragEvent) {
  e.preventDefault()
  e.stopPropagation()
  dragOver.value = false
  if (props.drag === false || !canAdd.value) return
  const dt = e.dataTransfer
  if (!dt?.files?.length) return
  void ingestFiles(Array.from(dt.files))
}

function onDragOver(e: DragEvent) {
  e.preventDefault()
  e.stopPropagation()
  if (props.drag === false || !canAdd.value) return
  dragOver.value = true
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
}

function onDragLeave(e: DragEvent) {
  e.preventDefault()
  dragOver.value = false
}

function onDragEnter(e: DragEvent) {
  e.preventDefault()
  e.stopPropagation()
}

function filesFromClipboard(e: ClipboardEvent): File[] {
  const fromFiles = Array.from(e.clipboardData?.files ?? [])
  if (fromFiles.length) return fromFiles
  const items = e.clipboardData?.items
  if (!items?.length) return []
  const out: File[] = []
  for (const item of Array.from(items)) {
    if (item.kind !== 'file') continue
    const f = item.getAsFile()
    if (f) out.push(f)
  }
  return out
}

function onPaste(e: ClipboardEvent) {
  if (!canAdd.value) return
  const list = filesFromClipboard(e)
  if (!list.length) return
  e.preventDefault()
  void ingestFiles(list)
}

function resetTransform() {
  previewMode.value = 'contain'
  scale.value = 1
  rotate.value = 0
  flipX.value = 1
  flipY.value = 1
}

function openPreviewAt(index: number) {
  const list = imageFiles.value
  if (!list.length) return
  previewIndex.value = Math.max(0, Math.min(index, list.length - 1))
  resetTransform()
  previewOpen.value = true
}

function openPreviewByUid(uidKey: string) {
  const idx = imageFiles.value.findIndex((f) => f.uid === uidKey)
  if (idx < 0) return
  openPreviewAt(idx)
}

function closePreview() {
  previewOpen.value = false
  resetTransform()
}

function switchPreview(next: number) {
  previewIndex.value = next
  resetTransform()
}

function prevPreview() {
  if (imageFiles.value.length <= 1) return
  switchPreview(
    (previewIndex.value - 1 + imageFiles.value.length) % imageFiles.value.length,
  )
}

function nextPreview() {
  if (imageFiles.value.length <= 1) return
  switchPreview((previewIndex.value + 1) % imageFiles.value.length)
}

function zoomIn() {
  scale.value = Math.min(7, Number((scale.value * 1.2).toFixed(3)))
}

function zoomOut() {
  scale.value = Math.max(0.2, Number((scale.value / 1.2).toFixed(3)))
}

/** 1:1 → 切换到原尺寸模式（对标 EP original） */
function zoomOne() {
  previewMode.value = 'original'
  scale.value = 1
}

function rotateLeft() {
  rotate.value = (rotate.value - 90) % 360
}

function rotateRight() {
  rotate.value = (rotate.value + 90) % 360
}

function flipH() {
  flipX.value *= -1
}

function flipV() {
  flipY.value *= -1
}

function downloadFile(f: UploadFileItem | null | undefined) {
  if (!f?.url) return
  const a = document.createElement('a')
  a.href = f.url
  a.download = f.name || 'download'
  a.rel = 'noopener'
  a.target = '_blank'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/** 附件行点击：图片灯箱 → 宿主预览 → 下载另存为 */
async function onAttachmentActivate(f: UploadFileItem) {
  if (descEditingUid.value === f.uid) return
  const meta = fileMeta(f)
  if (meta.preview === 'image' && f.url) {
    openPreviewByUid(f.uid)
    return
  }
  const previewFn = adapters?.previewFile
  if (previewFn && meta.preview === 'adapter') {
    try {
      const result = await previewFn(f)
      if (result === 'handled') return
    } catch (err) {
      console.warn('[SdUpload] previewFile 适配器失败，回退下载', err)
    }
  } else if (!previewFn && meta.preview === 'adapter') {
    console.info(`[SdUpload] ${missingAdapterHint('previewFile')}`)
  }
  downloadFile(f)
}

function startEditDesc(f: UploadFileItem) {
  if (locked.value) return
  descEditingUid.value = f.uid
  descDraft.value = f.description ?? ''
  void nextTick(() => {
    const el = document.querySelector(
      `.sd-upload__item-desc-input[data-uid="${f.uid}"]`,
    ) as HTMLInputElement | null
    el?.focus()
  })
}

function commitDesc() {
  const id = descEditingUid.value
  if (!id) return
  const description = descDraft.value.trim()
  descEditingUid.value = null
  const next = files.value.map((f) =>
    f.uid === id
      ? { ...f, description: description || undefined }
      : f,
  )
  emit('update:modelValue', next)
  emit('change', next)
}

function cancelDesc() {
  descEditingUid.value = null
  descDraft.value = ''
}

function onDescKey(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    e.preventDefault()
    commitDesc()
  } else if (e.key === 'Escape') {
    e.preventDefault()
    cancelDesc()
  }
}

function onPreviewKey(e: KeyboardEvent) {
  if (!previewOpen.value) return
  if (e.key === 'Escape') closePreview()
  else if (e.key === 'ArrowLeft') prevPreview()
  else if (e.key === 'ArrowRight') nextPreview()
}

watch(previewOpen, (open) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  window.addEventListener('keydown', onPreviewKey)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onPreviewKey)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
</script>

<template>
  <div
    class="sd-upload"
    :class="[
      `sd-upload--${listType}`,
      {
        'is-disabled': locked,
        'is-busy': busy,
        'is-droppable': canAdd,
        'is-dragover': dragOver && canAdd,
      },
    ]"
    @dragenter="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <input
      ref="inputRef"
      type="file"
      class="sd-upload__input"
      :accept="acceptAttr"
      :multiple="listType === 'file' || multiple"
      :disabled="locked"
      :capture="enableCamera && listType === 'image' ? 'environment' : undefined"
      @change="onPick"
    />

    <button
      v-if="showPickButton"
      type="button"
      class="sd-upload__pick"
      :disabled="!canAdd"
      @click="openPicker"
    >
      {{ buttonText || (listType === 'image' ? '选择图片' : '选择文件') }}
    </button>

    <!-- 氚云拖放条：+ 选文件；其余区域进入粘贴就绪态 -->
    <div
      v-if="showDropStrip"
      ref="stripRef"
      class="sd-upload__strip"
      :class="{
        'is-locked': !canAdd,
        'is-paste-ready': pasteReady && canAdd,
      }"
      role="group"
      :tabindex="canAdd ? 0 : -1"
      :aria-disabled="!canAdd"
      :aria-label="pasteReady ? pasteHint : dropPrimary"
      :title="canAdd ? dropPrimary : '预览/只读不可上传'"
      @click="onStripClick"
      @blur="onStripBlur"
      @keydown="onStripKeydown"
      @paste="onPaste"
    >
      <template v-if="pasteReady && canAdd">
        <span class="sd-upload__strip-paste">{{ pasteHint }}</span>
      </template>
      <template v-else>
        <button
          type="button"
          class="sd-upload__strip-plus"
          :disabled="!canAdd"
          :tabindex="canAdd ? 0 : -1"
          aria-label="选择文件"
          @click="onPlusClick"
        >
          <SdIcon name="plus" :size="16" />
        </button>
        <span class="sd-upload__strip-main">{{ dropPrimary }}</span>
        <span class="sd-upload__strip-hint">{{ sizeHint }}</span>
      </template>
    </div>

    <!-- 已选图片缩略图 -->
    <div v-if="isImage && files.length" class="sd-upload__thumbs">
      <div
        v-for="f in files"
        :key="f.uid"
        class="sd-upload__thumb"
        :class="{ 'is-single': isSingleImage }"
      >
        <img v-if="f.url" :src="f.url" :alt="f.name" class="sd-upload__thumb-img" />
        <span v-else class="sd-upload__thumb-name">{{ f.name }}</span>

        <!-- 悬停遮罩：名称提示 + 预览 / 下载 / 删除 -->
        <div class="sd-upload__thumb-mask" aria-hidden="false">
          <span class="sd-upload__thumb-tip">{{ fileTip(f) }}</span>
          <div class="sd-upload__thumb-actions">
            <button
              v-if="f.url"
              type="button"
              class="sd-upload__thumb-act"
              title="预览"
              @click.stop="openPreviewByUid(f.uid)"
            >
              <SdIcon name="eye" :size="16" />
            </button>
            <button
              v-if="f.url"
              type="button"
              class="sd-upload__thumb-act"
              title="下载"
              @click.stop="downloadFile(f)"
            >
              <SdIcon name="download" :size="16" />
            </button>
          </div>
          <button
            v-if="!locked"
            type="button"
            class="sd-upload__thumb-remove"
            title="删除"
            @click.stop="removeAt(f.uid)"
          >
            <SdIcon name="close" :size="12" />
          </button>
        </div>
      </div>
    </div>

    <!-- 氚云式附件列表：类型图标 · 名称(大小) · 描述编辑/下载/删除 -->
    <ul v-if="listType === 'file' && files.length" class="sd-upload__list">
      <li
        v-for="f in files"
        :key="f.uid"
        class="sd-upload__item"
        :class="{ 'is-desc-open': descEditingUid === f.uid || Boolean(f.description) }"
      >
        <span
          class="sd-upload__item-type"
          :class="{ 'is-thumb': isImageFile(f.name, f.type) && f.url }"
          :style="
            !(isImageFile(f.name, f.type) && f.url) && fileMeta(f).color
              ? { color: fileMeta(f).color }
              : undefined
          "
          aria-hidden="true"
        >
          <img
            v-if="isImageFile(f.name, f.type) && f.url"
            class="sd-upload__item-thumb"
            :src="f.url"
            :alt="f.name"
          />
          <SdIcon v-else :name="fileMeta(f).icon" :size="18" />
        </span>

        <div class="sd-upload__item-body">
          <button
            type="button"
            class="sd-upload__item-meta"
            :title="fileTip(f)"
            @click="onAttachmentActivate(f)"
          >
            {{ fileTip(f) }}
          </button>
          <div
            v-if="f.status === 'uploading'"
            class="sd-upload__progress"
            role="progressbar"
            :aria-valuenow="f.percent ?? 0"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <span
              class="sd-upload__progress-bar"
              :style="{ width: `${Math.max(0, Math.min(100, f.percent ?? 0))}%` }"
            />
            <span class="sd-upload__progress-text"
              >{{ Math.max(0, Math.min(100, f.percent ?? 0)) }}%</span
            >
          </div>
          <input
            v-if="descEditingUid === f.uid"
            class="sd-upload__item-desc-input"
            :data-uid="f.uid"
            :value="descDraft"
            placeholder="请输入附件描述"
            aria-label="附件描述"
            @input="descDraft = ($event.target as HTMLInputElement).value"
            @keydown="onDescKey"
            @blur="commitDesc"
            @click.stop
          />
          <p
            v-else-if="f.description"
            class="sd-upload__item-desc"
            :title="f.description"
            @click.stop="!locked && startEditDesc(f)"
          >
            {{ f.description }}
          </p>
        </div>

        <div class="sd-upload__item-actions">
          <button
            v-if="!locked"
            type="button"
            class="sd-upload__item-act"
            title="附件描述"
            @click.stop="startEditDesc(f)"
          >
            <SdIcon name="pencil" :size="14" />
          </button>
          <button
            v-if="f.url"
            type="button"
            class="sd-upload__item-act"
            title="下载"
            @click.stop="downloadFile(f)"
          >
            <SdIcon name="download" :size="14" />
          </button>
          <button
            v-if="!locked"
            type="button"
            class="sd-upload__item-act"
            title="删除"
            @click.stop="removeAt(f.uid)"
          >
            <SdIcon name="close" :size="14" />
          </button>
        </div>
      </li>
    </ul>

    <!-- 氚云式预览灯箱 -->
    <Teleport to="body">
      <div
        v-if="previewOpen && previewFile"
        class="sd-upload__lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="图片预览"
        @click.self="closePreview"
      >
        <button
          type="button"
          class="sd-upload__lightbox-close"
          aria-label="关闭"
          @click="closePreview"
        >
          <SdIcon name="close" :size="18" />
        </button>

        <button
          v-if="imageFiles.length > 1"
          type="button"
          class="sd-upload__lightbox-nav is-prev"
          aria-label="上一张"
          @click="prevPreview"
        >
          <SdIcon name="chevronLeft" :size="28" />
        </button>
        <button
          v-if="imageFiles.length > 1"
          type="button"
          class="sd-upload__lightbox-nav is-next"
          aria-label="下一张"
          @click="nextPreview"
        >
          <SdIcon name="chevronRight" :size="28" />
        </button>

        <div class="sd-upload__lightbox-stage">
          <img
            class="sd-upload__lightbox-img"
            :class="previewMode === 'contain' ? 'is-contain' : 'is-original'"
            :src="previewFile.url"
            :alt="previewFile.name"
            :style="previewImgStyle"
            draggable="false"
          />
        </div>

        <div class="sd-upload__lightbox-bar" role="toolbar" aria-label="预览工具">
          <span class="sd-upload__lightbox-index">
            {{ previewIndex + 1 }}/{{ imageFiles.length }}
          </span>
          <button type="button" title="下载" @click="downloadFile(previewFile)">
            <SdIcon name="download" :size="16" />
          </button>
          <button type="button" title="向左旋转" @click="rotateLeft">
            <SdIcon name="rotateCcw" :size="16" />
          </button>
          <button type="button" title="向右旋转" @click="rotateRight">
            <SdIcon name="rotateCw" :size="16" />
          </button>
          <button type="button" title="水平翻转" @click="flipH">
            <SdIcon name="flipHorizontal" :size="16" />
          </button>
          <button type="button" title="垂直翻转" @click="flipV">
            <SdIcon name="flipVertical" :size="16" />
          </button>
          <button type="button" title="放大" @click="zoomIn">
            <SdIcon name="zoomIn" :size="16" />
          </button>
          <button type="button" title="缩小" @click="zoomOut">
            <SdIcon name="zoomOut" :size="16" />
          </button>
          <button type="button" title="1:1" @click="zoomOne">1:1</button>
          <button type="button" title="重置" @click="resetTransform">
            <SdIcon name="refreshCw" :size="16" />
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
