import { useState } from 'react'
import { useBoardStore } from '../store'

export function BoardHeader() {
  const { boardTitle, setBoardTitle, clearBoard } = useBoardStore()
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(boardTitle)

  const save = () => {
    const v = value.trim()
    if (v) setBoardTitle(v)
    setEditing(false)
  }

  return (
    <header className="flex items-center justify-between gap-4 mb-6 px-2">
      {editing ? (
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => e.key === 'Enter' && save()}
          className="text-2xl font-light tracking-tight bg-transparent border-b-2 border-[var(--text-primary)] outline-none text-[var(--text-primary)] w-full max-w-md"
          autoFocus
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setValue(boardTitle)
            setEditing(true)
          }}
          className="text-2xl font-light tracking-tight text-[var(--text-primary)] hover:opacity-80 transition-opacity text-left"
        >
          {boardTitle}
        </button>
      )}
      <button
        type="button"
        onClick={() => window.confirm('Clear all lists and cards?') && clearBoard()}
        className="text-sm font-light tracking-tight text-[var(--text-secondary)] hover:text-red-500 dark:hover:text-red-400 transition-colors"
      >
        Clear board
      </button>
    </header>
  )
}
