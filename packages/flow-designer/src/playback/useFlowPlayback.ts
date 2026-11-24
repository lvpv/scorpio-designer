/**
 * 流程回放（对齐 lab useFlowPlayback.js）：
 * Pulse 节点扫光 → EdgeFlow 连线圆点沿折线滑行 + 边着色
 */
import { computed, reactive, watch, type Ref } from 'vue'
import type { FlowSchema } from '@scorpio/flow-schema'
import { ActionType, buildDemoPlayback, type PlaybackFrame } from './buildDemoFrames'

export type PlayStatus = 'idle' | 'playing' | 'paused' | 'done'
export type NodePlay = 'idle' | 'pending' | 'working' | 'finished'

const DUR = {
  [ActionType.Pulse]: 560,
  [ActionType.EdgeFlow]: 2000,
} as const
const EDGE_OVERLAP_NEXT = 280

export function useFlowPlayback(
  getSchema: () => FlowSchema,
  previewing?: Ref<boolean>,
) {
  const playback = reactive({
    status: 'idle' as PlayStatus,
    frames: [] as PlaybackFrame[],
    index: -1,
    nodeStatus: {} as Record<string, NodePlay>,
    dancingId: '',
    dancerPhase: '',
    flowingEdgeId: '',
    flowProgress: 0,
    flowStartedAt: 0,
    flowedEdgeIds: [] as string[],
    flowDurationMs: DUR[ActionType.EdgeFlow],
    executedNodeIds: [] as string[],
    executedEdgeIds: [] as string[],
    pendingNodeIds: [] as string[],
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

  function applyInstanceStatic() {
    const nodeStatus: Record<string, NodePlay> = {}
    for (const id of playback.pendingNodeIds) nodeStatus[id] = 'pending'
    for (const id of playback.executedNodeIds) nodeStatus[id] = 'finished'
    playback.nodeStatus = nodeStatus
    playback.dancingId = ''
    playback.dancerPhase = ''
    playback.flowingEdgeId = ''
    playback.flowProgress = 0
    playback.flowStartedAt = 0
    playback.flowedEdgeIds = [...playback.executedEdgeIds]
    playback.index = -1
  }

  function rebuild(options: { full?: boolean } = {}) {
    clearTimers()
    generation += 1
    const pack = buildDemoPlayback(getSchema(), options)
    playback.frames = pack.frames
    playback.executedNodeIds = pack.executedNodeIds
    playback.executedEdgeIds = pack.executedEdgeIds
    playback.pendingNodeIds = pack.pendingNodeIds
    playback.status = 'idle'
    applyInstanceStatic()
  }

  function markFinished(nodeId: string) {
    if (!nodeId) return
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

  function startFlowRaf(gen: number, edgeId: string) {
    if (raf) cancelAnimationFrame(raf)
    const t0 = playback.flowStartedAt
    const dur = playback.flowDurationMs
    const tick = (now: number) => {
      if (gen !== generation) return
      if (playback.flowingEdgeId !== edgeId) {
        raf = 0
        return
      }
      const p = Math.min(1, (now - t0) / dur)
      playback.flowProgress = p
      if (p < 1 && playback.status === 'playing')
        raf = requestAnimationFrame(tick)
      else raf = 0
    }
    raf = requestAnimationFrame(tick)
  }

  function applyFrame(frame: PlaybackFrame) {
    if (!frame) return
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

  function scheduleNext(gen: number) {
    if (advanceTimer) {
      clearTimeout(advanceTimer)
      advanceTimer = 0
    }
    const frame = playback.frames[playback.index]
    if (!frame) return

    if (frame.type === ActionType.EdgeFlow) {
      const edgeId = frame.edgeId
      const wait = Math.max(240, DUR[ActionType.EdgeFlow] - EDGE_OVERLAP_NEXT)
      advanceTimer = window.setTimeout(() => {
        if (gen !== generation) return
        advance(gen)
      }, wait)

      if (edgeClearTimer) clearTimeout(edgeClearTimer)
      edgeClearTimer = window.setTimeout(() => {
        if (gen !== generation) return
        if (playback.flowingEdgeId === edgeId) {
          playback.flowProgress = 1
          const cur = playback.frames[playback.index]
          if (
            !cur ||
            cur.type !== ActionType.EdgeFlow ||
            cur.edgeId !== edgeId
          ) {
            playback.flowingEdgeId = ''
          }
        }
      }, DUR[ActionType.EdgeFlow] + 30)
      return
    }

    advanceTimer = window.setTimeout(() => {
      if (gen !== generation) return
      settlePulseNode()
      advance(gen)
    }, DUR[ActionType.Pulse])
  }

  function finishPlayback(gen: number) {
    settlePulseNode()
    const last = playback.frames[playback.index]
    const tail =
      last?.type === ActionType.EdgeFlow
        ? Math.max(0, DUR[ActionType.EdgeFlow] * (1 - playback.flowProgress) + 40)
        : 80
    advanceTimer = window.setTimeout(() => {
      if (gen !== generation) return
      playback.status = 'done'
      playback.dancingId = ''
      playback.dancerPhase = ''
      playback.flowingEdgeId = ''
      playback.flowProgress = 1
      applyInstanceStatic()
      playback.status = 'done'
    }, tail)
  }

  function advance(gen = generation) {
    if (gen !== generation) return
    if (playback.status !== 'playing') return
    const next = playback.index + 1
    if (next >= playback.frames.length) {
      playback.index = next
      finishPlayback(gen)
      return
    }
    playback.index = next
    applyFrame(playback.frames[next]!)
    scheduleNext(gen)
  }

  function start() {
    clearTimers()
    generation += 1
    const gen = generation
    if (!playback.frames.length) rebuild()
    if (!playback.frames.length) {
      playback.status = 'idle'
      return
    }
    if (
      playback.status === 'done' ||
      playback.status === 'idle' ||
      playback.index < 0
    ) {
      applyInstanceStatic()
    }
    playback.status = 'playing'
    advance(gen)
  }

  function pause() {
    if (playback.status !== 'playing') return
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
    if (playback.status === 'playing') pause()
    else start()
  }

  if (previewing) {
    watch(
      previewing,
      (on) => {
        if (!on) {
          clearTimers()
          generation += 1
          playback.status = 'idle'
          playback.nodeStatus = {}
          playback.flowedEdgeIds = []
          playback.flowingEdgeId = ''
          playback.dancingId = ''
          playback.dancerPhase = ''
        } else {
          rebuild()
        }
      },
    )
  }

  const progress = computed(() => {
    const total = playback.frames.length
    if (!total) return 0
    return Math.min(1, Math.max(0, (playback.index + 1) / total))
  })

  const pendingEdgeIds = computed(() => {
    const s = getSchema()
    const executed = new Set(playback.executedEdgeIds)
    return s.edges.map((e) => e.id).filter((id) => !executed.has(id))
  })

  return {
    playback,
    progress,
    pendingEdgeIds,
    rebuild,
    start,
    pause,
    stop,
    toggle,
    /** 兼容旧模板字段 */
    status: computed(() => playback.status),
    index: computed(() => playback.index),
    frames: computed(() => playback.frames),
    nodeStatus: computed(() => playback.nodeStatus),
    dancingId: computed(() => playback.dancingId),
    dancerPhase: computed(() => playback.dancerPhase),
    flowingEdgeId: computed(() => playback.flowingEdgeId),
    flowProgress: computed(() => playback.flowProgress),
    flowedEdgeIds: computed(() => playback.flowedEdgeIds),
  }
}

