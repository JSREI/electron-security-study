/**
 * Electron 进程模型 + IPC 可视化。
 * 点击任一渲染进程，可以看到消息如何经 IPC 上行到主进程、再回复下行。
 */
import { useEffect, useRef, useState } from 'react'
import { VizFrame, NodeBox, Legend } from './kit'

const W = 760
const H = 400

interface Renderer {
  id: number
  x: number
  label: string
  sub: string
}

const renderers: Renderer[] = [
  { id: 0, x: 40, label: '渲染进程 A', sub: '窗口 1 · Chromium 页面' },
  { id: 1, x: 300, label: '渲染进程 B', sub: '窗口 2 · Chromium 页面' },
  { id: 2, x: 560, label: '渲染进程 C', sub: '窗口 3 · Chromium 页面' },
]

const BOX_W = 160
const BOX_H = 74
const MAIN = { x: 280, y: 28, w: 200, h: 92 }
const ROW_Y = 268

type Phase = 'idle' | 'up' | 'down'

export default function ProcessModelViz() {
  const [active, setActive] = useState<number | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [progress, setProgress] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const raf = useRef<number>(0)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  /** 在 duration 毫秒内把 progress 从 0 匀速推到 1 */
  const animate = (duration: number, onDone: () => void) => {
    cancelAnimationFrame(raf.current)
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      setProgress(t)
      if (t < 1) raf.current = requestAnimationFrame(step)
      else onDone()
    }
    raf.current = requestAnimationFrame(step)
  }

  const send = (i: number) => {
    setActive(i)
    setPhase('up')
    setLog(["ipcRenderer.send('render-to-main', msg)"])
    animate(900, () => {
      setPhase('down')
      setLog((l) => [...l, "ipcMain.on → event.reply('main-to-render', msg)"])
      animate(900, () => {
        setPhase('idle')
        setActive(null)
        setProgress(0)
      })
    })
  }

  const r = active !== null ? renderers[active] : null
  const channelX = r ? r.x + BOX_W / 2 : 0
  const topY = MAIN.y + MAIN.h
  const bottomY = ROW_Y
  // 圆点位置：上行从渲染进程到主进程，下行反向
  const dotY =
    phase === 'up' ? bottomY - progress * (bottomY - topY) : topY + progress * (bottomY - topY)

  return (
    <VizFrame
      width={W}
      height={H}
      caption={
        <>
          点击任意渲染进程：消息经 <code>ipcRenderer.send</code> 上行，主进程用 <code>event.reply</code>{' '}
          下行。主进程只有一个、渲染进程可以有多个，所以 IPC 基本是「渲染层问、主进程答」的单向支配关系。
        </>
      }
    >
      <Legend
        items={[
          { color: '#1677ff', label: '主进程（Node.js，一个）' },
          { color: '#13c2c2', label: '渲染进程（Chromium，多个）' },
        ]}
      />

      <NodeBox
        x={MAIN.x}
        y={MAIN.y}
        width={MAIN.w}
        height={MAIN.h}
        label="主进程 main"
        sub="Node.js · 全权限 · 唯一"
        color="#1677ff"
        radius={14}
      />

      {renderers.map((item, i) => (
        <g key={item.id}>
          <rect
            x={item.x - 10}
            y={ROW_Y - 34}
            width={BOX_W + 20}
            height={118}
            rx={16}
            fill="none"
            stroke="#13c2c2"
            strokeDasharray="5 4"
            opacity={0.45}
          />
          <text x={item.x - 4} y={ROW_Y - 18} fontSize={9.5} fill="var(--viz-muted)">
            Chromium 沙盒
          </text>
          <NodeBox
            x={item.x}
            y={ROW_Y}
            width={BOX_W}
            height={BOX_H}
            label={item.label}
            sub={item.sub}
            color="#13c2c2"
            active={active === i}
            dim={active !== null && active !== i}
            onClick={() => send(i)}
          />
        </g>
      ))}

      {/* 通道 */}
      {renderers.map((item) => {
        const x = item.x + BOX_W / 2
        return (
          <line
            key={item.id}
            x1={x}
            y1={ROW_Y}
            x2={x}
            y2={topY}
            stroke="currentColor"
            strokeOpacity={0.2}
            strokeWidth={1.4}
            strokeDasharray="4 5"
          />
        )
      })}

      {/* 移动的数据包 */}
      {r && phase !== 'idle' && (
        <g>
          <circle
            cx={channelX}
            cy={dotY}
            r={5.5}
            fill={phase === 'up' ? '#1677ff' : '#13c2c2'}
            opacity={0.95}
          />
          <text
            x={channelX + 12}
            y={dotY + 4}
            fontSize={10.5}
            fill="var(--viz-muted)"
            fontFamily="ui-monospace, monospace"
          >
            {phase === 'up' ? '↑ send(msg)' : '↓ reply(msg)'}
          </text>
        </g>
      )}

      <text x={20} y={366} fontSize={11} fill="var(--viz-muted)">
        渲染进程权限受限：文件、系统调用等敏感操作交给主进程代做
      </text>
      <text x={20} y={384} fontSize={11} fill="var(--viz-muted)">
        通过 preload + contextBridge 暴露最小 API —— 这是 Electron 安全模型的关键
      </text>

      <rect x={20} y={24} width={232} height={104} rx={8} fill="var(--viz-panel-fill)" stroke="var(--viz-panel-stroke)" />
      <text x={32} y={44} fontSize={10} fill="var(--viz-muted)">
        IPC 日志
      </text>
      {log.slice(-3).map((line, i) => (
        <text key={line + i} x={32} y={64 + i * 17} fontSize={9.8} fill="var(--viz-text)" fontFamily="ui-monospace, monospace">
          {line.length > 32 ? line.slice(0, 31) + '…' : line}
        </text>
      ))}
      {log.length === 0 && (
        <text x={32} y={64} fontSize={9.8} fill="var(--viz-muted)" fontFamily="ui-monospace, monospace">
          点一个渲染进程试试
        </text>
      )}
    </VizFrame>
  )
}
