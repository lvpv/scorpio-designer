<script setup lang="ts">
/**
 * Markdown 所见即所得编辑器（测试期全功能开启）
 * - 对外 v-model 为 Markdown 字符串（含必要 HTML 片段）
 * - 变更即时 emit，便于属性面板实时落盘
 * - 测完后按裁决关闭不需要的工具栏项
 */
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Editor, EditorContent } from '@tiptap/vue-3'
import { BubbleMenuPlugin } from '@tiptap/extension-bubble-menu'
import { PluginKey } from '@tiptap/pm/state'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import { TextStyle } from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableHeader } from '@tiptap/extension-table-header'
import { TableCell } from '@tiptap/extension-table-cell'
import SdIcon from '../icons/SdIcon.vue'
import { fieldAdaptersKey, missingAdapterHint } from '../fieldAdapters'
import { MarkdownCompat } from '../markdown/markdownInputExtension'
import { renderMarkdown } from '../markdown/renderMarkdown'
import { htmlToMarkdown } from '../markdown/htmlToMarkdown'
import {
  clipboardHasRichHtml,
  filesFromClipboard,
  filterImageFiles,
  remirrorImageUrl,
  resolveImageSrc,
} from '../markdown/editorImage'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    placeholder?: string
    compact?: boolean
    /** 编辑区最小高度（px） */
    minHeight?: number
    /** 是否显示插图按钮 */
    allowImage?: boolean
  }>(),
  {
    modelValue: '',
    placeholder: '输入说明内容…',
    compact: false,
    minHeight: 120,
    allowImage: true,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const adapters = inject(fieldAdaptersKey, null)
const fileInput = ref<HTMLInputElement | null>(null)
const bubbleEl = ref<HTMLElement | null>(null)
const bubblePluginKey = new PluginKey('sdMdBubbleMenu')
const imageBusy = ref(false)
const linkOpen = ref(false)
const linkText = ref('')
const linkHref = ref('')
/** 链接是否显示下划线（默认开；关时落盘 class=sd-link--plain） */
const linkUnderline = ref(true)

/** 图片节点：加载失败可「转存」——仍走 adapters.upload → 若依 /infra/file */
const SdImage = Image.extend({
  addNodeView() {
    return ({ node, editor: ed, getPos }) => {
      const wrap = document.createElement('span')
      wrap.className = 'sd-md-img'
      wrap.contentEditable = 'false'

      const img = document.createElement('img')
      img.src = String(node.attrs.src || '')
      img.alt = String(node.attrs.alt || '')
      if (node.attrs.title) img.title = String(node.attrs.title)

      const bar = document.createElement('span')
      bar.className = 'sd-md-img__bar'
      bar.hidden = true

      const tip = document.createElement('span')
      tip.className = 'sd-md-img__tip'
      tip.textContent = '图片无法访问'

      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'sd-md-img__action'
      btn.textContent = '转存到本系统'
      btn.addEventListener('mousedown', (e) => e.preventDefault())
      btn.addEventListener('click', async () => {
        if (!adapters?.upload) {
          tip.textContent = missingAdapterHint('upload')
          bar.hidden = false
          return
        }
        btn.disabled = true
        const prev = btn.textContent
        btn.textContent = '转存中…'
        const next = await remirrorImageUrl(
          String(img.getAttribute('src') || node.attrs.src || ''),
          adapters.upload,
          String(node.attrs.alt || 'image.png'),
        )
        if (next?.src) {
          const pos = getPos()
          if (typeof pos === 'number') {
            ed.chain()
              .setNodeSelection(pos)
              .updateAttributes('image', { src: next.src, alt: next.alt })
              .run()
          }
          tip.textContent = '图片无法访问'
          bar.hidden = true
          wrap.classList.remove('is-broken')
        } else {
          tip.textContent = '转存失败（可能跨域），请手动上传'
          btn.textContent = prev || '转存到本系统'
          btn.disabled = false
          bar.hidden = false
        }
      })

      bar.append(tip, btn)
      wrap.append(img, bar)

      img.addEventListener('error', () => {
        wrap.classList.add('is-broken')
        bar.hidden = false
      })
      img.addEventListener('load', () => {
        wrap.classList.remove('is-broken')
        bar.hidden = true
        tip.textContent = '图片无法访问'
        btn.disabled = false
        btn.textContent = '转存到本系统'
      })

      return {
        dom: wrap,
        update(updated) {
          if (updated.type.name !== 'image') return false
          const src = String(updated.attrs.src || '')
          const alt = String(updated.attrs.alt || '')
          if (img.getAttribute('src') !== src) img.src = src
          if (img.alt !== alt) img.alt = alt
          return true
        },
        selectNode() {
          wrap.classList.add('is-selected')
        },
        deselectNode() {
          wrap.classList.remove('is-selected')
        },
      }
    }
  },
})

const SdLink = Link.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      underline: {
        default: true,
        parseHTML: (element: HTMLElement) => {
          if (element.classList?.contains('sd-link--plain')) return false
          const style = element.getAttribute?.('style') || ''
          if (/text-decoration\s*:\s*none/i.test(style)) return false
          return true
        },
        renderHTML: (attributes: Record<string, unknown>) => {
          if (attributes.underline === false) {
            return { class: 'sd-link--plain' }
          }
          return {}
        },
      },
    }
  },
})
const tableOpen = ref(false)
const tableRows = ref(3)
const tableCols = ref(3)
const colorOpen = ref(false)
const bgOpen = ref(false)
const editorTick = ref(0)

function cssVar(name: string, fallback: string) {
  if (typeof document === 'undefined') return fallback
  return (
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() ||
    fallback
  )
}

