/** 首页：概览 + 章节卡片 + 全站可视化预览 */
import { Link } from 'react-router-dom'
import { Button } from 'antd'
import { ReadOutlined, GithubOutlined, ThunderboltOutlined, ExperimentOutlined } from '@ant-design/icons'
import { sections, stats, sectionArticles } from '../content'
import { SITE, SECTION_THEME } from '../content/site'
import type { SectionId } from '../content/types'
import ProcessModelViz from '../viz/ProcessModelViz'
import AsarViz from '../viz/AsarViz'

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))

export default function HomePage() {
  return (
    <div className="content">
      <div className="hero">
        <div style={{ fontSize: 12.5, fontWeight: 600, color: '#1677ff', letterSpacing: '0.08em', marginBottom: 10 }}>
          ELECTRON SECURITY STUDY
        </div>
        <h1>
          把 Electron 拆开，
          <br />
          再从里面装回去
        </h1>
        <p>{SITE.description}</p>
        <div className="hero-actions">
          <Button type="primary" size="large" icon={<ReadOutlined />} href="#chapters">
            从第一章开始
          </Button>
          <Button size="large" icon={<GithubOutlined />} href={SITE.repo} target="_blank">
            查看仓库
          </Button>
        </div>
      </div>

      <div className="stat-row">
        {[
          { num: stats.sections, label: '个章节' },
          { num: stats.pages, label: '篇笔记' },
          { num: stats.images, label: '张实拍截图' },
          { num: fmt(stats.chars), label: '字正文' },
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-num">{s.num}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <h2 id="chapters" style={{ fontSize: 19, margin: '0 0 16px', scrollMarginTop: 80 }}>
        章节导航
      </h2>
      <div className="section-grid">
        {sections.map((s) => {
          const t = SECTION_THEME[s.id as SectionId]
          if (!t) return null
          const count = sectionArticles(s).length || (s.pageId ? 1 : 0)
          return (
            <Link key={s.id} to={`/section/${s.id}`} className="section-card" style={{ ['--accent' as string]: t.color }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: t.color, marginBottom: 8, letterSpacing: '0.06em' }}>
                {s.id}
              </div>
              <h3>{t.tagline}</h3>
              <p>{t.heroText}</p>
              <div className="meta">
                <span>{count} 篇</span>
                <span>{t.heroTitle}</span>
              </div>
            </Link>
          )
        })}
      </div>

      <h2 style={{ fontSize: 19, margin: '40px 0 6px' }}>先看两张图</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 0, lineHeight: 1.7 }}>
        这两个机制贯穿全站：进程怎么通信，以及源码怎么躺在 asar 里。
      </p>
      <div style={{ marginTop: 18 }}>
        <ProcessModelViz />
        <AsarViz />
      </div>

      <div
        style={{
          marginTop: 36,
          padding: '22px 24px',
          borderRadius: 14,
          border: '1px solid var(--border)',
          background: 'var(--bg-soft)',
          display: 'flex',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: '1 1 260px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, marginBottom: 6 }}>
            <ThunderboltOutlined style={{ color: '#fa8c16' }} /> 怎么读这套笔记
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.8 }}>
            001 建立模型，002 动手拆，003 拿真实应用练，004 换成攻击者视角，005 再回到防守。
          </div>
        </div>
        <div style={{ flex: '1 1 260px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, marginBottom: 6 }}>
            <ExperimentOutlined style={{ color: '#722ed1' }} /> 原仓库地址
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.8 }}>
            所有示例代码与截图都在
            <a href={SITE.repo} target="_blank" rel="noreferrer" style={{ marginLeft: 4, color: '#1677ff' }}>
              JSREI/electron-security-study
            </a>
            ，本站正文由它自动同步。
          </div>
        </div>
      </div>
    </div>
  )
}
