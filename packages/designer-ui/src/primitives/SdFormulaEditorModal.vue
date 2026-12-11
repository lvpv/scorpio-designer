<script setup lang="ts">
/**
 * 公式编辑器弹层 · 一比一复刻氚云
 * - 左：accordion（当前表单 / 组织机构 / 角色）整体一体
 * - 中：可键入 + atomic 分色 chip + 联想 + 校验信息
 * - 右：函数列表 accordion（fx 开合）
 * 存盘 {code}/{org:id}/{role:id}；界面 label chip
 * 实录：docs/02-phase1/13-氚云公式编辑器实录.md
 */
import { computed, nextTick, ref, watch } from 'vue'
import {
  FORMULA_FN_CATEGORIES,
  FORMULA_FUNCTIONS,
  FORMULA_TOKEN_COLORS,
  buildFieldCatalog,
  displayToFormula,
  formulaEditorCopy,
  formulaToDisplay,
  matchFormulaHints,
  resolveFormulaTokenKind,
  fieldTypeToFormulaResultType,
  validateFormulaDesign,
  type FormulaCatalog,
  type FormulaEditorMode,
  type FormulaFieldRef,
  type FormulaFn,
  type FormulaHintItem,
  type FormulaHintOptions,
  type FormulaResultType,
  type FormulaTokenKind,
} from '@scorpio/designer-core'
import SdIcon from '../icons/SdIcon.vue'
import { iconForFormulaField } from '../icons/registry'
import SdButton from './SdButton.vue'
import type { FormulaOrgItem } from './formulaOrgTypes'

export type { FormulaOrgItem } from './formulaOrgTypes'

export type FormulaTreeField = {
  code: string
  label?: string
  fieldType?: string
  children?: Array<{ code: string; label?: string; fieldType?: string }>
}

const props = withDefaults(
  defineProps<{
    open: boolean
    modelValue?: string
    mode?: FormulaEditorMode
    fields?: FormulaTreeField[]
    fieldLabel?: string
    /** 组织树（可嵌套）；扁平列表仍兼容 */
    orgItems?: FormulaOrgItem[]
    roleItems?: Array<{ id: string; name: string }>
    /**
     * 字段联想匹配通道（宿主可配）
     * - label：仅中文名（默认，避免英文敲 code 带出中文字段）
     * - code：仅编码
     * - both：名+编码
     */
    fieldHintMatch?: FormulaHintOptions['fieldMatch']
    /**
     * 赋值目标期望结果类型（text/number/date/bool）或控件 fieldType。
     * 氚云：仅计算公式写入控件时校验 resultType；隐藏条件不传 / 不比对。
     */
    targetResultType?: FormulaResultType | string
  }>(),
  {
    modelValue: '',
    mode: 'expression',
    fields: () => [],
    fieldLabel: '',
    orgItems: () => [],
    roleItems: () => [],
    fieldHintMatch: 'label',
    targetResultType: '',
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  'update:modelValue': [value: string]
  confirm: [formula: string]
}>()

type LeftSection = 'form' | 'org' | 'role'

const leftOpen = ref<Record<LeftSection, boolean>>({
  form: true,
  org: false,
  role: false,
})
const formSearch = ref('')
const orgSearch = ref('')
const roleSearch = ref('')
const showFuncPane = ref(true)
const funcSearch = ref('')
const fxOpen = ref<Record<string, boolean>>({
  logic: true,
  date: false,
  math: false,
  other: false,
  text: false,
})
const editorRef = ref<HTMLElement | null>(null)
const themeAttr = ref<'light' | 'dark'>('light')
const activeFn = ref<FormulaFn | null>(null)
const expandedSubs = ref<Record<string, boolean>>({})
/** 组织树展开：id → open（搜索时全开过滤子树） */
const expandedOrgs = ref<Record<string, boolean>>({})
const validateMsg = ref('')
const hints = ref<FormulaHintItem[]>([])
const hintIndex = ref(0)
const hintPos = ref({ top: 0, left: 0 })
const suppressHint = ref(false)
const composing = ref(false)
const fullscreen = ref(false)

function orgKindOf(o: FormulaOrgItem): 'user' | 'dept' {
  if (o.kind === 'user' || o.kind === 'dept') return o.kind
  return o.children?.length ? 'dept' : 'user'
}

function flattenOrgItems(
  nodes: FormulaOrgItem[] | undefined,
  out: FormulaOrgItem[] = [],
): FormulaOrgItem[] {
  for (const n of nodes || []) {
    out.push(n)
    if (n.children?.length) flattenOrgItems(n.children, out)
  }
  return out
}

function filterOrgTree(nodes: FormulaOrgItem[], qRaw: string): FormulaOrgItem[] {
  const q = qRaw.trim().toLowerCase()
  if (!q) return nodes
  const out: FormulaOrgItem[] = []
  for (const n of nodes) {
    const selfHit =
      n.name.toLowerCase().includes(q) || n.id.toLowerCase().includes(q)
    const kids = n.children?.length ? filterOrgTree(n.children, q) : []
    if (selfHit || kids.length) {
      out.push({
        ...n,
        children: selfHit && n.children?.length ? n.children : kids,
      })
    }
  }
  return out
}

type OrgRow = {
  id: string
  name: string
  kind: 'user' | 'dept'
  depth: number
  hasChildren: boolean
}

function walkOrgRows(
  nodes: FormulaOrgItem[],
  depth: number,
  expandAll: boolean,
  rows: OrgRow[] = [],
): OrgRow[] {
  for (const n of nodes) {
    const hasChildren = !!(n.children && n.children.length)
    rows.push({
      id: n.id,
      name: n.name,
      kind: orgKindOf(n),
      depth,
      hasChildren,
    })
    const open = expandAll || !!expandedOrgs.value[n.id]
    if (hasChildren && open) {
      walkOrgRows(n.children!, depth + 1, expandAll, rows)
    }
  }
  return rows
}

function toggleOrgExpand(id: string, ev?: Event) {
  ev?.stopPropagation()
  expandedOrgs.value = {
    ...expandedOrgs.value,
    [id]: !expandedOrgs.value[id],
  }
}

function fieldIcon(code?: string, fieldType?: string) {
  return iconForFormulaField(code, fieldType)
}

function toggleFullscreen() {
  fullscreen.value = !fullscreen.value
}

const copy = computed(() => formulaEditorCopy(props.mode))

const flatBusiness = computed(() => {
  const out: FormulaFieldRef[] = []
  for (const f of props.fields || []) {
    const label = String(f.label || f.code)
    if (f.children?.length) {
      out.push({
        code: f.code,
        label,
        group: 'business',
        fieldType: f.fieldType || 'subTable',
        tokenKind: resolveFormulaTokenKind({
          fieldType: f.fieldType || 'subTable',
          group: 'business',
        }),
      })
      for (const c of f.children) {
        const colLabel = String(c.label || c.code)
        out.push({
          code: `${f.code}.${c.code}`,
          label: `${label}.${colLabel}`,
          group: 'business',
          fieldType: c.fieldType,
          tokenKind: resolveFormulaTokenKind({
            fieldType: c.fieldType,
            group: 'business',
          }),
        })
      }
    } else {
      out.push({
        code: f.code,
        label,
        group: 'business',
        fieldType: f.fieldType,
        tokenKind: resolveFormulaTokenKind({
          fieldType: f.fieldType,
          group: 'business',
        }),
      })
    }
  }
  return out
})

const orgRoleExtras = computed(() => {
  const out: FormulaFieldRef[] = []
  for (const o of flattenOrgItems(props.orgItems)) {
    const fieldType = orgKindOf(o) === 'dept' ? 'dept' : 'user'
    out.push({
      code: `org:${o.id}`,
      label: o.name,
      group: 'org',
      fieldType,
      tokenKind: resolveFormulaTokenKind({
        fieldType,
        group: 'org',
      }),
    })
  }
  for (const r of props.roleItems || []) {
    out.push({
      code: `role:${r.id}`,
      label: r.name,
      group: 'role',
      fieldType: 'user',
      tokenKind: 'org',
    })
  }
  return out
})

const catalog = computed<FormulaCatalog>(() =>
  buildFieldCatalog(flatBusiness.value, orgRoleExtras.value),
)

const labelKindMap = computed(() => {
  const m = new Map<string, FormulaTokenKind>()
  for (const f of catalog.value.all) {
    m.set(f.label, resolveFormulaTokenKind(f))
  }
  return m
})

const filteredSystem = computed(() =>
  filterList(catalog.value.system, formSearch.value),
)

const treeBusiness = computed(() => {
  const q = formSearch.value.trim().toLowerCase()
  return (props.fields || [])
    .map((f) => {
      const label = String(f.label || f.code)
      const children = (f.children || []).filter((c) => {
        if (!q) return true
        const cl = String(c.label || c.code)
        return (
          cl.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          label.toLowerCase().includes(q)
        )
      })
      const selfHit =
        !q ||
        label.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q)
      if (!selfHit && f.children?.length && !children.length) return null
      if (!selfHit && !f.children?.length) return null
      return {
        ...f,
        label,
        children: f.children?.length ? children : undefined,
      }
    })
    .filter(Boolean) as FormulaTreeField[]
})