/** 颜色预设跟随当前主题 token，避免暗色下仍塞亮色正文黑 */
const colorPresets = computed(() => [
  { label: '正文', value: '', swatch: cssVar('--sd-color-fg', '#1f1f1f') },
  { label: '主色', value: cssVar('--sd-color-primary', '#107fff'), swatch: cssVar('--sd-color-primary', '#107fff') },
  { label: '危险', value: cssVar('--sd-color-danger', '#ff5f5f'), swatch: cssVar('--sd-color-danger', '#ff5f5f') },
  { label: '成功', value: cssVar('--sd-color-success', '#00b42a'), swatch: cssVar('--sd-color-success', '#00b42a') },
  { label: '警告', value: cssVar('--sd-color-warning', '#ff7d00'), swatch: cssVar('--sd-color-warning', '#ff7d00') },
  { label: '次要', value: cssVar('--sd-color-muted', '#8f959e'), swatch: cssVar('--sd-color-muted', '#8f959e') },
  { label: '紫', value: '#722ed1', swatch: '#722ed1' },
])

/** 文字背景色：与文字颜色同级饱和度，避免色卡发灰像禁用 */
const bgColorPresets = computed(() => [
  { label: '无', value: '', swatch: '#ffffff' },
  { label: '黄', value: '#ffd600', swatch: '#ffd600' },
  { label: '绿', value: cssVar('--sd-color-success', '#00b42a'), swatch: cssVar('--sd-color-success', '#00b42a') },
  { label: '蓝', value: cssVar('--sd-color-primary', '#107fff'), swatch: cssVar('--sd-color-primary', '#107fff') },
  { label: '橙', value: cssVar('--sd-color-warning', '#ff7d00'), swatch: cssVar('--sd-color-warning', '#ff7d00') },
  { label: '红', value: cssVar('--sd-color-danger', '#ff5f5f'), swatch: cssVar('--sd-color-danger', '#ff5f5f') },
  { label: '紫', value: '#722ed1', swatch: '#722ed1' },
  { label: '灰', value: cssVar('--sd-color-muted', '#8f959e'), swatch: cssVar('--sd-color-muted', '#8f959e') },
])

let applyingExternal = false

const editor = new Editor({
  extensions: [
    // TipTap v3 StarterKit 已内置 link / underline，须关掉再建自定义配置，否则 Duplicate extension
    StarterKit.configure({
      heading: { levels: [1, 2, 3, 4] },
      link: false,
      underline: false,
    }),
    Underline,
    TextStyle,
    Color,
    Highlight.configure({ multicolor: true }),
    TextAlign.configure({
      types: ['heading', 'paragraph'],
      alignments: ['left', 'center', 'right', 'justify'],
    }),
    TaskList,
    TaskItem.configure({ nested: true }),
    Table.configure({
      resizable: true,
      handleWidth: 5,
      cellMinWidth: 48,
    }),
    TableRow,
    TableHeader,
    TableCell,
    SdLink.configure({
      openOnClick: false,
      autolink: true,
      linkOnPaste: true,
      // 输入/粘贴 [文字](url) 自动转成链接（TipTap 默认 false）
      markdownLinks: true,
      HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
    }),
    SdImage.configure({ allowBase64: true }),
    Placeholder.configure({ placeholder: props.placeholder }),
    MarkdownCompat,
  ],
  content: renderMarkdown(props.modelValue || ''),
  editorProps: {
    attributes: {
      class: 'sd-md-editor__prose',
    },
    handlePaste(_view, event) {
      if (!props.allowImage) return false
      const images = filterImageFiles(filesFromClipboard(event))
      // 网页富文本（含外链图）交给默认粘贴；仅截图/文件走上传管线
      if (!images.length || clipboardHasRichHtml(event)) {
        queueMicrotask(() => {
          void scrubTransientImages()
        })
        return false
      }
      event.preventDefault()
      void insertImageFiles(images)
      return true
    },
    handleDrop(_view, event, _slice, moved) {
      if (moved || !props.allowImage) return false
      const images = filterImageFiles(
        Array.from(event.dataTransfer?.files ?? []),
      )
      if (!images.length) return false
      event.preventDefault()
      void insertImageFiles(images)
      return true
    },
  },
  onCreate: ({ editor: ed }) => {
    // 触发 stripHrInTable：清掉单元格内已有的水平线
    ed.view.dispatch(ed.state.tr.setMeta('stripHrInTable', true))
    // 延后扫 blob：此时 const editor 尚未完成赋值
    queueMicrotask(() => {
      void scrubTransientImages()
    })
  },
  onUpdate: ({ editor: ed }) => {
    editorTick.value += 1
    if (applyingExternal) return
    emit('update:modelValue', htmlToMarkdown(ed.getHTML()))
  },
  onSelectionUpdate: () => {
    editorTick.value += 1
  },
})

watch(
  () => props.modelValue,
  (next) => {
    if (!editor) return
    const cur = htmlToMarkdown(editor.getHTML())
    if ((next || '') === cur) return
    applyingExternal = true
    editor.commands.setContent(renderMarkdown(next || ''), { emitUpdate: false })
    applyingExternal = false
    editorTick.value += 1
  },
)

onMounted(() => {
  const el = bubbleEl.value
  if (!el) return
  el.style.visibility = 'hidden'
  el.style.position = 'absolute'
  nextTick(() => {
    editor.registerPlugin(
      BubbleMenuPlugin({
        pluginKey: bubblePluginKey,
        editor,
        element: el,
        updateDelay: 80,
        appendTo: () => document.body,
        shouldShow: shouldShowBubble,
        options: { placement: 'top', offset: 8 },
      }),
    )
  })
})

onBeforeUnmount(() => {
  editor.unregisterPlugin(bubblePluginKey)
  editor.destroy()
})

const can = computed(() => {
  void editorTick.value
  return {
    bold: editor.isActive('bold'),
    italic: editor.isActive('italic'),
    underline: editor.isActive('underline'),
    strike: editor.isActive('strike'),
    code: editor.isActive('code'),
    h1: editor.isActive('heading', { level: 1 }),
    h2: editor.isActive('heading', { level: 2 }),
    h3: editor.isActive('heading', { level: 3 }),
    h4: editor.isActive('heading', { level: 4 }),
    bullet: editor.isActive('bulletList'),
    ordered: editor.isActive('orderedList'),
    task: editor.isActive('taskList'),
    quote: editor.isActive('blockquote'),
    codeBlock: editor.isActive('codeBlock'),
    link: editor.isActive('link'),
    table: editor.isActive('table'),
    highlight: editor.isActive('highlight'),
    highlightColor: String(editor.getAttributes('highlight').color || ''),
    alignLeft: editor.isActive({ textAlign: 'left' }),
    alignCenter: editor.isActive({ textAlign: 'center' }),
    alignRight: editor.isActive({ textAlign: 'right' }),
    alignJustify: editor.isActive({ textAlign: 'justify' }),
    color: String(editor.getAttributes('textStyle').color || ''),
  }
})

