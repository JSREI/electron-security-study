import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 的站点路径。用户主页仓库 (<user>.github.io) 用 '/'，
// 普通仓库则是 '/<repo>/'。要部署到自己的用户主页时改这里。
const BASE = '/electron-security-study/'

export default defineConfig({
  base: BASE,
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    chunkSizeWarningLimit: 2000,
  },
})
