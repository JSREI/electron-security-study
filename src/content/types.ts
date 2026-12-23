/** 内容模型：由 scripts/sync-content.mjs 生成的 manifest.json 决定 */

export type SectionId = '001' | '002' | '003' | '004' | '005'

export interface PageNode {
  id: string
  key: string
  dirName: string
  section: string
  order: number
  title: string
  hasContent: boolean
  excerpt: string
  chars: number
  images: number
  children: string[]
}

export interface SectionNode {
  id: string
  dir: string
  title: string
  index: number
  intro: string
  dirName: string
  children: string[]
  pageId?: string
}

export interface Manifest {
  sections: SectionNode[]
  pages: PageNode[]
  generatedAt: string
}
