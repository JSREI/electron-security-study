/**
 * 内容同步脚本
 *
 * 仓库里每篇文章都是一个目录 + README.md（图片放在 README.assets/ 下）。
 * 站点需要「可直接被前端 fetch 的扁平内容」：
 *   src/content/pages/<id>.md            —— 处理过链接的 Markdown
 *   public/content-assets/<id>/<图片>     —— 文章引用的图片
 *   src/content/manifest.json            —— 章节/文章元数据
 *
 * 原始 README 仍是唯一内容源；GitHub Pages 是纯静态托管，运行时读不到仓库里的
 * 中文目录，所以必须在构建前预编译。
 */
import { readFile, writeFile, mkdir, rm, copyFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PAGES_DIR = path.join(ROOT, 'src/content/pages')
const ASSETS_DIR = path.join(ROOT, 'public/content-assets')

const IMG_RE = /(?:\.jpg|\.jpeg|\.png|\.gif|\.webp|\.svg)$/i

/** 图片链接的占位前缀，渲染时替换成站点 base 路径 */
const ASSET_TOKEN = '@ASSETS@'

/**
 * 给已知文章一个稳定、好看的英文 slug。新增文章没登记时会自动生成
 * （取目录名里的英文/数字部分，没有就用序号），保证链接永远能用。
 */
const SLUGS = {
  '001': {
    'Electron笔记之Hello，World': 'hello-world',
    'Electron笔记之打包发布程序': 'packaging',
    'Electron笔记之进程间通信': 'ipc',
  },
  '002': {
    'Electron程序特征识别': 'fingerprint',
    'Electron打包文件结构': 'package-structure',
    'asar资源文件解包调试': 'asar-unpack',
    'Electron  ssl pinning & ssl unpinning': 'ssl-pinning',
    'Electron程序流量抓包': 'traffic-capture',
    'Electron调试工具Debugtron': 'debugtron',
    'Electron远程调试': 'remote-debugging',
    'Electron逆向调试之F12控制台': 'devtools-console',
    'Electron逆向调试之源码调试': 'source-debugging',
    'Electron二次开发': 'secondary-development',
  },
  '003': {
    gitkraken: 'gitkraken',
    typora: 'typora',
    Authy: 'authy',
    微师: 'weishi',
  },
  '004': {
    幕布: 'mubu',
    'Electron Content Security': 'content-security',
  },
}

/** 章节内文章的推荐阅读顺序（与仓库 README 的目录顺序一致） */
const ORDER = {
  '001': ['Electron笔记之Hello，World', 'Electron笔记之打包发布程序', 'Electron笔记之进程间通信'],
  '002': [
    'Electron程序特征识别',
    'Electron打包文件结构',
    'asar资源文件解包调试',
    'Electron  ssl pinning & ssl unpinning',
    'Electron程序流量抓包',
    'Electron调试工具Debugtron',
    'Electron远程调试',
    'Electron逆向调试之F12控制台',
    'Electron逆向调试之源码调试',
    'Electron二次开发',
  ],
  '003': ['gitkraken', 'typora', 'Authy', '微师'],
  '004': ['幕布', 'Electron Content Security'],
}

async function readReadme(dir) {
  try {
    return await readFile(path.join(dir, 'README.md'), 'utf8')
  } catch {
    return null
  }
}

async function listDirs(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true })
    return entries.filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => e.name)
  } catch {
    return []
  }
}

