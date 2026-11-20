/**
 * 编码工具
 *
 * 两套互不混淆的编码：
 * 1. 表单 code：随机串，标识整张表
 * 2. 控件 code：F + 7 位，主表与子表共用同一序号池
 *
 * 库本身不建物理表；宿主建表时用这些 code 当表名/列名。
 */

/**
 * 生成表单随机编码。
 * 形态为 `D` + 16 位十六进制，便于辨认；不追求与氚云像素兼容。
 *
 * @param random - 可注入的 0~1 随机源，便于单测稳定复现；默认 `Math.random`
 * @returns 形如 `D` + 16 位 hex 的表单编码
 */
export function createFormCode(random: () => number = Math.random): string {
  const hex = Array.from({ length: 16 }, () =>
    Math.floor(random() * 16).toString(16),
  ).join('')
  return `D${hex}`
}

/**
 * 按当前序号生成下一枚控件 F 码。
 *
 * @param currentSeq - `schema.fieldSeq` 当前值；从未分配过时传 `0`
 * @returns `code` 新 F 码；`nextSeq` 应写回 `schema.fieldSeq` 的新值
 */
export function nextFieldCode(currentSeq = 0): { code: string; nextSeq: number } {
  const nextSeq = currentSeq + 1
  if (nextSeq > 9_999_999) {
    throw new Error('[scorpio/core] fieldSeq overflow: max F9999999')
  }
  return {
    code: `F${String(nextSeq).padStart(7, '0')}`,
    nextSeq,
  }
}

/**
 * 拼出子表列完整键：`{子表对象码}.{Fxxxxxxx}`。
 * 一期可不做子表 UI，但键规则先固定，避免日后改契约。
 *
 * @param subTableCode - 子表对象编码（与表单 code 同族的随机码，不是 F 码）
 * @param fieldCode - 列上的控件 F 码，如 `F0000033`
 * @returns 点号连接的完整键，可作物理列名
 */
export function subTableColumnKey(subTableCode: string, fieldCode: string): string {
  if (!subTableCode || !fieldCode) {
    throw new Error('[scorpio/core] subTableColumnKey requires both codes')
  }
  return `${subTableCode}.${fieldCode}`
}

/**
 * 判断字符串是否为合法控件 F 码（`F` + 恰好 7 位数字）。
 *
 * @param code - 待检测字符串
 * @returns 是否匹配 `F#######`
 */
export function isFieldCode(code: string): boolean {
  return /^F\d{7}$/.test(code)
}

/**
 * 判断是否为非空表单编码（形态宽松，只要求非空字符串）。
 *
 * @param code - 待检测字符串
 * @returns 是否可作为表单 code
 */
export function isFormCode(code: string): boolean {
  return typeof code === 'string' && code.length > 0
}
