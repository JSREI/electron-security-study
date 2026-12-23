/** 章节页：章节导语 + 文章列表 + 该章可视化 */
import { Link, useParams } from 'react-router-dom'
import { Button } from 'antd'
import { ArrowRightOutlined } from '@ant-design/icons'
import { getSection, sectionArticles, getPage } from '../content'
import { SECTION_THEME } from '../content/site'
import type { SectionId } from '../content/types'
import { vizFor } from '../viz/registry'
import NotFoundPage from './NotFoundPage'

export default function SectionPage() {
  const { id } = useParams()
  const section = getSection(id)
  if (!section) return <NotFoundPage />

  const theme = SECTION_THEME[section.id as SectionId]
  const articles = sectionArticles(section)
  const overview = section.pageId ? getPage(section.pageId) : undefined
  const vizs = overview ? vizFor(overview.id) : []

  return (
    <div className="content" style={{ ['--accent' as string]: theme?.color ?? '#1677ff' }}>
      <div className="breadcrumb">
        <Link to="/" style={{ color: 'inherit' }}>
          首页
        </Link>
        {' / '}
        <span>{section.id}</span>
      </div>

      <div className="article-head">
        <div style={{ fontSize: 11.5, fontWeight: 700, color: theme?.color, letterSpacing: '0.08em', marginBottom: 8 }}>
          {section.id} · {theme?.tagline}
        </div>
        <h1>{theme?.heroTitle ?? section.title}</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.8, margin: '10px 0 0' }}>
          {theme?.heroText ?? section.intro}
        </p>
      </div>

      {articles.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 10 }}>
          {articles.map((p, i) => (
            <Link
              key={p.id}
              to={`/docs/${p.id}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '14px 18px',
                borderRadius: 12,
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <span
                style={{
                  width: 28,
                  height: 28,
                  flex: '0 0 28px',
                  borderRadius: 8,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#fff',
                  background: theme?.color ?? '#1677ff',
                  opacity: 0.9,
                }}
              >
                {i + 1}
              </span>
              <div style={{ flex: '1 1 0', minWidth: 0, overflow: 'hidden' }}>
                <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.title}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--text-muted)',
                    marginTop: 3,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {p.excerpt || '（暂无正文）'}
                </div>
              </div>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', flex: '0 0 auto' }}>
                {p.chars > 0 ? `${p.chars} 字` : '草稿'}
              </span>
              <ArrowRightOutlined style={{ color: theme?.color, flex: '0 0 auto' }} />
            </Link>
          ))
          }
        </div>
      ) : (
        overview && (
          <Button type="primary" href={`${import.meta.env.BASE_URL}docs/${overview.id}`}>
            阅读本章内容 <ArrowRightOutlined />
          </Button>
        )
      )}

      {vizs.length > 0 && (
        <>
          <h2 style={{ fontSize: 17, margin: '34px 0 4px' }}>本章要点，一图看懂</h2>
          {vizs.map((v, i) => {
            const C = v.component
            return (
              <div key={i} style={{ marginTop: 16 }}>
                <C />
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
