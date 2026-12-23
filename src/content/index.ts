/** 内容查询：章节、文章、上下篇、统计 */
import manifest from './manifest.json'
import type { Manifest, PageNode, SectionNode } from './types'

export type { Manifest, PageNode, SectionNode } from './types'
export type { SectionId } from './types'

const data = manifest as unknown as Manifest

export const sections: SectionNode[] = data.sections
export const pages: PageNode[] = data.pages
export const generatedAt = data.generatedAt

const pageById = new Map(pages.map((p) => [p.id, p]))

export function getPage(id: string | undefined): PageNode | undefined {
  return id ? pageById.get(id) : undefined
}

export function getSection(id: string | undefined): SectionNode | undefined {
  return sections.find((s) => s.id === id)
}

export function sectionOfPage(page: PageNode): SectionNode | undefined {
  return sections.find((s) => s.id === page.section)
}

/** 某章节里的文章（不含章节总览页），按推荐顺序 */
export function sectionArticles(section: SectionNode): PageNode[] {
  return section.children
    .map((id) => pageById.get(id))
    .filter((p): p is PageNode => Boolean(p) && p!.id !== section.pageId)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
}

/** 跨章节串起来的阅读顺序，用于「上一篇 / 下一篇」 */
function readingOrder(): PageNode[] {
  const flat: PageNode[] = []
  for (const s of sections) {
    const articles = sectionArticles(s)
    if (articles.length) {
      flat.push(...articles)
    } else if (s.pageId) {
      const overview = pageById.get(s.pageId)
      if (overview) flat.push(overview)
    }
  }
  return flat
}

export function neighbors(pageId: string): { prev?: PageNode; next?: PageNode } {
  const flat = readingOrder()
  const idx = flat.findIndex((p) => p.id === pageId)
  if (idx === -1) return {}
  return { prev: flat[idx - 1], next: flat[idx + 1] }
}

export const stats = {
  sections: sections.length,
  pages: pages.filter((p) => p.hasContent).length,
  images: pages.reduce((sum, p) => sum + p.images, 0),
  chars: pages.reduce((sum, p) => sum + p.chars, 0),
}
