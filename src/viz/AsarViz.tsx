/**
 * asar 文件结构 + 解包可视化。
 *
 * 关键事实：asar 只是归档，不是压缩、不是加密。它由「uint32 头信息 + JSON 索引 + 数据区」组成，
 * 文件内容按 JSON 里记录的 offset/size 原样摆放。所以只要有索引，谁都能还原出全部源码。
 */
import { useState } from 'react'
import { VizFrame } from './kit'

interface FileEntry {
  path: string
  offset: number
  size: number
  color: string
}

// 演示用的虚构索引（结构忠实于真实 asar：offset 相对数据区起点）
const FILES: FileEntry[] = [
  { path: 'package.json', offset: 0, size: 62, color: '#722ed1' },
  { path: 'main.js', offset: 62, size: 118, color: '#1677ff' },
  { path: 'preload.js', offset: 180, size: 54, color: '#13c2c2' },
  { path: 'index.html', offset: 234, size: 76, color: '#fa8c16' },
  { path: 'renderer.js', offset: 310, size: 96, color: '#f5222d' },
]
const TOTAL = 406
const DATA_X = 20
const DATA_W = 360
const DATA_Y = 108
const DATA_H = 96
/** 把虚构的字节偏移映射到画布坐标 */
const px = (offset: number) => DATA_X + (offset / TOTAL) * DATA_W
const pw = (size: number) => (size / TOTAL) * DATA_W

const W = 780
const H = 430

