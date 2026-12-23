/**
 * 可视化组件共用的小工具与样式基元。
 * 全部用原生 SVG + CSS 动画实现，不引第三方图表库，保证 GitHub Pages 上体积小、无外部依赖。
 */
import React from 'react'

/** 统一描边风格 */
export const stroke = {
  line: 'currentColor',
}

export interface NodeBoxProps {
  x: number
  y: number
  width: number
  height: number
  label: string
  sub?: string
  color: string
  active?: boolean
  dim?: boolean
  onClick?: () => void
  radius?: number
}

/** 圆角节点框：标题 + 副标题，可高亮/淡化 */
export function NodeBox({
  x,
  y,
  width,
  height,
  label,
  sub,
  color,
  active,
  dim,
  onClick,
  radius = 10,
}: NodeBoxProps) {
  return (
    <g
      transform={`translate(${x}, ${y})`}
      style={{ cursor: onClick ? 'pointer' : 'default', transition: 'opacity .3s' }}
      opacity={dim ? 0.28 : 1}
      onClick={onClick}
    >
      <rect
        width={width}
        height={height}
        rx={radius}
        fill={active ? color : 'var(--viz-fill)'}
        stroke={color}
        strokeWidth={active ? 2 : 1.4}
        style={{ transition: 'fill .25s, stroke-width .25s' }}
      />
      <text
        x={width / 2}
        y={sub ? height / 2 - 4 : height / 2 + 4}
        textAnchor="middle"
        fontSize={13}
        fontWeight={600}
        fill={active ? '#fff' : 'var(--viz-text)'}
      >
        {label}
      </text>
      {sub && (
        <text
          x={width / 2}
          y={height / 2 + 14}
          textAnchor="middle"
          fontSize={10.5}
          fill={active ? 'rgba(255,255,255,.85)' : 'var(--viz-muted)'}
        >
          {sub}
        </text>
      )}
    </g>
  )
}

/** 带箭头标记定义的 SVG 容器 */
export function VizFrame({
  width,
  height,
  children,
  caption,
}: {
  width: number
  height: number
  children: React.ReactNode
  caption?: React.ReactNode
}) {
  return (
    <figure className="viz">
      <div className="viz-canvas">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          style={{ display: 'block', width: '100%', height: 'auto' }}
        >
          <defs>
            <marker id="viz-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
            </marker>
          </defs>
          {children}
        </svg>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

/** 圆角路径：节点之间连线用，避免直角折线 */
export function rightAnglePath(x1: number, y1: number, x2: number, y2: number, r = 8): string {
  const midY = (y1 + y2) / 2
  const dirY = y2 > y1 ? 1 : -1
  return `M ${x1} ${y1} L ${x1} ${midY - dirY * r} Q ${x1} ${midY} ${x1 + Math.sign(x2 - x1 || 1) * r} ${midY} L ${x2 - Math.sign(x2 - x1 || 1) * r} ${midY} Q ${x2} ${midY} ${x2} ${midY + dirY * r} L ${x2} ${y2}`
}

/** 简单的图例 */
export function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <div className="viz-legend">
      {items.map((i) => (
        <span key={i.label}>
          <span className="dot" style={{ background: i.color }} />
          {i.label}
        </span>
      ))}
    </div>
  )
}
