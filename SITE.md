# 网页版说明（站点构建与部署）

仓库的正文仍然是各目录下的 `README.md`。本站是一个由这些 Markdown 自动生成的交互式站点，
部署在 GitHub Pages 上。

## 技术栈

| 层 | 选型 |
| --- | --- |
| 框架 | React 19 + TypeScript |
| 构建 | Vite 8（`base` 已设为 `/electron-security-study/`） |
| UI | Ant Design 6 |
| 路由 | react-router-dom 7（BrowserRouter，配合 `404.html` 处理深链） |
| 正文渲染 | react-markdown + remark-gfm + rehype-highlight |
| 可视化 | 手写 SVG + CSS 动画，不引第三方图表库 |

## 目录结构

```
scripts/sync-content.mjs   把 README 目录同步成站点内容（构建前自动执行）
src/content/manifest.json  章节/文章元数据（生成物，不入库）
src/content/pages/*.md     处理过链接的 Markdown（生成物，不入库）
src/content/site.ts        章节主题色、导语等站点文案
src/pages/                 首页 / 章节页 / 文章页
src/components/            布局、Markdown 渲染
src/viz/                   交互式可视化组件与注册表
public/content-assets/     从 README.assets 搬来的图片（生成物，不入库）
```

生成的三个路径都已写进 `.gitignore`：`npm run sync`（或 `npm run build`）会自动重建它们，
所以不要手动编辑生成物，改内容请改原始 `README.md`。

## 本地开发

```bash
npm install
npm run dev        # 会先执行 sync，再起 Vite 开发服务器
npm run build      # sync + 构建到 dist/，并生成 404.html
npm run preview    # 预览构建结果
npm run typecheck  # tsc 类型检查
```

访问路径是 `http://localhost:5173/electron-security-study/`（因为配置了 `base`）。

## 新增一篇文章

1. 在对应章节目录下建子目录，写 `README.md`；图片放同目录的 `README.assets/`。
2. 想给它一个稳定的英文链接，就在 `scripts/sync-content.mjs` 的 `SLUGS` 里登记；
   不登记会自动生成兜底 id，链接同样可用，只是不好看。
3. 想插可视化，在 `src/viz/registry.ts` 的 `VIZ_BY_PAGE` 里登记，并在
   `scripts/sync-content.mjs` 的 `VIZ_AFTER_HEADING` 指定插入位置（写标题文本即可）。
4. 重新 `npm run dev` / `npm run build`。

## 部署到 GitHub Pages

工作流在 `.github/workflows/deploy-pages.yml`，`push` 到 `main` 时自动构建并发布。

首次需要手动开启一次：

1. 仓库 **Settings → Pages → Build and deployment → Source** 选 **GitHub Actions**。
2. 推到 `main`（或用 Actions 页面的 *Run workflow* 手动触发）。
3. 构建完成后站点地址是 `https://<user>.github.io/electron-security-study/`。

如果部署到用户主页仓库（`<user>.github.io`），把 `vite.config.ts` 里的 `BASE` 改成 `'/'`。

## 深链为什么能工作

路由是浏览器端路由，GitHub Pages 没有服务端重写。做法是构建时把 `index.html` 复制为
`404.html`：访问 `/docs/xxx` 时 Pages 返回 404.html，它加载同一份前端代码，
路由再接管路径。
