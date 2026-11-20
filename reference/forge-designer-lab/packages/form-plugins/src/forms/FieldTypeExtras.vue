<script setup>
/**
 * 氚云「基础」页签中的类型专有项（紧跟共性字段）。
 * 完整属性列表仍在「属性」页签（selectedSpec.properties）。
 */
import { computed, inject, watch } from 'vue'
import { designerKey, formRuntimeKey } from '@forge/designer-core'
import OptionsEditor from './OptionsEditor.vue'
import './pickerShared.css'

const designer = inject(designerKey)
const runtime = inject(formRuntimeKey, null)
const UserPicker = computed(() => runtime?.UserPicker || null)
const DeptPicker = computed(() => runtime?.DeptPicker || null)
const key = computed(() => designer.selected?.componentKey || '')

const showOptions = computed(() => ['radio', 'radioButton', 'checkbox', 'select'].includes(key.value))
const showTextFormat = computed(() => key.value === 'input')
const showTextareaRows = computed(() => key.value === 'textarea')
const showDateFormat = computed(() => ['date', 'datetime', 'month', 'year'].includes(key.value))
const showNumberExtras = computed(() => key.value === 'number')
const showMoneyExtras = computed(() => key.value === 'money')
const showSwitchTexts = computed(() => key.value === 'switch')
const showUpload = computed(() => ['fileUpload', 'imageUpload'].includes(key.value))
const showAddress = computed(() => key.value === 'regionTreeSelect' || key.value === 'address')
const showUser = computed(() => ['userSelect', 'userMulti'].includes(key.value))
const showOrg = computed(() => ['orgTreeSelect', 'deptSelect', 'deptMulti', 'orgMulti'].includes(key.value))
const userMulti = computed(() => key.value === 'userMulti')
const orgMulti = computed(() => key.value === 'deptMulti' || key.value === 'orgMulti')
const showSeq = computed(() => key.value === 'seqNo')
const showFormula = computed(() => ['formula', 'summary'].includes(key.value))
const showButton = computed(() => key.value === 'button')
const showRef = computed(() => ['objectReference', 'recordSelector', 'refProp'].includes(key.value))
const showDict = computed(() => key.value === 'dictSelect')
const showDesc = computed(() => key.value === 'description')
const showSignature = computed(() => key.value === 'signature')
const showSystemTime = computed(() => ['createdTime', 'modifiedTime'].includes(key.value))
const showExtension = computed(() => key.value === 'extension')
const showSubTable = computed(() => key.value === 'subTable')

const defaultModes = [
  { label: '固定值', value: 'fixed' },
  { label: '公式', value: 'formula' },
  { label: '当前用户', value: 'currentUser' },
]
const orgDefaultModes = [
  { label: '固定值', value: 'fixed' },
  { label: '公式', value: 'formula' },
  { label: '当前用户部门', value: 'currentDept' },
]

const USER_FILL_FIELDS = [
  { key: 'department', label: '部门' },
  { key: 'gender', label: '性别' },
  { key: 'email', label: '邮件' },
  { key: 'mobile', label: '手机' },
  { key: 'employeeNo', label: '工号' },
  { key: 'position', label: '职位' },
  { key: 'joinDate', label: '入职日期' },
]

/**
 * 人员属性 → 可填充的同类型控件（含子表列）。
 * 氚云规则：部门只能落到部门类；入职日期只能落到日期类；禁止跨类型。
 */
const FILL_COMPAT = {
  department: ['orgTreeSelect', 'deptSelect', 'deptMulti', 'orgMulti', 'ownerDept'],
  gender: ['input', 'textarea', 'select', 'radio', 'radioButton', 'dictSelect'],
  email: ['input', 'textarea'],
  mobile: ['input', 'textarea'],
  employeeNo: ['input', 'textarea', 'number'],
  position: ['input', 'textarea', 'select', 'dictSelect'],
  joinDate: ['date', 'datetime', 'month', 'year'],
}

const LAYOUT_KEYS = new Set(['columnLayout', 'tabs', 'groupTitle', 'description', 'subTable'])

