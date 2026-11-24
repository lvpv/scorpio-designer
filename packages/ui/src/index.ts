/**
 * @scorpio/ui —— 官方内置呈现层
 * 主题：import '@scorpio/ui/style.css'（或本包入口已带 tokens）
 * 覆盖：applyTheme() / 宿主写 --sd-* / themeToCss() 导出静态主题
 */
import './styles/tokens.css'

export { createBuiltinPlugins } from './createBuiltinPlugins'

export {
  fieldDisabled,
  fieldLocked,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from './fieldChrome'

export type {
  AddressValue,
  LocationValue,
  SdFieldProps,
  SelectOption,
  UploadFileItem,
} from './types'

export {
  THEME_TOKEN_CATALOG,
  THEME_EDITOR_TABS,
  THEME_COMPONENT_PRESETS,
  applyTheme,
  applyComponentTheme,
  clearTheme,
  clearComponentTheme,
  countThemeChanges,
  countComponentThemeChanges,
  getDefaultTheme,
  loadThemeOverrides,
  saveThemeOverrides,
  loadThemeComponents,
  saveThemeComponents,
  themeToCss,
  tokensForEditorTab,
} from './theme/tokenCatalog'
export type {
  ThemeEditorTab,
  ThemeOverrides,
  ThemeComponentOverridesMap,
  ThemeTokenCategory,
  ThemeTokenDef,
  ThemeTokenType,
} from './theme/tokenCatalog'

export { createTheme, getThemeToken } from './theme/createTheme'
export type {
  ResolvedTheme,
  ThemeAlgorithm,
  ThemeComponentOverrides,
  ThemeConfig,
  ThemeTokenMap,
} from './theme/createTheme'

export { DARK_TOKEN_OVERRIDES } from './theme/darkTokens'
export {
  COLOR_MODE_STORAGE_KEY,
  applyColorMode,
  colorModeToAlgorithm,
  loadColorMode,
  saveColorMode,
  toggleColorMode,
} from './theme/colorMode'
export type { ColorMode } from './theme/colorMode'

export { default as ThemeEditor } from './theme/ThemeEditor.vue'
export { default as SdConfigProvider } from './theme/SdConfigProvider.vue'

export { default as SdIcon } from './icons/SdIcon.vue'
export {
  BUILTIN_ICONS,
  hasIcon,
  iconForField,
  iconForNode,
  listBuiltinIcons,
  registerIcon,
  resolveIcon,
} from './icons/registry'
export type { BuiltinIconName } from './icons/registry'
export type { IconNode, IconName, IconPrimitiveAttrs } from './icons/types'

export { default as SdFieldLabel } from './components/SdFieldLabel.vue'
export { default as SdInput } from './components/SdInput.vue'
export { default as SdTextarea } from './components/SdTextarea.vue'
export { default as SdNumber } from './components/SdNumber.vue'
export { default as SdSelect } from './components/SdSelect.vue'
export { default as SdDate } from './components/SdDate.vue'
export { default as SdSwitch } from './components/SdSwitch.vue'
export { default as SdColor } from './components/SdColor.vue'
export { default as SdRadio } from './components/SdRadio.vue'
export { default as SdCheckboxField } from './components/SdCheckboxField.vue'
export { default as SdFileUpload } from './components/SdFileUpload.vue'
export { default as SdImageUpload } from './components/SdImageUpload.vue'
export { default as SdAddress } from './components/SdAddress.vue'
export { default as SdLocation } from './components/SdLocation.vue'
export { default as SdGroupTitle } from './components/SdGroupTitle.vue'
export { default as SdDescription } from './components/SdDescription.vue'
export { default as SdColumn } from './components/SdColumn.vue'
export { default as SdTabs } from './components/SdTabs.vue'
export { default as SdSubTable } from './components/SdSubTable.vue'
export { default as SdMoney } from './components/SdMoney.vue'
export { default as SdDictSelect } from './components/SdDictSelect.vue'
export { default as SdSystem } from './components/SdSystem.vue'
export { default as SdRichText } from './components/SdRichText.vue'
export { default as SdFormula } from './components/SdFormula.vue'

/** shadcn 思路基础件（源码内置，供设计器壳与后续控件复用） */
export { default as SdInputPrimitive } from './primitives/SdInputPrimitive.vue'
export { default as SdTextareaPrimitive } from './primitives/SdTextareaPrimitive.vue'
export { default as SdNumberPrimitive } from './primitives/SdNumberPrimitive.vue'
export { default as SdSelectPrimitive } from './primitives/SdSelectPrimitive.vue'
export { default as SdDatePrimitive } from './primitives/SdDatePrimitive.vue'
export { default as SdSwitchPrimitive } from './primitives/SdSwitchPrimitive.vue'
export { default as SdColorPicker } from './primitives/SdColorPicker.vue'
export { default as SdCascaderPrimitive } from './primitives/SdCascaderPrimitive.vue'
export { default as SdUploadPrimitive } from './primitives/SdUploadPrimitive.vue'
export { default as SdRadioGroupPrimitive } from './primitives/SdRadioGroupPrimitive.vue'
export { default as SdCheckboxGroupPrimitive } from './primitives/SdCheckboxGroupPrimitive.vue'
export { default as SdButton } from './primitives/SdButton.vue'
export { default as SdPagination } from './primitives/SdPagination.vue'
export { default as SdLabel } from './primitives/SdLabel.vue'
export { default as SdTextControl } from './primitives/SdTextControl.vue'
export { default as SdSelectControl } from './primitives/SdSelectControl.vue'
export { default as SdCheckbox } from './primitives/SdCheckbox.vue'
export { default as SdSeparator } from './primitives/SdSeparator.vue'
export { default as SdTabsPrimitive } from './primitives/SdTabsPrimitive.vue'
export type { SdTabsItem } from './primitives/tabsTypes'
export type { DateModel } from './primitives/SdDatePrimitive.vue'
export { default as SdMarkdownEditor } from './primitives/SdMarkdownEditor.vue'
export { default as SdMarkdownModal } from './primitives/SdMarkdownModal.vue'
export { renderMarkdown, sanitizeHtml } from './markdown/renderMarkdown'
export { htmlToMarkdown } from './markdown/htmlToMarkdown'

export {
  INPUT_FORMAT_OPTIONS,
  defaultMaxlengthForFormat,
  inputTypeForFormat,
  normalizeInputFormat,
  validateInputByFormat,
} from './inputFormat'
export type { InputFormat } from './inputFormat'

export {
  NUMBER_FORMAT_OPTIONS,
  normalizeNumberFormat,
} from './numberFormat'
export type { NumberFormat } from './numberFormat'

export {
  OPTION_COLOR_PRESETS,
  isPresetOptionColor,
  normalizeOptionColor,
  optionTagTextColor,
  presetColorAt,
} from './optionColors'

export {
  fieldAdaptersKey,
  missingAdapterHint,
} from './fieldAdapters'
export type {
  FieldAdapters,
  FilePreviewResult,
  ScanResult,
} from './fieldAdapters'

export {
  UNKNOWN_FILE_TYPE,
  isImageFile,
  listBuiltinFileExts,
  registerFileType,
  resolveFileType,
} from './fileTypes'
export type { FilePreviewKind, FileTypeMeta } from './fileTypes'

export {
  DATE_PICKER_OPTIONS,
  DATE_SINGLE_OPTIONS,
  DATE_RANGE_OPTIONS,
  DATE_DISPLAY_FORMAT_OPTIONS,
  buildDateValue,
  canonicalizeDateValue,
  defaultFormatForPicker,
  formatDateDisplay,
  formatRangeDisplay,
  formatWeekDisplay,
  isoWeekInfo,
  mondayOfIsoWeek,
  normalizeDateDisplayFormat,
  normalizeDatePickerKind,
  isDateRangeKind,
  isDateMultiKind,
  isQuarterKind,
  DATE_RANGE_KINDS,
  DATE_MULTI_KINDS,
  panelModeForFormat,
  panelModeForPicker,
  parseDateTime,
  parseQuarter,
  placeholderForPicker,
  resolveDatePicker,
  todayYmd,
  toIsoWeekString,
  toQuarterString,
  toYmd,
} from './dateFormat'
export type {
  DateDisplayFormat,
  DatePanelMode,
  DatePickerKind,
  ParsedDateTime,
} from './dateFormat'

export { builtinDateShortcuts } from './dateShortcuts'
export type { DateShortcutItem, DateShortcutValue } from './dateShortcuts'

export {
  COLUMN_RATIO_PRESETS,
  gridTemplateFromRatio,
  normalizeColumnCount,
  parseRatioFlex,
  ratioPresetsOf,
} from './columnLayout'

export { EP_PARITY, epParitySummary } from './epParity'
export type { EpParityItem, EpParityStatus } from './epParity'

export {
  DEFAULT_REGION_OPTIONS,
} from './regionData'
export type { RegionNode } from './regionData'

export * as shadcn from './shadcn'

export const UI_PACKAGE = '@scorpio/ui' as const