const filteredOrgTree = computed(() =>
  filterOrgTree(props.orgItems || [], orgSearch.value),
)
/** 扁平可见行（含缩进）；有搜索词时自动展开过滤子树 */
const orgRows = computed(() => {
  const q = orgSearch.value.trim()
  return walkOrgRows(filteredOrgTree.value, 0, !!q)
})
const filteredRole = computed(() => {
  const q = roleSearch.value.trim().toLowerCase()
  return (props.roleItems || []).filter(
    (o) => !q || o.name.toLowerCase().includes(q) || o.id.toLowerCase().includes(q),
  )
})

const fxLists = computed(() => {
  const q = funcSearch.value.trim().toLowerCase()
  const map: Record<string, FormulaFn[]> = {}
  for (const c of FORMULA_FN_CATEGORIES) {
    map[c.key] = FORMULA_FUNCTIONS.filter((f) => {
      if (f.category !== c.key) return false
      if (!q) return true
      return (
        f.name.toLowerCase().includes(q) ||
        f.tip.toLowerCase().includes(q) ||
        (f.example || '').toLowerCase().includes(q)
      )
    })
  }
  return map
})

const leadText = computed(() => {
  if (props.mode === 'condition') return copy.value.lead
  const name = props.fieldLabel?.trim() || '控件'
  return `${name}${copy.value.lead}`
})

/** 默认说明（无函数选中）：对齐氚云 tips 带圆点 */
const defaultTips = computed(() => [
  `支持<span style="color:var(--sd-color-fg);font-size:12px;">英文</span> 模式下运算符（+、-、*、/、>、<、==、!=、<=、>=）及函数`,
  `参考场景：${copy.value.tipScenario}`,
])

const tipBlocks = computed(() => {
  if (activeFn.value) {
    return {
      mode: 'fn' as const,
      example: activeFn.value.example || '',
      desc: activeFn.value.tip,
      tips: [] as string[],
    }
  }
  return {
    mode: 'tips' as const,
    example: '',
    desc: '',
    tips: defaultTips.value,
  }
})

watch(
  () => props.open,
  (o) => {
    if (typeof document === 'undefined') return
    if (o) {
      themeAttr.value =
        document.documentElement.dataset.sdTheme === 'dark' ? 'dark' : 'light'
      leftOpen.value = { form: true, org: false, role: false }
      showFuncPane.value = true
      formSearch.value = ''
      orgSearch.value = ''
      roleSearch.value = ''
      funcSearch.value = ''
      expandedOrgs.value = {}
      // 日期范围默认展开起止子变量，避免还要点一次父节点
      const subOpen: Record<string, boolean> = {}
      for (const f of props.fields || []) {
        if (f.fieldType === 'dateRange' && f.children?.length) {
          subOpen[f.code] = true
        }
      }
      expandedSubs.value = subOpen
      activeFn.value = null
      fxOpen.value = {
        logic: true,
        date: false,
        math: false,
        other: false,
        text: false,
      }
      validateMsg.value = ''
      hints.value = []
      fullscreen.value = false
      document.body.style.overflow = 'hidden'
      nextTick(() => {
        mountDisplay(
          formulaToDisplay(props.modelValue || '', catalog.value),
        )
        editorRef.value?.focus()
        runValidate()
      })
    } else {
      document.body.style.overflow = ''
    }
  },
)

function filterList(list: FormulaFieldRef[], qRaw: string) {
  const q = qRaw.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (f) =>
      f.label.toLowerCase().includes(q) || f.code.toLowerCase().includes(q),
  )
}

/** 左栏 accordion：同时只开一节（对齐氚云 ant-collapse accordion） */
function toggleLeft(sec: LeftSection) {
  const next = !leftOpen.value[sec]
  leftOpen.value = {
    form: false,
    org: false,
    role: false,
    [sec]: next,
  }
}

function toggleFx(key: string) {
  fxOpen.value = { ...fxOpen.value, [key]: !fxOpen.value[key] }
}

function toggleSub(code: string) {
  expandedSubs.value = {
    ...expandedSubs.value,
    [code]: !expandedSubs.value[code],
  }
}

function chipColors(kind: FormulaTokenKind) {
  return FORMULA_TOKEN_COLORS[kind] || FORMULA_TOKEN_COLORS.text
}

function createChip(label: string, kind: FormulaTokenKind): HTMLSpanElement {
  const span = document.createElement('span')
  const isOrg = kind === 'org'
  span.className = isOrg ? 'cm-org-name' : 'cm-field-name'
  span.contentEditable = 'false'
  span.dataset.label = label
  span.dataset.kind = kind
  const c = chipColors(kind)
  span.style.color = c.color
  span.style.background = c.bg
  /* 氚云：两侧 .cm-field-symbol 透明 8px 占位（等同花括号） */
  const left = document.createElement('span')
  left.className = isOrg ? 'cm-org-symbol' : 'cm-field-symbol'
  left.textContent = '{'
  const mid = document.createElement('span')
  mid.className = 'cm-field-label'
  mid.textContent = label
  const right = document.createElement('span')
  right.className = isOrg ? 'cm-org-symbol' : 'cm-field-symbol'
  right.textContent = '}'
  span.append(left, mid, right)
  return span
}

/** 裸 token 分色（对齐 CM formula mode class；色取 CM default 便于区分） */
const BARE_TOKEN_COLORS = {
  number: '#164',
  string: '#a11',
  keyword: '#708',
  func: '#708',
  operator: 'var(--sd-color-fg)',
  symbol: 'var(--sd-color-fg)',
} as const

const KNOWN_FN_NAMES = new Set(FORMULA_FUNCTIONS.map((f) => f.name.toUpperCase()))

function createBareSpan(
  text: string,
  kind: keyof typeof BARE_TOKEN_COLORS,
): HTMLSpanElement {
  const span = document.createElement('span')
  /* 氚云：数字 cm-number；字符串 cm-text；关键字 cm-bool cm-keyword；函数 cm-func */
  const cls =
    kind === 'string'
      ? 'cm-m-formula cm-text cm-string'
      : kind === 'keyword'
        ? 'cm-m-formula cm-bool cm-keyword'
        : `cm-m-formula cm-${kind}`
  span.className = cls
  span.dataset.bare = kind
  span.style.color = BARE_TOKEN_COLORS[kind]
  span.textContent = text
  return span
}

