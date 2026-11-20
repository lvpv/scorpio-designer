import { ActionType, buildDemoPlayback } from './buildDemoFrames.js'

const model = {
  nodes: [
    { id: 'S', nodeType: 'start' },
    { id: 'A', nodeType: 'approver' },
    { id: 'B', nodeType: 'approver' },
    { id: 'E', nodeType: 'end' },
  ],
  edges: [
    { id: 'e1', source: 'S', target: 'A' },
    { id: 'e2', source: 'A', target: 'B' },
    { id: 'e3', source: 'B', target: 'E' },
  ],
}

const half = buildDemoPlayback(model)
if (half.executedNodeIds.includes('E'))
  throw new Error('half demo should exclude end')
if (!half.pendingNodeIds.includes('E'))
  throw new Error('end should be pending')
if (half.frames.some(f => f.edgeId === 'e3'))
  throw new Error('edge into end should not be in half frames')
if (!half.frames.some(f => f.type === ActionType.Pulse && f.nodeId === 'S'))
  throw new Error('start should pulse')

const full = buildDemoPlayback(model, { full: true })
if (!full.executedNodeIds.includes('E'))
  throw new Error('full should include end')

const custom = buildDemoPlayback(model, {
  finishedNodeIds: ['S', 'A'],
  finishedEdgeIds: ['e1'],
})
if (custom.executedNodeIds.join(',') !== 'S,A')
  throw new Error(`custom nodes ${custom.executedNodeIds}`)
if (custom.frames.filter(f => f.type === ActionType.EdgeFlow).map(f => f.edgeId).join(',') !== 'e1')
  throw new Error('custom edges')

console.log('buildDemoPlayback ok', {
  halfNodes: half.executedNodeIds,
  pending: half.pendingNodeIds,
  frameTypes: half.frames.map(f => f.type),
})
