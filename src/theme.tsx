/** 明暗主题：写 data-theme 到 <html>，并持久化到 localStorage */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Mode = 'light' | 'dark'
interface Ctx {
  theme: Mode
  toggle: () => void
}

const ThemeCtx = createContext<Ctx>({ theme: 'light', toggle: () => {} })

const STORAGE_KEY = 'electron-study-theme'

function readInitial(): Mode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    /* 隐私模式下 localStorage 可能不可用 */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeStateProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Mode>(readInitial)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      /* 忽略写入失败 */
    }
  }, [theme])

  return (
    <ThemeCtx.Provider value={{ theme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) }}>
      {children}
    </ThemeCtx.Provider>
  )
}

export const useThemeState = () => useContext(ThemeCtx)
