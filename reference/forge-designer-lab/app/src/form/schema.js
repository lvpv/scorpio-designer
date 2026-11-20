import fieldCatalog from '../../../contract/form-field-props.json'
import leaveSample from '../../../fixtures/form-leave.schema.json'
import { builtinSpecOf, resolveComponentKey, shelfLabelOf, tritiumGroups } from './tritiumCatalog'
import { enhanceSpec } from './tritiumFieldEnhance'
import { normalizeTabs } from '@forge/form-plugins'

export const fieldSpecs = fieldCatalog.components

const specIndex = new Map()
for (const spec of fieldSpecs) {
  const enhanced = enhanceSpec(spec)
  specIndex.set(spec.type, enhanced)
  for (const alias of spec.aliases || [])
    specIndex.set(alias, enhanced)
}

export function specOf(componentKey) {
  const raw = specIndex.get(componentKey) || builtinSpecOf(componentKey) || null
  return raw ? enhanceSpec(raw) : null
}

/** 氚云四分组呈现；enabled=false 的灰显 */
export function groupedSpecs() {
  return tritiumGroups.map(group => ({
    name: group.name,
    items: group.items.map((item) => {
      const key = item.mapsTo || item.type
      const base = specOf(key) || builtinSpecOf(item.type) || { type: item.type, label: item.label }
      return {
        ...base,
        type: item.type,
        mapsTo: key,
        label: item.label,
        desc: item.desc || base.desc || '',
        enabled: item.enabled !== false,
        group: group.name,
      }
    }),
  }))
}

let sequence = 1

export function createField(shelfOrComponentKey, options = {}) {
  const resolved = resolveComponentKey(shelfOrComponentKey)
  const spec = specOf(resolved) || builtinSpecOf(shelfOrComponentKey) || builtinSpecOf(resolved)
  const props = {}
  for (const property of spec?.properties || []) {
    if (property.default !== undefined)
      props[property.key] = structuredClone(property.default)
  }
  if (shelfOrComponentKey === 'userMulti' || shelfOrComponentKey === 'orgMulti')
    props.multiple = true
  if (options.multiple)
    props.multiple = true

  const label = options.label || shelfLabelOf(shelfOrComponentKey) || spec?.label || shelfOrComponentKey
  return ensureField({
    id: `f_${Date.now().toString(36)}_${sequence++}`,
    componentKey: resolved,
    shelfType: shelfOrComponentKey,
    label,
    layout: { span: 24 },
    fieldBinding: { fieldCode: '' },
    props: resolved === 'columnLayout'
      ? { ...props, columns: props.columns || 2, ratio: props.ratio || '1-1' }
      : props,
    children: resolved === 'columnLayout' || resolved === 'tabs' || resolved === 'subTable' ? [] : undefined,
    required: false,
    readonly: ['seqNo', 'createdBy', 'owner', 'ownerDept', 'createdTime', 'modifiedTime'].includes(resolved),
    queryType: spec?.fieldDefaults?.queryType || 'eq',
  })
}

export function ensureField(field) {
  field.layout ||= { span: 24 }
  field.layout.span = 24
  field.fieldBinding ||= { fieldCode: '' }
  field.props ||= {}
  if (field.componentKey === 'columnLayout') {
    field.props.columns = Math.min(4, Math.max(2, Number(field.props.columns) || 2))
    field.props.ratio ||= field.props.columns === 2 ? '1-1' : field.props.columns === 3 ? '1-1-1' : '1-1-1-1'
    field.children ||= []
  }
  if (field.componentKey === 'tabs') {
    field.props.tabs = normalizeTabs(field.props.tabs)
    field.props.activeTabKey ||= field.props.tabs[0]?.key || ''
    if (!field.props.tabs.some(tab => tab.key === field.props.activeTabKey))
      field.props.activeTabKey = field.props.tabs[0]?.key || ''
    field.children ||= []
  }
  field.props.defaultValue ??= ''
  field.visibility ||= { hidden: !!field.hidden, when: '' }
  field.validation ||= { unique: false, minLength: null, maxLength: null, pattern: '', message: '' }
  field.linkage ||= []
  field.events ||= []
  field.style ||= {
    background: '',
    border: '',
    radius: null,
    padding: null,
    color: '',
    fontSize: null,
    align: 'left',
    className: '',
  }
  field.print ||= { hidden: false, breakAvoid: false }
  field.queryType ||= 'eq'
  field.dataSource ||= {
    enabled: false,
    sourceType: 'static',
    dictType: field.props.dictType || '',
    api: '',
    method: 'get',
    labelField: 'label',
    valueField: 'value',
  }
  if (['columnLayout', 'tabs', 'subTable'].includes(field.componentKey))
    field.children ||= []
  return field
}

export function ensureForm(schema) {
  schema.layout = {
    formOpenMode: 'modal',
    modalWidth: '800px',
    drawerPlacement: 'right',
    columns: 1,
    size: 'medium',
    labelPlacement: 'top',
    labelAlign: 'left',
    labelWidth: 'auto',
    rowGap: 16,
    columnGap: 16,
    collapseOverflow: false,
    visibleFieldCount: 8,
    ...schema.layout,
    // 氚云：纵列为主；强制覆盖样例里残留的多列栅格语义
    columns: 1,
    labelPlacement: 'top',
  }
  schema.description ??= ''
  schema.groupName ??= '未分组'
  schema.dataTitleField ??= ''
  schema.icon ??= '📋'
  schema.treeDisplay ??= false
  schema.viewPermissionMode ??= 'role'
  schema.singleTableMode ??= true
  schema.permissions ||= { viewPermission: '', editPermission: '', fieldRules: [] }
  schema.permissions.fieldRules ||= []
  schema.behavior = {
    draft: false,
    offlineSubmit: false,
    showFeedback: true,
    validateTrigger: 'blur',
    enableOpLog: false,
    enableComment: false,
    enableRemind: false,
    showOnPc: true,
    showOnMobile: true,
    ...schema.behavior,
  }
  // 氚云设计画布默认无底部取消/提交
  schema.buttons ||= { submitText: '提交', cancelText: '取消', showSubmit: false, showCancel: false }
  schema.buttons.showSubmit ??= false
  schema.buttons.showCancel ??= false
  schema.events ||= { init: '', submit: '' }
  schema.style ||= {
    padding: 24,
    background: '#ffffff',
    radius: 6,
    labelColor: '',
    className: '',
  }
  schema.subTables ||= []
  schema.components?.forEach(ensureField)
  return schema
}

export function cloneLeaveSample() {
  return structuredClone(leaveSample)
}

export function emptyForm() {
  return ensureForm({
    formKey: 'untitled',
    formName: '未命名表单',
    components: [],
  })
}
