import { markRaw } from 'vue'
import * as P from './previews'

/**
 * 内置字段 componentKey → Preview 组件映射
 * @param {import('vue').Component} [fallback]
 */
export function createPreviewMap(fallback) {
  const Default = fallback ? markRaw(fallback) : markRaw(P.InputPreview)
  const map = {
    input: markRaw(P.InputPreview),
    text: markRaw(P.InputPreview),
    textarea: markRaw(P.TextareaPreview),
    number: markRaw(P.NumberPreview),
    money: markRaw(P.MoneyPreview),
    slider: markRaw(P.SliderPreview),
    rate: markRaw(P.RatePreview),
    switch: markRaw(P.SwitchPreview),
    radio: markRaw(P.ChoicePreview),
    radioButton: markRaw(P.ChoicePreview),
    checkbox: markRaw(P.ChoicePreview),
    select: markRaw(P.SelectFamilyPreview),
    dictSelect: markRaw(P.SelectFamilyPreview),
    customSelect: markRaw(P.SelectFamilyPreview),
    cascader: markRaw(P.SelectFamilyPreview),
    treeSelect: markRaw(P.SelectFamilyPreview),
    transfer: markRaw(P.SelectFamilyPreview),
    objectReference: markRaw(P.SelectFamilyPreview),
    recordSelector: markRaw(P.SelectFamilyPreview),
    date: markRaw(P.DateFamilyPreview),
    datetime: markRaw(P.DateFamilyPreview),
    daterange: markRaw(P.DateFamilyPreview),
    datetimerange: markRaw(P.DateFamilyPreview),
    month: markRaw(P.DateFamilyPreview),
    year: markRaw(P.DateFamilyPreview),
    createdTime: markRaw(P.SystemTimePreview),
    modifiedTime: markRaw(P.SystemTimePreview),
    userSelect: markRaw(P.UserPreview),
    userMulti: markRaw(P.UserPreview),
    orgTreeSelect: markRaw(P.DeptPreview),
    deptSelect: markRaw(P.DeptPreview),
    deptMulti: markRaw(P.DeptPreview),
    orgMulti: markRaw(P.DeptPreview),
    createdBy: markRaw(P.SystemPersonPreview),
    owner: markRaw(P.SystemPersonPreview),
    ownerDept: markRaw(P.SystemPersonPreview),
    regionTreeSelect: markRaw(P.AddressPreview),
    address: markRaw(P.AddressPreview),
    color: markRaw(P.ColorPreview),
    fileUpload: markRaw(P.UploadPreview),
    imageUpload: markRaw(P.UploadPreview),
    aiOcr: markRaw(P.UploadPreview),
    seqNo: markRaw(P.ReadonlyPreview),
    location: markRaw(P.ReadonlyPreview),
    formula: markRaw(P.ReadonlyPreview),
    summary: markRaw(P.ReadonlyPreview),
    refProp: markRaw(P.ReadonlyPreview),
    extension: markRaw(P.ReadonlyPreview),
    button: markRaw(P.ButtonPreview),
    signature: markRaw(P.SignaturePreview),
    columnLayout: markRaw(P.LayoutStubPreview),
    subTable: markRaw(P.LayoutStubPreview),
    tabs: markRaw(P.LayoutStubPreview),
    description: markRaw(P.LayoutStubPreview),
    groupTitle: markRaw(P.LayoutStubPreview),
  }
  return { map, Default }
}
