<script setup lang="ts">
/**
 * Markdown 所见即所得编辑器（测试期全功能开启）
 * - 对外 v-model 为 Markdown 字符串（含必要 HTML 片段）
 * - 变更即时 emit，便于属性面板实时落盘
 * - 测完后按裁决关闭不需要的工具栏项
 */
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { Editor, EditorContent } from '@tiptap/vue-3'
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
import { fieldAdaptersKey } from '../fieldAdapters'
import { renderMarkdown } from '../markdown/renderMarkdown'
import { htmlToMarkdown } from '../markdown/htmlToMarkdown'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    placeholder?: string
    compact?: boolean
  }>(),
  {
    modelValue: '',
    placeholder: '输入说明内容…',
    compact: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const adapters = inject(fieldAdaptersKey, null)
const fileInput = ref<HTMLInputElement | null>(null)
const linkOpen = ref(false)
const linkText = ref('')
const linkHref = ref('')
const colorOpen = ref(false)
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

let applyingExternal = false

const editor = new Editor({
  extensions: [
    StarterKit.configure({
      heading: { levels: [1, 2, 3, 4] },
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
    Table.configure({ resizable: false }),
    TableRow,
    TableHeader,
    TableCell,
    Link.configure({
      openOnClick: false,
      HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
    }),
    Image.configure({ allowBase64: true }),
    Placeholder.configure({ placeholder: props.placeholder }),
  ],
  content: renderMarkdown(props.modelValue || ''),
  editorProps: {
    attributes: {
      class: 'sd-md-editor__prose',
    },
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

onBeforeUnmount(() => {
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
  editor.chain().focus().setHorizontalRule().run()
}
function setAlign(align: 'left' | 'center' | 'right' | 'justify') {
  editor.chain().focus().setTextAlign(align).run()
}
function setColor(color: string) {
  if (!color) {
    editor.chain().focus().unsetColor().run()
  } else {
    editor.chain().focus().setColor(color).run()
  }
  colorOpen.value = false
}
function clearColor() {
  editor.chain().focus().unsetColor().run()
  colorOpen.value = false
}
function toggleHighlight() {
  const color = cssVar('--sd-color-highlight', '#fff3bf')
  editor.chain().focus().toggleHighlight({ color }).run()
}
function insertTable() {
  editor
    .chain()
    .focus()
    .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
    .run()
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
function undo() {
  editor.chain().focus().undo().run()
}
function redo() {
  editor.chain().focus().redo().run()
}
function clearFormat() {
  editor.chain().focus().unsetAllMarks().clearNodes().run()
}

function openLinkPopover() {
  const { from, to } = editor.state.selection
  const selected = editor.state.doc.textBetween(from, to, ' ')
  linkText.value = selected
  linkHref.value = String(editor.getAttributes('link').href || '')
  linkOpen.value = true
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
  const { empty } = editor.state.selection
  if (empty) {
    editor
      .chain()
      .focus()
      .insertContent(`<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`)
      .run()
  } else {
    editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
  }
  linkOpen.value = false
}

function pickImage() {
  fileInput.value?.click()
}

async function onImagePicked(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  let url = ''
  const uploadFn = adapters?.upload
  if (uploadFn) {
    try {
      const res = await uploadFn(file)
      url = res?.url || ''
    } catch (err) {
      console.warn('[SdMarkdownEditor] 上传失败，回退本地预览', err)
    }
  }
  if (!url) {
    url = URL.createObjectURL(file)
  }
  editor.chain().focus().setImage({ src: url, alt: file.name }).run()
}
</script>

<template>
  <div class="sd-md-editor" :class="{ 'is-compact': compact }">
    <div class="sd-md-editor__toolbar" role="toolbar" aria-label="格式">
      <button
        type="button"
        class="sd-md-editor__btn"
        title="撤销"
        @mousedown.prevent
        @click="undo"
      >
        ↶
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        title="重做"
        @mousedown.prevent
        @click="redo"
      >
        ↷
      </button>
      <span class="sd-md-editor__sep" />

      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.bold }"
        title="加粗"
        @mousedown.prevent
        @click="toggleBold"
      >
        <b>B</b>
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.italic }"
        title="斜体"
        @mousedown.prevent
        @click="toggleItalic"
      >
        <i>I</i>
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.underline }"
        title="下划线"
        @mousedown.prevent
        @click="toggleUnderline"
      >
        <u>U</u>
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.strike }"
        title="删除线"
        @mousedown.prevent
        @click="toggleStrike"
      >
        <s>S</s>
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.code }"
        title="行内代码"
        @mousedown.prevent
        @click="toggleCode"
      >
        &lt;/&gt;
      </button>
      <span class="sd-md-editor__sep" />

      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.h1 }"
        title="标题 1"
        @mousedown.prevent
        @click="toggleH(1)"
      >
        H1
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.h2 }"
        title="标题 2"
        @mousedown.prevent
        @click="toggleH(2)"
      >
        H2
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.h3 }"
        title="标题 3"
        @mousedown.prevent
        @click="toggleH(3)"
      >
        H3
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.h4 }"
        title="标题 4"
        @mousedown.prevent
        @click="toggleH(4)"
      >
        H4
      </button>
      <span class="sd-md-editor__sep" />

      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.alignLeft }"
        title="左对齐"
        @mousedown.prevent
        @click="setAlign('left')"
      >
        左
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.alignCenter }"
        title="居中"
        @mousedown.prevent
        @click="setAlign('center')"
      >
        中
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.alignRight }"
        title="右对齐"
        @mousedown.prevent
        @click="setAlign('right')"
      >
        右
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.alignJustify }"
        title="两端对齐"
        @mousedown.prevent
        @click="setAlign('justify')"
      >
        齐
      </button>
      <span class="sd-md-editor__sep" />

      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.bullet }"
        title="无序列表"
        @mousedown.prevent
        @click="toggleBullet"
      >
        •≡
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.ordered }"
        title="有序列表"
        @mousedown.prevent
        @click="toggleOrdered"
      >
        1.
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.task }"
        title="任务列表"
        @mousedown.prevent
        @click="toggleTask"
      >
        ☑
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.quote }"
        title="引用"
        @mousedown.prevent
        @click="toggleQuote"
      >
        “
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.codeBlock }"
        title="代码块"
        @mousedown.prevent
        @click="toggleCodeBlock"
      >
        { }
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        title="分割线"
        @mousedown.prevent
        @click="insertHr"
      >
        ―
      </button>
      <span class="sd-md-editor__sep" />

      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.link }"
        title="插入链接"
        @mousedown.prevent
        @click="openLinkPopover"
      >
        <SdIcon name="link" :size="14" />
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        title="插入图片"
        @mousedown.prevent
        @click="pickImage"
      >
        <SdIcon name="imageUpload" :size="14" />
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.table }"
        title="插入表格"
        @mousedown.prevent
        @click="insertTable"
      >
        ⊞
      </button>
      <button
        v-if="can.table"
        type="button"
        class="sd-md-editor__btn"
        title="右侧加列"
        @mousedown.prevent
        @click="addColAfter"
      >
        +列
      </button>
      <button
        v-if="can.table"
        type="button"
        class="sd-md-editor__btn"
        title="下方加行"
        @mousedown.prevent
        @click="addRowAfter"
      >
        +行
      </button>
      <button
        v-if="can.table"
        type="button"
        class="sd-md-editor__btn"
        title="删除表格"
        @mousedown.prevent
        @click="deleteTable"
      >
        ⊟
      </button>
      <span class="sd-md-editor__sep" />

      <div class="sd-md-editor__color-wrap">
        <button
          type="button"
          class="sd-md-editor__btn"
          title="文字颜色"
          @mousedown.prevent
          @click="colorOpen = !colorOpen"
        >
          <span
            class="sd-md-editor__color-swatch"
            :style="{ background: can.color || 'var(--sd-color-fg, #1f1f1f)' }"
          />
          A
        </button>
        <div v-if="colorOpen" class="sd-md-editor__color-pop">
          <button
            v-for="c in colorPresets"
            :key="c.label"
            type="button"
            class="sd-md-editor__color-dot"
            :style="{ background: c.swatch }"
            :title="c.label"
            @mousedown.prevent
            @click="setColor(c.value)"
          />
          <button
            type="button"
            class="sd-md-editor__color-clear"
            @mousedown.prevent
            @click="clearColor"
          >
            清除
          </button>
        </div>
      </div>
      <button
        type="button"
        class="sd-md-editor__btn"
        :class="{ 'is-on': can.highlight }"
        title="高亮"
        @mousedown.prevent
        @click="toggleHighlight"
      >
        高亮
      </button>
      <button
        type="button"
        class="sd-md-editor__btn"
        title="清除格式"
        @mousedown.prevent
        @click="clearFormat"
      >
        清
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

    <EditorContent :editor="editor" class="sd-md-editor__body" />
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 6px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--sd-color-icon, #1f1f1f);
  font: 600 12px/1 var(--sd-font-family);
  cursor: pointer;
}
.sd-md-editor__btn:hover {
  background: var(--sd-color-hover, #f2f3f5);
}
.sd-md-editor__btn.is-on {
  color: var(--sd-color-primary, #107fff);
  background: var(--sd-color-primary-soft, #f3f7ff);
}
.sd-md-editor__sep {
  width: 1px;
  height: 16px;
  margin: 0 4px;
  background: var(--sd-color-divider, #eff0f1);
}
.sd-md-editor__file {
  display: none;
}
.sd-md-editor__color-wrap {
  position: relative;
}
.sd-md-editor__color-swatch {
  display: inline-block;
  width: 10px;
  height: 3px;
  margin-right: 2px;
  border-radius: 1px;
  vertical-align: middle;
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
  width: 18px;
  height: 18px;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: 50%;
  cursor: pointer;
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
.sd-md-editor__prose ul,
.sd-md-editor__prose ol {
  margin: 0 0 0.6em;
  padding-left: 1.4em;
}
.sd-md-editor__prose ul[data-type='taskList'] {
  list-style: none;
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
.sd-md-editor__prose img {
  max-width: 100%;
  border-radius: 4px;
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
.sd-md-editor__prose table {
  width: 100%;
  margin: 0 0 0.6em;
  border-collapse: collapse;
  table-layout: fixed;
}
.sd-md-editor__prose th,
.sd-md-editor__prose td {
  border: 1px solid var(--sd-color-border, #dfdfdf);
  padding: 6px 8px;
  vertical-align: top;
  color: var(--sd-color-fg, #1f1f1f);
}
.sd-md-editor__prose th {
  background: var(--sd-color-surface, #f7f8fa);
  font-weight: 600;
}
.sd-md-editor__prose p.is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  float: left;
  height: 0;
  color: var(--sd-color-placeholder, #bfbfbf);
  pointer-events: none;
}
</style>