/**
 * 把非 chip 文本拆成 number / string / keyword / func / operator 节点
 * （字段 {...} 已在外层切走）
 */
function appendPaintedText(parent: HTMLElement, raw: string) {
  let i = 0
  const s = raw
  while (i < s.length) {
    const ch = s[i]
    /* 字符串 */
    if (ch === '"' || ch === "'") {
      const q = ch
      let j = i + 1
      while (j < s.length) {
        if (s[j] === '\\') {
          j += 2
          continue
        }
        if (s[j] === q) {
          j++
          break
        }
        j++
      }
      parent.appendChild(createBareSpan(s.slice(i, j), 'string'))
      i = j
      continue
    }
    /* 数字 */
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(s[i + 1] || ''))) {
      let j = i
      while (j < s.length && /[0-9.]/.test(s[j])) j++
      parent.appendChild(createBareSpan(s.slice(i, j), 'number'))
      i = j
      continue
    }
    /* 多字符运算符 */
    if (
      s.startsWith('>=', i) ||
      s.startsWith('<=', i) ||
      s.startsWith('==', i) ||
      s.startsWith('!=', i) ||
      s.startsWith('<>', i)
    ) {
      parent.appendChild(createBareSpan(s.slice(i, i + 2), 'operator'))
      i += 2
      continue
    }
    if ('+-*/><=!&|'.includes(ch)) {
      parent.appendChild(createBareSpan(ch, 'operator'))
      i++
      continue
    }
    if ('(),'.includes(ch)) {
      parent.appendChild(createBareSpan(ch, 'symbol'))
      i++
      continue
    }
    /* 标识符：函数 / TRUE FALSE NULL / 普通文本 */
    if (/[A-Za-z_\u4e00-\u9fff]/.test(ch)) {
      let j = i
      while (j < s.length && /[A-Za-z0-9_\u4e00-\u9fff]/.test(s[j])) j++
      const name = s.slice(i, j)
      const upper = name.toUpperCase()
      let k = j
      while (k < s.length && /\s/.test(s[k])) k++
      if (
        upper === 'TRUE' ||
        upper === 'FALSE' ||
        upper === 'NULL' ||
        upper === 'AND' ||
        upper === 'OR'
      ) {
        parent.appendChild(createBareSpan(name, 'keyword'))
      } else if (KNOWN_FN_NAMES.has(upper) && s[k] === '(') {
        parent.appendChild(createBareSpan(name, 'func'))
      } else {
        parent.appendChild(document.createTextNode(name))
      }
      i = j
      continue
    }
    parent.appendChild(document.createTextNode(ch))
    i++
  }
}

function mountDisplay(display: string) {
  const el = editorRef.value
  if (!el) return
  el.innerHTML = ''
  const re = /\{([^{}]+)\}/g
  let last = 0
  let m: RegExpExecArray | null
  const src = String(display || '')
  while ((m = re.exec(src))) {
    if (m.index > last) {
      appendPaintedText(el, src.slice(last, m.index))
    }
    const label = m[1].replace(/\u00a0/g, ' ').trim()
    const kind = labelKindMap.value.get(label) || 'text'
    el.appendChild(createChip(label, kind))
    last = m.index + m[0].length
  }
  if (last < src.length) {
    appendPaintedText(el, src.slice(last))
  }
  if (!el.childNodes.length) {
    el.appendChild(document.createTextNode(''))
  }
}

/** 保存 / 恢复光标在人读串中的偏移，供重绘后复位 */
function caretDisplayOffset(): number {
  return textBeforeCaretFull().replace(/\u200b/g, '').length
}

function restoreCaretByOffset(offset: number) {
  const el = editorRef.value
  if (!el) return
  let remain = Math.max(0, offset)
  const sel = window.getSelection()
  if (!sel) return
  const place = (node: Node, at: number) => {
    const r = document.createRange()
    r.setStart(node, at)
    r.collapse(true)
    sel.removeAllRanges()
    sel.addRange(r)
  }
  const walk = (node: Node): boolean => {
    if (node.nodeType === Node.TEXT_NODE) {
      const len = (node.textContent || '').length
      if (remain <= len) {
        place(node, remain)
        return true
      }
      remain -= len
      return false
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const eln = node as HTMLElement
      if (
        eln.classList.contains('cm-field-name') ||
        eln.classList.contains('cm-org-name')
      ) {
        const tok = `{${eln.dataset.label || ''}}`
        if (remain <= tok.length) {
          place(eln.parentNode || el, Array.prototype.indexOf.call((eln.parentNode || el).childNodes, eln) + 1)
          return true
        }
        remain -= tok.length
        return false
      }
      for (const child of [...eln.childNodes]) {
        if (walk(child)) return true
      }
    }
    return false
  }
  for (const child of [...el.childNodes]) {
    if (walk(child)) return
  }
  placeCaretAtEnd(el)
}

let paintTimer: ReturnType<typeof setTimeout> | null = null
/** 插入函数等场景：重绘前选区可能已丢，用显式偏移恢复到括号内 */
let pendingCaretOffset: number | null = null

function scheduleRepaint() {
  if (composing.value || suppressHint.value) return
  if (paintTimer) clearTimeout(paintTimer)
  paintTimer = setTimeout(() => {
    paintTimer = null
    const el = editorRef.value
    if (!el || suppressHint.value || composing.value) return
    const off =
      pendingCaretOffset != null ? pendingCaretOffset : caretDisplayOffset()
    pendingCaretOffset = null
    const display = readDisplay()
    mountDisplay(display)
    restoreCaretByOffset(off)
    el.focus()
  }, 160)
}

function readDisplay(): string {
  const el = editorRef.value
  if (!el) return ''
  let out = ''
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      out += node.textContent || ''
      return
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const eln = node as HTMLElement
      if (
        eln.classList.contains('cm-field-name') ||
        eln.classList.contains('cm-org-name')
      ) {
        out += `{${eln.dataset.label || eln.textContent || ''}}`
        return
      }
      if (eln.tagName === 'BR') {
        out += '\n'
        return
      }
      eln.childNodes.forEach(walk)
    }
  }
  el.childNodes.forEach(walk)
  /* 去掉 chip 后插入的零宽占位与 nbsp */
  return out.replace(/\u00a0/g, ' ').replace(/\u200b/g, '')
}

function placeCaretAtEnd(node: Node) {
  const sel = window.getSelection()
  if (!sel) return
  const range = document.createRange()
  range.selectNodeContents(node)
  range.collapse(false)
  sel.removeAllRanges()
  sel.addRange(range)
}

function insertNodeAtCaret(node: Node) {
  const el = editorRef.value
  if (!el) return
  el.focus()
  const sel = window.getSelection()
  if (!sel || !sel.rangeCount) {
    el.appendChild(node)
    placeCaretAtEnd(el)
    return
  }
  const range = sel.getRangeAt(0)
  if (!el.contains(range.commonAncestorContainer)) {
    el.appendChild(node)
    placeCaretAtEnd(el)
    return
  }
  range.deleteContents()
  range.insertNode(node)
  range.setStartAfter(node)
  range.collapse(true)
  sel.removeAllRanges()
  sel.addRange(range)
}

function insertTextAtCaret(text: string) {
  insertNodeAtCaret(document.createTextNode(text))
}

function insertFieldChip(label: string, kind: FormulaTokenKind) {
  suppressHint.value = true
  hints.value = []
  insertNodeAtCaret(createChip(label, kind))
  insertTextAtCaret('\u200b')
  runValidate()
  nextTick(() => {
    suppressHint.value = false
  })
}