function isFillCompatible(attrKey, field) {
  if (!field?.componentKey)
    return false
  const allow = FILL_COMPAT[attrKey] || ['input']
  return allow.includes(field.componentKey)
}

function collectFillTargets(allowedKeys) {
  const allow = new Set(allowedKeys)
  const flat = []
  const walk = (items, prefix = '') => {
    for (const f of items || []) {
      if (!f)
        continue
      if (f.componentKey === 'subTable') {
        // 氚云：子表.列名
        const subPrefix = f.label ? `${f.label}.` : ''
        walk(f.children, subPrefix)
        continue
      }
      if (LAYOUT_KEYS.has(f.componentKey)) {
        if (f.children?.length)
          walk(f.children, prefix)
        continue
      }
      if (f.id === designer.selected?.id || !f.label)
        continue
      if (!allow.has(f.componentKey))
        continue
      flat.push({ label: `${prefix}${f.label}`, value: f.id })
    }
  }
  walk(designer.schema?.components || [])
  return [{ label: '当前表单控件', value: '' }, ...flat]
}

const fillOptionsByAttr = computed(() => {
  const map = {}
  for (const item of USER_FILL_FIELDS)
    map[item.key] = collectFillTargets(FILL_COMPAT[item.key] || ['input'])
  return map
})

const fillMap = computed(() => designer.selected?.props?.fillMap || {})

function setFillTarget(attrKey, fieldId) {
  if (fieldId) {
    const target = designer.findFieldById?.(fieldId)
    if (!isFillCompatible(attrKey, target))
      return
  }
  const next = { ...fillMap.value, [attrKey]: fieldId || '' }
  designer.setProp('fillMap', next)
}

/** 清掉历史跨类型误配（如部门落到单行文本） */
watch(
  () => [designer.selected?.id, designer.selected?.componentKey],
  () => {
    if (!showUser.value || !designer.selected)
      return
    const map = designer.selected.props?.fillMap
    if (!map || typeof map !== 'object')
      return
    let dirty = false
    const next = { ...map }
    for (const [attrKey, targetId] of Object.entries(next)) {
      if (!targetId)
        continue
      const target = designer.findFieldById?.(targetId)
      if (!isFillCompatible(attrKey, target)) {
        next[attrKey] = ''
        dirty = true
      }
    }
    if (dirty)
      designer.setProp('fillMap', next)
  },
  { immediate: true },
)

function fillOptionsOf(attrKey) {
  return fillOptionsByAttr.value[attrKey] || [{ label: '当前表单控件', value: '' }]
}

const resultTypes = [
  { label: '数字', value: 'number' },
  { label: '文本', value: 'text' },
  { label: '日期', value: 'date' },
]
const rowHeights = [
  { label: '紧凑', value: 'compact' },
  { label: '标准', value: 'common' },
  { label: '适中', value: 'medium' },
]

const formatOptions = [
  { label: '普通文本', value: 'text' },
  { label: '手机号', value: 'mobile' },
  { label: '电话', value: 'tel' },
  { label: '邮箱', value: 'email' },
  { label: '身份证', value: 'idCard' },
]
const dateFormats = [
  { label: '年-月-日', value: 'yyyy-MM-dd' },
  { label: '年-月-日 时:分', value: 'yyyy-MM-dd HH:mm' },
  { label: '年-月-日 时:分:秒', value: 'yyyy-MM-dd HH:mm:ss' },
  { label: '年-月', value: 'yyyy-MM' },
  { label: '年', value: 'yyyy' },
]
const regionLevels = [
  { label: '省', value: 1 },
  { label: '省-市', value: 2 },
  { label: '省-市-县', value: 3 },
  { label: '省-市-县-街道', value: 4 },
]
const seqDateFormats = [
  { label: 'yyyyMMdd', value: 'yyyyMMdd' },
  { label: 'yyyyMM', value: 'yyyyMM' },
  { label: 'yyyy', value: 'yyyy' },
  { label: '无日期', value: 'none' },
]
const seqReset = [
  { label: '按日', value: 'day' },
  { label: '按月', value: 'month' },
  { label: '按年', value: 'year' },
  { label: '不重置', value: 'never' },
]
const directions = [
  { label: '横向', value: 'horizontal' },
  { label: '纵向', value: 'vertical' },
]
</script>

