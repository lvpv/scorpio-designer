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
  /** 主题编辑器 · Lucide palette */
  palette: [
    ['circle', { cx: '13.5', cy: '6.5', r: '0.5', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '17.5', cy: '10.5', r: '0.5', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '8.5', cy: '7.5', r: '0.5', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '6.5', cy: '12.5', r: '0.5', fill: 'currentColor', stroke: 'none' }],
    ['path', { d: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.495-2.413 5.495-5.388C22 5.708 17.753 2 12 2z' }],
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
  radio: 'radio',
  checkbox: 'checkbox',
  fileUpload: 'fileUpload',
  imageUpload: 'imageUpload',
  address: 'address',
  location: 'location',
  richText: 'description',
  system: 'info',
  formula: 'number',
  summary: 'number',
  relatedForm: 'link',
  groupTitle: 'groupTitle',
  description: 'description',
  column: 'layout',
  tabs: 'tabs',
  subTable: 'layout',
}

export function iconForField(type: string): BuiltinIconName {
  return FIELD_ICON[type] || 'form'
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
