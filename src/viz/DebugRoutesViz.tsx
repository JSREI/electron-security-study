/**
 * 逆向调试三板斧：哪条路能拿到什么。
 * 鼠标悬停任一卡片，展示该手段的适用前提与能力边界。
 */
import { useState } from 'react'
import { VizFrame } from './kit'

interface Route {
  id: string
  title: string
  how: string
  gain: string[]
  limit: string
  color: string
  icon: string
}

const ROUTES: Route[] = [
  {
    id: 'unpack',
    title: '解包 app.asar',
    how: 'asar e app.asar app',
    gain: ['全部源码明文', '可搜索、可格式化', '能直接改代码重打包'],
    limit: '只能看静态代码；混淆过的代码仍需人工读',
    color: '#fa8c16',
    icon: 'unlock',
  },
  {
    id: 'source',
    title: '删掉 asar 走源码加载',
    how: '把 app.asar 移走，Electron 回退读 app/ 目录',
    gain: ['在 IDE 里对源码打断点', '改一行刷新即生效', '不用重新打包'],
    limit: '要求 resources/app/ 存在；对已校验文件完整性的程序无效',
    color: '#1677ff',
    icon: 'code',
  },
  {
    id: 'cdp',
    title: '远程调试端口',
    how: '--remote-debugging-port=9222',
    gain: ['连上渲染进程的 CDP', '控制台执行 JS、看网络', '运行时改状态、抓请求'],
    limit: '需要能改启动参数；主进程逻辑不在 CDP 里',
    color: '#13c2c2',
    icon: 'console',
  },
]

const W = 820
const H = 400

export default function DebugRoutesViz() {
  const [active, setActive] = useState<string>('unpack')
  const current = ROUTES.find((r) => r.id === active)!

  return (
    <VizFrame
      width={W}
      height={H}
      caption={
        <>
          三条路径解决的是不同问题：看代码、改代码、改运行时。实践里通常先解包读源码，再用远程调试验证并绕过校验。
        </>
      }
    >
      {ROUTES.map((r, i) => {
        const x = 20 + i * 262
        const on = active === r.id
        return (
          <g key={r.id} onMouseEnter={() => setActive(r.id)} onClick={() => setActive(r.id)} style={{ cursor: 'pointer' }}>
            <rect
              x={x}
              y={30}
              width={242}
              height={130}
              rx={12}
              fill={on ? r.color : 'var(--viz-fill)'}
              stroke={r.color}
              strokeWidth={on ? 2 : 1.3}
              style={{ transition: 'fill .25s' }}
            />
            <circle cx={x + 30} cy={62} r={13} fill={on ? 'rgba(255,255,255,.9)' : r.color} />
            <text x={x + 30} y={66} textAnchor="middle" fontSize={12} fontWeight={700} fill={on ? r.color : '#fff'}>
              {i + 1}
            </text>
            <text x={x + 52} y={60} fontSize={13} fontWeight={600} fill={on ? '#fff' : 'var(--viz-text)'}>
              {r.title}
            </text>
            <text
              x={x + 16}
              y={74}
              fontSize={9}
              fill={on ? 'rgba(255,255,255,.82)' : 'var(--viz-muted)'}
              fontFamily="ui-monospace, monospace"
            >
              {r.how.length > 40 ? r.how.slice(0, 39) + '…' : r.how}
            </text>
            {r.gain.map((g, j) => (
              <text key={g} x={x + 16} y={98 + j * 17} fontSize={10.2} fill={on ? 'rgba(255,255,255,.92)' : 'var(--viz-muted)'}>
                · {g}
              </text>
            ))}
          </g>
        )
      })}

      <rect x={20} y={188} width={770} height={150} rx={10} fill="var(--viz-panel-fill)" stroke="var(--viz-panel-stroke)" />
      <text x={40} y={214} fontSize={11} fontWeight={600} fill={current.color}>
        {current.title} — 能拿到什么
      </text>
      {current.gain.map((g, i) => (
        <g key={g}>
          <circle cx={48} cy={236 + i * 24} r={4} fill={current.color} />
          <text x={62} y={240 + i * 24} fontSize={11.5} fill="var(--viz-text)">
            {g}
          </text>
        </g>
      ))}
      <text x={40} y={318} fontSize={10.8} fill="#f5222d">
        边界：{current.limit}
      </text>

      <text x={20} y={372} fontSize={10.5} fill="var(--viz-muted)">
        提示：程序若启用了 devTools: false 或完整性校验，第 2、3 条会被挡住 —— 这正是代码保护章节要讨论的内容
      </text>
    </VizFrame>
  )
}
