/** 顶栏 + 侧边栏布局；移动端用抽屉代替侧边栏 */
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button, Drawer, Tooltip } from 'antd'
import { MenuOutlined, MoonOutlined, SunOutlined, GithubOutlined, HomeOutlined } from '@ant-design/icons'
import { sections, sectionArticles, pages } from '../content'
import { SECTION_THEME, SITE } from '../content/site'
import type { SectionId } from '../content/types'
import { useThemeState } from '../theme'

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation()
  return (
    <div>
      <Link to="/" className="brand" onClick={onNavigate}>
        <span className="brand-logo">E</span>
        <span>
          <span className="brand-title">Electron 安全学习笔记</span>
          <br />
          <span className="brand-sub">逆向 · 漏洞 · 保护</span>
        </span>
      </Link>

      <Link
        to="/"
        onClick={onNavigate}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 10px',
          borderRadius: 8,
          textDecoration: 'none',
          fontSize: 13,
          color: location.pathname === '/' ? '#1677ff' : 'var(--text-muted)',
        }}
      >
        <HomeOutlined /> 首页
      </Link>

      {sections.map((s) => {
        const theme = SECTION_THEME[s.id as SectionId]
        const articles = sectionArticles(s)
        return (
          <div key={s.id} style={{ marginTop: 18 }}>
            <Link to={`/section/${s.id}`} onClick={onNavigate} style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: theme?.color ?? '#1677ff' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>
                {s.id} · {theme?.tagline ?? s.title}
              </span>
            </Link>
            <div style={{ marginTop: 6 }}>
              {articles.length > 0
                ? articles.map((p) => {
                    const active = location.pathname === `/docs/${p.id}`
                    return (
                      <Link
                        key={p.id}
                        to={`/docs/${p.id}`}
                        onClick={onNavigate}
                        style={{
                          display: 'block',
                          padding: '6px 10px 6px 16px',
                          borderRadius: 7,
                          fontSize: 12.5,
                          textDecoration: 'none',
                          color: active ? (theme?.color ?? '#1677ff') : 'var(--text-muted)',
                          background: active ? `${theme?.color ?? '#1677ff'}18` : 'transparent',
                          fontWeight: active ? 600 : 400,
                          marginBottom: 1,
                        }}
                      >
                        {p.title}
                      </Link>
                    )
                  })
                : s.pageId && (
                    <Link
                      to={`/docs/${s.pageId}`}
                      onClick={onNavigate}
                      style={{ display: 'block', padding: '6px 10px 6px 16px', borderRadius: 7, fontSize: 12.5, textDecoration: 'none', color: 'var(--text-muted)' }}
                    >
                      章节内容
                    </Link>
                  )}
            </div>
          </div>
        )
      })}

      <div style={{ marginTop: 28, fontSize: 11.5, color: 'var(--text-muted)' }}>
        {sections.length} 章 · {pages.filter((p) => p.hasContent).length} 篇笔记
      </div>
    </div>
  )
}

export default function Shell({ children }: { children: ReactNode }) {
  const { theme, toggle } = useThemeState()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0 })
    setOpen(false)
  }, [location.pathname])

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <SidebarContent />
      </aside>

      <div className="main">
        <header className="topbar">
          <Button className="mobile-menu-btn" type="text" icon={<MenuOutlined />} onClick={() => setOpen(true)} style={{ display: 'none' }} />
          <div style={{ flex: 1, fontSize: 12.5, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {location.pathname === '/' ? SITE.subtitle : 'Electron 安全学习笔记'}
          </div>
          <Tooltip title={theme === 'dark' ? '切到浅色' : '切到深色'}>
            <Button type="text" icon={theme === 'dark' ? <SunOutlined /> : <MoonOutlined />} onClick={toggle} aria-label="切换主题" />
          </Tooltip>
          <Tooltip title="仓库源码">
            <Button type="text" icon={<GithubOutlined />} href={SITE.repo} target="_blank" aria-label="GitHub 仓库" />
          </Tooltip>
        </header>

        {children}
      </div>

      <Drawer placement="left" open={open} onClose={() => setOpen(false)} width={300} styles={{ body: { padding: 16 } }}>
        <SidebarContent onNavigate={() => setOpen(false)} />
      </Drawer>

      <style>{`@media (max-width: 900px) { .mobile-menu-btn { display: inline-flex !important; } }`}</style>
    </div>
  )
}
