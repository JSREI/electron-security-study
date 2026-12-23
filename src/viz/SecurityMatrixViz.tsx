/**
 * Electron 安全配置矩阵。
 *
 * 开关不是等价的：contextIsolation 关掉 + preload 暴露 ipcRenderer 才会真正「任意代码执行」。
 * 这里把配置组合映射到风险等级，并给出实际后果。
 */
import { useState } from 'react'
import { VizFrame } from './kit'

interface Toggle {
  id: string
  label: string
  onText: string
  offText: string
  /** 打开时是否更安全 */
  safeWhenOn: boolean
  weight: number
}

const TOGGLES: Toggle[] = [
  { id: 'nodeIntegration', label: 'nodeIntegration', onText: '渲染进程可直接 require', offText: '渲染进程无 Node 能力', safeWhenOn: false, weight: 40 },
  { id: 'contextIsolation', label: 'contextIsolation', onText: '上下文隔离开启', offText: 'preload 与页面共享上下文', safeWhenOn: true, weight: 30 },
  { id: 'sandbox', label: 'sandbox', onText: '渲染进程在 OS 沙盒内', offText: '无沙盒', safeWhenOn: true, weight: 15 },
  { id: 'csp', label: '严格的 CSP', onText: '限制脚本来源与 inline', offText: '无 CSP 或无限制', safeWhenOn: true, weight: 15 },
]

const risk = [
  { max: 0, level: '低', color: '#52c41a', text: '攻击面收敛在正常 Web 漏洞范围内' },
  { max: 24, level: '中', color: '#faad14', text: '有可被利用的缺口，但需要组合条件' },
  { max: 54, level: '高', color: '#fa541c', text: 'XSS 即可升级为系统命令执行' },
  { max: 100, level: '极高', color: '#f5222d', text: '一个网页漏洞 = 整台机器' },
]

const W = 720
const H = 380

export default function SecurityMatrixViz() {
  const [state, setState] = useState<Record<string, boolean>>({
    nodeIntegration: false,
    contextIsolation: true,
    sandbox: true,
    csp: true,
  })

  let score = 0
  for (const t of TOGGLES) {
    const on = state[t.id]
    const bad = t.safeWhenOn ? !on : on
    if (bad) score += t.weight
  }
  const r = risk.find((x) => score <= x.max)!
  const toggle = (id: string) => setState((s) => ({ ...s, [id]: !s[id] }))

  return (
    <VizFrame
      width={W}
      height={H}
      caption={
        <>
          拨动开关看风险变化。<code>nodeIntegration</code> 开着、<code>contextIsolation</code>{' '}
          关着，再配合 preload 把 <code>ipcRenderer</code> 或 <code>require</code>{' '}
          暴露到页面 —— 就是典型的“一个 XSS 换整台机器”。
        </>
      }
    >
      <text x={20} y={24} fontSize={11} fontWeight={600} fill="var(--viz-text)">
        配置开关
      </text>

      {TOGGLES.map((t, i) => {
        const on = state[t.id]
        const y = 42 + i * 52
        const good = t.safeWhenOn ? on : !on
        return (
          <g key={t.id} onClick={() => toggle(t.id)} style={{ cursor: 'pointer' }}>
            <rect x={20} y={y} width={330} height={42} rx={8} fill="var(--viz-fill)" stroke={good ? '#52c41a' : '#f5222d'} strokeWidth={1.2} />
            <rect x={32} y={y + 13} width={40} height={18} rx={9} fill={on ? (t.safeWhenOn ? '#52c41a' : '#f5222d') : '#bfbfbf'} style={{ transition: 'fill .2s' }} />
            <circle cx={on ? 62 : 42} cy={y + 22} r={7} fill="#fff" style={{ transition: 'cx .2s' }} />
            <text x={84} y={y + 18} fontSize={11.5} fontWeight={600} fill="var(--viz-text)" fontFamily="ui-monospace, monospace">
              {t.label}
            </text>
            <text x={84} y={y + 33} fontSize={9.6} fill="var(--viz-muted)">
              {on ? t.onText : t.offText}
            </text>
          </g>
        )
      })}

      {/* 风险仪表盘 */}
      <rect x={380} y={42} width={320} height={200} rx={10} fill="var(--viz-panel-fill)" stroke="var(--viz-panel-stroke)" />
      <text x={396} y={66} fontSize={11} fontWeight={600} fill="var(--viz-text)">
        风险等级
      </text>
      <text x={600} y={96} textAnchor="end" fontSize={34} fontWeight={700} fill={r.color}>
        {r.level}
      </text>
      <text x={600} y={114} textAnchor="end" fontSize={10} fill="var(--viz-muted)">
        评分 {score} / 100
      </text>
      <rect x={396} y={130} width={288} height={12} rx={6} fill="var(--viz-fill)" />
      <rect x={396} y={130} width={(288 * score) / 100} height={12} rx={6} fill={r.color} style={{ transition: 'width .4s, fill .3s' }} />
      <text x={396} y={166} fontSize={10.5} fill="var(--viz-text)">
        {r.text}
      </text>

      <text x={396} y={196} fontSize={9.6} fill="var(--viz-muted)">
        前提：页面里存在任意可控输入（XSS / 外部 HTML）
      </text>
      <text x={396} y={212} fontSize={9.6} fill="var(--viz-muted)">
        否则以上配置只是“潜在风险”
      </text>

      <text x={20} y={248} fontSize={11} fontWeight={600} fill="var(--viz-text)">
        推荐基线
      </text>
      {[
        'nodeIntegration: false',
        'contextIsolation: true',
        'sandbox: true',
        "default-src 'self' 的 CSP",
      ].map((line, i) => (
        <text key={line} x={20} y={270 + i * 19} fontSize={10.2} fontFamily="ui-monospace, monospace" fill="var(--viz-muted)">
          {line}
        </text>
      ))}

      <text x={320} y={248} fontSize={11} fontWeight={600} fill="var(--viz-text)">
        最常见的错误组合
      </text>
      <text x={320} y={270} fontSize={10.2} fontFamily="ui-monospace, monospace" fill="#f5222d">
        nodeIntegration: true
      </text>
      <text x={320} y={289} fontSize={10.2} fontFamily="ui-monospace, monospace" fill="#f5222d">
        contextIsolation: false
      </text>
      <text x={320} y={308} fontSize={10.2} fontFamily="ui-monospace, monospace" fill="#f5222d">
        preload 里直接把 ipcRenderer 丢到 window
      </text>
      <text x={320} y={332} fontSize={10.2} fill="var(--viz-muted)">
        → 页面脚本可调用任意主进程能力
      </text>
    </VizFrame>
  )
}