<template>
  <template v-if="designer.selected">
    <n-form-item v-if="showTextFormat" label="格式">
      <n-select
        :value="designer.selected.props.format || 'text'"
        :options="formatOptions"
        @update:value="designer.setProp('format', $event)"
      />
    </n-form-item>
    <div v-if="showTextFormat" class="switches tight">
      <label><span>允许扫码输入</span><n-switch :value="!!designer.selected.props.scanInput" size="small" @update:value="designer.setProp('scanInput', $event)" /></label>
      <label><span>可修改扫码结果</span><n-switch :value="designer.selected.props.scanEditable !== false" size="small" @update:value="designer.setProp('scanEditable', $event)" /></label>
      <label><span>AI 语音录入</span><n-switch :value="!!designer.selected.props.aiVoice" size="small" @update:value="designer.setProp('aiVoice', $event)" /></label>
    </div>

    <n-form-item v-if="showTextareaRows" label="可见行数">
      <n-input-number
        :value="designer.selected.props.rows || 3"
        :min="2"
        :max="20"
        style="width: 100%"
        @update:value="designer.setProp('rows', $event)"
      />
    </n-form-item>
    <div v-if="showTextareaRows" class="switches tight">
      <label><span>AI 语音录入</span><n-switch :value="!!designer.selected.props.aiVoice" size="small" @update:value="designer.setProp('aiVoice', $event)" /></label>
    </div>

    <n-form-item v-if="showDateFormat" label="显示格式">
      <n-select
        :value="designer.selected.props.displayFormat || designer.selected.props.format || 'yyyy-MM-dd'"
        :options="dateFormats"
        @update:value="designer.setProp('displayFormat', $event)"
      />
    </n-form-item>
    <div v-if="key === 'date'" class="switches tight">
      <label><span>默认当天</span><n-switch :value="!!designer.selected.props.defaultToday" size="small" @update:value="designer.setProp('defaultToday', $event)" /></label>
    </div>

    <div v-if="showNumberExtras" class="switches tight">
      <label><span>千分位</span><n-switch :value="!!designer.selected.props.thousandSeparator" size="small" @update:value="designer.setProp('thousandSeparator', $event)" /></label>
    </div>
    <n-form-item v-if="showNumberExtras" label="小数精度">
      <n-input-number
        :value="designer.selected.props.precision ?? null"
        :min="0"
        :max="8"
        style="width: 100%"
        clearable
        @update:value="designer.setProp('precision', $event)"
      />
    </n-form-item>

    <template v-if="showMoneyExtras">
      <n-form-item label="货币符号">
        <n-input :value="designer.selected.props.currencySymbol || '¥'" @update:value="designer.setProp('currencySymbol', $event)" />
      </n-form-item>
      <div class="switches tight">
        <label><span>显示大写</span><n-switch :value="!!designer.selected.props.showChinese" size="small" @update:value="designer.setProp('showChinese', $event)" /></label>
      </div>
    </template>

    <template v-if="showSwitchTexts">
      <n-form-item label="开启文案">
        <n-input :value="designer.selected.props.checkedText || '是'" @update:value="designer.setProp('checkedText', $event)" />
      </n-form-item>
      <n-form-item label="关闭文案">
        <n-input :value="designer.selected.props.uncheckedText || '否'" @update:value="designer.setProp('uncheckedText', $event)" />
      </n-form-item>
    </template>

    <n-form-item v-if="showOptions && (key === 'radio' || key === 'radioButton' || key === 'checkbox')" label="排列方式">
      <n-select
        :value="designer.selected.props.direction || 'horizontal'"
        :options="directions"
        @update:value="designer.setProp('direction', $event)"
      />
    </n-form-item>
    <n-form-item v-if="showOptions" label="选项">
      <OptionsEditor
        :model-value="designer.selected.props.options || []"
        :colorful="!!designer.selected.props.colorful"
        @update:model-value="designer.setProp('options', $event)"
        @update:colorful="designer.setProp('colorful', $event)"
      />
    </n-form-item>

    <template v-if="showUpload">
      <n-form-item label="最大数量">
        <n-input-number :value="designer.selected.props.maxCount || 9" :min="1" :max="99" style="width: 100%" @update:value="designer.setProp('maxCount', $event)" />
      </n-form-item>
      <n-form-item :label="key === 'imageUpload' ? '单图上限(MB)' : '单文件上限(MB)'">
        <n-input-number
          :value="designer.selected.props.maxSize || (key === 'imageUpload' ? 10 : 20)"
          :min="1"
          style="width: 100%"
          @update:value="designer.setProp('maxSize', $event)"
        />
      </n-form-item>
      <n-form-item label="允许类型">
        <n-input
          :value="designer.selected.props.acceptTypes || (key === 'imageUpload' ? '.jpg,.jpeg,.png,.gif,.webp' : '')"
          :placeholder="key === 'imageUpload' ? '.jpg,.png' : '.pdf,.doc,.xlsx'"
          @update:value="designer.setProp('acceptTypes', $event)"
        />
      </n-form-item>
      <div v-if="key === 'imageUpload'" class="switches tight">
        <label><span>允许拍照</span><n-switch :value="!!designer.selected.props.enableCamera" size="small" @update:value="designer.setProp('enableCamera', $event)" /></label>
      </div>
    </template>

    <template v-if="showAddress">
      <n-form-item label="地址格式">
        <n-select :value="designer.selected.props.level || 3" :options="regionLevels" @update:value="designer.setProp('level', $event)" />
      </n-form-item>
      <div class="switches tight">
        <label><span>显示详细地址</span><n-switch :value="designer.selected.props.showDetail !== false" size="small" @update:value="designer.setProp('showDetail', $event)" /></label>
      </div>
    </template>

    <template v-if="showUser">
      <n-form-item label="默认值">
        <n-select
          :value="designer.selected.props.defaultValueMode || 'fixed'"
          :options="defaultModes"
          @update:value="designer.setProp('defaultValueMode', $event)"
        />
      </n-form-item>
      <n-form-item v-if="(designer.selected.props.defaultValueMode || 'fixed') === 'fixed'" :show-label="false">
        <component
          :is="UserPicker"
          v-if="UserPicker"
          :model-value="userMulti ? (Array.isArray(designer.selected.props.defaultValue) ? designer.selected.props.defaultValue : []) : (designer.selected.props.defaultValue || null)"
          :multiple="userMulti"
          placeholder="请选择默认人员"
          @update:model-value="designer.setProp('defaultValue', $event)"
        />
      </n-form-item>
      <n-form-item v-else-if="designer.selected.props.defaultValueMode === 'formula'" :show-label="false">
        <n-input
          :value="designer.selected.props.defaultFormula || ''"
          type="textarea"
          :rows="2"
          placeholder="输入公式"
          @update:value="designer.setProp('defaultFormula', $event)"
        />
      </n-form-item>
      <n-form-item label="人员选择范围">
        <component
          :is="UserPicker"
          v-if="UserPicker"
          :model-value="Array.isArray(designer.selected.props.selectScopeIds) ? designer.selected.props.selectScopeIds : []"
          multiple
          placeholder="留空为全部人员"
          @update:model-value="designer.setProp('selectScopeIds', $event)"
        />
      </n-form-item>
      <n-form-item label="人员信息填充" class="pk-fill-item">
        <div class="pk-fill-wrap">
          <p class="insp-hint">选择人员后，将</p>
          <div class="pk-fill-list">
            <div v-for="item in USER_FILL_FIELDS" :key="item.key" class="pk-fill-row">
              <span class="pk-fill-row__label">{{ item.label }}</span>
              <span class="pk-fill-row__mid">的值填充到</span>
              <n-select
                class="pk-fill-row__select"
                :value="fillMap[item.key] || ''"
                :options="fillOptionsOf(item.key)"
                size="small"
                :consistent-menu-width="false"
                @update:value="setFillTarget(item.key, $event)"
              />
            </div>
          </div>
        </div>
      </n-form-item>
      <div class="insp-radio-row">
        <span class="insp-radio-row__label">允许控件所选人员查看数据</span>
        <n-radio-group
          :value="designer.selected.props.allowViewData ? 'yes' : 'no'"
          name="allowViewData"
          @update:value="designer.setProp('allowViewData', $event === 'yes')"
        >
          <n-radio value="yes">允许</n-radio>
          <n-radio value="no">不允许</n-radio>
        </n-radio-group>
      </div>
    </template>

    <template v-if="showOrg">
      <n-form-item label="默认值">
        <n-select
          :value="designer.selected.props.defaultValueMode || 'fixed'"
          :options="orgDefaultModes"
          @update:value="designer.setProp('defaultValueMode', $event)"
        />
      </n-form-item>
      <n-form-item v-if="(designer.selected.props.defaultValueMode || 'fixed') === 'fixed'" :show-label="false">
        <component
          :is="DeptPicker"
          v-if="DeptPicker"
          :model-value="orgMulti ? (Array.isArray(designer.selected.props.defaultValue) ? designer.selected.props.defaultValue : []) : (designer.selected.props.defaultValue || null)"
          :multiple="orgMulti"
          placeholder="请选择默认部门"
          @update:model-value="designer.setProp('defaultValue', $event)"
        />
      </n-form-item>
      <n-form-item v-else-if="designer.selected.props.defaultValueMode === 'formula'" :show-label="false">
        <n-input
          :value="designer.selected.props.defaultFormula || ''"
          type="textarea"
          :rows="2"
          placeholder="输入公式"
          @update:value="designer.setProp('defaultFormula', $event)"
        />
      </n-form-item>
      <n-form-item label="部门选择范围">
        <component
          :is="DeptPicker"
          v-if="DeptPicker"
          :model-value="Array.isArray(designer.selected.props.selectScopeIds) ? designer.selected.props.selectScopeIds : []"
          multiple
          placeholder="留空为全部部门"
          @update:model-value="designer.setProp('selectScopeIds', $event)"
        />
      </n-form-item>
      <n-form-item label="悬浮提示">
        <n-input
          type="textarea"
          :rows="2"
          :value="designer.selected.props.tooltip || ''"
          placeholder="鼠标悬停提示"
          @update:value="designer.setProp('tooltip', $event)"
        />
      </n-form-item>
    </template>

    <template v-if="showSeq">
      <n-form-item label="日期格式">
        <n-select :value="designer.selected.props.dateFormat || 'yyyyMMdd'" :options="seqDateFormats" @update:value="designer.setProp('dateFormat', $event)" />
      </n-form-item>
      <n-form-item label="自增位数">
        <n-input-number :value="designer.selected.props.digits || 4" :min="1" :max="10" style="width: 100%" @update:value="designer.setProp('digits', $event)" />
      </n-form-item>
      <n-form-item label="重置周期">
        <n-select :value="designer.selected.props.resetBy || 'day'" :options="seqReset" @update:value="designer.setProp('resetBy', $event)" />
      </n-form-item>
      <n-form-item label="前缀">
        <n-input :value="designer.selected.props.prefix || ''" @update:value="designer.setProp('prefix', $event)" />
      </n-form-item>
    </template>

    <n-form-item v-if="showFormula" :label="key === 'summary' ? '汇总公式' : '公式表达式'">
      <n-input
        type="textarea"
        :rows="3"
        :value="designer.selected.props.expression || ''"
        placeholder='如 SUM({amount}) 或 {price}*{qty}'
        @update:value="designer.setProp('expression', $event)"
      />
    </n-form-item>
    <n-form-item v-if="showFormula" label="结果类型">
      <n-select
        :value="designer.selected.props.resultType || 'number'"
        :options="key === 'summary' ? resultTypes.filter(item => item.value !== 'date') : resultTypes"
        @update:value="designer.setProp('resultType', $event)"
      />
    </n-form-item>

    <template v-if="showButton">
      <n-form-item label="按钮文字">
        <n-input :value="designer.selected.props.text || designer.selected.label || '按钮'" @update:value="designer.setProp('text', $event)" />
      </n-form-item>
      <n-form-item label="按钮类型">
        <n-select
          :value="designer.selected.props.buttonType || 'primary'"
          :options="[
            { label: '主要', value: 'primary' },
            { label: '次要', value: 'default' },
            { label: '虚线', value: 'dashed' },
          ]"
          @update:value="designer.setProp('buttonType', $event)"
        />
      </n-form-item>
    </template>

    <template v-if="showRef">
      <n-form-item v-if="key !== 'refProp'" label="关联表单">
        <n-input :value="designer.selected.props.targetObject || ''" placeholder="对象编码" @update:value="designer.setProp('targetObject', $event)" />
      </n-form-item>
      <n-form-item v-if="key === 'objectReference'" label="显示字段">
        <n-input :value="designer.selected.props.displayField || ''" @update:value="designer.setProp('displayField', $event)" />
      </n-form-item>
      <n-form-item v-if="key === 'refProp'" label="关联字段">
        <n-input :value="designer.selected.props.refField || ''" @update:value="designer.setProp('refField', $event)" />
      </n-form-item>
    </template>

    <n-form-item v-if="showDict" label="字典类型">
      <n-input :value="designer.selected.props.dictType || designer.selected.dataSource?.dictType || ''" @update:value="designer.setProp('dictType', $event)" />
    </n-form-item>

    <n-form-item v-if="showDesc" label="说明内容">
      <n-input
        type="textarea"
        :rows="4"
        :value="designer.selected.props.content || ''"
        placeholder="请填写说明文字，可写简单 HTML"
        @update:value="designer.setProp('content', $event)"
      />
    </n-form-item>
    <div v-if="showDesc" class="switches tight">
      <label><span>按 HTML 渲染</span><n-switch :value="!!designer.selected.props.contentIsHtml" size="small" @update:value="designer.setProp('contentIsHtml', $event)" /></label>
    </div>

    <template v-if="showSubTable">
      <n-form-item label="行高">
        <n-select
          :value="designer.selected.props.rowHeight || 'common'"
          :options="rowHeights"
          @update:value="designer.setProp('rowHeight', $event)"
        />
      </n-form-item>
      <div class="switches tight">
        <label><span>显示勾选列</span><n-switch :value="designer.selected.props.showCheck !== false" size="small" @update:value="designer.setProp('showCheck', $event)" /></label>
        <label><span>显示序号列</span><n-switch :value="designer.selected.props.showSeq !== false" size="small" @update:value="designer.setProp('showSeq', $event)" /></label>
      </div>
    </template>

    <n-form-item v-if="showSignature" label="笔触颜色">
      <n-input :value="designer.selected.props.penColor || '#1f2329'" @update:value="designer.setProp('penColor', $event)" />
    </n-form-item>

    <n-form-item v-if="showSystemTime" label="显示格式">
      <n-select
        :value="designer.selected.props.displayFormat || 'yyyy-MM-dd HH:mm:ss'"
        :options="[
          { label: '年-月-日 时:分:秒', value: 'yyyy-MM-dd HH:mm:ss' },
          { label: '年-月-日 时:分', value: 'yyyy-MM-dd HH:mm' },
        ]"
        @update:value="designer.setProp('displayFormat', $event)"
      />
    </n-form-item>

    <n-form-item v-if="showExtension" label="扩展标识">
      <n-input :value="designer.selected.props.extKey || ''" @update:value="designer.setProp('extKey', $event)" />
    </n-form-item>
  </template>
</template>

<style scoped>
.switches.tight {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  margin: 0 0 12px;
  padding: 0;
  border: 0;
}
.switches.tight label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text);
}
</style>
