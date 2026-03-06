import { motion, AnimatePresence } from 'framer-motion'
import type { CustomGrayScale } from '../types'
import { useBoardStore } from '../store'

const GRAY_KEYS: (keyof CustomGrayScale)[] = [
  'gray0',
  'gray35',
  'gray50',
  'gray65',
  'gray75',
  'gray95',
  'gray98',
  'gray100',
]

function grayKeyToLabel(key: keyof CustomGrayScale): string {
  return key.replace(/([a-z]+)(\d+)/, 'gray-$2')
}

export function CustomThemePanel() {
  const {
    customThemePanelOpen,
    customGrayScale,
    setCustomThemePanelOpen,
    setCustomGray,
    resetCustomGray,
    setTheme,
    applyCustomTheme,
  } = useBoardStore()

  const handleApplyCustom = () => {
    setTheme('custom')
    applyCustomTheme()
  }

  return (
    <AnimatePresence>
      {customThemePanelOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
            onClick={() => setCustomThemePanelOpen(false)}
            aria-hidden
          />
          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="fixed left-14 top-1/2 z-50 w-[min(320px,calc(100vw-5rem))] max-h-[85vh] -translate-y-1/2 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] shadow-xl flex flex-col overflow-hidden"
            role="dialog"
            aria-label="Custom theme"
          >
            {/* Diagonal stripe pattern */}
            <div
              className="h-1.5 w-full flex-shrink-0 opacity-30"
              style={{
                background: `repeating-linear-gradient(
              -45deg,
              var(--text-secondary),
              var(--text-secondary) 2px,
              transparent 2px,
              transparent 6px
            )`,
              }}
            />
            <div className="p-5 flex-1 overflow-auto">
          <h2
            className="text-2xl font-serif text-[var(--text-primary)] mb-1"
            style={{ fontFamily: 'Georgia, serif' }}
          >
            Custom Theme
          </h2>
          <p className="text-sm font-light tracking-tight text-[var(--text-secondary)] mb-6">
            You're a design engineer, why not customize the UI.
          </p>

          <div className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-xs font-light tracking-tight text-[var(--text-secondary)] mb-2">
            <span>Color · Var</span>
            <span>HSL</span>
          </div>
          <ul className="space-y-3">
            {GRAY_KEYS.map((key) => {
              const L = customGrayScale[key]
              const hex = `hsl(0, 0%, ${L}%)`
              return (
                <li
                  key={key}
                  className="grid grid-cols-[1fr_auto] gap-x-4 items-center gap-y-1"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full border border-[var(--border)] flex-shrink-0"
                      style={{ backgroundColor: hex }}
                    />
                    <span className="text-[var(--text-primary)]">
                      {grayKeyToLabel(key)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={L}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10)
                        if (!Number.isNaN(v)) setCustomGray(key, v)
                      }}
                      className="w-14 rounded border border-[var(--border)] bg-transparent px-2 py-1.5 text-right text-[var(--text-primary)] outline-none focus:ring-1 focus:ring-[var(--text-primary)]"
                    />
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="mt-8 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleApplyCustom}
              className="w-full py-2.5 rounded font-light tracking-tight bg-[var(--text-primary)] text-[var(--bg-board)] hover:opacity-90 transition-opacity"
            >
              Apply custom theme
            </button>
            <button
              type="button"
              onClick={resetCustomGray}
              className="flex items-center justify-center gap-2 py-2 rounded font-light tracking-tight text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              Reset
            </button>
          </div>
            </div>
        </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
