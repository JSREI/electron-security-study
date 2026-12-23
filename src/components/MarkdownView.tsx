/** Markdown 渲染 + 图片灯箱 + 嵌入可视化 */
import { useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github.css'
import 'highlight.js/styles/github-dark.css'
import { Skeleton, Result } from 'antd'
import { vizFor } from '../viz/registry'

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

/** 页面 Markdown 用 Vite 的 glob 静态收集，构建期就确定，运行时只 fetch 单个文件 */
const MD_LOADERS = import.meta.glob('../content/pages/*.md', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>

function mdLoader(pageId: string) {
  return MD_LOADERS[`../content/pages/${pageId}.md`]
}

interface Blk {
  kind: 'md' | 'viz'
  key: string
  content: string
}

/**
 * 把 Markdown 按 <!--viz:N--> 占位符切开，插到对应位置。
 * 这样可视化能出现在作者想要的位置，而不是永远堆在文末。
 */
function useMarkdown(pageId: string, vizCount: number) {
  const [raw, setRaw] = useState<string | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let alive = true
    setRaw(null)
    setError(false)
    const loader = mdLoader(pageId)
    if (!loader) {
      setError(true)
      return
    }
    loader()
      .then((text) => alive && setRaw(text))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
  }, [pageId])

  const blocks = useMemo<Blk[]>(() => {
    if (raw === null) return []
    const parts = raw.split(/<!--\s*viz:(\d+)\s*-->/)
    const out: Blk[] = []
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 1) {
        const idx = Number(parts[i])
        if (idx < vizCount) out.push({ kind: 'viz', key: `viz-${idx}`, content: String(idx) })
      } else if (parts[i].trim()) {
        out.push({ kind: 'md', key: `md-${i}`, content: parts[i] })
      }
    }
    // 没有占位符时，追加在文末
    if (!out.some((b) => b.kind === 'viz') && vizCount > 0) {
      for (let i = 0; i < vizCount; i++) out.push({ kind: 'viz', key: `viz-tail-${i}`, content: String(i) })
    }
    return out
  }, [raw, vizCount])

  return { blocks, loading: raw === null && !error, error }
}

export default function MarkdownView({ pageId }: { pageId: string }) {
  const vizs = vizFor(pageId)
  const { blocks, loading, error } = useMarkdown(pageId, vizs.length)
  const [lightbox, setLightbox] = useState<string | null>(null)

  const imgUrl = (src?: string) => {
    if (!src) return ''
    if (/^(https?:|data:)/.test(src)) return src
    // @ASSETS@ 是同步脚本写入的占位符
    if (src.startsWith('@ASSETS@')) return `${BASE}/content-assets${src.slice('@ASSETS@'.length)}`
    return src.startsWith('/') ? `${BASE}${src}` : src
  }

  if (loading) return <Skeleton active paragraph={{ rows: 10 }} />
  if (error)
    return <Result status="warning" title="这篇还没有正文" subTitle="仓库里这个目录暂时只有标题或草稿。" />

  const vizMap = vizs.map((v, i) => ({ ...v, i }))

  return (
    <>
      {blocks.map((b) =>
        b.kind === 'md' ? (
          <div className="prose" key={b.key}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
              components={{
                // 正文的一级标题与页面标题重复，渲染时去掉
                h1: () => null,
                img: ({ src, alt, ...rest }) => (
                  <img
                    src={imgUrl(typeof src === 'string' ? src : undefined)}
                    alt={alt ?? ''}
                    loading="lazy"
                    onClick={() => setLightbox(imgUrl(typeof src === 'string' ? src : undefined))}
                    {...rest}
                  />
                ),
                a: ({ href, children, ...rest }) => {
                  const isExternal = typeof href === 'string' && /^https?:/.test(href)
                  const href2 =
                    typeof href === 'string' && href.startsWith('/') && !/^(https?:|mailto:|#)/.test(href)
                      ? `${BASE}${href}`
                      : href
                  return (
                    <a href={href2} target={isExternal ? '_blank' : undefined} rel={isExternal ? 'noreferrer' : undefined} {...rest}>
                      {children}
                    </a>
                  )
                },
              }}
            >
              {b.content}
            </ReactMarkdown>
          </div>
        ) : (
          (() => {
            const idx = Number(b.content)
            const spec = vizMap.find((v) => v.i === idx)
            if (!spec) return null
            const C = spec.component
            return (
              <section key={b.key} style={{ marginTop: 22 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>
                  {spec.title}
                </div>
                <C />
              </section>
            )
          })()
        ),
      )}

      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="放大查看" />
        </div>
      )}
    </>
  )
}
