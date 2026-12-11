/**
 * @scorpio/designer-ui —— 官方内置呈现层
 * 主题：import '@scorpio/designer-ui/style.css'（或本包入口已带 tokens）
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
  iconForFormulaField,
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
export { default as SdRate } from './components/SdRate.vue'
export { default as SdIconSelect } from './components/SdIconSelect.vue'
export { default as SdRadio } from './components/SdRadio.vue'
export { default as SdCheckboxField } from './components/SdCheckboxField.vue'
export { default as SdFileUpload } from './components/SdFileUpload.vue'
export { default as SdImageUpload } from './components/SdImageUpload.vue'
export { default as SdAddress } from './components/SdAddress.vue'
export { default as SdCascader } from './components/SdCascader.vue'
export { default as SdSignature } from './components/SdSignature.vue'
export { default as SdLocation } from './components/SdLocation.vue'
export { default as SdGroupTitle } from './components/SdGroupTitle.vue'
export { default as SdDescription } from './components/SdDescription.vue'
export { default as SdColumn } from './components/SdColumn.vue'
export { default as SdTabs } from './components/SdTabs.vue'
export { default as SdSubTable } from './components/SdSubTable.vue'
export { default as SdMoney } from './components/SdMoney.vue'
export { default as SdDictSelect } from './components/SdDictSelect.vue'
export { default as SdSystem } from './components/SdSystem.vue'
export { default as SdSeqNo } from './components/SdSeqNo.vue'
export { default as SdSeqPreview } from './components/SdSeqPreview.vue'
export { default as SdRichText } from './components/SdRichText.vue'
export { default as SdFormula } from './components/SdFormula.vue'
export { default as SdOrgSelect } from './components/SdOrgSelect.vue'
export { default as SdOrgScopeModal } from './primitives/SdOrgScopeModal.vue'
export { default as SdOrgDefaultModal } from './primitives/SdOrgDefaultModal.vue'

/** shadcn 思路基础件（源码内置，供设计器壳与后续控件复用） */
export { default as SdInputPrimitive } from './primitives/SdInputPrimitive.vue'
export { default as SdTextareaPrimitive } from './primitives/SdTextareaPrimitive.vue'
export { default as SdNumberPrimitive } from './primitives/SdNumberPrimitive.vue'
export { default as SdSelectPrimitive } from './primitives/SdSelectPrimitive.vue'
export { default as SdDatePrimitive } from './primitives/SdDatePrimitive.vue'
export { default as SdSwitchPrimitive } from './primitives/SdSwitchPrimitive.vue'
export { default as SdColorPicker } from './primitives/SdColorPicker.vue'
export { default as SdRatePrimitive } from './primitives/SdRatePrimitive.vue'
export { default as SdIconSelectPrimitive } from './primitives/SdIconSelectPrimitive.vue'
export { default as SdOrgSelectPrimitive } from './primitives/SdOrgSelectPrimitive.vue'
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
export { default as SdFormulaEditorModal } from './primitives/SdFormulaEditorModal.vue'
export type { FormulaOrgItem } from './primitives/formulaOrgTypes'
export { renderMarkdown, sanitizeHtml } from './markdown/renderMarkdown'
export { htmlToMarkdown } from './markdown/htmlToMarkdown'
export {
  filesFromClipboard,
  filterImageFiles,
  normalizeImageUploadFile,
  remirrorImageUrl,
  resolveImageSrc,
  sniffImageMime,
  stripUrlQuery,
} from './markdown/editorImage'

export {
  INPUT_DEFAULT_MAXLENGTH,
  INPUT_FORMAT_OPTIONS,
  INPUT_HARD_MAXLENGTH,
  TEXTAREA_DEFAULT_MAXLENGTH,
  TEXTAREA_HARD_MAXLENGTH,
  defaultMaxlengthForFormat,
  inputTypeForFormat,
  normalizeInputFormat,
  resolveInputMaxlength,
  resolveTextareaMaxlength,
  sanitizeInputByFormat,
  validateInputByFormat,
  validateInputMaxlength,
  validateTextareaMaxlength,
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
  defaultIconSelectNames,
  resolveIconSelectNames,
} from './iconSelectCatalog'