function toggleBold() {
  editor.chain().focus().toggleBold().run()
}
function toggleItalic() {
  editor.chain().focus().toggleItalic().run()
}
function toggleUnderline() {
  editor.chain().focus().toggleUnderline().run()
}
function toggleStrike() {
  editor.chain().focus().toggleStrike().run()
}
function toggleCode() {
  editor.chain().focus().toggleCode().run()
}
function toggleH(level: 1 | 2 | 3 | 4) {
  editor.chain().focus().toggleHeading({ level }).run()
}
function toggleBullet() {
  editor.chain().focus().toggleBulletList().run()
}
function toggleOrdered() {
  editor.chain().focus().toggleOrderedList().run()
}
function toggleTask() {
  editor.chain().focus().toggleTaskList().run()
}
function toggleQuote() {
  editor.chain().focus().toggleBlockquote().run()
}
function toggleCodeBlock() {
  editor.chain().focus().toggleCodeBlock().run()
}
function insertHr() {
  // 表格单元格内插 hr 会变成「删不掉的下划线」，且光标无法落到其后
  if (editor.isActive('table')) {
    removeHorizontalRulesInCell()
    return
  }
  editor.chain().focus().setHorizontalRule().run()
}

/** 删除当前单元格内的水平线（误插入时的清理） */
function removeHorizontalRulesInCell() {
  const { state } = editor
  const { $from } = state.selection
  let cellDepth = -1
  for (let d = $from.depth; d > 0; d -= 1) {
    const name = $from.node(d).type.name
    if (name === 'tableCell' || name === 'tableHeader') {
      cellDepth = d
      break
    }
  }
  if (cellDepth < 0) {
    // 不在单元格：若选中了 hr 则删掉
    editor.chain().focus().deleteSelection().run()
    return
  }
  const cellStart = $from.before(cellDepth)
  const cellNode = $from.node(cellDepth)
  const positions: number[] = []
  cellNode.forEach((child, offset) => {
    if (child.type.name === 'horizontalRule') {
      positions.push(cellStart + 1 + offset)
    }
  })
  if (!positions.length) return
  let tr = state.tr
  for (let i = positions.length - 1; i >= 0; i -= 1) {
    const pos = positions[i]!
    const node = tr.doc.nodeAt(pos)
    if (node?.type.name === 'horizontalRule') {
      tr = tr.delete(pos, pos + node.nodeSize)
    }
  }
  editor.view.dispatch(tr)
  editor.chain().focus().run()
}
function setAlign(align: 'left' | 'center' | 'right' | 'justify') {
  editor.chain().focus().setTextAlign(align).run()
}
function setColor(color: string, keepOpen = false) {
  if (!color) {
    editor.chain().focus().unsetColor().run()
  } else {
    editor.chain().focus().setColor(color).run()
  }
  if (!keepOpen) colorOpen.value = false
}
function clearColor() {
  editor.chain().focus().unsetColor().run()
  colorOpen.value = false
}
function openColorPopover() {
  colorOpen.value = !colorOpen.value
  bgOpen.value = false
  tableOpen.value = false
  linkOpen.value = false
}
function setBgColor(color: string, keepOpen = false) {
  if (!color) {
    editor.chain().focus().unsetHighlight().run()
  } else {
    editor.chain().focus().setHighlight({ color }).run()
  }
  if (!keepOpen) bgOpen.value = false
}
function clearBgColor() {
  editor.chain().focus().unsetHighlight().run()
  bgOpen.value = false
}

/** input[type=color] 只吃 #rrggbb */
function toHexColor(input: string, fallback = '#000000'): string {
  const raw = String(input || '').trim()
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw.toLowerCase()
  if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
    const r = raw[1]!
    const g = raw[2]!
    const b = raw[3]!
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase()
  }
  const rgb = raw.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i)
  if (rgb) {
    const hex = (n: string) => Number(n).toString(16).padStart(2, '0')
    return `#${hex(rgb[1]!)}${hex(rgb[2]!)}${hex(rgb[3]!)}`
  }
  return fallback
}
function onCustomTextColor(e: Event) {
  const el = e.target as HTMLInputElement
  setColor(el.value, true)
}
function onCustomBgColor(e: Event) {
  const el = e.target as HTMLInputElement
  setBgColor(el.value, true)
}
function openBgPopover() {
  bgOpen.value = !bgOpen.value
  colorOpen.value = false
  tableOpen.value = false
  linkOpen.value = false
}
function openTablePopover() {
  tableOpen.value = !tableOpen.value
  linkOpen.value = false
  colorOpen.value = false
  bgOpen.value = false
}

function confirmInsertTable() {
  const rows = Math.max(1, Math.min(20, Math.floor(Number(tableRows.value) || 3)))
  const cols = Math.max(1, Math.min(10, Math.floor(Number(tableCols.value) || 3)))
  tableRows.value = rows
  tableCols.value = cols
  editor
    .chain()
    .focus()
    .insertTable({ rows, cols, withHeaderRow: true })
    .run()
  tableOpen.value = false
}
function deleteTable() {
  editor.chain().focus().deleteTable().run()
}
function addColAfter() {
  editor.chain().focus().addColumnAfter().run()
}
function addRowAfter() {
  editor.chain().focus().addRowAfter().run()
}
function deleteCol() {
  editor.chain().focus().deleteColumn().run()
}
function deleteRow() {
  editor.chain().focus().deleteRow().run()
}
function undo() {
  editor.chain().focus().undo().run()
}
function redo() {
  editor.chain().focus().redo().run()
}
function clearFormat() {
  if (editor.isActive('table')) {
    removeHorizontalRulesInCell()
  }
  editor.chain().focus().unsetAllMarks().clearNodes().run()
}

