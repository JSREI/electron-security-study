/**
 * 可视化注册表：按页面 id 决定嵌入哪些图。
 * 新增可视化只要在这里登记，无需改页面代码。
 */
import type { ComponentType } from 'react'
import ProcessModelViz from './ProcessModelViz'
import AsarViz from './AsarViz'
import DebugRoutesViz from './DebugRoutesViz'
import SecurityMatrixViz from './SecurityMatrixViz'
import ProtectionViz from './ProtectionViz'

export interface VizSpec {
  component: ComponentType
  title: string
}

export const VIZ_BY_PAGE: Record<string, VizSpec[]> = {
  '001-ipc': [{ component: ProcessModelViz, title: '主进程 ↔ 渲染进程 的 IPC 往来' }],
  '001-overview': [{ component: ProcessModelViz, title: 'Electron 的双进程模型' }],
  '002-package-structure': [{ component: AsarViz, title: 'asar：归档，而非加密' }],
  '002-asar-unpack': [{ component: AsarViz, title: 'asar 文件布局与解包' }],
  '002-fingerprint': [{ component: DebugRoutesViz, title: '认出来之后：三条逆向路径' }],
  '002-overview': [{ component: DebugRoutesViz, title: '逆向的三条路径' }],
  '002-remote-debugging': [{ component: DebugRoutesViz, title: '调试手段对照' }],
  '004-overview': [{ component: SecurityMatrixViz, title: '配置组合 → 风险等级' }],
  '004-content-security': [{ component: SecurityMatrixViz, title: '安全配置矩阵' }],
  '005-overview': [{ component: ProtectionViz, title: '源码保护手段的强度 / 成本' }],
}

export function vizFor(pageId: string): VizSpec[] {
  return VIZ_BY_PAGE[pageId] ?? []
}