export {
  RATE_CATEGORY_OPTIONS,
  RATE_ICON_OPTIONS,
  defaultRateIconNames,
  isRateIconName,
  isRateNumberIcon,
  normalizeRateCategory,
  normalizeRateIcon,
  rateCategoryText,
  rateIconColor,
  rateIconGlyph,
  rateIconSelectNames,
} from './rateCatalog'
export type { RateCategory, RateIconName } from './rateCatalog'

export {
  SEQ_DATE_FORMAT_OPTIONS,
  SEQ_DIGITS_OPTIONS,
  SEQ_RESET_OPTIONS,
  SEQ_SEGMENT_COLORS,
  SYSTEM_FIELD_TYPES,
  buildSeqPreview,
  createSeqSegmentId,
  defaultSeqSegments,
  ensureSeqSegment,
  isSystemFieldType,
  normalizeSeqDateFormat,
  normalizeSeqDigits,
  normalizeSeqResetBy,
  normalizeSeqSegments,
  previewSeqNo,
  stringifySeqFieldValue,
  seqResetOptionsFor,
  seqResetPeriodKey,
  systemValueKey,
} from './seqCatalog'
export type {
  SeqDateFormat,
  SeqPreviewPart,
  SeqResetBy,
  SeqSegment,
  SeqSegmentKind,
  SystemFieldType,
} from './seqCatalog'

export {
  fieldAdaptersKey,
  missingAdapterHint,
} from './fieldAdapters'

export {
  pluginRegistryKey,
  resolvePluginRegistry,
} from './pluginRegistry'
export type { PluginRegistryRef } from './pluginRegistry'
export type {
  FieldAdapters,
  FilePreviewResult,
  ScanResult,
  UploadAdapterContext,
  UploadProgressInfo,
} from './fieldAdapters'

export {
  ORG_SCOPE_NONE,
  USER_FILL_FIELD_OPTIONS,
  buildOrgLookup,
  buildOrgTree,
  collectOrgSubtreeIds,
  flattenOrgTree,
  isOrgDeptType,
  isOrgFieldType,
  isOrgUserType,
  mergeOrgScopeIds,
  normalizeOrgSelection,
  normalizeScopeIds,
  orgAvatarLetter,
  orgFieldKind,
  orgFieldMultiple,
  orgSelectionModel,
  scopeIdsFromFieldValue,
  scopeOrgTree,
} from './orgCatalog'
export type {
  OrgEntity,
  OrgEntityKind,
  OrgSelectValue,
  OrgUserProfile,
  UserFillKey,
} from './orgCatalog'

export {
  USER_FILL_COMPAT,
  buildUserFillPatch,
  findFieldByCode,
  userProfileFromEntity,
} from './userFill'
export type { UserFillProfile } from './userFill'

export {
  ORG_SCOPE_PRESET_CURRENT_DEPT,
  filterUsersByOrgScope,
  normalizeOrgScopeConfig,
  normalizeOrgScopeItems,
  orgScopeConfigToProps,
  resolveOrgScopeNodeIds,
  scopeOrgTreeByConfig,
} from './orgScope'
export type {
  OrgDefaultConfirm,
  OrgScopeConfig,
  OrgScopeItem,
  OrgScopeKind,
} from './orgScope'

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
  DATE_SINGLE_OPTIONS_RESERVED,
  DATE_RANGE_OPTIONS,
  DATE_DISPLAY_FORMAT_OPTIONS,
  buildDateValue,
  canonicalizeDateValue,
  defaultDisplayFormatForPicker,
  defaultFormatForPicker,
  displayFormatOptionsForPicker,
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
  DateFormatSelectOption,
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

export {
  COMPACT_LAYOUT_MAX_WIDTH,
  compactLayoutKey,
  labelPositionVars,
} from './compactLayout'
export type { LabelPosition as CompactLabelPosition } from './compactLayout'

export {
  runChunkedUpload,
  createDemoChunkUpload,
  adapterCtxToHandlers,
} from './chunkUpload'
export type { ChunkUploadResult, ChunkUploadHandlers } from './chunkUpload'

export { EP_PARITY, epParitySummary } from './epParity'
export type { EpParityItem, EpParityStatus } from './epParity'

export {
  DEFAULT_REGION_OPTIONS,
} from './regionData'
export type { RegionNode } from './regionData'

export * as shadcn from './shadcn'

export const UI_PACKAGE = '@scorpio/designer-ui' as const
