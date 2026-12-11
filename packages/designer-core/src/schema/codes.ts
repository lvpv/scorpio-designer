/**
 * 编码工具（可被宿主覆盖）
 *
 * 默认：
 * 1. 表单 code：`D` + 16 位 hex
 * 2. 控件 code：`F` + 7 位数字
 *
 * 真实业务若规则不同，用 `configureCodes` / `setFieldCodeAllocator` 覆盖，
 * 不要在宿主再写一套发号逻辑分叉。
 */

export type FieldCodeResult = { code: string; nextSeq: number }

export type FieldCodeAllocator = (currentSeq?: number) => FieldCodeResult

export type FormCodeFactory = (random?: () => number) => string

export type CodePolicy = {
  /** 控件码前缀，默认 `F` */
  fieldPrefix?: string
  /** 数字位数，默认 7 */
  fieldDigits?: number
  /** 最大序号，默认 10^digits - 1 */
  fieldMaxSeq?: number
  /** 表单码前缀，默认 `D` */
  formPrefix?: string
  /** 表单码 hex 长度，默认 16 */
  formHexLength?: number
  /** 完全自定义控件发号（优先于 prefix/digits） */
  allocFieldCode?: FieldCodeAllocator
  /** 完全自定义表单码 */
  createFormCode?: FormCodeFactory
}

const defaultPolicy: Required<
  Pick<CodePolicy, 'fieldPrefix' | 'fieldDigits' | 'formPrefix' | 'formHexLength'>
> & { fieldMaxSeq: number } = {
  fieldPrefix: 'F',
  fieldDigits: 7,
  fieldMaxSeq: 9_999_999,
  formPrefix: 'D',
  formHexLength: 16,
}

let policy: CodePolicy = { ...defaultPolicy }

function resolveMaxSeq(): number {
  if (typeof policy.fieldMaxSeq === 'number') {
    return policy.fieldMaxSeq
  }
  const digits = policy.fieldDigits ?? defaultPolicy.fieldDigits
  return 10 ** digits - 1
}

/**
 * 配置全局编码策略。传 `null` 恢复默认。
 * Ruoyi / 其它宿主在嵌入设计器前调用一次即可。
 */
export function configureCodes(next: CodePolicy | null): void {
  policy = next ? { ...defaultPolicy, ...next } : { ...defaultPolicy }
}

/** @deprecated 请用 configureCodes({ allocFieldCode }) */
export function setFieldCodeAllocator(fn: FieldCodeAllocator | null): void {
  if (!fn) {
    const { allocFieldCode: _, ...rest } = policy
    policy = rest
    return
  }
  policy = { ...policy, allocFieldCode: fn }
}

/**
 * 生成表单随机编码。
 */
export function createFormCode(random: () => number = Math.random): string {
  if (policy.createFormCode) {
    return policy.createFormCode(random)
  }
  const prefix = policy.formPrefix ?? defaultPolicy.formPrefix
  const len = policy.formHexLength ?? defaultPolicy.formHexLength
  const hex = Array.from({ length: len }, () =>
    Math.floor(random() * 16).toString(16),
  ).join('')
  return `${prefix}${hex}`
}

/**
 * 按当前序号生成下一枚控件码。
 */
export function nextFieldCode(currentSeq = 0): FieldCodeResult {
  if (policy.allocFieldCode) {
    return policy.allocFieldCode(currentSeq)
  }
  const nextSeq = currentSeq + 1
  const max = resolveMaxSeq()
  if (nextSeq > max) {
    throw new Error(
      `[scorpio/core] fieldSeq overflow: max ${policy.fieldPrefix ?? 'F'}${String(max).padStart(policy.fieldDigits ?? 7, '0')}`,
    )
  }
  const prefix = policy.fieldPrefix ?? defaultPolicy.fieldPrefix
  const digits = policy.fieldDigits ?? defaultPolicy.fieldDigits
  return {
    code: `${prefix}${String(nextSeq).padStart(digits, '0')}`,
    nextSeq,
  }
}

/**
 * 拼出子表列完整键：`{子表对象码}.{控件码}`。
 */
export function subTableColumnKey(subTableCode: string, fieldCode: string): string {
  return `${subTableCode}.${fieldCode}`
}

/** 是否像当前策略下的控件码 */
export function isFieldCode(value: string): boolean {
  const prefix = policy.fieldPrefix ?? defaultPolicy.fieldPrefix
  const digits = policy.fieldDigits ?? defaultPolicy.fieldDigits
  return new RegExp(`^${escapeReg(prefix)}\\d{${digits}}$`).test(value)
}

/** 是否像当前策略下的表单码 */
export function isFormCode(value: string): boolean {
  const prefix = policy.formPrefix ?? defaultPolicy.formPrefix
  const len = policy.formHexLength ?? defaultPolicy.formHexLength
  return new RegExp(`^${escapeReg(prefix)}[0-9a-f]{${len}}$`, 'i').test(value)
}

function escapeReg(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