function openLinkPopover() {
  const { from, to } = editor.state.selection
  const selected = editor.state.doc.textBetween(from, to, ' ')
  const attrs = editor.getAttributes('link')
  linkText.value = selected
  linkHref.value = String(attrs.href || '')
  linkUnderline.value = attrs.underline !== false
  // 选区本身已是 [text](url) 时拆开填入
  const md = selected.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
  if (md) {
    linkText.value = md[1] || ''
    linkHref.value = md[2] || ''
  }
  linkOpen.value = true
  tableOpen.value = false
  colorOpen.value = false
  bgOpen.value = false
}

/** 有选区文本时显示气泡；代码块 / 图片 / 打开链接弹层时隐藏 */
function shouldShowBubble({
  editor: ed,
  state,
  from,
  to,
}: {
  editor: Editor
  state: { selection: { empty: boolean } }
  from: number
  to: number
}) {
  if (linkOpen.value) return false
  if (!ed.isEditable) return false
  if (state.selection.empty || from === to) return false
  if (ed.isActive('codeBlock') || ed.isActive('image')) return false
  return true
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function applyLink() {
  const href = linkHref.value.trim()
  if (!href) {
    editor.chain().focus().extendMarkRange('link').unsetLink().run()
    linkOpen.value = false
    return
  }
  const text = linkText.value.trim() || href
  const underline = linkUnderline.value !== false
  const { empty } = editor.state.selection
  if (empty) {
    const cls = underline ? '' : ' class="sd-link--plain"'
    editor
      .chain()
      .focus()
      .insertContent(
        `<a href="${escapeHtml(href)}"${cls}>${escapeHtml(text)}</a>`,
      )
      .run()
  } else {
    editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href, underline })
      .run()
  }
  linkOpen.value = false
}

function pickImage() {
  if (!props.allowImage || imageBusy.value) return
  fileInput.value?.click()
}

/** 统一入口：工具栏 / 粘贴 / 拖拽 → adapters.upload（若依） */
async function insertImageFiles(files: File[]) {
  const list = filterImageFiles(files)
  if (!list.length || !props.allowImage) return
  imageBusy.value = true
  try {
    if (!adapters?.upload) {
      console.info(`[SdMarkdownEditor] ${missingAdapterHint('upload')}`)
    }
    for (const file of list) {
      const resolved = await resolveImageSrc(file, adapters?.upload)
      if (!resolved?.src) {
        console.warn('[SdMarkdownEditor] 图片未能落盘', file.name)
        continue
      }
      editor
        .chain()
        .focus()
        .setImage({ src: resolved.src, alt: resolved.alt })
        .run()
    }
  } finally {
    imageBusy.value = false
  }
}

async function onImagePicked(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  await insertImageFiles([file])
}

/** 粘贴进文档的 blob: 临时图 → 上传替换；禁止 blob 落盘 */
async function scrubTransientImages() {
  if (!editor || editor.isDestroyed) return
  const jobs: { pos: number; src: string; alt: string }[] = []
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name !== 'image') return
    const src = String(node.attrs.src || '')
    if (!src.startsWith('blob:')) return
    jobs.push({
      pos,
      src,
      alt: String(node.attrs.alt || 'image.png'),
    })
  })
  if (!jobs.length) return
  for (const job of jobs.slice().reverse()) {
    const next = await remirrorImageUrl(job.src, adapters?.upload, job.alt)
    if (!editor || editor.isDestroyed) return
    if (!next?.src) {
      // 无法转存则删掉无效 blob 节点，避免写进 schema
      const node = editor.state.doc.nodeAt(job.pos)
      if (node?.type.name === 'image') {
        editor
          .chain()
          .deleteRange({ from: job.pos, to: job.pos + node.nodeSize })
          .run()
      }
      continue
    }
    editor
      .chain()
      .setNodeSelection(job.pos)
      .updateAttributes('image', { src: next.src, alt: next.alt })
      .run()
  }
}
</script>