function insertFieldRef(code: string, label: string, fieldType?: string) {
  const kind = resolveFormulaTokenKind({
    code,
    fieldType,
    group: 'business',
  })
  insertFieldChip(label, kind)
  void code
}

function insertSystem(f: FormulaFieldRef) {
  insertFieldChip(f.label, resolveFormulaTokenKind(f))
}

function insertOrgOrRole(name: string, kind?: 'user' | 'dept') {
  /* chip 色：组织统一 org 青；paramType 仍靠 catalog fieldType */
  void kind
  insertFieldChip(name, 'org')
}

function hoverFn(fn: FormulaFn) {
  activeFn.value = fn
}

/** 中缀 AND/OR：两侧补空白，对齐氚云关键字手感 */
function insertInfixKeyword(name: string) {
  const before = textBeforeCaretFull()
  const el = editorRef.value
  let afterCh = ''
  const sel = window.getSelection()
  if (sel?.anchorNode?.nodeType === Node.TEXT_NODE) {
    const t = sel.anchorNode.textContent || ''
    afterCh = t.slice(sel.anchorOffset || 0, (sel.anchorOffset || 0) + 1)
  } else if (el) {
    afterCh = ''
  }
  const needLead =
    before.length > 0 && !/[\s(]$/.test(before)
  const needTrail = afterCh !== '' && !/^[\s)]/.test(afterCh)
  const text = `${needLead ? ' ' : ''}${name}${needTrail || afterCh === '' ? ' ' : ''}`
  insertTextAtCaret(text)
}

/**
 * 插入 `NAME()` 并把光标放在括号内。
 * 点右栏时选区常已丢失；必须记 pendingCaretOffset，供 scheduleRepaint 恢复。
 */
function insertFnCallAtCaret(name: string) {
  const el = editorRef.value
  if (!el) return
  el.focus()
  let beforeOff = readDisplay().replace(/\u200b/g, '').length
  const sel0 = window.getSelection()
  if (
    sel0?.rangeCount &&
    el.contains(sel0.getRangeAt(0).startContainer)
  ) {
    beforeOff = caretDisplayOffset()
  }
  const node = document.createTextNode(`${name}()`)
  insertNodeAtCaret(node)
  /* 「(」之后 → name.length + 1 */
  const insideOff = beforeOff + name.length + 1
  pendingCaretOffset = insideOff
  const sel = window.getSelection()
  if (sel) {
    const r = document.createRange()
    r.setStart(node, name.length + 1)
    r.collapse(true)
    sel.removeAllRanges()
    sel.addRange(r)
  }
  el.focus()
}

function insertFn(fn: FormulaFn) {
  activeFn.value = fn
  suppressHint.value = true
  hints.value = []
  if (fn.infix) {
    insertInfixKeyword(fn.name)
  } else {
    insertFnCallAtCaret(fn.name)
  }
  runValidate()
  nextTick(() => {
    suppressHint.value = false
    scheduleRepaint()
  })
}

function resolveTargetType(): string | undefined {
  /* 隐藏条件不对结果类型做硬限制（氚云 SchemaDisplay）；仅计算公式比对 */
  if (props.mode === 'condition') return undefined
  const raw = String(props.targetResultType || '').trim()
  if (!raw) return undefined
  return fieldTypeToFormulaResultType(raw) || raw
}

function runValidate() {
  const display = readDisplay().trim()
  const r = validateFormulaDesign(display, props.mode, {
    catalog: catalog.value,
    targetResultType: resolveTargetType(),
  })
  validateMsg.value = r.ok ? '' : r.message || '校验信息：公式无效'
}

/** 序列化光标前全文（含 chip→{label}），用于判断是否在字符串内 */
function textBeforeCaretFull(): string {
  const el = editorRef.value
  const sel = window.getSelection()
  if (!el || !sel || !sel.rangeCount) return readDisplay()
  const end = sel.getRangeAt(0)
  if (!el.contains(end.startContainer)) return readDisplay()
  const pre = document.createRange()
  pre.selectNodeContents(el)
  pre.setEnd(end.startContainer, end.startOffset)
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_ALL)
  let out = ''
  const limit = end.startContainer
  const limitOffset = end.startOffset
  const walk = (node: Node): boolean => {
    if (node === limit && node.nodeType === Node.TEXT_NODE) {
      out += (node.textContent || '').slice(0, limitOffset)
      return true
    }
    if (node.nodeType === Node.TEXT_NODE) {
      out += node.textContent || ''
      return false
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const eln = node as HTMLElement
      if (
        eln.classList.contains('cm-field-name') ||
        eln.classList.contains('cm-org-name')
      ) {
        out += `{${eln.dataset.label || eln.textContent || ''}}`
        return false
      }
      for (const child of [...eln.childNodes]) {
        if (walk(child)) return true
      }
    }
    return false
  }
  for (const child of [...el.childNodes]) {
    if (walk(child)) break
  }
  void walker
  void pre
  return out.replace(/\u00a0/g, ' ')
}

function getPrefixBeforeCaret(): { prefix: string; range: Range | null } {
  const sel = window.getSelection()
  if (!sel || !sel.rangeCount || !editorRef.value) {
    return { prefix: '', range: null }
  }
  const range = sel.getRangeAt(0)
  if (!editorRef.value.contains(range.startContainer)) {
    return { prefix: '', range: null }
  }
  if (range.startContainer.nodeType !== Node.TEXT_NODE) {
    return { prefix: '', range: null }
  }
  const text = range.startContainer.textContent || ''
  const before = text.slice(0, range.startOffset)
  /* 须以字母/中文/下划线开头，避免纯数字字面量触发联想 */
  const m = /[\u4e00-\u9fa5A-Za-z_][\u4e00-\u9fa5A-Za-z0-9_]*$/.exec(before)
  return { prefix: m ? m[0] : '', range: range.cloneRange() }
}

function updateHints() {
  if (suppressHint.value) {
    hints.value = []
    return
  }
  const beforeFull = textBeforeCaretFull()
  const { prefix, range } = getPrefixBeforeCaret()
  if (!prefix || prefix.length < 1) {
    hints.value = []
    return
  }
  const list = matchFormulaHints(prefix, catalog.value, {
    limit: 24,
    fieldMatch: props.fieldHintMatch || 'label',
    textBeforeCaret: beforeFull,
  })
  hints.value = list
  hintIndex.value = 0
  if (list.length && range && editorRef.value) {
    const rect = range.getBoundingClientRect()
    const box = editorRef.value.getBoundingClientRect()
    hintPos.value = {
      top: rect.bottom - box.top + 4,
      left: Math.max(0, rect.left - box.left),
    }
  }
}

function applyHint(item: FormulaHintItem) {
  const { prefix, range } = getPrefixBeforeCaret()
  if (!range || !prefix) {
    if (item.kind === 'field') {
      insertFieldChip(
        item.label,
        item.tokenKind || 'text',
      )
    } else if (item.kind === 'func') {
      suppressHint.value = true
      insertFnCallAtCaret(item.label)
      const hit = FORMULA_FUNCTIONS.find((f) => f.name === item.label)
      if (hit) activeFn.value = hit
      nextTick(() => {
        suppressHint.value = false
        scheduleRepaint()
      })
    } else {
      insertTextAtCaret(item.insert)
    }
    hints.value = []
    runValidate()
    return
  }
  // 删掉前缀再插入
  const start = range.startContainer
  const offset = range.startOffset
  if (start.nodeType === Node.TEXT_NODE) {
    const text = start.textContent || ''
    const from = offset - prefix.length
    const before = text.slice(0, Math.max(0, from))
    const after = text.slice(offset)
    start.textContent = before + after
    const sel = window.getSelection()
    if (sel) {
      const r = document.createRange()
      r.setStart(start, before.length)
      r.collapse(true)
      sel.removeAllRanges()
      sel.addRange(r)
    }
  }
  if (item.kind === 'field') {
    insertFieldChip(item.label, item.tokenKind || 'text')
  } else if (
    item.kind === 'keyword' &&
    (item.label === 'AND' || item.label === 'OR')
  ) {
    /* 补全后光标落在关键字后，补尾空格方便续写条件 */
    insertTextAtCaret(`${item.insert} `)
    const hit = FORMULA_FUNCTIONS.find((f) => f.name === item.label)
    if (hit) activeFn.value = hit
  } else if (item.kind === 'func') {
    suppressHint.value = true
    insertFnCallAtCaret(item.label)
    const hit = FORMULA_FUNCTIONS.find((f) => f.name === item.label)
    if (hit) activeFn.value = hit
    nextTick(() => {
      suppressHint.value = false
      scheduleRepaint()
    })
  } else {
    insertTextAtCaret(item.insert)
  }
  hints.value = []
  runValidate()
}

