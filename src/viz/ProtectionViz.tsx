/**
 * 源码保护方案对比。
 * 横向比较各种手段的「实现成本 / 对抗强度 / 典型短板」，点击可看细节。
 */
import { useState } from 'react'
import { VizFrame } from './kit'

interface Scheme {
  id: string
  name: string
  idea: string
  strength: number // 1-5
  cost: number // 1-5
  weak: string
  color: string
}

const SCHEMES: Scheme[] = [
  { id: 'asar-encrypt', name: 'ASAR 加密', idea: '打包时加密 asar，启动时由 native 代码解密', strength: 3, cost: 4, weak: '解密密钥仍在客户端，内存里可抓', color: '#722ed1' },
  { id: 'bytenode', name: 'V8 字节码', idea: '把 JS 编译成 .jsc 字节码，加载时直接喂给 V8', strength: 2, cost: 2, weak: 'V8 版本强绑定；字节码仍有反编译工具', color: '#1677ff' },
  { id: 'native', name: '逻辑下沉 native', idea: '关键逻辑用 Rust / C++ 写成 .node 模块', strength: 5, cost: 5, weak: '开发成本高；二进制仍可逆向调试', color: '#13c2c2' },
  { id: 'integrity', name: '完整性校验', idea: '校验 asar / exe 哈希，被改动就退出', strength: 3, cost: 3, weak: '补丁绕过校验点即可；无法阻止读源码', color: '#fa8c16' },
  { id: 'obfuscate', name: 'JS 混淆', idea: '打乱标识符与控制流，提高阅读成本', strength: 2, cost: 3, weak: '只提成本；反混淆工具很成熟', color: '#f5222d' },
]

const W = 800
const H = 442

export default function ProtectionViz() {
  const [active, setActive] = useState<Scheme>(SCHEMES[0])

  return (
    <VizFrame
      width={W}
      height={H}
      caption="没有银弹：对抗强度越高，实现和运维成本越大。现实方案都是几种手段叠加，目标是「让破解成本高于收益」。"
    >
      <text x={20} y={24} fontSize={11} fontWeight={600} fill="var(--viz-text)">
        手段对比（右移更强，上移更贵）
      </text>

      {/* 坐标轴 */}
      <line x1={60} y1={300} x2={730} y2={300} stroke="currentColor" strokeOpacity={0.25} />
      <line x1={60} y1={90} x2={60} y2={300} stroke="currentColor" strokeOpacity={0.25} />
      <text x={730} y={322} textAnchor="end" fontSize={10} fill="var(--viz-muted)">
        对抗强度 →
      </text>
      <text x={52} y={92} textAnchor="end" fontSize={10} fill="var(--viz-muted)">
        成本 ↑
      </text>

      {[1, 2, 3, 4, 5].map((g) => (
        <g key={g}>
          <line x1={60 + g * 130} y1={90} x2={60 + g * 130} y2={300} stroke="currentColor" strokeOpacity={0.08} />
          <line x1={60} y1={300 - g * 42} x2={730} y2={300 - g * 42} stroke="currentColor" strokeOpacity={0.08} />
        </g>
      ))}

      {SCHEMES.map((s) => {
        const cx = 60 + s.strength * 130
        const cy = 300 - s.cost * 42
        const on = active.id === s.id
        return (
          <g key={s.id} onClick={() => setActive(s)} style={{ cursor: 'pointer' }}>
           {on && <circle cx={cx} cy={cy} r={20} fill="none" stroke={s.color} strokeWidth={1.8} className="viz-pulse-ring" />}
            <circle cx={cx} cy={cy} r={on ? 15 : 11} fill={s.color} opacity={on ? 1 : 0.7} style={{ transition: 'r .2s' }} />
            <text
              x={cx}
              y={cy + 30}
              textAnchor="middle"
              fontSize={10.5}
              fontWeight={on ? 700 : 500}
              fill={on ? s.color : 'var(--viz-muted)'}
            >
              {s.name}
            </text>
          </g>
        )
      })}

      {/* 详情 */}
      <rect x={300} y={16} width={486} height={62} rx={8} fill="var(--viz-panel-fill)" stroke={active.color} />
      <text x={314} y={38} fontSize={12} fontWeight={600} fill={active.color}>
        {active.name}
      </text>
      <text x={314} y={56} fontSize={10.3} fill="var(--viz-text)">
        {active.idea}
      </text>
      <text x={314} y={70} fontSize={10} fill="#f5222d">
        短板：{active.weak}
      </text>

      <rect x={60} y={360} width={726} height={68} rx={8} fill="var(--viz-panel-fill)" stroke="var(--viz-panel-stroke)" />
      <text x={76} y={380} fontSize={10.5} fontWeight={600} fill="var(--viz-text)">
        实践中的组合
      </text>
      <text x={76} y={398} fontSize={10} fill="var(--viz-muted)">
        asar 加密 + 完整性校验 + 关键逻辑下沉，是商业客户端常见配置
      </text>
      <text x={76} y={416} fontSize={10} fill="var(--viz-muted)">
        只做混淆或只做 asar 加密，通常只够挡住“顺手看一眼”的人
      </text>
    </VizFrame>
  )
}
