/**
 * 默认节点货架（模板）。type 仍是自由字符串，不构成 schema 枚举。
 * 对标验证仓五类：经办 / 审批 / 汇合 / 抄送 / 子流程。
 */
export type FlowShelfItem = {
  type: string
  label: string
  icon: string
  group: 'node' | 'subProcess'
}

export const DEFAULT_FLOW_SHELF: FlowShelfItem[] = [
  { type: 'fillSheet', label: '经办', icon: 'fillSheet', group: 'node' },
  { type: 'approver', label: '审批', icon: 'approver', group: 'node' },
  { type: 'join', label: '汇合', icon: 'join', group: 'node' },
  { type: 'carbonCopy', label: '抄送', icon: 'carbonCopy', group: 'node' },
  { type: 'subProcess', label: '子流程', icon: 'subProcess', group: 'subProcess' },
]

export const NODE_DISPLAY: Record<
  string,
  { label: string; tone: string; icon: string }
> = {
  start: { label: '开始', tone: 'start', icon: 'start' },
  end: { label: '结束', tone: 'end', icon: 'end' },
  fillSheet: { label: '经办', tone: 'fill', icon: 'fillSheet' },
  task: { label: '任务', tone: 'fill', icon: 'fillSheet' },
  approver: { label: '审批', tone: 'approver', icon: 'approver' },
  join: { label: '汇合', tone: 'join', icon: 'join' },
  carbonCopy: { label: '抄送', tone: 'copy', icon: 'carbonCopy' },
  subProcess: { label: '子流程', tone: 'sub', icon: 'subProcess' },
}

export function displayOf(type: string) {
  return NODE_DISPLAY[type] || { label: type, tone: 'plain', icon: 'flow' }
}
