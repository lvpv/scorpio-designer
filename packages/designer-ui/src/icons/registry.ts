/**
 * Scorpio 图标登记表
 * 视觉源：Lucide Icons（ISC）按需拷贝节点进仓 —— 不 npm 运行时依赖、可完全离线。
 * 统一入口：SdIcon；宿主可 registerIcon() 扩展。
 */
import type { IconNode } from './types'

const I = {
  search: [
    ['circle', { cx: '11', cy: '11', r: '8' }],
    ['path', { d: 'm21 21-4.3-4.3' }],
  ],
  save: [
    ['path', { d: 'M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z' }],
    ['path', { d: 'M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7' }],
    ['path', { d: 'M7 3v4a1 1 0 0 0 1 1h7' }],
  ],
  undo: [
    ['path', { d: 'M3 7v6h6' }],
    ['path', { d: 'M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6.7 2.9L3 13' }],
  ],
  redo: [
    ['path', { d: 'M21 7v6h-6' }],
    ['path', { d: 'M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6.7 2.9L21 13' }],
  ],
  /** 富文本工具栏 · Lucide（小尺寸可读） */
  bold: [
    ['path', { d: 'M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8' }],
  ],
  italic: [
    ['line', { x1: '19', x2: '10', y1: '4', y2: '4' }],
    ['line', { x1: '14', x2: '5', y1: '20', y2: '20' }],
    ['line', { x1: '15', x2: '9', y1: '4', y2: '20' }],
  ],
  underline: [
    ['path', { d: 'M6 4v6a6 6 0 0 0 12 0V4' }],
    ['line', { x1: '4', x2: '20', y1: '20', y2: '20' }],
  ],
  strikethrough: [
    ['path', { d: 'M16 4H9a3 3 0 0 0-2.83 4' }],
    ['path', { d: 'M14 12a4 4 0 0 1 0 8H6' }],
    ['line', { x1: '4', x2: '20', y1: '12', y2: '12' }],
  ],
  inlineCode: [
    ['polyline', { points: '16 18 22 12 16 6' }],
    ['polyline', { points: '8 6 2 12 8 18' }],
  ],
  codeBlock: [
    ['path', { d: 'M10 9.5 8 12l2 2.5' }],
    ['path', { d: 'm14 9.5 2 2.5-2 2.5' }],
    ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
  ],
  list: [
    ['path', { d: 'M3 12h.01' }],
    ['path', { d: 'M3 18h.01' }],
    ['path', { d: 'M3 6h.01' }],
    ['path', { d: 'M8 12h13' }],
    ['path', { d: 'M8 18h13' }],
    ['path', { d: 'M8 6h13' }],
  ],
  listOrdered: [
    ['path', { d: 'M10 12h11' }],
    ['path', { d: 'M10 18h11' }],
    ['path', { d: 'M10 6h11' }],
    ['path', { d: 'M4 10h2' }],
    ['path', { d: 'M4 6h1v4' }],
    ['path', { d: 'M6 18H4c0-1 2-2 2-3s-1-1.5-2-1' }],
  ],
  listTodo: [
    ['rect', { width: '6', height: '6', x: '3', y: '5', rx: '1' }],
    ['path', { d: 'm3 17 2 2 4-4' }],
    ['path', { d: 'M13 6h8' }],
    ['path', { d: 'M13 12h8' }],
    ['path', { d: 'M13 18h8' }],
  ],
  quote: [
    ['path', { d: 'M17 6H3' }],
    ['path', { d: 'M21 12H8' }],
    ['path', { d: 'M21 18H8' }],
    ['path', { d: 'M3 12v6' }],
  ],
  alignLeft: [
    ['path', { d: 'M15 12H3' }],
    ['path', { d: 'M17 18H3' }],
    ['path', { d: 'M21 6H3' }],
  ],
  alignCenter: [
    ['path', { d: 'M17 12H7' }],
    ['path', { d: 'M19 18H5' }],
    ['path', { d: 'M21 6H3' }],
  ],
  alignRight: [
    ['path', { d: 'M21 12H9' }],
    ['path', { d: 'M21 18H7' }],
    ['path', { d: 'M21 6H3' }],
  ],
  alignJustify: [
    ['path', { d: 'M3 12h18' }],
    ['path', { d: 'M3 18h18' }],
    ['path', { d: 'M3 6h18' }],
  ],
  table: [
    ['path', { d: 'M12 3v18' }],
    ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
    ['path', { d: 'M3 9h18' }],
    ['path', { d: 'M3 15h18' }],
  ],
  /** 右侧加列 */
  tableColAdd: [
    ['rect', { width: '12', height: '18', x: '2', y: '3', rx: '2' }],
    ['path', { d: 'M8 3v18' }],
    ['path', { d: 'M2 9h12' }],
    ['path', { d: 'M2 15h12' }],
    ['path', { d: 'M18 9v6' }],
    ['path', { d: 'M15 12h6' }],
  ],
  /** 删除当前列 */
  tableColDel: [
    ['rect', { width: '12', height: '18', x: '2', y: '3', rx: '2' }],
    ['path', { d: 'M8 3v18' }],
    ['path', { d: 'M2 9h12' }],
    ['path', { d: 'M2 15h12' }],
    ['path', { d: 'M15 12h6' }],
  ],
  /** 下方加行 */
  tableRowAdd: [
    ['rect', { width: '18', height: '12', x: '3', y: '2', rx: '2' }],
    ['path', { d: 'M3 8h18' }],
    ['path', { d: 'M9 2v12' }],
    ['path', { d: 'M15 2v12' }],
    ['path', { d: 'M9 18h6' }],
    ['path', { d: 'M12 15v6' }],
  ],
  /** 删除当前行 */
  tableRowDel: [
    ['rect', { width: '18', height: '12', x: '3', y: '2', rx: '2' }],
    ['path', { d: 'M3 8h18' }],
    ['path', { d: 'M9 2v12' }],
    ['path', { d: 'M15 2v12' }],
    ['path', { d: 'M9 18h6' }],
  ],
  removeFormatting: [
    ['path', { d: 'M4 7V4h16v3' }],
    ['path', { d: 'M5 20h6' }],
    ['path', { d: 'M13 4 8 20' }],
    ['path', { d: 'm15 15 5 5' }],
    ['path', { d: 'm20 15-5 5' }],
  ],
  highlighter: [
    ['path', { d: 'm9 11-6 6v3h9l3-3' }],
    ['path', { d: 'm22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4' }],
  ],
  /** 文字颜色 · Lucide baseline（A + 基线） */
  textColor: [
    ['path', { d: 'M4 20h16' }],
    ['path', { d: 'm6 16 6-12 6 12' }],
    ['path', { d: 'M8 12h8' }],
  ],
  minusLine: [
    ['path', { d: 'M5 12h14' }],
  ],
  copy: [
    ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2' }],
    ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' }],
  ],
  trash: [
    ['path', { d: 'M3 6h18' }],
    ['path', { d: 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6' }],
    ['path', { d: 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2' }],
    ['line', { x1: '10', x2: '10', y1: '11', y2: '17' }],
    ['line', { x1: '14', x2: '14', y1: '11', y2: '17' }],
  ],
  /** 拖拽手柄 · Lucide grip-vertical */
  gripVertical: [
    ['circle', { cx: '9', cy: '12', r: '1' }],
    ['circle', { cx: '9', cy: '5', r: '1' }],
    ['circle', { cx: '9', cy: '19', r: '1' }],
    ['circle', { cx: '15', cy: '12', r: '1' }],
    ['circle', { cx: '15', cy: '5', r: '1' }],
    ['circle', { cx: '15', cy: '19', r: '1' }],
  ],
  plus: [
    ['path', { d: 'M5 12h14' }],
    ['path', { d: 'M12 5v14' }],
  ],
  minus: [
    ['path', { d: 'M5 12h14' }],
  ],
  clear: [
    ['path', { d: 'M3 6h18' }],
    ['path', { d: 'm19 6-1 14H6L5 6' }],
    ['path', { d: 'M8 6V4h8v2' }],
    ['path', { d: 'm14 10-4 4' }],
    ['path', { d: 'm10 10 4 4' }],
  ],
  close: [
    ['path', { d: 'M18 6 6 18' }],
    ['path', { d: 'm6 6 12 12' }],
  ],
  /** 输入清除（Lucide circle-x） */
  circleX: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    ['path', { d: 'm15 9-6 6' }],
    ['path', { d: 'm9 9 6 6' }],
  ],
  eye: [
    ['path', { d: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0' }],
    ['circle', { cx: '12', cy: '12', r: '3' }],
  ],
  /** 扫码 · Lucide scan-barcode 简化 */
  scan: [
    ['path', { d: 'M3 7V5a2 2 0 0 1 2-2h2' }],
    ['path', { d: 'M17 3h2a2 2 0 0 1 2 2v2' }],
    ['path', { d: 'M21 17v2a2 2 0 0 1-2 2h-2' }],
    ['path', { d: 'M7 21H5a2 2 0 0 1-2-2v-2' }],
    ['path', { d: 'M8 7v10' }],
    ['path', { d: 'M12 7v10' }],
    ['path', { d: 'M17 7v10' }],
  ],
  /** AI 语音 · Lucide mic */
  mic: [
    ['path', { d: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z' }],
    ['path', { d: 'M19 10v2a7 7 0 0 1-14 0v-2' }],
    ['line', { x1: '12', x2: '12', y1: '19', y2: '22' }],
  ],
  /** 密码显隐 · Lucide eye-off */
  eyeOff: [
    ['path', { d: 'M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49' }],
    ['path', { d: 'M14.084 14.158a3 3 0 0 1-4.242-4.242' }],
    ['path', { d: 'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143' }],
    ['path', { d: 'm2 2 20 20' }],
  ],
  export: [
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
    ['polyline', { points: '17 8 12 3 7 8' }],
    ['line', { x1: '12', x2: '12', y1: '3', y2: '15' }],
  ],
  publish: [
    ['path', { d: 'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z' }],
    ['path', { d: 'm12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z' }],
    ['path', { d: 'M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0' }],
    ['path', { d: 'M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5' }],
  ],
  chevronLeft: [['path', { d: 'm15 18-6-6 6-6' }]],
  chevronRight: [['path', { d: 'm9 18 6-6-6-6' }]],
  chevronUp: [['path', { d: 'm18 15-6-6-6 6' }]],
  chevronDown: [['path', { d: 'm6 9 6 6 6-6' }]],
  check: [['path', { d: 'M20 6 9 17l-5-5' }]],
  /** 面板折叠钮用的实心三角（对标氚云分隔线胶囊） */
  caretLeft: [
    ['path', { d: 'M14 5.5v13L7 12z', fill: 'currentColor', stroke: 'none' }],
  ],
  caretRight: [
    ['path', { d: 'M10 5.5v13L17 12z', fill: 'currentColor', stroke: 'none' }],
  ],
  info: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    ['path', { d: 'M12 16v-4' }],
    ['path', { d: 'M12 8h.01' }],
  ],
  /** 警告 · Lucide circle-alert（删除确认等） */
  alertCircle: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    ['line', { x1: '12', x2: '12', y1: '8', y2: '12' }],
    ['line', { x1: '12', x2: '12.01', y1: '16', y2: '16' }],
  ],
  /** 主题编辑器 · Lucide palette */
  palette: [
    ['circle', { cx: '13.5', cy: '6.5', r: '0.5', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '17.5', cy: '10.5', r: '0.5', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '8.5', cy: '7.5', r: '0.5', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '6.5', cy: '12.5', r: '0.5', fill: 'currentColor', stroke: 'none' }],
    ['path', { d: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.495-2.413 5.495-5.388C22 5.708 17.753 2 12 2z' }],
  ],
  /** 系统 · 流水号（简化 #） */
  seqNo: [
    ['line', { x1: '4', x2: '20', y1: '9', y2: '9' }],
    ['line', { x1: '4', x2: '20', y1: '15', y2: '15' }],
    ['line', { x1: '10', x2: '8', y1: '3', y2: '21' }],
    ['line', { x1: '16', x2: '14', y1: '3', y2: '21' }],
  ],
  /** 评分 / 图标选择 · Lucide star */
  star: [
    [
      'path',
      {
        d: 'm12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
      },
    ],
  ],
  heart: [
    [
      'path',
      {
        d: 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
      },
    ],
  ],
  /** 评分预设 · 数字模式（选择器字形，对标钉钉 123） */
  rateNumber: [
    ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '4' }],
    [
      'path',
      {
        d: 'M7.2 15V9l-1.4.8M10.2 15V9h2.2c.9 0 1.5.5 1.5 1.3S13.3 11.6 12.4 11.6h-2.2M10.2 11.6H12.6c.9 0 1.5.5 1.5 1.35 0 .85-.6 1.35-1.5 1.35H10.2M16.4 9v6',
        fill: 'none',
      },
    ],
  ],
  /** 评分预设 · Lucide thumbs-up */
  thumbsUp: [
    ['path', { d: 'M7 10v12' }],
    [
      'path',
      {
        d: 'M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z',
      },
    ],
  ],
  /** 评分预设 · Lucide flame */
  flame: [
    [
      'path',
      {
        d: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z',
      },
    ],
  ],
  /** 评分预设 · Lucide smile */
  smile: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    ['path', { d: 'M8 14s1.5 2 4 2 4-2 4-2' }],
    ['circle', { cx: '9', cy: '9', r: '1' }],
    ['circle', { cx: '15', cy: '9', r: '1' }],
  ],
  /** 评分预设 · Lucide zap */
  zap: [
    [
      'path',
      {
        d: 'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z',
      },
    ],
  ],
  /** 评分预设 · Lucide flower-2（简化） */
  flower: [
    ['circle', { cx: '12', cy: '12', r: '3' }],
    ['path', { d: 'M12 2a3 3 0 0 1 3 3 3 3 0 0 1-3 3' }],
    ['path', { d: 'M12 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3' }],
    ['path', { d: 'M12 16a3 3 0 0 1 3 3 3 3 0 0 1-3 3' }],
    ['path', { d: 'M12 16a3 3 0 0 0-3 3 3 3 0 0 0 3 3' }],
    ['path', { d: 'M2 12a3 3 0 0 1 3-3 3 3 0 0 1 3 3' }],
    ['path', { d: 'M2 12a3 3 0 0 0 3 3 3 3 0 0 0 3-3' }],
    ['path', { d: 'M16 12a3 3 0 0 1 3-3 3 3 0 0 1 3 3' }],
    ['path', { d: 'M16 12a3 3 0 0 0 3 3 3 3 0 0 0 3-3' }],
  ],
  home: [
    ['path', { d: 'm3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }],
    ['polyline', { points: '9 22 9 12 15 12 15 22' }],
  ],
  settings: [
    ['path', { d: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z' }],
    ['circle', { cx: '12', cy: '12', r: '3' }],
  ],
  bell: [
    ['path', { d: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9' }],
    ['path', { d: 'M10.3 21a1.94 1.94 0 0 0 3.4 0' }],
  ],
  flag: [
    ['path', { d: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z' }],
    ['line', { x1: '4', x2: '4', y1: '22', y2: '15' }],
  ],
  bookmark: [
    ['path', { d: 'm19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' }],
  ],
  tag: [
    ['path', { d: 'M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z' }],
    ['circle', { cx: '7.5', cy: '7.5', r: '.5', fill: 'currentColor' }],
  ],
  upload: [
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
    ['polyline', { points: '17 8 12 3 7 8' }],
    ['line', { x1: '12', x2: '12', y1: '3', y2: '15' }],
  ],
  /** 货架 · 评分 */
  rate: [
    [
      'path',
      {
        d: 'm12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
      },
    ],
  ],
  /** 货架 · 图标选择（网格） */
  iconSelect: [
    ['rect', { width: '7', height: '7', x: '3', y: '3', rx: '1' }],
    ['rect', { width: '7', height: '7', x: '14', y: '3', rx: '1' }],
    ['rect', { width: '7', height: '7', x: '14', y: '14', rx: '1' }],
    ['rect', { width: '7', height: '7', x: '3', y: '14', rx: '1' }],
  ],
  /** 亮色 · Lucide sun */
  sun: [
    ['circle', { cx: '12', cy: '12', r: '4' }],
    ['path', { d: 'M12 2v2' }],
    ['path', { d: 'M12 20v2' }],
    ['path', { d: 'm4.93 4.93 1.41 1.41' }],
    ['path', { d: 'm17.66 17.66 1.41 1.41' }],
    ['path', { d: 'M2 12h2' }],
    ['path', { d: 'M20 12h2' }],
    ['path', { d: 'm6.34 17.66-1.41 1.41' }],
    ['path', { d: 'm19.07 4.93-1.41 1.41' }],
  ],
  /** 暗色 · Lucide moon */
  moon: [
    ['path', { d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' }],
  ],
  /** 下载 · Lucide download */
  download: [
    ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
    ['polyline', { points: '7 10 12 15 17 10' }],
    ['line', { x1: '12', x2: '12', y1: '15', y2: '3' }],
  ],
  /** 重命名 · Lucide pencil */
  pencil: [
    ['path', { d: 'M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z' }],
    ['path', { d: 'm15 5 4 4' }],
  ],
  /** 未知文件 */
  fileUnknown: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'M9.5 12.5h.01' }],
    ['path', { d: 'M12 12.5a1.75 1.75 0 1 0-1.4 2.7' }],
  ],
  fileImage: [
    ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
    ['circle', { cx: '9', cy: '9', r: '2' }],
    ['path', { d: 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21' }],
  ],
  filePdf: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'M10 12h4' }],
    ['path', { d: 'M10 16h2' }],
  ],
  fileWord: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'm8 13 2 5 2-5 2 5 2-5' }],
  ],
  fileExcel: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'm10 12 4 6' }],
    ['path', { d: 'm14 12-4 6' }],
  ],
  filePpt: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'M10 12h3a1.5 1.5 0 0 1 0 3h-3v3' }],
  ],
  fileZip: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'M10 8v1' }],
    ['path', { d: 'M10 11v1' }],
    ['path', { d: 'M10 14v1' }],
    ['path', { d: 'M9 17h2' }],
  ],
  fileCode: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'm10 13-2 2 2 2' }],
    ['path', { d: 'm14 17 2-2-2-2' }],
  ],
  fileText: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'M10 9H8' }],
    ['path', { d: 'M16 13H8' }],
    ['path', { d: 'M16 17H8' }],
  ],
  fileVideo: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'm10 11 5 3-5 3v-6Z' }],
  ],
  fileAudio: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'M9 15V9l6-1v6' }],
    ['circle', { cx: '7.5', cy: '15.5', r: '1.5' }],
    ['circle', { cx: '13.5', cy: '14.5', r: '1.5' }],
  ],
  /** 顺时针旋转 · Lucide rotate-cw */
  rotateCw: [
    ['path', { d: 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8' }],
    ['path', { d: 'M21 3v5h-5' }],
  ],
  /** 逆时针旋转 · Lucide rotate-ccw */
  rotateCcw: [
    ['path', { d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }],
    ['path', { d: 'M3 3v5h5' }],
  ],
  /** 水平翻转 · Lucide flip-horizontal 简化 */
  flipHorizontal: [
    ['path', { d: 'M8 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h3' }],
    ['path', { d: 'M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3' }],
    ['path', { d: 'M12 20v2' }],
    ['path', { d: 'M12 14v2' }],
    ['path', { d: 'M12 8v2' }],
    ['path', { d: 'M12 2v2' }],
  ],
  /** 垂直翻转 · Lucide flip-vertical 简化 */
  flipVertical: [
    ['path', { d: 'M3 8V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3' }],
    ['path', { d: 'M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3' }],
    ['path', { d: 'M20 12h2' }],
    ['path', { d: 'M14 12h2' }],
    ['path', { d: 'M8 12h2' }],
    ['path', { d: 'M2 12h2' }],
  ],
  /** 重置 · Lucide refresh-cw */
  refreshCw: [
    ['path', { d: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8' }],
    ['path', { d: 'M21 3v5h-5' }],
    ['path', { d: 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16' }],
    ['path', { d: 'M8 16H3v5' }],
  ],
  link: [
    ['path', { d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' }],
    ['path', { d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' }],
  ],
  zoomIn: [
    ['circle', { cx: '11', cy: '11', r: '8' }],
    ['line', { x1: '21', x2: '16.65', y1: '21', y2: '16.65' }],
    ['line', { x1: '11', x2: '11', y1: '8', y2: '14' }],
    ['line', { x1: '8', x2: '14', y1: '11', y2: '11' }],
  ],
  zoomOut: [
    ['circle', { cx: '11', cy: '11', r: '8' }],
    ['line', { x1: '21', x2: '16.65', y1: '21', y2: '16.65' }],
    ['line', { x1: '8', x2: '14', y1: '11', y2: '11' }],
  ],
  reset: [
    ['path', { d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }],
    ['path', { d: 'M3 3v5h5' }],
  ],
  align: [
    ['path', { d: 'M21 6H3' }],
    ['path', { d: 'M17 12H7' }],
    ['path', { d: 'M19 18H5' }],
  ],
  swap: [
    ['path', { d: 'm16 3 4 4-4 4' }],
    ['path', { d: 'M20 7H4' }],
    ['path', { d: 'm8 21-4-4 4-4' }],
    ['path', { d: 'M4 17h16' }],
  ],
  /** 子表排序 · 验证仓 sort（上下三角 + 竖线） */
  sort: [
    ['path', { d: 'M8 6l-3 4h6L8 6z' }],
    ['path', { d: 'M16 18l3-4h-6l3 4z' }],
    ['path', { d: 'M11 4v16' }],
    ['path', { d: 'M13 4v16' }],
  ],
  /** 全屏展开 · 验证仓 expand / 氚云四角箭头 */
  expand: [
    ['path', { d: 'M9 4H4v5' }],
    ['path', { d: 'M15 4h5v5' }],
    ['path', { d: 'M4 15v5h5' }],
    ['path', { d: 'M20 15v5h-5' }],
  ],
  /** 退出全屏 · 验证仓 collapse */
  collapse: [
    ['path', { d: 'M9 9H4V4' }],
    ['path', { d: 'M20 4h-5v5' }],
    ['path', { d: 'M4 20v-5h5' }],
    ['path', { d: 'M20 15h-5v5' }],
  ],
  /** 恢复列宽 · 验证仓 resetWidth（左右收束） */
  resetWidth: [
    ['path', { d: 'M8 12H4' }],
    ['path', { d: 'M20 12h-4' }],
    ['path', { d: 'M9 8l-3 4 3 4' }],
    ['path', { d: 'M15 8l3 4-3 4' }],
  ],
  desktop: [
    ['rect', { width: '20', height: '14', x: '2', y: '3', rx: '2' }],
    ['line', { x1: '8', x2: '16', y1: '21', y2: '21' }],
    ['line', { x1: '12', x2: '12', y1: '17', y2: '21' }],
  ],
  tablet: [
    ['rect', { width: '16', height: '20', x: '4', y: '2', rx: '2', ry: '2' }],
    ['line', { x1: '12', x2: '12.01', y1: '18', y2: '18' }],
  ],
  phone: [
    ['rect', { width: '14', height: '20', x: '5', y: '2', rx: '2', ry: '2' }],
    ['path', { d: 'M12 18h.01' }],
  ],
  /** 货架 · 单行文本（精简 Lucide 形） */
  input: [
    ['rect', { width: '18', height: '12', x: '3', y: '6', rx: '2' }],
    ['path', { d: 'M7 12h5' }],
    ['path', { d: 'M14 10v4' }],
  ],
  textarea: [
    ['rect', { width: '18', height: '14', x: '3', y: '5', rx: '2' }],
    ['path', { d: 'M7 9h10' }],
    ['path', { d: 'M7 12h8' }],
    ['path', { d: 'M7 15h6' }],
  ],
  number: [
    ['path', { d: 'M4 9h16' }],
    ['path', { d: 'M4 15h16' }],
    ['path', { d: 'M10 3 8 21' }],
    ['path', { d: 'm16 3-2 18' }],
  ],
  /** 公式 fx · 对齐氚云 formula-stroke（插入函数按钮） */
  formulaFx: [
    ['path', { d: 'M4 5v14' }],
    ['path', { d: 'M4 5h5a3 3 0 0 1 0 6H4' }],
    ['path', { d: 'M4 11h6' }],
    ['path', { d: 'm14 5 7 14' }],
    ['path', { d: 'm21 5-7 14' }],
  ],
  select: [
    ['rect', { width: '18', height: '12', x: '3', y: '6', rx: '2' }],
    ['path', { d: 'm9 11 2 2 4-4' }],
  ],
  switch: [
    ['rect', { width: '20', height: '12', x: '2', y: '6', rx: '6', ry: '6' }],
    ['circle', { cx: '16', cy: '12', r: '3.2' }],
  ],
  date: [
    ['path', { d: 'M8 2v4' }],
    ['path', { d: 'M16 2v4' }],
    ['rect', { width: '18', height: '18', x: '3', y: '4', rx: '2' }],
    ['path', { d: 'M3 10h18' }],
  ],
  /** 日历别名（属性面板 / Input 前缀常用） */
  calendar: [
    ['path', { d: 'M8 2v4' }],
    ['path', { d: 'M16 2v4' }],
    ['rect', { width: '18', height: '18', x: '3', y: '4', rx: '2' }],
    ['path', { d: 'M3 10h18' }],
  ],
  lock: [
    ['rect', { width: '18', height: '11', x: '3', y: '11', rx: '2' }],
    ['path', { d: 'M7 11V7a5 5 0 0 1 10 0v4' }],
  ],
  layout: [
    ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
    ['path', { d: 'M3 9h18' }],
    ['path', { d: 'M9 21V9' }],
  ],
  tabs: [
    ['path', { d: 'M4 6h5v4H4z' }],
    ['path', { d: 'M11 6h9v4h-9z' }],
    ['rect', { width: '18', height: '10', x: '3', y: '10', rx: '1' }],
  ],
  form: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'M10 9H8' }],
    ['path', { d: 'M16 13H8' }],
    ['path', { d: 'M16 17H8' }],
  ],
  flow: [
    ['rect', { width: '8', height: '8', x: '3', y: '3', rx: '1' }],
    ['path', { d: 'M7 11v4h6' }],
    ['rect', { width: '8', height: '8', x: '13', y: '13', rx: '1' }],
  ],
  demo: [
    ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
    ['path', { d: 'M9 8h6' }],
    ['path', { d: 'M9 12h4' }],
    ['path', { d: 'M9 16h5' }],
  ],
  /** 流程节点常用 */
  play: [
    ['polygon', { points: '6 3 20 12 6 21 6 3' }],
  ],
  circle: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
  ],
  users: [
    ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }],
    ['circle', { cx: '9', cy: '7', r: '4' }],
    ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }],
    ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }],
  ],
  /** 人员单选 · Lucide user */
  userSelect: [
    ['path', { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2' }],
    ['circle', { cx: '12', cy: '7', r: '4' }],
  ],
  /** 人员多选 */
  userMulti: [
    ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }],
    ['circle', { cx: '9', cy: '7', r: '4' }],
    ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }],
    ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }],
  ],
  /** 部门单选 · 树节点 */
  deptSelect: [
    ['path', { d: 'M9 3h6v5H9z' }],
    ['path', { d: 'M4 11h6v5H4z' }],
    ['path', { d: 'M14 11h6v5h-6z' }],
    ['path', { d: 'M12 8v3' }],
    ['path', { d: 'M7 16v2h10v-2' }],
  ],
  /** 部门多选 */
  deptMulti: [
    ['path', { d: 'M9 2h6v4H9z' }],
    ['path', { d: 'M3 9h6v4H3z' }],
    ['path', { d: 'M15 9h6v4h-6z' }],
    ['path', { d: 'M9 16h6v4H9z' }],
    ['path', { d: 'M12 6v3M6 13v3h6M18 13v1.5' }],
  ],
  gitBranch: [
    ['line', { x1: '6', x2: '6', y1: '3', y2: '15' }],
    ['circle', { cx: '18', cy: '6', r: '3' }],
    ['circle', { cx: '6', cy: '18', r: '3' }],
    ['path', { d: 'M18 9a9 9 0 0 1-9 9' }],
  ],
  mail: [
    ['rect', { width: '20', height: '16', x: '2', y: '4', rx: '2' }],
    ['path', { d: 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7' }],
  ],
  mapPin: [
    ['path', { d: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0' }],
    ['circle', { cx: '12', cy: '10', r: '3' }],
  ],
  radio: [
    ['circle', { cx: '12', cy: '12', r: '8.5' }],
    ['circle', { cx: '12', cy: '12', r: '3.25' }],
  ],
  checkbox: [
    ['rect', { width: '16', height: '16', x: '4', y: '4', rx: '2' }],
    ['path', { d: 'm8.5 12 2.2 2.2L15.5 9' }],
  ],
  fileUpload: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'M12 18v-6' }],
    ['path', { d: 'm9 15 3-3 3 3' }],
  ],
  imageUpload: [
    ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
    ['circle', { cx: '9', cy: '9', r: '2' }],
    ['path', { d: 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21' }],
  ],
  /** 地址 · 房屋（省市区），与位置定位针区分 */
  address: [
    ['path', { d: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8' }],
    [
      'path',
      {
        d: 'M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
      },
    ],
  ],
  /** 位置 · 地图钉（定位坐标） */
  location: [
    [
      'path',
      {
        d: 'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0',
      },
    ],
    ['circle', { cx: '12', cy: '10', r: '3' }],
  ],
  groupTitle: [
    ['path', { d: 'M4 6h16' }],
    ['path', { d: 'M4 12h10' }],
    ['path', { d: 'M4 18h16' }],
  ],
  description: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }],
    ['path', { d: 'M10 9H8' }],
    ['path', { d: 'M16 13H8' }],
    ['path', { d: 'M16 17H8' }],
  ],
  bot: [
    ['path', { d: 'M12 8V4H8' }],
    ['rect', { width: '16', height: '12', x: '4', y: '8', rx: '2' }],
    ['path', { d: 'M2 14h2' }],
    ['path', { d: 'M20 14h2' }],
    ['path', { d: 'M15 13v2' }],
    ['path', { d: 'M9 13v2' }],
  ],
  /** 流程节点（对标验证仓 path，统一进 SdIcon） */
  fillSheet: [['path', { d: 'M7 4h8l3 3v13H7V4zM10 11h6M10 11v6' }]],
  approver: [
    ['path', { d: 'M12 11a3.5 3.5 0 1 0-3.5-3.5A3.5 3.5 0 0 0 12 11z' }],
    ['path', { d: 'M5 20a7 7 0 0 1 14 0' }],
  ],
  join: [['path', { d: 'M7 5v6h10V5M12 11v7M8 18h8' }]],
  carbonCopy: [['path', { d: 'M8 7h9v12H8V7zM11 4h9v12M10 12h4M10 15h3' }]],
  subProcess: [['path', { d: 'M4 6h7v5H4V6zM13 6h7v5h-7V6zM7.5 11v3.5h9V11M10 17h4' }]],
  start: [['path', { d: 'M9 6.5l9 5.5-9 5.5V6.5z' }]],
  end: [['path', { d: 'M8 8h8v8H8V8z' }]],
} as const satisfies Record<string, IconNode[]>

export type BuiltinIconName = keyof typeof I

const customIcons = new Map<string, IconNode[]>()

/** 内置 + 宿主扩展后的解析 */
export function resolveIcon(name: string): IconNode[] {
  if (customIcons.has(name)) return customIcons.get(name)!
  if (name in I) return I[name as BuiltinIconName] as IconNode[]
  return I.form as IconNode[]
}

export function listBuiltinIcons(): BuiltinIconName[] {
  return Object.keys(I) as BuiltinIconName[]
}

/** 宿主 / 业务包扩展图标（同名覆盖） */
export function registerIcon(name: string, nodes: IconNode[]): void {
  customIcons.set(name, nodes)
}

export function hasIcon(name: string): boolean {
  return customIcons.has(name) || name in I
}

/** 字段 type → 货架图标名 */
const FIELD_ICON: Record<string, BuiltinIconName> = {
  input: 'input',
  textarea: 'textarea',
  number: 'number',
  money: 'number',
  select: 'select',
  dictSelect: 'select',
  date: 'date',
  dateRange: 'date',
  switch: 'switch',
  color: 'palette',
  rate: 'rate',
  iconSelect: 'iconSelect',
  radio: 'radio',
  checkbox: 'checkbox',
  fileUpload: 'fileUpload',
  imageUpload: 'imageUpload',
  address: 'address',
  location: 'location',
  richText: 'description',
  system: 'info',
  seqNo: 'seqNo',
  createdBy: 'users',
  ownerDept: 'layout',
  createdTime: 'calendar',
  modifiedTime: 'calendar',
  formula: 'formulaFx',
  summary: 'formulaFx',
  relatedForm: 'link',
  groupTitle: 'groupTitle',
  description: 'description',
  column: 'layout',
  tabs: 'tabs',
  subTable: 'layout',
  user: 'userSelect',
  users: 'userMulti',
  userSelect: 'userSelect',
  userMulti: 'userMulti',
  dept: 'deptSelect',
  deptSelect: 'deptSelect',
  deptMulti: 'deptMulti',
  department: 'deptSelect',
  orgTreeSelect: 'deptSelect',
  orgMulti: 'deptMulti',
}

/**
 * 公式左栏字段图标（对齐氚云 icon-form-* / 系统字段专用 icon）
 * 系统字段优先按 code；业务字段按 fieldType → iconForField
 */
const SYSTEM_FORMULA_ICON: Record<string, BuiltinIconName> = {
  Name: 'groupTitle',
  OwnerId: 'users',
  CreatedBy: 'users',
  OwnerDeptId: 'layout',
  CreatedTime: 'date',
  ModifiedTime: 'date',
  Status: 'gitBranch',
}

export function iconForField(type: string): BuiltinIconName {
  return FIELD_ICON[type] || 'form'
}

/** 公式编辑器左树：系统 code 或业务 fieldType → 图标 */
export function iconForFormulaField(
  code?: string,
  fieldType?: string,
): BuiltinIconName {
  if (code && SYSTEM_FORMULA_ICON[code]) return SYSTEM_FORMULA_ICON[code]
  if (fieldType) return iconForField(fieldType)
  if (code) {
    const lower = code.toLowerCase()
    if (lower.includes('time') || lower.includes('date')) return 'date'
    if (lower.includes('user') || lower.includes('owner')) return 'users'
    if (lower.includes('dept')) return 'layout'
  }
  return 'input'
}

/** 流程节点 type → 图标名 */
const NODE_ICON: Record<string, BuiltinIconName> = {
  fillSheet: 'fillSheet',
  approver: 'approver',
  join: 'join',
  carbonCopy: 'carbonCopy',
  subProcess: 'subProcess',
  start: 'start',
  end: 'end',
  flow: 'flow',
}

export function iconForNode(type: string): BuiltinIconName {
  return NODE_ICON[type] || 'flow'
}

export { I as BUILTIN_ICONS }