function onEditorInput() {
  scheduleRepaint()
  updateHints()
  runValidate()
  detectActiveFn()
}

function onEditorClick() {
  updateHints()
  detectActiveFn()
}

function detectActiveFn() {
  /* 光标落在函数名上时切换中栏 tip（对齐氚云 formulaEditor.on('tip')） */
  const before = textBeforeCaretFull()
  const re = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(\s*$/
  const atCall = re.exec(before)
  if (atCall) {
    const hit = FORMULA_FUNCTIONS.find(
      (f) => f.name === atCall[1].toUpperCase(),
    )
    if (hit) {
      activeFn.value = hit
      return
    }
  }
  /* 光标在某函数实参内：向前找最近未闭合的 NAME( */
  const openCalls: string[] = []
  const scan = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(|\)/g
  let m: RegExpExecArray | null
  while ((m = scan.exec(before))) {
    if (m[0] === ')') openCalls.pop()
    else openCalls.push(m[1].toUpperCase())
  }
  const last = openCalls[openCalls.length - 1]
  if (last) {
    const hit = FORMULA_FUNCTIONS.find((f) => f.name === last)
    if (hit) {
      activeFn.value = hit
      return
    }
  }
}

function onEditorKeydown(e: KeyboardEvent) {
  if (hints.value.length) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      hintIndex.value = (hintIndex.value + 1) % hints.value.length
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      hintIndex.value =
        (hintIndex.value - 1 + hints.value.length) % hints.value.length
      return
    }
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault()
      applyHint(hints.value[hintIndex.value])
      return
    }
    if (e.key === 'Escape') {
      hints.value = []
      return
    }
  }
}

function close() {
  emit('update:open', false)
}

