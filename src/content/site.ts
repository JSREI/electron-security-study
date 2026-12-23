/** 站点级元信息、章节视觉主题与文案 */
import type { SectionId } from './types'

export const SITE = {
  title: 'Electron 安全学习笔记',
  subtitle: '从开发基础到逆向、漏洞与代码保护',
  description:
    '一套可交互的 Electron 安全学习笔记：开发基础、逆向分析、漏洞研究、代码保护。含进程模型、asar 结构、调试链路等可视化演示。',
  repo: 'https://github.com/JSREI/electron-security-study',
  author: 'JSREI',
}

/** 每个章节一套主题色 + 图标名 + 一句话导语 */
export const SECTION_THEME: Record<
  SectionId,
  { color: string; soft: string; icon: string; tagline: string; heroTitle: string; heroText: string }
> = {
  '001': {
    color: '#1677ff',
    soft: '#e6f0ff',
    icon: 'appstore',
    tagline: '先学会做一个 Electron 应用',
    heroTitle: 'Electron 是什么',
    heroText:
      '把 Chromium 和 Node.js 一起装进一个桌面应用里：网页负责界面，Node 负责系统能力。理解“一个主进程 + 多个渲染进程”的分工，是后面所有逆向分析的地基。',
  },
  '002': {
    color: '#fa8c16',
    soft: '#fff4e6',
    icon: 'search',
    tagline: '拆开一个 Electron 应用',
    heroTitle: '逆向的第一步是“认出来”',
    heroText:
      'Electron 应用的可执行文件其实是个 zip，源码躺在 resources/app.asar 里，而 asar 只是归档、并不加密。识别特征、解包、开调试端口，三板斧之后源码就在眼前。',
  },
  '003': {
    color: '#722ed1',
    soft: '#f3ebff',
    icon: 'experiment',
    tagline: '拿真实应用练手',
    heroTitle: '把方法用在真实产品上',
    heroText:
      '以 GitKraken、Typora 等真实 Electron 应用为例，走一遍从解包到定位关键逻辑、再到二次打包验证的完整流程。',
  },
  '004': {
    color: '#f5222d',
    soft: '#fff1f0',
    icon: 'bug',
    tagline: '从源码泄露到任意代码执行',
    heroTitle: 'Electron 的安全面',
    heroText:
      'nodeIntegration、contextIsolation、CSP、自定义协议……配置里的一行差异，可能把“一个桌面应用”变成“一个能执行任意代码的浏览器”。',
  },
  '005': {
    color: '#13c2c2',
    soft: '#e6fffb',
    icon: 'safety',
    tagline: '对抗逆向的几种思路',
    heroTitle: '保护源码，而不是假装保护',
    heroText:
      'asar 不加密，所以真正的保护必须另想办法：V8 字节码、native 模块、ASAR 加密、完整性校验。每一种都能抬高成本，但没有一种能做到绝对安全。',
  },
}
