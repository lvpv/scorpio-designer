/**
 * 子表列宽：氚云 GridViewControlWidthMap 为底，整体略放宽一档。
 * props.columnWidth / 运行态 widthOverrides 可覆盖。
 */

export const GRID_COL_WIDTH_BY_KEY = {
  input: 180,
  textarea: 288,
  date: 200,
  datetime: 200,
  number: 180,
  radio: 180,
  radioButton: 180,
  checkbox: 144,
  select: 180,
  switch: 144,
  fileUpload: 288,
  imageUpload: 214,
  address: 288,
  location: 180,
  userSelect: 214,
  userMulti: 288,
  orgTreeSelect: 214,
  deptSelect: 214,
  deptMulti: 288,
  orgMulti: 288,
  seqNo: 180,
  createdBy: 180,
  owner: 180,
  ownerDept: 180,
  createdTime: 192,
  modifiedTime: 192,
  description: 192,
  refForm: 214,
  refProp: 200,
  refMulti: 288,
  formula: 144,
  summary: 144,
  signature: 214,
  aiOcr: 320,
  money: 180,
  dictSelect: 180,
  customSelect: 180,
  cascader: 200,
  treeSelect: 200,
  regionTreeSelect: 288,
}

export const GRID_COL_DEFAULT_WIDTH = 180

export function defaultWidthForKey(componentKey) {
  return GRID_COL_WIDTH_BY_KEY[componentKey] || GRID_COL_DEFAULT_WIDTH
}

export function gridColWidthPx(element, overrideMap) {
  const id = element?.id
  if (id && overrideMap && Number(overrideMap[id]) > 0)
    return Number(overrideMap[id])
  const custom = Number(element?.props?.columnWidth)
  if (custom > 0)
    return custom
  return defaultWidthForKey(element?.componentKey)
}

export function gridColStyle(element, overrideMap) {
  const w = gridColWidthPx(element, overrideMap)
  return {
    width: `${w}px`,
    minWidth: `${w}px`,
    maxWidth: `${w}px`,
    flex: `0 0 ${w}px`,
  }
}