/** 标题取 Markdown 一级标题，没有就回退到目录名 */
function extractTitle(md, fallback) {
  const m = (md ?? '').match(/^#\s+(.+)$/m)
  return m ? m[1].replace(/^Electron\s*笔记之/i, '').trim() : fallback
}

/** 去掉章节编号前缀（"001. xxx" -> "xxx"） */
function stripIndex(name) {
  return name.replace(/^\d+(\.\d+)*\.\s*/, '').trim()
}

/** 按 ORDER 排好序；未登记的新文章排在最后 */
function orderArticles(sectionNo, articles) {
  const order = ORDER[sectionNo] ?? []
  const known = order.filter((a) => articles.includes(a))
  const rest = articles.filter((a) => !order.includes(a)).sort((a, b) => a.localeCompare(b, 'zh'))
  return [...known, ...rest]
}

/**
 * 可视化插入点：按「页面 id + 插在第几个 Markdown 标题之后」投放占位符。
 * 渲染端按 <!--viz:N--> 切片，把第 N 张图插在该处；没有登记的图会追加到文末。
 */
const VIZ_AFTER_HEADING = {
  '001-overview': [{ viz: 0, afterHeading: '主进程和渲染进程' }],
  '001-ipc': [{ viz: 0, afterHeading: '1.2' }],
  '002-overview': [{ viz: 0, afterHeading: null }],
  '002-fingerprint': [{ viz: 0, afterHeading: null }],
  '002-package-structure': [{ viz: 0, afterHeading: 'asar文件结构浅析' }],
  '002-asar-unpack': [{ viz: 0, afterHeading: null }],
  '002-remote-debugging': [{ viz: 0, afterHeading: null }],
  '004-overview': [{ viz: 0, afterHeading: null }],
  '004-content-security': [{ viz: 0, afterHeading: null }],
  '005-overview': [{ viz: 0, afterHeading: null }],
}

/**
 * 在指定标题所属小节的末尾插入 <!--viz:N--> 占位符。
 * 小节末尾 = 下一个「层级不低于该标题」的标题之前；没有就放文末。
 */
function insertVizMarkers(md, pageId) {
  const rules = VIZ_AFTER_HEADING[pageId]
  if (!rules) return md

  const lines = md.split('\n')
  const isHeading = (l) => /^#{1,6}\s/.test(l)
  const levelOf = (l) => l.match(/^#+/)[0].length

  for (const rule of rules) {
    const heads = lines
      .map((line, i) => ({ i, line }))
      .filter((h) => isHeading(h.line))

    let insertAt
    if (!rule.afterHeading) {
      // 没有指定标题：放在第一个标题之后（通常是文档大标题），否则文首
      insertAt = heads.length ? heads[0].i + 1 : 0
    } else {
      const found = heads.find((h) => h.line.replace(/^#+\s*/, '').includes(rule.afterHeading))
      if (!found) {
        insertAt = lines.length
      } else {
        const level = levelOf(found.line)
        const next = heads.find((h) => h.i > found.i && levelOf(h.line) <= level)
        insertAt = next ? next.i : lines.length
      }
    }

    // 往前跳过空行，让占位符紧接该小节正文
    let at = insertAt
    while (at > 0 && lines[at - 1].trim() === '') at--
    lines.splice(at, 0, '', `<!--viz:${rule.viz}-->`, '')
  }

  return lines.join('\n')
}
function rewriteMarkdown(md, pageId, assetFiles, pagesByDirName) {
  const assets = new Set(assetFiles)
  return md
    .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (all, alt, src) => {
      if (/^(https?:|data:)/.test(src)) return all
      const base = path.basename(decodeURIComponent(src))
      return assets.has(base) ? `![${alt}](${ASSET_TOKEN}/${pageId}/${base})` : all
    })
    .replace(/(\[[^\]]+\])\(([^)\s]+)\)/g, (all, label, href) => {
      if (/^(https?:|mailto:|#|\/)/.test(href)) return all
      const clean = decodeURIComponent(href)
        .replace(/\.md$/, '')
        .replace(/^\.\//, '')
        .replace(/\/$/, '')
      for (const dirName of Object.keys(pagesByDirName)) {
        if (clean === dirName || clean.endsWith('/' + dirName)) {
          return `${label}(/docs/${pagesByDirName[dirName]})`
        }
      }
      if (clean === 'README') return `${label}(/docs/${pageId})`
      return all
    })
}

async function main() {
  await rm(PAGES_DIR, { recursive: true, force: true })
  await rm(ASSETS_DIR, { recursive: true, force: true })
  await mkdir(PAGES_DIR, { recursive: true })
  await mkdir(ASSETS_DIR, { recursive: true })

  const siteRoot = await listDirs(ROOT)
  const sectionDirs = siteRoot.filter((d) => /^\d{3}\.\s/.test(d)).sort((a, b) => a.localeCompare(b))

  // 第一遍：确定每个文章的 id，建立「目录名 -> 页面 id」映射，供互相链接使用
  const pagesByDirName = {}
  const articleIds = {}
  for (const sectionDir of sectionDirs) {
    const sectionNo = sectionDir.slice(0, 3)
    const articles = orderArticles(sectionNo, await listDirs(path.join(ROOT, sectionDir)))
    articles.forEach((article, i) => {
      const slug = SLUGS[sectionNo]?.[article] ?? fallbackSlug(article)
      const id = `${sectionNo}-${slug}`
      articleIds[`${sectionDir}/${article}`] = id
      pagesByDirName[article] = id
      pagesByDirName[`${sectionDir}/${article}`] = id
      articleIds[`${sectionDir}/${article}:index`] = i
    })
  }

  const dedupe = new Set()
  const sections = []
  const pages = []

  /** 把一篇文章（或章节总览页）落盘并登记 */
  async function emitPage({ key, id, title, md, dir, sectionNo, order, children }) {
    if (dedupe.has(id)) return null
    dedupe.add(id)

    const assetDir = path.join(dir, 'README.assets')
    let assetFiles = []
    if (existsSync(assetDir)) {
      assetFiles = (await readdir(assetDir)).filter((f) => IMG_RE.test(f))
      const outDir = path.join(ASSETS_DIR, id)
      await mkdir(outDir, { recursive: true })
      for (const f of assetFiles) await copyFile(path.join(assetDir, f), path.join(outDir, f))
    }

    if (md) {
      await writeFile(
        path.join(PAGES_DIR, `${id}.md`),
        insertVizMarkers(rewriteMarkdown(md, id, assetFiles, pagesByDirName), id),
        'utf8',
      )
    }

    const plain = (md ?? '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/[#>*`|-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    const page = {
      id,
      key,
      dirName: key,
      section: sectionNo,
      order,
      title,
      hasContent: Boolean(md),
      excerpt: plain.slice(0, 96),
      chars: plain.length,
      images: assetFiles.length,
      children: children ?? [],
    }
    pages.push(page)
    return page
  }

  for (let si = 0; si < sectionDirs.length; si++) {
    const sectionDir = sectionDirs[si]
    const sectionNo = sectionDir.slice(0, 3)
    const sectionReadme = (await readReadme(path.join(ROOT, sectionDir))) ?? ''
    const section = {
      id: sectionNo,
      dir: sectionDir,
      title: stripIndex(sectionDir),
      index: si,
      intro: sectionReadme.replace(/^#.*$/gm, '').trim(),
      dirName: stripIndex(sectionDir),
      children: [],
    }

    const articles = orderArticles(sectionNo, await listDirs(path.join(ROOT, sectionDir)))
    for (const article of articles) {
      const key = `${sectionDir}/${article}`
      const dir = path.join(ROOT, sectionDir, article)
      const md = await readReadme(dir)
      const pageId = articleIds[key] ?? `${sectionNo}-${fallbackSlug(article)}`
      await emitPage({
        key,
        id: pageId,
        title: md ? extractTitle(md, article) : article,
        md,
        dir,
        sectionNo,
        order: articleIds[key + ':index'] ?? 99,
      })
      section.children.push(pageId)
    }

    // 没有任何子目录的章节（比如 005）「章节 README 自己就是一篇文章」
    const sectionPage = await emitPage({
      key: sectionDir,
      id: `${sectionNo}-overview`,
      title: extractTitle(sectionReadme, stripIndex(sectionDir)),
      md: sectionReadme,
      dir: path.join(ROOT, sectionDir),
      sectionNo,
      order: -1,
      children: section.children,
    })
    section.pageId = sectionPage ? `${sectionNo}-overview` : undefined
    if (section.children.length === 0 && section.pageId) section.children.push(section.pageId)
    sections.push(section)
  }

  await writeFile(
    path.join(ROOT, 'src/content/manifest.json'),
    JSON.stringify({ sections, pages, generatedAt: new Date().toISOString() }, null, 2),
    'utf8',
  )
  console.log(`[sync] ${sections.length} 章 / ${pages.length} 篇，生成 ${pages.filter((p) => p.hasContent).length} 个 Markdown 页面`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