<template>
  <div class="sd-md-editor" :class="{ 'is-compact': compact }">
    <div class="sd-md-editor__toolbar" role="toolbar" aria-label="格式">
      <!-- 历史 / 清除 · 对齐常规富文本 -->
      <button type="button" class="sd-md-editor__btn sd-tip" aria-label="撤销" @mousedown.prevent @click="undo">
        <SdIcon name="undo" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">撤销</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" aria-label="重做" @mousedown.prevent @click="redo">
        <SdIcon name="redo" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">重做</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" aria-label="清除格式" @mousedown.prevent @click="clearFormat">
        <SdIcon name="removeFormatting" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">清除格式</span>
      </button>
      <span class="sd-md-editor__sep" />

      <!-- 文字样式 -->
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.bold }" aria-label="加粗" @mousedown.prevent @click="toggleBold">
        <SdIcon name="bold" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">加粗</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.italic }" aria-label="斜体" @mousedown.prevent @click="toggleItalic">
        <SdIcon name="italic" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">斜体</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.underline }" aria-label="下划线" @mousedown.prevent @click="toggleUnderline">
        <SdIcon name="underline" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">下划线</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.strike }" aria-label="删除线" @mousedown.prevent @click="toggleStrike">
        <SdIcon name="strikethrough" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">删除线</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.code }" aria-label="行内代码" @mousedown.prevent @click="toggleCode">
        <SdIcon name="inlineCode" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">行内代码</span>
      </button>
      <span class="sd-md-editor__sep" />

      <!-- 段落结构 -->
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.h1 }" aria-label="标题 1" @mousedown.prevent @click="toggleH(1)">
        <span class="sd-md-editor__h">H1</span>
        <span class="sd-tip__pop">标题 1</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.h2 }" aria-label="标题 2" @mousedown.prevent @click="toggleH(2)">
        <span class="sd-md-editor__h">H2</span>
        <span class="sd-tip__pop">标题 2</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.h3 }" aria-label="标题 3" @mousedown.prevent @click="toggleH(3)">
        <span class="sd-md-editor__h">H3</span>
        <span class="sd-tip__pop">标题 3</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.h4 }" aria-label="标题 4" @mousedown.prevent @click="toggleH(4)">
        <span class="sd-md-editor__h">H4</span>
        <span class="sd-tip__pop">标题 4</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.bullet }" aria-label="无序列表" @mousedown.prevent @click="toggleBullet">
        <SdIcon name="list" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">无序列表</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.ordered }" aria-label="有序列表" @mousedown.prevent @click="toggleOrdered">
        <SdIcon name="listOrdered" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">有序列表</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.task }" aria-label="任务列表" @mousedown.prevent @click="toggleTask">
        <SdIcon name="listTodo" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">任务列表</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.quote }" aria-label="引用" @mousedown.prevent @click="toggleQuote">
        <SdIcon name="quote" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">引用</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.codeBlock }" aria-label="代码块" @mousedown.prevent @click="toggleCodeBlock">
        <SdIcon name="codeBlock" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">代码块</span>
      </button>
      <span class="sd-md-editor__sep" />

      <!-- 插入 -->
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.link }" aria-label="插入链接" @mousedown.prevent @click="openLinkPopover">
        <SdIcon name="link" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">插入链接</span>
      </button>
      <button
        v-if="allowImage"
        type="button"
        class="sd-md-editor__btn sd-tip"
        aria-label="插入图片"
        :disabled="imageBusy"
        @mousedown.prevent
        @click="pickImage"
      >
        <SdIcon name="imageUpload" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">{{ imageBusy ? '上传中…' : '插入图片' }}</span>
      </button>
      <div class="sd-md-editor__table-wrap">
        <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.table || tableOpen }" aria-label="插入表格" @mousedown.prevent @click="openTablePopover">
          <SdIcon name="table" :size="16" :stroke-width="2" />
          <span class="sd-tip__pop">插入表格</span>
        </button>
        <div v-if="tableOpen" class="sd-md-editor__table-pop">
          <label class="sd-md-editor__table-field">
            行
            <input v-model.number="tableRows" class="sd-md-editor__table-input" type="number" min="1" max="20" />
          </label>
          <label class="sd-md-editor__table-field">
            列
            <input v-model.number="tableCols" class="sd-md-editor__table-input" type="number" min="1" max="10" />
          </label>
          <button type="button" class="sd-md-editor__link-ok" @mousedown.prevent @click="confirmInsertTable">
            插入
          </button>
        </div>
      </div>
      <button type="button" class="sd-md-editor__btn sd-tip" aria-label="分割线" @mousedown.prevent @click="insertHr">
        <SdIcon name="minusLine" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">分割线</span>
      </button>
      <template v-if="can.table">
        <button type="button" class="sd-md-editor__btn sd-tip" aria-label="右侧加列" @mousedown.prevent @click="addColAfter">
          <SdIcon name="tableColAdd" :size="16" :stroke-width="2" />
          <span class="sd-tip__pop">右侧加列</span>
        </button>
        <button type="button" class="sd-md-editor__btn sd-tip" aria-label="删除当前列" @mousedown.prevent @click="deleteCol">
          <SdIcon name="tableColDel" :size="16" :stroke-width="2" />
          <span class="sd-tip__pop">删除当前列</span>
        </button>
        <button type="button" class="sd-md-editor__btn sd-tip" aria-label="下方加行" @mousedown.prevent @click="addRowAfter">
          <SdIcon name="tableRowAdd" :size="16" :stroke-width="2" />
          <span class="sd-tip__pop">下方加行</span>
        </button>
        <button type="button" class="sd-md-editor__btn sd-tip" aria-label="删除当前行" @mousedown.prevent @click="deleteRow">
          <SdIcon name="tableRowDel" :size="16" :stroke-width="2" />
          <span class="sd-tip__pop">删除当前行</span>
        </button>
        <button type="button" class="sd-md-editor__btn sd-tip" aria-label="删除整个表格" @mousedown.prevent @click="deleteTable">
          <SdIcon name="trash" :size="16" :stroke-width="2" />
          <span class="sd-tip__pop">删除整个表格</span>
        </button>
      </template>
      <span class="sd-md-editor__sep" />

      <!-- 文字色 / 背景色 -->
      <div class="sd-md-editor__color-wrap">
        <button
          type="button"
          class="sd-md-editor__btn sd-tip"
          :class="{ 'is-on': !!can.color || colorOpen }"
          aria-label="文字颜色"
          @mousedown.prevent
          @click="openColorPopover"
        >
          <SdIcon name="textColor" :size="16" :stroke-width="2" />
          <span
            class="sd-md-editor__color-swatch"
            :style="{ background: can.color || 'var(--sd-color-fg, #1f1f1f)' }"
          />
          <span class="sd-tip__pop">文字颜色</span>
        </button>
        <div v-if="colorOpen" class="sd-md-editor__color-pop">
          <button
            v-for="c in colorPresets"
            :key="c.label"
            type="button"
            class="sd-md-editor__color-dot sd-tip"
            :style="{ background: c.swatch }"
            :aria-label="c.label"
            @mousedown.prevent
            @click="setColor(c.value)"
          >
            <span class="sd-tip__pop">{{ c.label }}</span>
          </button>
          <label class="sd-md-editor__color-custom" @mousedown.stop>
            <span>自定义</span>
            <input
              class="sd-md-editor__color-picker"
              type="color"
              :value="toHexColor(can.color || cssVar('--sd-color-fg', '#1f1f1f'))"
              aria-label="自定义文字颜色"
              @input="onCustomTextColor"
            />
          </label>
          <button type="button" class="sd-md-editor__color-clear" @mousedown.prevent @click="clearColor">
            清除
          </button>
        </div>
      </div>
      <div class="sd-md-editor__color-wrap">
        <button
          type="button"
          class="sd-md-editor__btn sd-tip"
          :class="{ 'is-on': can.highlight || bgOpen }"
          aria-label="文字背景色"
          @mousedown.prevent
          @click="openBgPopover"
        >
          <SdIcon name="highlighter" :size="16" :stroke-width="2" />
          <span
            class="sd-md-editor__color-swatch"
            :style="{
              background: can.highlightColor || 'transparent',
              boxShadow: can.highlightColor ? 'none' : 'inset 0 0 0 1px var(--sd-color-border, #dfdfdf)',
            }"
          />
          <span class="sd-tip__pop">文字背景色</span>
        </button>
        <div v-if="bgOpen" class="sd-md-editor__color-pop">
          <button
            v-for="c in bgColorPresets"
            :key="c.label"
            type="button"
            class="sd-md-editor__color-dot sd-tip"
            :class="{ 'is-none': !c.value }"
            :style="{ background: c.swatch }"
            :aria-label="c.label"
            @mousedown.prevent
            @click="setBgColor(c.value)"
          >
            <span class="sd-tip__pop">{{ c.label }}</span>
          </button>
          <label class="sd-md-editor__color-custom" @mousedown.stop>
            <span>自定义</span>
            <input
              class="sd-md-editor__color-picker"
              type="color"
              :value="toHexColor(can.highlightColor || '#ffd600')"
              aria-label="自定义背景颜色"
              @input="onCustomBgColor"
            />
          </label>
          <button type="button" class="sd-md-editor__color-clear" @mousedown.prevent @click="clearBgColor">
            清除
          </button>
        </div>
      </div>
      <span class="sd-md-editor__sep" />

      <!-- 对齐 -->
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.alignLeft }" aria-label="左对齐" @mousedown.prevent @click="setAlign('left')">
        <SdIcon name="alignLeft" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">左对齐</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.alignCenter }" aria-label="居中" @mousedown.prevent @click="setAlign('center')">
        <SdIcon name="alignCenter" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">居中对齐</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.alignRight }" aria-label="右对齐" @mousedown.prevent @click="setAlign('right')">
        <SdIcon name="alignRight" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">右对齐</span>
      </button>
      <button type="button" class="sd-md-editor__btn sd-tip" :class="{ 'is-on': can.alignJustify }" aria-label="两端对齐" @mousedown.prevent @click="setAlign('justify')">
        <SdIcon name="alignJustify" :size="16" :stroke-width="2" />
        <span class="sd-tip__pop">两端对齐</span>
      </button>

      <input
        ref="fileInput"
        type="file"
        class="sd-md-editor__file"
        accept="image/*"
        @change="onImagePicked"
      />
    </div>

    <div v-if="linkOpen" class="sd-md-editor__link-pop">
      <input
        v-model="linkText"
        class="sd-md-editor__link-input"
        type="text"
        placeholder="链接文字"
      />
      <input
        v-model="linkHref"
        class="sd-md-editor__link-input"
        type="url"
        placeholder="https://"
      />
      <label class="sd-md-editor__link-opt">
        <input v-model="linkUnderline" type="checkbox" />
        显示下划线
      </label>
      <div class="sd-md-editor__link-actions">
        <button type="button" class="sd-md-editor__link-ok" @click="applyLink">
          确定
        </button>
        <button
          type="button"
          class="sd-md-editor__link-cancel"
          @click="linkOpen = false"
        >
          取消
        </button>
      </div>
    </div>

    <div
      ref="bubbleEl"
      class="sd-md-editor__bubble"
      role="toolbar"
      aria-label="选区格式"
    >
      <button
        type="button"
        class="sd-md-editor__btn sd-tip"
        :class="{ 'is-on': can.bold }"
        aria-label="加粗"
        @mousedown.prevent
        @click="toggleBold"
      >
        <SdIcon name="bold" :size="15" :stroke-width="2.25" />
        <span class="sd-tip__pop">加粗</span>
      </button>
      <button
        type="button"
        class="sd-md-editor__btn sd-tip"
        :class="{ 'is-on': can.italic }"
        aria-label="斜体"
        @mousedown.prevent
        @click="toggleItalic"
      >
        <SdIcon name="italic" :size="15" :stroke-width="2.25" />
        <span class="sd-tip__pop">斜体</span>
      </button>
      <button
        type="button"
        class="sd-md-editor__btn sd-tip"
        :class="{ 'is-on': can.underline }"
        aria-label="下划线"
        @mousedown.prevent
        @click="toggleUnderline"
      >
        <SdIcon name="underline" :size="15" :stroke-width="2.25" />
        <span class="sd-tip__pop">下划线</span>
      </button>
      <button
        type="button"
        class="sd-md-editor__btn sd-tip"
        :class="{ 'is-on': can.strike }"
        aria-label="删除线"
        @mousedown.prevent
        @click="toggleStrike"
      >
        <SdIcon name="strikethrough" :size="15" :stroke-width="2.25" />
        <span class="sd-tip__pop">删除线</span>
      </button>
      <span class="sd-md-editor__sep" />
      <button
        type="button"
        class="sd-md-editor__btn sd-tip"
        :class="{ 'is-on': can.link }"
        aria-label="链接"
        @mousedown.prevent
        @click="openLinkPopover"
      >
        <SdIcon name="link" :size="15" :stroke-width="2.25" />
        <span class="sd-tip__pop">链接</span>
      </button>
    </div>

    <EditorContent
      :editor="editor"
      class="sd-md-editor__body"
      :style="{ minHeight: `${minHeight}px` }"
    />
  </div>
