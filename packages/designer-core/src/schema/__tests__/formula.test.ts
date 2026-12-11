import { describe, expect, it } from 'vitest'
import {
  aggregateColumn,
  evaluateConditionFormula,
  evaluateFormula,
  normalizeAggregateKind,
} from '../formula'
import {
  FORMULA_FUNCTIONS,
  buildFieldCatalog,
  displayToFormula,
  formulaFnInsertText,
  formulaToDisplay,
  matchFormulaHints,
  validateFormulaDesign,
} from '../formulaCatalog'

describe('aggregateColumn', () => {
  it('sum / avg / count / min / max', () => {
    const vals = [1, '2', null, '', 3]
    expect(aggregateColumn(vals, 'sum')).toBe(6)
    expect(aggregateColumn(vals, 'avg')).toBe(2)
    expect(aggregateColumn(vals, 'count')).toBe(3)
    expect(aggregateColumn(vals, 'min')).toBe(1)
    expect(aggregateColumn(vals, 'max')).toBe(3)
    expect(aggregateColumn(vals, 'none')).toBeNull()
  })
})

describe('evaluateFormula', () => {
  it('SUM over main field list via sub table path', () => {
    const v = evaluateFormula('SUM({D1.amt})', {
      values: {},
      subTables: {
        D1: [{ amt: 10 }, { amt: 20 }, { amt: '5' }],
      },
    })
    expect(v).toBe(35)
  })

  it('arithmetic with field refs', () => {
    expect(
      evaluateFormula('{price}*{qty}', {
        values: { price: 12.5, qty: 2 },
      }),
    ).toBe(25)
  })

  it('normalizeAggregateKind', () => {
    expect(normalizeAggregateKind('SUM')).toBe('sum')
    expect(normalizeAggregateKind('x')).toBe('none')
  })

  it('NOW() / TODAY() return current date strings', () => {
    const now = evaluateFormula('NOW()', { values: {} })
    expect(typeof now).toBe('string')
    expect(String(now)).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)

    const today = evaluateFormula('TODAY()', { values: {} })
    expect(typeof today).toBe('string')
    expect(String(today)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('IF with TODAY() works for date default formulas', () => {
    const v = evaluateFormula('IF(TRUE, TODAY(), "")', { values: {} })
    expect(String(v)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('ADDDAY / ADDMONTH / ADDYEAR shift dates', () => {
    expect(evaluateFormula('ADDDAY("2026-01-10", 7)', { values: {} })).toBe(
      '2026-01-17',
    )
    expect(evaluateFormula('ADDDAY("2026-01-10", -7)', { values: {} })).toBe(
      '2026-01-03',
    )
    expect(evaluateFormula('ADDDAY(TODAY(), 0)', { values: {} })).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    )
    expect(evaluateFormula('ADDMONTH("2026-01-15", 1)', { values: {} })).toBe(
      '2026-02-15',
    )
    expect(evaluateFormula('ADDYEAR("2026-03-01", 1)', { values: {} })).toBe(
      '2027-03-01',
    )
  })

  it('accepts ADDDAY with unary negative days in design validate', () => {
    const catalog = buildFieldCatalog([
      {
        code: 'F0000002.end',
        label: '日期范围.结束日期',
        fieldType: 'date',
      },
    ])
    expect(
      validateFormulaDesign('ADDDAY({日期范围.结束日期},-7)', 'expression', {
        catalog,
        targetResultType: 'date',
      }).ok,
    ).toBe(true)
    expect(
      validateFormulaDesign('ADDDAY({F0000002.end}, -7)', 'expression', {
        catalog,
        targetResultType: 'date',
      }).ok,
    ).toBe(true)
  })

  it('resolves dateRange .start / .end parts', () => {
    const ctx = {
      values: {
        F0000002: ['2026-03-01', '2026-03-08'],
      },
    }
    expect(evaluateFormula('{F0000002.start}', ctx)).toBe('2026-03-01')
    expect(evaluateFormula('{F0000002.end}', ctx)).toBe('2026-03-08')
    expect(evaluateFormula('ADDDAY({F0000002.start}, 7)', ctx)).toBe(
      '2026-03-08',
    )
  })
})

describe('evaluateConditionFormula', () => {
  it('compares field refs', () => {
    expect(
      evaluateConditionFormula('{amt}>10000', {
        values: { amt: 20000 },
      }),
    ).toBe(true)
    expect(
      evaluateConditionFormula('{amt}>10000', {
        values: { amt: 500 },
      }),
    ).toBe(false)
  })

  it('ISNULL shortcut', () => {
    expect(
      evaluateConditionFormula('ISNULL({name})', { values: { name: '' } }),
    ).toBe(true)
    expect(
      evaluateConditionFormula('ISNULL({name})', { values: { name: 'a' } }),
    ).toBe(false)
  })
})

describe('formulaCatalog label/code roundtrip', () => {
  it('maps label <-> code', () => {
    const catalog = buildFieldCatalog([
      { code: 'F0000001', label: '报销金额' },
      { code: 'F0000002', label: '数量' },
    ])
    expect(formulaToDisplay('{F0000001}>10000', catalog)).toBe(
      '{报销金额}>10000',
    )
    expect(displayToFormula('{数量}*{单价}', catalog)).toBe(
      '{F0000002}*{单价}',
    )
  })

  it('maps subtable column D.F <-> 子表.列', () => {
    const catalog = buildFieldCatalog([
      { code: 'D1', label: '子表' },
      { code: 'D1.F0000009', label: '子表.数字' },
    ])
    expect(formulaToDisplay('SUM({D1.F0000009})', catalog)).toBe(
      'SUM({子表.数字})',
    )
    expect(displayToFormula('SUM({子表.数字})', catalog)).toBe(
      'SUM({D1.F0000009})',
    )
  })
})

describe('validateFormulaDesign', () => {
  it('rejects IF with wrong arity', () => {
    const r = validateFormulaDesign('IF()')
    expect(r.ok).toBe(false)
    expect(r.message).toContain('IF函数必须是三个参数')
  })

  it('accepts IF with three args', () => {
    expect(validateFormulaDesign('IF({a}>1,1,0)').ok).toBe(true)
  })

  it('rejects adjacent operands without operator', () => {
    const r = validateFormulaDesign('{单行文本}{故障描述信息}')
    expect(r.ok).toBe(false)
    expect(r.message).toContain('表达式间缺少运算符')
  })

  it('rejects adjacent function calls', () => {
    const r = validateFormulaDesign('SUM({a})COUNT({b})')
    expect(r.ok).toBe(false)
    expect(r.message).toContain('表达式间缺少运算符')
  })

  it('rejects text assigned to number target', () => {
    const catalog = buildFieldCatalog([
      { code: 'F1', label: '单行文本', fieldType: 'input' },
    ])
    const r = validateFormulaDesign(
      '{单行文本}',
      'expression',
      { catalog, targetResultType: 'number' },
    )
    expect(r.ok).toBe(false)
    expect(r.message).toContain('公式结果要求返回数据类型为数字')
    expect(r.message).toContain('结果返回文本')
  })

  it('rejects bad date literal for date target', () => {
    const r = validateFormulaDesign('"不是日期"', 'expression', {
      targetResultType: 'date',
    })
    expect(r.ok).toBe(false)
    expect(r.message).toContain('公式结果要求返回数据类型为日期')
  })

  it('accepts number field for number target', () => {
    const catalog = buildFieldCatalog([
      { code: 'F2', label: '数字', fieldType: 'number' },
    ])
    expect(
      validateFormulaDesign('{数字}*2', 'expression', {
        catalog,
        targetResultType: 'number',
      }).ok,
    ).toBe(true)
  })

  it('skips target type check in condition mode (氚云 SchemaDisplay)', () => {
    /* 隐藏条件允许非 bool 结果；运行时 !! 转布尔 */
    expect(
      validateFormulaDesign('{a}>1', 'condition', {
        targetResultType: 'number',
      }).ok,
    ).toBe(true)
    expect(
      validateFormulaDesign('IF(6>5,"你好","hello")', 'condition').ok,
    ).toBe(true)
    expect(validateFormulaDesign('IF(6>5,1,0)', 'condition').ok).toBe(true)
  })

  it('evaluateConditionFormula coerces non-bool results', () => {
    expect(
      evaluateConditionFormula('IF(6>5,"你好","hello")', { values: {} }),
    ).toBe(true)
    expect(
      evaluateConditionFormula('IF(6>5,"","hello")', { values: {} }),
    ).toBe(false)
    expect(evaluateConditionFormula('IF(1>2,1,0)', { values: {} })).toBe(false)
    expect(evaluateConditionFormula('IF(2>1,1,0)', { values: {} })).toBe(true)
  })

  it('ignores zero-width spaces from chip caret placeholders', () => {
    expect(validateFormulaDesign('{数字}\u200b*2').ok).toBe(true)
  })

  it('rejects 创建人 == string (人员单选 ≠ 文本)', () => {
    const r = validateFormulaDesign('{创建人}="张三"', 'condition')
    expect(r.ok).toBe(false)
    expect(r.message).toContain('要求参数类型一致')
    expect(r.message).toContain('人员单选')
    expect(r.message).toContain('文本')
  })

  it('rejects 创建人 == 所属部门 (人员单选 ≠ 部门单选)', () => {
    const r = validateFormulaDesign('{创建人}={所属部门}', 'condition')
    expect(r.ok).toBe(false)
    expect(r.message).toContain('人员单选')
    expect(r.message).toContain('部门单选')
  })

  it('accepts 创建人 == 拥有者 (同为人员单选)', () => {
    expect(validateFormulaDesign('{创建人}={拥有者}', 'condition').ok).toBe(true)
  })

  it('accepts 创建人 == org person chip', () => {
    const catalog = buildFieldCatalog([], [
      { code: 'org:u1', label: '张三', group: 'org', fieldType: 'user' },
    ])
    expect(
      validateFormulaDesign('{创建人}={张三}', 'condition', { catalog }).ok,
    ).toBe(true)
  })

  it('rejects number == string / number > string', () => {
    const catalog = buildFieldCatalog([
      { code: 'F2', label: '数字', fieldType: 'number' },
    ])
    const eq = validateFormulaDesign('{数字}="100"', 'condition', { catalog })
    expect(eq.ok).toBe(false)
    expect(eq.message).toContain('数字')
    expect(eq.message).toContain('文本')
    const gt = validateFormulaDesign('{数字}>"10"', 'condition', { catalog })
    expect(gt.ok).toBe(false)
    expect(gt.message).toContain('数字或时间')
  })

  it('rejects ordering on user / text', () => {
    expect(validateFormulaDesign('{创建人}>{拥有者}', 'condition').ok).toBe(false)
    expect(validateFormulaDesign('{数据标题}>"a"', 'condition').ok).toBe(false)
  })

  it('rejects bool == number and AND with number', () => {
    const catalog = buildFieldCatalog([
      { code: 'F27', label: '是/否', fieldType: 'switch' },
    ])
    const eq = validateFormulaDesign('{是/否}=1', 'condition', { catalog })
    expect(eq.ok).toBe(false)
    expect(eq.message).toContain('逻辑')
    const and = validateFormulaDesign('TRUE AND 1', 'condition')
    expect(and.ok).toBe(false)
    expect(and.message).toContain('类型：逻辑')
  })

  it('rejects * / - with non-number; allows + on text', () => {
    const catalog = buildFieldCatalog([
      { code: 'F2', label: '数字', fieldType: 'number' },
      { code: 'F1', label: '单行文本', fieldType: 'input' },
    ])
    expect(
      validateFormulaDesign('{数字}*"2"', 'expression', { catalog }).ok,
    ).toBe(false)
    expect(
      validateFormulaDesign('{数字}-{单行文本}', 'expression', { catalog }).ok,
    ).toBe(false)
    expect(
      validateFormulaDesign('{单行文本}+"x"', 'expression', { catalog }).ok,
    ).toBe(true)
  })

  it('rejects date == string literal (时间 ≠ 文本)', () => {
    const r = validateFormulaDesign('{创建时间}="2020-01-01"', 'condition')
    expect(r.ok).toBe(false)
    expect(r.message).toContain('时间')
    expect(r.message).toContain('文本')
  })

  it('accepts date == date and number > number AND chain', () => {
    expect(
      validateFormulaDesign('{创建时间}={修改时间}', 'condition').ok,
    ).toBe(true)
    const catalog = buildFieldCatalog([
      { code: 'F2', label: '数字', fieldType: 'number' },
    ])
    expect(
      validateFormulaDesign('{数字}>10 AND {数字}<100', 'condition', {
        catalog,
      }).ok,
    ).toBe(true)
  })

  it('rejects type mismatch inside IF() args (nested)', () => {
    const r = validateFormulaDesign(
      'IF({创建人}=="测试",1,2)',
      'condition',
    )
    expect(r.ok).toBe(false)
    expect(r.message).toContain('要求参数类型一致')
    expect(r.message).toContain('人员单选')
    expect(
      validateFormulaDesign('IF({拥有者}="测试",1,2)', 'expression').ok,
    ).toBe(false)
    expect(
      validateFormulaDesign('IF({数字}>10,1,0)', 'expression', {
        catalog: buildFieldCatalog([
          { code: 'F2', label: '数字', fieldType: 'number' },
        ]),
      }).ok,
    ).toBe(true)
  })
})

describe('matchFormulaHints', () => {
  it('matches 创 → 创建人/创建时间 and S → functions (ASCII startsWith)', () => {
    const catalog = buildFieldCatalog([])
    const chuang = matchFormulaHints('创', catalog)
    expect(chuang.some((h) => h.label === '创建人')).toBe(true)
    expect(chuang.some((h) => h.label === '创建时间')).toBe(true)
    const s = matchFormulaHints('S', catalog)
    expect(s.some((h) => h.label === 'SUM')).toBe(true)
    expect(s.some((h) => h.label === 'SQRT')).toBe(true)
    /* ASCII startsWith：S 不再命中 FALSE 中的 S */
    expect(s.some((h) => h.label === 'FALSE')).toBe(false)
  })

  it('does not hint on pure number / mid-token / inside string', () => {
    const catalog = buildFieldCatalog([])
    expect(matchFormulaHints('12', catalog, { textBeforeCaret: '12' })).toEqual(
      [],
    )
    expect(
      matchFormulaHints('创', catalog, { textBeforeCaret: 'a创' }),
    ).toEqual([])
    expect(
      matchFormulaHints('创', catalog, { textBeforeCaret: '"创' }),
    ).toEqual([])
  })

  it('does not hint inside string; label match skips OwnerId', () => {
    const catalog = buildFieldCatalog([])
    expect(
      matchFormulaHints('创', catalog, { textBeforeCaret: '"创' }),
    ).toEqual([])
    expect(
      matchFormulaHints('Owner', catalog, { fieldMatch: 'label' }).some(
        (h) => h.label === '拥有者',
      ),
    ).toBe(false)
    expect(
      matchFormulaHints('Owner', catalog, { fieldMatch: 'code' }).some(
        (h) => h.label === '拥有者',
      ),
    ).toBe(true)
  })

  it('dedupes by insert key', () => {
    const catalog = buildFieldCatalog([])
    const s = matchFormulaHints('AND', catalog)
    expect(s.filter((h) => h.label === 'AND').length).toBeLessThanOrEqual(1)
  })

  it('AND/OR hints are infix keywords without paren', () => {
    const catalog = buildFieldCatalog([])
    const and = matchFormulaHints('AND', catalog).find((h) => h.label === 'AND')
    expect(and).toMatchObject({ kind: 'keyword', insert: 'AND' })
    expect(and?.insert.includes('(')).toBe(false)
    const or = matchFormulaHints('OR', catalog).find((h) => h.label === 'OR')
    expect(or).toMatchObject({ kind: 'keyword', insert: 'OR' })
  })
})

describe('formulaFnInsertText', () => {
  it('inserts AND/OR without paren', () => {
    const and = FORMULA_FUNCTIONS.find((f) => f.name === 'AND')!
    const ifn = FORMULA_FUNCTIONS.find((f) => f.name === 'IF')!
    expect(and.infix).toBe(true)
    expect(formulaFnInsertText(and)).toBe('AND')
    expect(formulaFnInsertText(ifn)).toBe('IF()')
  })
})

describe('evaluateFormula IF', () => {
  it('evaluates IF with strings', () => {
    expect(
      evaluateFormula('IF({score}>=60, "及格", "不及格")', {
        values: { score: 75 },
      }),
    ).toBe('及格')
  })
})