function confirm() {
  const display = readDisplay().trim()
  const r = validateFormulaDesign(display, props.mode, {
    catalog: catalog.value,
    targetResultType: resolveTargetType(),
  })
  if (!r.ok && display) {
    validateMsg.value = r.message || '校验信息：公式无效'
    return
  }
  const stored = displayToFormula(display, catalog.value)
  emit('update:modelValue', stored)
  emit('confirm', stored)
  emit('update:open', false)
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sd-fx-modal"
      :data-sd-theme="themeAttr"
      @click.self="close"
    >
      <div
        class="sd-fx-modal__card"
        :class="{ 'is-fullscreen': fullscreen }"
        role="dialog"
        aria-modal="true"
      >
        <header class="sd-fx-modal__head">
          <strong>{{ copy.title }}</strong>
          <div class="sd-fx-modal__head-actions">
            <button
              type="button"
              class="sd-fx-modal__icon-btn"
              :aria-label="fullscreen ? '退出全屏' : '全屏'"
              @click="toggleFullscreen"
            >
              <SdIcon :name="fullscreen ? 'collapse' : 'expand'" :size="16" />
            </button>
            <span class="sd-fx-modal__head-divider" />
            <button
              type="button"
              class="sd-fx-modal__icon-btn"
              aria-label="关闭"
              @click="close"
            >
              <SdIcon name="close" :size="16" />
            </button>
          </div>
        </header>

        <div class="sd-fx-modal__body">
          <!-- 左：accordion 一体 -->
          <aside class="sd-fx-modal__left">
            <div class="sd-fx-acc" :class="{ 'is-open': leftOpen.form }">
              <button
                type="button"
                class="sd-fx-acc__hd"
                @click="toggleLeft('form')"
              >
                <SdIcon
                  name="caretRight"
                  class="sd-fx-acc__caret"
                  :class="{ on: leftOpen.form }"
                  :size="13"
                />
                <span class="sd-fx-acc__title">当前表单</span>
              </button>
              <div v-show="leftOpen.form" class="sd-fx-acc__bd">
                <div class="sd-fx-modal__search">
                  <SdIcon name="search" class="sd-fx-modal__search-ico" :size="12" />
                  <input
                    v-model="formSearch"
                    type="search"
                    placeholder="请输入搜索内容"
                  />
                </div>
                <div class="sd-fx-modal__tree">
                  <button
                    v-for="f in filteredSystem"
                    :key="f.code"
                    type="button"
                    class="sd-fx-modal__item"
                    @click="insertSystem(f)"
                  >
                    <SdIcon
                      :name="fieldIcon(f.code, f.fieldType)"
                      class="sd-fx-modal__field-ico"
                      :size="14"
                    />
                    <span>{{ f.label }}</span>
                  </button>
                  <template v-for="f in treeBusiness" :key="f.code">
                    <div v-if="f.children?.length" class="sd-fx-modal__sub">
                      <button
                        type="button"
                        class="sd-fx-modal__item sd-fx-modal__item--parent"
                        @click="toggleSub(f.code)"
                      >
                        <SdIcon
                          name="caretRight"
                          class="sd-fx-acc__caret"
                          :class="{ on: expandedSubs[f.code] }"
                          :size="12"
                        />
                        <SdIcon
                          :name="fieldIcon(f.code, f.fieldType || 'subTable')"
                          class="sd-fx-modal__field-ico"
                          :size="14"
                        />
                        <span>{{ f.label || f.code }}</span>
                      </button>
                      <template v-if="expandedSubs[f.code]">
                        <button
                          v-for="c in f.children"
                          :key="`${f.code}.${c.code}`"
                          type="button"
                          class="sd-fx-modal__item sd-fx-modal__item--child"
                          @click="
                            insertFieldRef(
                              `${f.code}.${c.code}`,
                              `${f.label || f.code}.${c.label || c.code}`,
                              c.fieldType,
                            )
                          "
                        >
                          <SdIcon
                            :name="fieldIcon(c.code, c.fieldType)"
                            class="sd-fx-modal__field-ico"
                            :size="14"
                          />
                          <span>{{ c.label || c.code }}</span>
                        </button>
                      </template>
                    </div>
                    <button
                      v-else
                      type="button"
                      class="sd-fx-modal__item"
                      @click="
                        insertFieldRef(
                          f.code,
                          String(f.label || f.code),
                          f.fieldType,
                        )
                      "
                    >
                      <SdIcon
                        :name="fieldIcon(f.code, f.fieldType)"
                        class="sd-fx-modal__field-ico"
                        :size="14"
                      />
                      <span>{{ f.label || f.code }}</span>
                    </button>
                  </template>
                  <p v-if="!treeBusiness.length" class="sd-fx-modal__empty">
                    暂无业务字段
                  </p>
                </div>
              </div>
            </div>

            <div class="sd-fx-acc" :class="{ 'is-open': leftOpen.org }">
              <button
                type="button"
                class="sd-fx-acc__hd"
                @click="toggleLeft('org')"
              >
                <SdIcon
                  name="caretRight"
                  class="sd-fx-acc__caret"
                  :class="{ on: leftOpen.org }"
                  :size="13"
                />
                <span class="sd-fx-acc__title">组织机构</span>
              </button>
              <div v-show="leftOpen.org" class="sd-fx-acc__bd">
                <div class="sd-fx-modal__search">
                  <SdIcon name="search" class="sd-fx-modal__search-ico" :size="12" />
                  <input
                    v-model="orgSearch"
                    type="search"
                    placeholder="搜索部门、人员"
                  />
                </div>
                <div class="sd-fx-modal__tree">
                  <div
                    v-for="o in orgRows"
                    :key="o.id"
                    class="sd-fx-modal__item sd-fx-modal__item--org"
                    :style="{ paddingLeft: `${24 + o.depth * 16}px` }"
                  >
                    <button
                      v-if="o.hasChildren"
                      type="button"
                      class="sd-fx-modal__org-switcher"
                      :aria-expanded="!!expandedOrgs[o.id] || !!orgSearch.trim()"
                      @click="toggleOrgExpand(o.id, $event)"
                    >
                      <SdIcon
                        name="caretRight"
                        class="sd-fx-acc__caret"
                        :class="{
                          on: !!expandedOrgs[o.id] || !!orgSearch.trim(),
                        }"
                        :size="12"
                      />
                    </button>
                    <span
                      v-else
                      class="sd-fx-modal__org-switcher sd-fx-modal__org-switcher--noop"
                    />
                    <button
                      type="button"
                      class="sd-fx-modal__org-label"
                      @click="insertOrgOrRole(o.name, o.kind)"
                    >
                      <SdIcon
                        :name="o.kind === 'user' ? 'users' : 'layout'"
                        class="sd-fx-modal__field-ico"
                        :size="14"
                      />
                      <span>{{ o.name }}</span>
                    </button>
                  </div>
                  <p v-if="!orgRows.length" class="sd-fx-modal__empty">
                    由宿主注入组织树
                  </p>
                </div>
              </div>
            </div>

            <div class="sd-fx-acc" :class="{ 'is-open': leftOpen.role }">
              <button
                type="button"
                class="sd-fx-acc__hd"
                @click="toggleLeft('role')"
              >
                <SdIcon
                  name="caretRight"
                  class="sd-fx-acc__caret"
                  :class="{ on: leftOpen.role }"
                  :size="13"
                />
                <span class="sd-fx-acc__title">角色</span>
              </button>
              <div v-show="leftOpen.role" class="sd-fx-acc__bd">
                <div class="sd-fx-modal__tree">
                  <button
                    v-for="r in filteredRole"
                    :key="r.id"
                    type="button"
                    class="sd-fx-modal__item"
                    @click="insertOrgOrRole(r.name)"
                  >
                    <SdIcon name="users" class="sd-fx-modal__field-ico" :size="12" />
                    <span>{{ r.name }}</span>
                  </button>
                  <p v-if="!filteredRole.length" class="sd-fx-modal__empty">
                    由宿主注入角色列表
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <!-- 中：对齐氚云 formula-content__center + editor-box_body -->
          <section class="sd-fx-modal__center">
            <div class="sd-fx-modal__editor-box">
              <p class="sd-fx-modal__lead">{{ leadText }}</p>
              <div class="sd-fx-modal__editor-wrap">
                <div
                  ref="editorRef"
                  class="sd-fx-modal__editor"
                  contenteditable="true"
                  spellcheck="false"
                  :data-placeholder="copy.placeholder"
                  @input="onEditorInput"
                  @keydown="onEditorKeydown"
                  @keyup="updateHints"
                  @click="onEditorClick"
                  @compositionstart="composing = true"
                  @compositionend="
                    composing = false;
                    onEditorInput();
                  "
                />
                <ul
                  v-if="hints.length"
                  class="sd-fx-modal__hints"
                  :style="{ top: `${hintPos.top}px`, left: `${hintPos.left}px` }"
                >
                  <li
                    v-for="(h, i) in hints"
                    :key="`${h.kind}-${h.label}`"
                    :class="{
                      on: i === hintIndex,
                      'is-func': h.kind === 'func',
                      'is-keyword': h.kind === 'keyword',
                      'is-field': h.kind === 'field',
                    }"
                    @mousedown.prevent="applyHint(h)"
                  >
                    {{ h.label }}
                  </li>
                </ul>
              </div>
            </div>
            <!-- 氚云 .func-btn：相对中栏 bottom:130px -->
            <button
              type="button"
              class="sd-fx-modal__fx"
              :class="{ on: showFuncPane }"
              @click="showFuncPane = !showFuncPane"
            >
              <SdIcon name="formulaFx" class="sd-fx-modal__fx-ico" :size="12" />
              <span>插入函数</span>
            </button>
            <div class="sd-fx-modal__msg">
              <p v-if="validateMsg" class="sd-fx-modal__err">
                {{ validateMsg }}
              </p>
              <ul v-if="tipBlocks.mode === 'fn'" class="sd-fx-modal__eg">
                <li v-if="tipBlocks.example">
                  <span>函数示例：</span>
                  <span v-html="tipBlocks.example" />
                </li>
                <li>
                  <span>函数说明：{{ tipBlocks.desc }}</span>
                </li>
              </ul>
              <ul v-else class="sd-fx-modal__eg sd-fx-modal__eg--tips">
                <li v-for="(tip, i) in tipBlocks.tips" :key="i">
                  <!-- 氚云 tip 用 .circle（::before 圆点），不用独立 flex dot -->
                  <span class="sd-fx-modal__circle" v-html="tip" />
                </li>
              </ul>
            </div>
          </section>
        </div>

        <footer class="sd-fx-modal__foot">
          <SdButton type="button" variant="outline" size="sm" @click="close">
            取消
          </SdButton>
          <SdButton type="button" size="sm" @click="confirm">确定</SdButton>
        </footer>

        <!-- 右栏外挂：对齐氚云 absolute right:-254px -->
        <aside v-show="showFuncPane" class="sd-fx-modal__func">
          <div class="sd-fx-modal__func-title">
            <span>函数列表</span>
            <button
              type="button"
              class="sd-fx-modal__x"
              aria-label="关闭函数列表"
              @click="showFuncPane = false"
            >
              <SdIcon name="close" :size="16" />
            </button>
          </div>
          <div class="sd-fx-modal__search sd-fx-modal__search--func">
            <SdIcon name="search" class="sd-fx-modal__search-ico" :size="12" />
            <input
              v-model="funcSearch"
              type="search"
              placeholder="请输入搜索内容"
            />
          </div>
          <div class="sd-fx-modal__func-scroll">
            <div
              v-for="c in FORMULA_FN_CATEGORIES"
              :key="c.key"
              class="sd-fx-acc"
            >
              <button
                type="button"
                class="sd-fx-acc__hd sd-fx-acc__hd--func"
                @click="toggleFx(c.key)"
              >
                <SdIcon
                  name="caretRight"
                  class="sd-fx-acc__caret"
                  :class="{ on: fxOpen[c.key] }"
                  :size="13"
                />
                <span class="sd-fx-acc__title">{{ c.label }}</span>
              </button>
              <ul v-show="fxOpen[c.key]" class="sd-fx-modal__func-list">
                <li v-for="fn in fxLists[c.key]" :key="fn.name">
                  <button
                    type="button"
                    @mouseenter="hoverFn(fn)"
                    @mousedown.prevent="insertFn(fn)"
                  >
                    {{ fn.name }}
                  </button>
                </li>
                <li
                  v-if="!(fxLists[c.key] || []).length"
                  class="sd-fx-modal__empty"
                >
                  无匹配函数
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* 一比一氚云 686 CSS 锚点，见 docs/02-phase1/14-*.md §1 */
.sd-fx-modal {
  position: fixed;
  inset: 0;
  z-index: 2800;
  display: grid;
  place-items: center;
  background: var(--sd-color-mask);
  font-family: -apple-system, system-ui, 'Segoe UI', Roboto, 'Helvetica Neue',
    Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', SimSun,
    sans-serif;
}
.sd-fx-modal__card {
  position: relative;
  width: 640px;
  max-width: calc(100vw - 280px);
  height: 600px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  background: var(--sd-color-bg);
  border-radius: 6px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.18);
  overflow: visible;
}
.sd-fx-modal__card.is-fullscreen {
  width: min(1200px, 96vw);
  max-width: 96vw;
  height: 92vh;
  max-height: 92vh;
}
.sd-fx-modal__head,
.sd-fx-modal__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  padding: 16px 24px;
  border-bottom: 1px solid var(--sd-color-border);
  background: var(--sd-color-bg);
}
.sd-fx-modal__head strong {
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: var(--sd-color-fg);
}
.sd-fx-modal__head-actions {
  display: flex;
  align-items: center;
  height: 100%;
}
.sd-fx-modal__head-divider {
  width: 1px;
  height: 14px;
  margin: 2px 8px 0 0;
  background: var(--sd-color-hover);
}
.sd-fx-modal__icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 32px;
  border: 0;
  background: transparent;
  color: var(--sd-color-secondary);
  cursor: pointer;
}
.sd-fx-modal__icon-btn:hover {
  color: rgba(0, 0, 0, 0.75);
}
.sd-fx-modal__foot {
  border-bottom: 0;
  border-top: 1px solid var(--sd-color-border);
  justify-content: flex-end;
  gap: 8px;
  padding: 10px 16px;
}
.sd-fx-modal__x {
  border: 0;
  background: transparent;
  color: var(--sd-color-secondary);
  cursor: pointer;
  line-height: 1;
}
.sd-fx-modal__x:hover {
  color: rgba(0, 0, 0, 0.75);
}
.sd-fx-modal__body {
  display: flex;
  flex: 1;
  min-height: 0;
  height: 486px;
  background: var(--sd-color-bg);
  overflow: hidden;
}
.sd-fx-modal__left {
  /* 氚云 ant-collapse accordion：展开区占满，折叠头贴顶/底，区内滚动 */
  display: flex;
  flex-direction: column;
  width: 228px;
  flex-shrink: 0;
  min-height: 0;
  overflow: hidden;
  border-right: 1px solid var(--sd-color-border);
  background: var(--sd-color-bg);
  color: var(--sd-color-fg);
}
.sd-fx-modal__center {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}
/* 氚云 .editor-box_body：display:block + flex:1，标题与编辑器上下堆叠 */
.sd-fx-modal__editor-box {
  display: block;
  flex: 1 1 0%;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  border-bottom: 1px solid var(--sd-color-border);
}
.sd-fx-modal__func {
  /*
   * 氚云：pane 挂在 formula-content 上 top:-58 以齐标题栏。
   * 我们挂在整卡（含标题）上，故 top:0 齐卡顶；高 600 = 整卡高。
   */
  position: absolute;
  right: -254px;
  top: 0;
  display: flex;
  flex-direction: column;
  width: 248px;
  height: 100%;
  max-height: 90vh;
  background: var(--sd-color-bg);
  border-radius: 4px;
  border: 1px solid var(--sd-color-border);
  box-shadow:
    -1px 3px 6px -4px rgba(0, 0, 0, 0.12),
    0 6px 16px 0 rgba(0, 0, 0, 0.08),
    0 9px 28px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  z-index: 2;
}
.sd-fx-modal__func-title {
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  padding: 16px 24px;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: var(--sd-color-fg);
  border-bottom: 1px solid var(--sd-color-border);
  box-sizing: border-box;
}
.sd-fx-modal__func-title span {
  flex: 1;
}
.sd-fx-modal__func-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  margin-bottom: 8px;
}
.sd-fx-acc {
  display: flex;
  flex-direction: column;
  flex: 0 0 auto;
  min-height: 36px;
  border: none;
  overflow: hidden;
}
.sd-fx-acc.is-open {
  flex: 1 1 0;
  min-height: 0;
}
.sd-fx-acc__hd {
  /* 氚云左栏 ant-collapse-header：14/400/36/#fbfcfe；折叠时贴顶/底 */
  display: flex;
  flex: 0 0 36px;
  flex-direction: row;
  align-items: center;
  width: 100%;
  height: 36px;
  line-height: 36px;
  padding: 0 8px;
  border: 0;
  background: var(--sd-color-surface);
  color: var(--sd-color-fg);
  font-size: 14px;
  font-weight: 400;
  text-align: left;
  cursor: pointer;
  box-sizing: border-box;
}
.sd-fx-acc__hd--func {
  /* 氚云右栏 collapse-header：30px / pad 0 10 / 白底 */
  background: var(--sd-color-bg);
  line-height: 30px;
  height: 30px;
  padding: 0 10px;
  font-size: 14px;
  font-weight: 400;
}
.sd-fx-acc__hd--func:hover .sd-fx-acc__caret {
  color: var(--sd-color-fg);
}
.sd-fx-acc__title {
  margin-left: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sd-fx-acc__caret {
  flex-shrink: 0;
  width: 13px;
  height: 13px;
  margin-right: 4px;
  color: var(--sd-color-secondary);
  transition: transform 0.3s;
}
.sd-fx-acc__caret.on {
  transform: rotate(90deg);
  color: var(--sd-color-fg);
}
.sd-fx-acc__bd {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}
.sd-fx-modal__search {
  position: relative;
  flex: 0 0 auto;
  padding: 8px 10px 6px;
}
.sd-fx-modal__search--func {
  margin: 8px 10px;
  padding: 0;
}
.sd-fx-modal__search-ico {
  position: absolute;
  left: 18px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--sd-color-muted);
  pointer-events: none;
}
.sd-fx-modal__search--func .sd-fx-modal__search-ico {
  left: 8px;
}
.sd-fx-modal__search input {
  box-sizing: border-box;
  width: 100%;
  height: 32px;
  padding: 0 8px 0 28px;
  border: 1px solid var(--sd-color-border);
  border-radius: 4px;
  font: inherit;
  font-size: 14px;
  color: var(--sd-color-fg);
  outline: none;
}
.sd-fx-modal__search input:focus {
  border-color: var(--sd-color-primary);
}
.sd-fx-modal__tree {
  flex: 1 1 0;
  min-height: 0;
  max-height: none;
  overflow: auto;
  padding: 0 0 6px;
}
.sd-fx-modal__item {
  /* 氚云 ant-tree-treenode：行高 32；图标 14 + mr 4（勿再加 gap，会双倍间距） */
  display: flex;
  align-items: center;
  gap: 0;
  width: 100%;
  min-height: 32px;
  height: 32px;
  line-height: 32px;
  padding: 0 10px 0 24px;
  border: 0;
  background: transparent;
  text-align: left;
  color: var(--sd-color-fg);
  font-size: 14px;
  cursor: pointer;
  box-sizing: border-box;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  transition: all 0.3s;
}
.sd-fx-modal__item > span {
  overflow: hidden;
  text-overflow: ellipsis;
}
.sd-fx-modal__field-ico {
  flex-shrink: 0;
  color: var(--sd-color-fg);
  margin-right: 4px;
}
.sd-fx-modal__item:hover {
  background: var(--sd-color-primary-soft);
}
.sd-fx-modal__item--parent {
  padding-left: 8px;
  font-weight: 600;
  background: var(--sd-color-bg);
}
.sd-fx-modal__item--child {
  padding-left: 36px;
}
/* 组织树行：switcher + 图标 + 名（对齐氚云 ant-tree） */
.sd-fx-modal__item--org {
  padding-left: 24px;
  gap: 0;
}
.sd-fx-modal__org-switcher {
  display: inline-flex;
  flex: 0 0 16px;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 32px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--sd-color-secondary);
  cursor: pointer;
}
.sd-fx-modal__org-switcher--noop {
  cursor: default;
  pointer-events: none;
}
.sd-fx-modal__org-switcher .sd-fx-acc__caret {
  margin-right: 0;
  width: 12px;
  height: 12px;
}
.sd-fx-modal__org-label {
  display: inline-flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  height: 32px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
}
.sd-fx-modal__org-label > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sd-fx-modal__empty {
  margin: 8px 12px;
  color: var(--sd-color-secondary);
  font-size: 12px;
  text-align: center;
  padding-top: 24px;
}
.sd-fx-modal__lead {
  /* 氚云 .editor-box_body-title：h=36 lh=44 overflow:visible */
  display: block;
  margin: 0;
  height: 36px;
  line-height: 44px;
  padding: 0 0 0 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--sd-color-fg);
  box-sizing: border-box;
  overflow: visible;
}
.sd-fx-modal__editor-wrap {
  /* 氚云 .formula-editor：height = body - 36，底留 40 给 fx */
  position: relative;
  display: block;
  height: calc(100% - 36px);
  padding: 0 0 40px 6px;
  box-sizing: border-box;
  overflow: visible;
}
.sd-fx-modal__editor {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 0;
  /* 顶 pad 8：躲开 lead lh=44 溢出的 ~4px，chip 不压标题 */
  padding: 8px 8px 8px;
  border: 0;
  border-radius: 0;
  overflow: auto;
  font-family: 'Fira Code', Menlo, Consolas, Courier, monospace;
  font-size: 14px;
  line-height: 26px;
  color: var(--sd-color-fg);
  caret-color: var(--sd-color-primary);
  outline: none;
  white-space: pre-wrap;
  word-break: break-word;
}
.sd-fx-modal__editor:empty::before {
  content: attr(data-placeholder);
  color: var(--sd-color-secondary);
  line-height: 26px;
  pointer-events: none;
}
.sd-fx-modal__editor :deep(.cm-field-name),
.sd-fx-modal__editor :deep(.cm-org-name) {
  /* inline-flex + middle：与 IF()/运算符行内垂直居中（text-bottom 会把 24px chip 顶高） */
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  max-width: 100%;
  height: 24px;
  margin: 0 2.5px;
  padding: 0;
  border-radius: 4px;
  font-size: 12px;
  line-height: 24px;
  vertical-align: middle;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  user-select: none;
  cursor: default;
  box-sizing: border-box;
}
.sd-fx-modal__editor :deep(.cm-field-symbol),
.sd-fx-modal__editor :deep(.cm-org-symbol) {
  display: inline-block;
  flex: 0 0 8px;
  width: 8px;
  color: transparent;
  overflow: hidden;
  line-height: 24px;
}
.sd-fx-modal__editor :deep(.cm-field-label) {
  display: inline-block;
  max-width: calc(100% - 16px);
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 24px;
}
/* 裸 token：CM formula mode class + 分色（氚云 theme 实测多为 #121933；此处用 CM default 便于区分） */
.sd-fx-modal__editor :deep(.cm-m-formula.cm-number) {
  color: #164;
}
.sd-fx-modal__editor :deep(.cm-m-formula.cm-string),
.sd-fx-modal__editor :deep(.cm-m-formula.cm-text) {
  color: #a11;
}
.sd-fx-modal__editor :deep(.cm-m-formula.cm-keyword),
.sd-fx-modal__editor :deep(.cm-m-formula.cm-func) {
  color: #708;
}
.sd-fx-modal__editor :deep(.cm-m-formula.cm-operator),
.sd-fx-modal__editor :deep(.cm-m-formula.cm-symbol) {
  color: var(--sd-color-fg);
}
.sd-fx-modal__fx {
  /* 氚云 .func-btn：相对 .formula-content 中栏 bottom:130px */
  position: absolute;
  right: 12px;
  bottom: 130px;
  z-index: 3;
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  border: 1px solid var(--sd-color-border);
  border-radius: 4px;
  background: var(--sd-color-bg);
  color: var(--sd-color-fg);
  font-size: 12px;
  line-height: 22px;
  cursor: pointer;
  transition: all 0.3s;
}
.sd-fx-modal__fx-ico {
  flex-shrink: 0;
  margin-right: 4px;
}
.sd-fx-modal__fx:hover {
  color: var(--sd-color-primary);
  border-color: var(--sd-color-primary);
}
.sd-fx-modal__fx.on {
  color: var(--sd-color-primary);
  border-color: var(--sd-color-primary);
}
.sd-fx-modal__hints {
  /* 氚云 .CodeMirror-hints */
  position: absolute;
  z-index: 2500;
  min-width: 160px;
  max-height: 20em;
  margin: 0;
  padding: 0;
  overflow: auto;
  list-style: none;
  background: var(--sd-color-bg);
  border-radius: 3px;
  box-shadow: 2px 3px 5px rgba(0, 2, 6, 0.1);
  font-family: 'Fira Code', Menlo, Consolas, Courier, monospace;
  font-size: 90%;
}
.sd-fx-modal__hints li {
  margin: 2px 0;
  padding: 1px 10px;
  border-radius: 2px;
  color: var(--sd-color-secondary);
  white-space: pre;
  cursor: pointer;
}
.sd-fx-modal__hints li.is-func {
  /* cm-hint-func / cm-hint-keyword */
  color: var(--sd-color-secondary);
}
.sd-fx-modal__hints li.on,
.sd-fx-modal__hints li:hover {
  background: var(--sd-color-primary) !important;
  color: var(--sd-color-primary-fg) !important;
}
.sd-fx-modal__msg {
  /* 氚云 .editor-box_message + 内层 .formula-description（h=115 可滚） */
  position: relative;
  display: block;
  height: 115px;
  flex: 0 0 115px;
  flex-shrink: 0;
  padding: 8px 10px;
  overflow-x: hidden;
  overflow-y: auto;
  box-sizing: border-box;
}
.sd-fx-modal__err {
  margin: 0;
  font-size: 12px;
  line-height: 32px;
  color: var(--sd-color-danger);
}
/* 氚云前缀「校验信息: 」已含在 message 内 */
.sd-fx-modal__eg {
  margin: 0;
  padding: 0;
  list-style: none;
}
.sd-fx-modal__eg li {
  display: block;
  position: relative;
  margin: 0;
  line-height: 20px;
}
.sd-fx-modal__eg li span {
  font-size: 12px;
  color: var(--sd-color-secondary);
}
.sd-fx-modal__eg--tips li {
  display: block;
  padding-left: 0;
}
/* 氚云 tip .circle：左侧圆点 */
.sd-fx-modal__circle {
  display: block;
  position: relative;
  padding-left: 10px;
  font-size: 12px;
  line-height: 20px;
  color: var(--sd-color-secondary);
}
.sd-fx-modal__circle::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--sd-color-secondary);
}
.sd-fx-modal__func-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.sd-fx-modal__func-list button {
  display: block;
  width: 100%;
  line-height: 30px;
  padding: 0 12px 0 40px;
  border: 0;
  background: transparent;
  text-align: left;
  color: var(--sd-color-fg);
  font-size: 14px;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.3s;
  box-sizing: border-box;
}
.sd-fx-modal__func-list button:hover {
  background: var(--sd-color-primary-soft);
}
</style>