export default function AsarViz() {
  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState<FileEntry | null>(null)

  return (
    <VizFrame
      width={W}
      height={H}
      caption={
        <>
          点右侧开关切到「解包后」：每个文件都按 JSON 索引里记录的 <code>offset</code> 和{' '}
          <code>size</code> 从数据区原样取出。没有压缩、没有加密，所以 <code>asar e app.asar app</code>{' '}
          就能拿到完整源码。
        </>
      }
    >
      <text x={20} y={22} fontSize={11} fontWeight={600} fill="var(--viz-text)">
        文件布局（app.asar）
      </text>

      {/* 头信息 */}
      <rect x={20} y={32} width={64} height={40} rx={5} fill="var(--viz-panel-fill)" stroke="#8c8c8c" strokeWidth={1.2} />
      <text x={28} y={49} fontSize={9.2} fontWeight={600} fill="#8c8c8c">
        uint32×4
      </text>
      <text x={28} y={63} fontSize={8} fill="var(--viz-muted)">
        魔数/版本/…
      </text>

      {/* JSON 索引 */}
      <rect x={92} y={32} width={286} height={40} rx={5} fill="var(--viz-panel-fill)" stroke="#722ed1" strokeWidth={1.2} />
      <text x={102} y={49} fontSize={9.6} fontWeight={600} fill="#722ed1">
        JSON 索引
      </text>
      <text x={102} y={63} fontSize={8.6} fill="var(--viz-muted)" fontFamily="ui-monospace, monospace">
        {"files:{ \"main.js\":{offset,size} }"}
      </text>
      <text x={390} y={49} fontSize={8.6} fill="var(--viz-muted)">
        长度用 uint32
      </text>
      <text x={390} y={62} fontSize={8.6} fill="var(--viz-muted)">
        小端存放（低位在前）
      </text>

      {/* 数据区 */}
      <text x={20} y={100} fontSize={9.6} fill="var(--viz-muted)">
        数据区：所有文件内容首尾相接（未压缩）
      </text>
      <rect x={DATA_X} y={DATA_Y} width={DATA_W} height={DATA_H} rx={5} fill="none" stroke="var(--viz-panel-stroke)" strokeDasharray="4 4" />

      {FILES.map((f) => (
        <g
          key={f.path}
          onMouseEnter={() => setHover(f)}
          onMouseLeave={() => setHover(null)}
          style={{ cursor: 'pointer' }}
        >
          <rect
            x={px(f.offset)}
            y={DATA_Y + 8}
            width={pw(f.size) - 2}
            height={DATA_H - 16}
            rx={3}
            fill={f.color}
            opacity={hover && hover.path !== f.path ? 0.32 : 0.85}
          />
          <text
            x={px(f.offset) + pw(f.size) / 2}
            y={DATA_Y + DATA_H / 2}
            textAnchor="middle"
            fontSize={8.6}
            fill="#fff"
            transform={`rotate(-90 ${px(f.offset) + pw(f.size) / 2} ${DATA_Y + DATA_H / 2})`}
          >
            {f.path}
          </text>
        </g>
      ))}

      {/* 悬停详情 */}
      <g>
        <rect x={20} y={200} width={432} height={46} rx={6} fill="var(--viz-panel-fill)" stroke={hover ? hover.color : 'var(--viz-panel-stroke)'} />
        {hover ? (
          <>
            <text x={32} y={220} fontSize={10.2} fill="var(--viz-text)" fontFamily="ui-monospace, monospace">
              {hover.path}
            </text>
            <text x={32} y={236} fontSize={9.4} fill="var(--viz-muted)" fontFamily="ui-monospace, monospace">
              {`offset: ${hover.offset}   size: ${hover.size} B`}
            </text>
          </>
        ) : (
          <text x={32} y={228} fontSize={9.6} fill="var(--viz-muted)">
            把鼠标移到数据区的色块上，看它在索引里的 offset / size
          </text>
        )}
      </g>

      {/* 解包结果 */}
      <text x={480} y={32} fontSize={11} fontWeight={600} fill="var(--viz-text)">
        解包结果 resources/app/
      </text>
      {FILES.map((f, i) => (
        <g
          key={f.path}
          opacity={open ? 1 : 0.32}
          style={{ transition: 'opacity .35s', transform: `translateX(${open ? 0 : -12}px)` }}
        >
          <text x={482} y={54 + i * 21} fontSize={9} fontFamily="ui-monospace, monospace" fill="var(--viz-muted)">
            {i === FILES.length - 1 ? '└─' : '├─'}
          </text>
          <text x={502} y={54 + i * 21} fontSize={9.6} fontFamily="ui-monospace, monospace" fill={f.color} fontWeight={600}>
            {f.path}
          </text>
          <text x={610} y={54 + i * 21} fontSize={8.6} fill="var(--viz-muted)">
            {`${f.size} B · 明文`}
          </text>
        </g>
      ))}
      <text x={482} y={54 + FILES.length * 21 + 14} fontSize={9.2} fontWeight={600} fill={open ? '#f5222d' : 'var(--viz-muted)'}>
        {open ? '↑ 全部可读，可二次开发、插入逻辑、重新打包' : '↑ 已解包，与源码目录完全等价'}
      </text>

      {/* 开关 */}
      <g onClick={() => setOpen((v) => !v)} style={{ cursor: 'pointer' }}>
        <rect x={20} y={300} width={210} height={44} rx={22} fill={open ? '#1677ff' : 'var(--viz-fill)'} stroke="#1677ff" strokeWidth={1.3} style={{ transition: 'fill .25s' }} />
        <circle cx={open ? 204 : 46} cy={322} r={17} fill={open ? '#fff' : '#1677ff'} style={{ transition: 'cx .3s' }} />
        <text
          x={open ? 104 : 112}
          y={327}
          textAnchor="middle"
          fontSize={11.5}
          fontWeight={600}
          fill={open ? '#fff' : '#1677ff'}
        >
          {open ? '解包后 ✓' : '解包 app.asar'}
        </text>
      </g>
      <text x={248} y={326} fontSize={10} fill="var(--viz-muted)">
        asar e app.asar app
      </text>

      <text x={20} y={382} fontSize={9.4} fill="var(--viz-muted)">
        结论：asar 带来的不是「加密」，而是「打包方便 + 路径短」，对逆向几乎不构成障碍。
      </text>
      <text x={20} y={402} fontSize={9.4} fill="var(--viz-muted)">
        * 演示用虚构尺寸，真实 offset 为相对数据区起点的字节偏移。
      </text>
    </VizFrame>
  )
}
