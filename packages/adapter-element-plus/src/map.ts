/**
 * Element Plus 宿主适配：schema.type / props → EP 组件名与 props
 */
import type { FormFieldNode } from '@scorpio/designer-core'
import {
  DATE_PICKER_OPTIONS,
  normalizeDatePickerKind,
  type DatePickerKind,
} from '@scorpio/designer-ui'

export type EpComponentName =
  | 'ElInput'
  | 'ElInputNumber'
  | 'ElSelect'
  | 'ElDatePicker'
  | 'ElSwitch'
  | 'ElRadioGroup'
  | 'ElCheckboxGroup'
  | 'ElCascader'
  | 'ElUpload'
  | 'ElTabs'
  | 'ElColorPicker'
  | 'ElRate'

export type EpOption = { label: string; value: string | number | boolean }

/** schema.type → EP 组件名；布局 / 无 EP 对等物返回 null */
export function epComponentForType(type: string): EpComponentName | null {
  switch (type) {
    case 'input':
    case 'textarea':
    case 'location':
      return 'ElInput'
    case 'number':
    case 'money':
      return 'ElInputNumber'
    case 'select':
    case 'dictSelect':
      return 'ElSelect'
    case 'richText':
      return 'ElInput'
    case 'date':
    case 'dateRange':
      return 'ElDatePicker'
    case 'switch':
      return 'ElSwitch'
    case 'radio':
      return 'ElRadioGroup'
    case 'checkbox':
      return 'ElCheckboxGroup'
    case 'address':
      return 'ElCascader'
    case 'fileUpload':
    case 'imageUpload':
      return 'ElUpload'
    case 'tabs':
      return 'ElTabs'
    case 'color':
      return 'ElColorPicker'
    case 'rate':
      return 'ElRate'
    case 'groupTitle':
    case 'description':
    case 'column':
    case 'subTable':
    default:
      return null
  }
}

/** 日期 / 日期范围：props.picker ≡ EP DatePicker.type */
export function epDatePickerType(node: FormFieldNode): DatePickerKind {
  const fallback = node.type === 'dateRange' ? 'daterange' : 'date'
  return normalizeDatePickerKind(node.props?.picker ?? fallback)
}

/** 从 props.options 抽出 EP 选项 */
export function epOptionsFromNode(node: FormFieldNode): EpOption[] {
  const raw = node.props?.options
  if (!Array.isArray(raw) || !raw.length) return []
  return raw.map((item: { label?: string; value?: unknown }) => {
    const value =
      typeof item.value === 'string' ||
      typeof item.value === 'number' ||
      typeof item.value === 'boolean'
        ? item.value
        : String(item.value ?? '')
    return {
      label: item.label ?? String(value),
      value,
    }
  })
}

export function mapFieldToEpProps(
  node: FormFieldNode,
): Record<string, unknown> {
  const p = node.props ?? {}
  const type = node.type
  const common = {
    disabled: Boolean(p.disabled),
    readonly: Boolean(p.readonly),
    clearable: p.clearable !== false,
    placeholder: p.placeholder,
  }

  if (type === 'input') {
    return {
      ...common,
      type: p.showPassword ? 'password' : 'text',
      maxlength: p.maxlength,
      minlength: p.minlength,
      showWordLimit: Boolean(p.showWordLimit),
      showPassword: Boolean(p.showPassword),
    }
  }
  if (type === 'textarea') {
    return {
      ...common,
      type: 'textarea',
      rows: p.rows ?? 3,
      autosize: p.autosize,
      resize: p.resize,
      maxlength: p.maxlength,
      showWordLimit: Boolean(p.showWordLimit),
    }
  }
  if (type === 'location') {
    return {
      ...common,
      readonly: true,
      placeholder: p.placeholder ?? '请选择位置',
    }
  }
  if (type === 'number') {
    return {
      disabled: common.disabled,
      readonly: common.readonly,
      min: p.min,
      max: p.max,
      step: p.step ?? 1,
      precision: p.precision,
      controls: p.controls !== false,
      controlsPosition: p.controlsPosition ?? 'right',
      stepStrictly: Boolean(p.stepStrictly),
      valueOnClear: null,
    }
  }
  if (type === 'select') {
    return {
      ...common,
      filterable: Boolean(p.filterable),
      multiple: Boolean(p.multiple),
      collapseTags: Boolean(p.collapseTags),
      allowCreate: Boolean(p.allowCreate),
    }
  }
  if (type === 'date' || type === 'dateRange') {
    const picker = epDatePickerType(node)
    const firstDay =
      p.firstDayOfWeek == null || p.firstDayOfWeek === ''
        ? 1
        : Number(p.firstDayOfWeek)
    return {
      ...common,
      type: picker,
      format: p.displayFormat,
      valueFormat: p.displayFormat,
      startPlaceholder: p.startPlaceholder ?? '开始日期',
      endPlaceholder: p.endPlaceholder ?? '结束日期',
      rangeSeparator: p.rangeSeparator ?? '至',
      firstDayOfWeek: Number.isFinite(firstDay) ? firstDay : 1,
    }
  }
  if (type === 'switch') {
    return {
      disabled: common.disabled,
      inlinePrompt: Boolean(p.inlinePrompt),
      activeText: p.checkedText ?? '是',
      inactiveText: p.uncheckedText ?? '否',
    }
  }
  if (type === 'radio' || type === 'checkbox') {
    return {
      disabled: common.disabled,
      // EP RadioGroup / CheckboxGroup 用 flex direction 由宿主 CSS；透传供样式钩子
      direction: p.direction === 'vertical' ? 'vertical' : 'horizontal',
    }
  }
  if (type === 'address') {
    return {
      ...common,
      filterable: Boolean(p.filterable),
      separator: p.separator ?? ' / ',
      showAllLevels: p.showAllLevels !== false,
      checkStrictly: Boolean(p.checkStrictly),
      props: { checkStrictly: Boolean(p.checkStrictly) },
    }
  }
  if (type === 'fileUpload' || type === 'imageUpload') {
    return {
      disabled: common.disabled,
      limit: p.maxCount ?? 9,
      accept: p.accept ?? p.acceptTypes,
      multiple: true,
      listType: type === 'imageUpload' ? 'picture-card' : 'text',
      autoUpload: false,
    }
  }
  if (type === 'color') {
    return {
      disabled: common.disabled,
      showAlpha: Boolean(p.showAlpha),
      colorFormat: p.colorFormat ?? 'hex',
    }
  }
  if (type === 'tabs') {
    return {
      type: p.tabsType,
      tabPosition: p.tabPosition,
    }
  }
  return { ...common }
}

export { DATE_PICKER_OPTIONS }
