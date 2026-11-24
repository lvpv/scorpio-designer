/** 流程编码：随机不重复；节点/边 id 用前缀 + 短随机 */

const ALPHA = 'abcdefghijklmnopqrstuvwxyz0123456789'

function rand(len: number): string {
  let s = ''
  for (let i = 0; i < len; i++) {
    s += ALPHA[Math.floor(Math.random() * ALPHA.length)]!
  }
  return s
}

export function createFlowCode(): string {
  return `flow_${Date.now().toString(36)}_${rand(6)}`
}

export function createFlowNodeId(): string {
  return `N_${rand(10)}`
}

export function createFlowEdgeId(): string {
  return `E_${rand(10)}`
}
