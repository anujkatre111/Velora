import { useEffect } from 'react'
import { ThemeToggle } from './components/ThemeToggle'
import { CustomThemePanel } from './components/CustomThemePanel'
import { BoardHeader } from './components/BoardHeader'
import { Board } from './components/Board'
import { useBoardStore } from './store'

export default function App() {
  const theme = useBoardStore((s) => s.theme)
  const applyCustomTheme = useBoardStore((s) => s.applyCustomTheme)

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark', 'gray', 'custom')
    document.documentElement.classList.add(theme)
    if (theme === 'custom') applyCustomTheme()
  }, [theme, applyCustomTheme])

  return (
    <div className="min-h-screen pl-14">
      <ThemeToggle />
      <CustomThemePanel />
      <main className="max-w-[1600px] mx-auto pt-8 px-6">
        <BoardHeader />
        <Board />
      </main>
    </div>
  )
}
