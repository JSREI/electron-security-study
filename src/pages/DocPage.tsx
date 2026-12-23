/** 文章页：面包屑 + 正文 + 可视化 + 上下篇 */
import { Link, useParams } from 'react-router-dom'
import { Button, Empty } from 'antd'
import { ArrowLeftOutlined, ArrowRightOutlined, HomeOutlined } from '@ant-design/icons'
import { getPage, getSection, neighbors, sectionArticles } from '../content'
import { SECTION_THEME } from '../content/site'
import type { SectionId } from '../content/types'
import MarkdownView from '../components/MarkdownView'
import NotFoundPage from './NotFoundPage'

export default function DocPage() {
  const { id } = useParams()
  const page = getPage(id)
  const section = page ? getSection(page.section) : undefined
  if (!page || !section) return <NotFoundPage />

  const theme = SECTION_THEME[section.id as SectionId]
  const { prev, next } = neighbors(page.id)

  return (
    <div className="content" style={{ ['--accent' as string]: theme?.color ?? '#1677ff' }}>
      <div className="breadcrumb">
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'inherit' }}>
          <HomeOutlined /> 首页
        </Link>
        {' / '}
        <Link to={`/section/${section.id}`} style={{ color: 'inherit' }}>
          {section.id} · {theme?.tagline ?? section.title}
        </Link>
        {' / '}
        <span style={{ color: 'var(--text)' }}>{page.title}</span>
      </div>

      <div className="article-head">
        <h1>{page.title}</h1>
        <div className="meta">
          <span>章节 {section.id}</span>
          {page.chars > 0 && <span>{page.chars} 字</span>}
          {page.images > 0 && <span>{page.images} 张图</span>}
          {page.order >= 0 && <span>第 {page.order + 1} 篇</span>}
        </div>
      </div>

      {page.hasContent ? (
        <MarkdownView pageId={page.id} />
      ) : (
        <Empty description="这个目录暂时还没有正文" style={{ margin: '40px 0' }} />
      )}

      <div
        style={{
          marginTop: 48,
          paddingTop: 20,
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        {prev ? (
          <Button icon={<ArrowLeftOutlined />} href={`${import.meta.env.BASE_URL}docs/${prev.id}`}>
            {prev.title}
          </Button>
        ) : (
          <span />
        )}
        {next ? (
          <Button type="primary" href={`${import.meta.env.BASE_URL}docs/${next.id}`}>
            {next.title} <ArrowRightOutlined />
          </Button>
        ) : (
          <span />
        )}
      </div>

      <div style={{ marginTop: 26, fontSize: 12.5, color: 'var(--text-muted)' }}>
        本章其他内容：
        {sectionArticles(section)
          .filter((p) => p.id !== page.id)
          .map((p) => (
            <Link key={p.id} to={`/docs/${p.id}`} style={{ marginLeft: 10, color: 'var(--text-muted)' }}>
              {p.title}
            </Link>
          ))}
      </div>
    </div>
  )
}
