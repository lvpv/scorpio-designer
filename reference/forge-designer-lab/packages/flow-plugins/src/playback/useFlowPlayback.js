import { computed, reactive, watch } from 'vue'
import { ActionType, buildDemoPlayback } from './buildDemoFrames.js'

const DUR = {
  [ActionType.Pulse]: 560,
  [ActionType.EdgeFlow]: 2000,
}
const EDGE_OVERLAP_NEXT = 280

/**
 * @param {() => { nodes: Array, edges: Array }} getModel
 * @param {import('vue').Reactive} state
 */
export function useFlowPlayback(getModel, state) {
  const playback = reactive({
    status: 'idle',
    frames: [],
    index: -1,
    /** idle 不用；pending | working | finished */
    nodeStatus: {},
    dancingId: '',
    dancerPhase: '',
    flowingEdgeId: '',
    flowProgress: 0,
    flowStartedAt: 0,
    flowedEdgeIds: [],
    flowDurationMs: DUR[ActionType.EdgeFlow],
    /** 实例范围（半程/全程） */
    executedNodeIds: [],
    executedEdgeIds: [],
    pendingNodeIds: [],
  })

  let advanceTimer = 0
  let edgeClearTimer = 0
  let raf = 0
  let generation = 0

  function clearTimers() {
    if (advanceTimer) {
      clearTimeout(advanceTimer)
      advanceTimer = 0
    }
    if (edgeClearTimer) {
      clearTimeout(edgeClearTimer)
      edgeClearTimer = 0
    }
    if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  /** 静态实例态：已流转淡绿，未流转灰 */
  function applyInstanceStatic() {
    const nodeStatus = {}
    for (const id of playback.pendingNodeIds)
      nodeStatus[id] = 'pending'
    for (const id of playback.executedNodeIds)
      nodeStatus[id] = 'finished'
    playback.nodeStatus = nodeStatus
    playback.dancingId = ''
    playback.dancerPhase = ''
    playback.flowingEdgeId = ''
    playback.flowProgress = 0
    playback.flowStartedAt = 0
    playback.flowedEdgeIds = [...playback.executedEdgeIds]
    playback.index = -1
  }

  function resetVisual() {
    applyInstanceStatic()
  }

  function rebuild(options = {}) {
    clearTimers()
    generation += 1
    const pack = buildDemoPlayback(getModel(), options)
    playback.frames = pack.frames
    playback.executedNodeIds = pack.executedNodeIds
    playback.executedEdgeIds = pack.executedEdgeIds
    playback.pendingNodeIds = pack.pendingNodeIds
    playback.status = 'idle'
    applyInstanceStatic()
  }

  function markFinished(nodeId) {
    if (!nodeId)
      return
    playback.nodeStatus = {
      ...playback.nodeStatus,
      [nodeId]: 'finished',
    }
  }

  function settlePulseNode() {
    if (playback.dancingId) {
      markFinished(playback.dancingId)
      playback.dancingId = ''
      playback.dancerPhase = ''
    }
  }

  function startFlowRaf(gen, edgeId) {
    if (raf)
      cancelAnimationFrame(raf)
    const t0 = playback.flowStartedAt
    const dur = playback.flowDurationMs
    const tick = (now) => {
      if (gen !== generation)
        return
      if (playback.flowingEdgeId !== edgeId) {
        raf = 0
        return
      }
      const p = Math.min(1, (now - t0) / dur)
      playback.flowProgress = p
      if (p < 1 && playback.status === 'playing')
        raf = requestAnimationFrame(tick)
      else
        raf = 0
    }
    raf = requestAnimationFrame(tick)
  }

  function applyFrame(frame) {
    if (!frame)
      return
    if (frame.type === ActionType.Pulse) {
      playback.dancingId = frame.nodeId
      playback.dancerPhase = 'pulse'
      playback.nodeStatus = {
        ...playback.nodeStatus,
        [frame.nodeId]: 'working',
      }
      return
    }
    if (frame.type === ActionType.EdgeFlow) {
      markFinished(frame.from)
      playback.dancingId = ''
      playback.dancerPhase = ''
      playback.flowingEdgeId = frame.edgeId
      playback.flowProgress = 0
      playback.flowStartedAt = performance.now()
      playback.flowDurationMs = DUR[ActionType.EdgeFlow]
      if (frame.edgeId && !playback.flowedEdgeIds.includes(frame.edgeId))
        playback.flowedEdgeIds = [...playback.flowedEdgeIds, frame.edgeId]
      startFlowRaf(generation, frame.edgeId)
    }
  }

  function scheduleNext(gen) {
    if (advanceTimer) {
      clearTimeout(advanceTimer)
      advanceTimer = 0
    }
    const frame = playback.frames[playback.index]
    if (!frame)
      return

    if (frame.type === ActionType.EdgeFlow) {
      const edgeId = frame.edgeId
      const wait = Math.max(240, DUR[ActionType.EdgeFlow] - EDGE_OVERLAP_NEXT)
      advanceTimer = setTimeout(() => {
        if (gen !== generation)
          return
        advance(gen)
      }, wait)

      if (edgeClearTimer)
        clearTimeout(edgeClearTimer)
      edgeClearTimer = setTimeout(() => {
        if (gen !== generation)
          return
        if (playback.flowingEdgeId === edgeId) {
          playback.flowProgress = 1
          const cur = playback.frames[playback.index]
          if (cur?.edgeId !== edgeId || cur?.type !== ActionType.EdgeFlow)
            playback.flowingEdgeId = ''
        }
      }, DUR[ActionType.EdgeFlow] + 30)
      return
    }

    advanceTimer = setTimeout(() => {
      if (gen !== generation)
        return
      settlePulseNode()
      advance(gen)
    }, DUR[ActionType.Pulse])
  }

  function finishPlayback(gen) {
    settlePulseNode()
    const last = playback.frames[playback.index]
    const tail = last?.type === ActionType.EdgeFlow
      ? Math.max(0, DUR[ActionType.EdgeFlow] * (1 - playback.flowProgress) + 40)
      : 80
    advanceTimer = setTimeout(() => {
      if (gen !== generation)
        return
      playback.status = 'done'
      playback.dancingId = ''
      playback.dancerPhase = ''
      playback.flowingEdgeId = ''
      playback.flowProgress = 1
      // 播完仍保持实例着色
      applyInstanceStatic()
      playback.status = 'done'
    }, tail)
  }

  function advance(gen = generation) {
    if (gen !== generation)
      return
    if (playback.status !== 'playing')
      return
    const next = playback.index + 1
    if (next >= playback.frames.length) {
      playback.index = next
      finishPlayback(gen)
      return
    }
    playback.index = next
    applyFrame(playback.frames[next])
    scheduleNext(gen)
  }

  function start() {
    clearTimers()
    generation += 1
    const gen = generation
    if (!playback.frames.length)
      rebuild()
    if (!playback.frames.length) {
      playback.status = 'idle'
      return
    }
    // 重播：先恢复静态实例态，再从帧头播（只播已流转范围）
    if (playback.status === 'done' || playback.status === 'idle' || playback.index < 0)
      applyInstanceStatic()
    playback.status = 'playing'
    advance(gen)
  }

  function pause() {
    if (playback.status !== 'playing')
      return
    playback.status = 'paused'
    clearTimers()
  }

  function stop() {
    clearTimers()
    generation += 1
    playback.status = 'idle'
    applyInstanceStatic()
  }

  function toggle() {
    if (playback.status === 'playing')
      pause()
    else
      start()
  }

  watch(
    () => state.mode,
    (mode) => {
      if (mode !== 'preview') {
        clearTimers()
        generation += 1
        playback.status = 'idle'
        playback.nodeStatus = {}
        playback.flowedEdgeIds = []
        playback.flowingEdgeId = ''
        playback.dancingId = ''
      }
      else {
        rebuild()
      }
    },
  )

  const progress = computed(() => {
    const total = playback.frames.length
    if (!total)
      return 0
    return Math.min(1, Math.max(0, (playback.index + 1) / total))
  })

  return {
    playback,
    progress,
    rebuild,
    start,
    pause,
    stop,
    toggle,
  }
}