</template>

<style>
.sd-md-editor {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-height: 0;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: var(--sd-radius-xs, 6px);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f1f1f);
  color-scheme: inherit;
  overflow: hidden;
}
.sd-md-editor__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 6px 8px;
  border-bottom: 1px solid var(--sd-color-divider, #eff0f1);
  /* 与编辑区拉开层级：工具栏用 elevated chrome，正文用 bg */
  background: var(--sd-color-chrome, var(--sd-color-surface, #f7f8fa));
}
.sd-md-editor__btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 30px;
  height: 30px;
  padding: 0 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--sd-color-icon, #1f1f1f);
  font: 600 12px/1 var(--sd-font-family);
  cursor: pointer;
}
.sd-md-editor__btn .sd-icon {
  color: inherit;
  opacity: 0.92;
}
.sd-md-editor__btn:hover .sd-icon,
.sd-md-editor__btn.is-on .sd-icon {
  opacity: 1;
}
.sd-md-editor__btn:hover {
  background: var(--sd-color-hover, #f2f3f5);
}
.sd-md-editor__btn.is-on {
  color: var(--sd-color-primary, #107fff);
  background: var(--sd-color-primary-soft, #f3f7ff);
}
.sd-md-editor__btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.sd-md-editor__h {
  font: 700 11px/1 var(--sd-font-family);
  letter-spacing: -0.02em;
}
/* 工具栏提示向下弹出，避免被编辑器 overflow:hidden 裁切 */
.sd-md-editor__toolbar .sd-tip__pop {
  bottom: auto;
  top: calc(100% + 8px);
}
.sd-md-editor__toolbar .sd-tip__pop::after {
  top: auto;
  bottom: 100%;
  border-top-color: transparent;
  border-bottom-color: var(--sd-color-tooltip, rgba(48, 49, 51, 0.92));
}
.sd-md-editor__sep {
  width: 1px;
  height: 16px;
  margin: 0 4px;
  background: var(--sd-color-divider, #eff0f1);
}
.sd-md-editor__bubble {
  /* 插件挂载前先藏起来，避免在编辑器内闪成一条工具条 */
  visibility: hidden;
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: 8px;
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
  color: var(--sd-color-fg, #1f1f1f);
  box-shadow: var(--sd-shadow-pop, 0 6px 18px rgba(0, 0, 0, 0.14));
  z-index: 40;
}
.sd-md-editor__bubble .sd-md-editor__btn {
  min-width: 28px;
  height: 28px;
}
.sd-md-editor__bubble .sd-tip__pop {
  z-index: 41;
}
.sd-md-editor__file {
  display: none;
}
.sd-md-editor__color-wrap {
  position: relative;
}
.sd-md-editor__color-swatch {
  position: absolute;
  left: 50%;
  bottom: 4px;
  width: 12px;
  height: 3px;
  margin: 0;
  border-radius: 1px;
  transform: translateX(-50%);
  pointer-events: none;
}
.sd-md-editor__color-pop {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  width: 148px;
  padding: 8px;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: 6px;
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
  color: var(--sd-color-fg, #1f1f1f);
  box-shadow: var(--sd-shadow-pop, 0 4px 12px rgba(0, 0, 0, 0.12));
}
.sd-md-editor__color-dot {
  position: relative;
  box-sizing: border-box;
  width: 18px;
  height: 18px;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: 50%;
  cursor: pointer;
}
.sd-md-editor__color-dot.is-none {
  background:
    linear-gradient(
      to top right,
      transparent calc(50% - 0.5px),
      var(--sd-color-danger, #ff5f5f) calc(50% - 0.5px),
      var(--sd-color-danger, #ff5f5f) calc(50% + 0.5px),
      transparent calc(50% + 0.5px)
    ),
    #fff !important;
}
.sd-md-editor__color-custom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  margin-top: 2px;
  padding: 2px 0;
  color: var(--sd-color-muted, #8f959e);
  font: 12px var(--sd-font-family);
  cursor: pointer;
}
.sd-md-editor__color-picker {
  box-sizing: border-box;
  width: 28px;
  height: 22px;
  padding: 0;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
}
.sd-md-editor__color-picker::-webkit-color-swatch-wrapper {
  padding: 1px;
}
.sd-md-editor__color-picker::-webkit-color-swatch {
  border: 0;
  border-radius: 2px;
}
.sd-md-editor__color-clear {
  width: 100%;
  height: 24px;
  border: 0;
  border-radius: 4px;
  background: var(--sd-color-surface, #f7f8fa);
  color: var(--sd-color-muted, #8f959e);
  font: 12px var(--sd-font-family);
  cursor: pointer;
}
.sd-md-editor__link-pop {
  display: grid;
  gap: 6px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--sd-color-divider, #eff0f1);
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
}
.sd-md-editor__link-input {
  box-sizing: border-box;
  width: 100%;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f1f1f);
  font: 13px var(--sd-font-family);
}
.sd-md-editor__link-input::placeholder {
  color: var(--sd-color-placeholder, #bfbfbf);
}
.sd-md-editor__link-opt {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 2px 0 0;
  color: var(--sd-color-fg, #1f1f1f);
  font: 400 12px/1.4 var(--sd-font-family);
  cursor: pointer;
  user-select: none;
}
.sd-md-editor__link-opt input {
  margin: 0;
  accent-color: var(--sd-color-primary, #107fff);
}
.sd-md-editor__link-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
.sd-md-editor__link-ok,
.sd-md-editor__link-cancel {
  height: 28px;
  padding: 0 12px;
  border-radius: 4px;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f1f1f);
  font: 12px var(--sd-font-family);
  cursor: pointer;
}
.sd-md-editor__link-ok {
  border-color: var(--sd-color-primary, #107fff);
  background: var(--sd-color-primary, #107fff);
  color: var(--sd-color-primary-fg, #fff);
}
.sd-md-editor__body {
  flex: 1;
  min-height: 120px;
  overflow: auto;
  background: var(--sd-color-bg, #fff);
}
.sd-md-editor.is-compact .sd-md-editor__body {
  min-height: 96px;
  max-height: 180px;
}
.sd-md-editor__prose {
  box-sizing: border-box;
  min-height: 120px;
  padding: 12px 14px;
  outline: none;
  color: var(--sd-color-fg, #1f1f1f);
  caret-color: var(--sd-color-fg, #1f1f1f);
  font: 14px/1.6 var(--sd-font-family);
}
.sd-md-editor__prose ::selection {
  background: var(--sd-color-primary-soft, #f3f7ff);
  color: var(--sd-color-fg, #1f1f1f);
}
.sd-md-editor.is-compact .sd-md-editor__prose {
  min-height: 96px;
  padding: 8px 10px;
  font-size: 13px;
}
.sd-md-editor__prose p {
  margin: 0 0 0.6em;
}
.sd-md-editor__prose h1,
.sd-md-editor__prose h2,
.sd-md-editor__prose h3,
.sd-md-editor__prose h4 {
  margin: 0.8em 0 0.4em;
  color: var(--sd-color-fg, #1f1f1f);
  font-weight: 600;
  line-height: 1.3;
}
.sd-md-editor__prose h1 {
  font-size: 1.5em;
}
.sd-md-editor__prose h2 {
  font-size: 1.3em;
}
.sd-md-editor__prose h3 {
  font-size: 1.15em;
}
.sd-md-editor__prose h4 {
  font-size: 1.05em;
}
/* 覆盖全局 list-style:none，否则有序/无序列表「看不见」 */
.sd-md-editor__prose ul {
  margin: 0 0 0.6em;
  padding-left: 1.6em;
  list-style-type: disc !important;
  list-style-position: outside;
}
.sd-md-editor__prose ol {
  margin: 0 0 0.6em;
  padding-left: 1.6em;
  list-style-type: decimal !important;
  list-style-position: outside;
}
.sd-md-editor__prose li {
  display: list-item;
}
.sd-md-editor__prose li > p {
  margin: 0;
}
.sd-md-editor__prose ul[data-type='taskList'] {
  list-style: none !important;
  padding-left: 0.2em;
}
.sd-md-editor__prose ul[data-type='taskList'] li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}
.sd-md-editor__prose ul[data-type='taskList'] li > label {
  margin-top: 0.25em;
}
.sd-md-editor__table-wrap {
  position: relative;
  display: inline-flex;
}
.sd-md-editor__table-pop {
  position: absolute;
  z-index: 20;
  top: 100%;
  left: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  padding: 8px 10px;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: 4px;
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  white-space: nowrap;
}
.sd-md-editor__table-field {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}
.sd-md-editor__table-input {
  box-sizing: border-box;
  width: 52px;
  height: 28px;
  padding: 0 6px;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f1f1f);
  font: inherit;
}
.sd-md-editor__prose blockquote {
  margin: 0 0 0.6em;
  padding: 4px 0 4px 12px;
  border-left: 3px solid var(--sd-color-border, #dfdfdf);
  color: var(--sd-color-muted, #8f959e);
}
.sd-md-editor__prose hr {
  margin: 12px 0;
  border: 0;
  border-top: 1px solid var(--sd-color-divider, #eff0f1);
}
.sd-md-editor__prose a {
  color: var(--sd-color-primary, #107fff);
  text-decoration: underline;
}
.sd-md-editor__prose a.sd-link--plain {
  text-decoration: none;
}
.sd-md-editor__prose img,
.sd-md-editor__prose .sd-md-img img {
  max-width: 100%;
  border-radius: 4px;
}
.sd-md-editor__prose .sd-md-img {
  position: relative;
  display: inline-block;
  max-width: 100%;
  line-height: 0;
  vertical-align: middle;
}
.sd-md-editor__prose .sd-md-img.is-selected img {
  outline: 2px solid var(--sd-color-primary, #107fff);
  outline-offset: 1px;
}
.sd-md-editor__prose .sd-md-img.is-broken img {
  opacity: 0.35;
  filter: grayscale(0.4);
  min-width: 120px;
  min-height: 72px;
  background: var(--sd-color-surface, #f7f8fa);
}
.sd-md-editor__prose .sd-md-img__bar {
  position: absolute;
  inset: auto 8px 8px 8px;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 6px;
  background: rgba(31, 31, 31, 0.82);
  color: #fff;
  line-height: 1.3;
  pointer-events: auto;
}
.sd-md-editor__prose .sd-md-img__tip {
  font: 400 12px/1.3 var(--sd-font-family);
}
.sd-md-editor__prose .sd-md-img__action {
  margin: 0;
  padding: 2px 8px;
  border: 0;
  border-radius: 4px;
  background: var(--sd-color-primary, #107fff);
  color: #fff;
  font: 500 12px/1.4 var(--sd-font-family);
  cursor: pointer;
}
.sd-md-editor__prose .sd-md-img__action:disabled {
  opacity: 0.65;
  cursor: wait;
}
.sd-md-editor__prose code {
  padding: 1px 4px;
  border-radius: 3px;
  background: var(--sd-color-surface, #f7f8fa);
  color: var(--sd-color-fg, #1f1f1f);
  font-family: var(--sd-font-family-code, monospace);
  font-size: 0.92em;
}
.sd-md-editor__prose pre {
  margin: 0 0 0.6em;
  padding: 10px 12px;
  overflow: auto;
  border: 1px solid var(--sd-color-divider, #eff0f1);
  border-radius: 4px;
  background: var(--sd-color-surface, #f7f8fa);
  color: var(--sd-color-fg, #1f1f1f);
}
.sd-md-editor__prose pre code {
  padding: 0;
  background: transparent;
}
.sd-md-editor__prose mark {
  border-radius: 2px;
  background: var(--sd-color-highlight, #fff3bf);
  color: inherit;
  padding: 0 2px;
}
.sd-md-editor__prose .tableWrapper {
  margin: 0 0 0.6em;
  overflow-x: auto;
}
/* separate 才能让列宽手柄上下粗细一致（collapse 会叠边导致粗细不匀） */
.sd-md-editor__prose table {
  width: 100%;
  margin: 0;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
}
.sd-md-editor__prose th,
.sd-md-editor__prose td {
  position: relative;
  box-sizing: border-box;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  padding: 6px 8px;
  vertical-align: top;
  color: var(--sd-color-fg, #1f1f1f);
  min-width: 48px;
}
/* 合并相邻边框，视觉仍像一张表 */
.sd-md-editor__prose th + th,
.sd-md-editor__prose td + td,
.sd-md-editor__prose th + td,
.sd-md-editor__prose td + th {
  border-left-width: 0;
}
.sd-md-editor__prose tr + tr > th,
.sd-md-editor__prose tr + tr > td {
  border-top-width: 0;
}
.sd-md-editor__prose th {
  background: var(--sd-color-surface, #f7f8fa);
  font-weight: 600;
}
/* 列宽拖拽手柄：细线贴右边框，上下等高 */
.sd-md-editor__prose .column-resize-handle {
  position: absolute;
  right: -1px;
  top: 0;
  bottom: 0;
  z-index: 1;
  width: 2px;
  background: var(--sd-color-primary, #107fff);
  pointer-events: none;
}
.sd-md-editor .resize-cursor {
  cursor: ew-resize;
  cursor: col-resize;
}
.sd-md-editor__prose p.is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  float: left;
  height: 0;
  color: var(--sd-color-placeholder, #bfbfbf);
  pointer-events: none;
}
</style>
