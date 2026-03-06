import { useState, useEffect } from 'react'
import type { Card as CardType } from '../types'
import { useBoardStore } from '../store'

export type CardEditorCreateData = {
  title: string
  description: string
  labelIds: string[]
  dueDate: string | null
}

type CardEditorProps =
  | {
      mode: 'edit'
      card: CardType
      onClose: () => void
      onSave: (patch: Partial<CardType>) => void
      onDelete: () => void
    }
  | {
      mode: 'create'
      listId: string
      onClose: () => void
      onCreate: (data: CardEditorCreateData) => void
    }

export function CardEditor(props: CardEditorProps) {
  const { labels } = useBoardStore()

  const isEdit = props.mode === 'edit'
  const [title, setTitle] = useState(isEdit ? props.card.title : '')
  const [description, setDescription] = useState(isEdit ? props.card.description : '')
  const [labelIds, setLabelIds] = useState<string[]>(isEdit ? props.card.labelIds : [])
  const [dueDate, setDueDate] = useState(isEdit ? (props.card.dueDate ?? '') : '')

  const editCardId = isEdit ? props.card.id : undefined
  useEffect(() => {
    if (props.mode === 'edit') {
      const { card } = props
      setTitle(card.title)
      setDescription(card.description)
      setLabelIds(card.labelIds)
      setDueDate(card.dueDate ?? '')
    }
  }, [editCardId])

  const toggleLabel = (id: string) => {
    setLabelIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleSave = () => {
    if (isEdit) {
      props.onSave({
        title: title.trim() || props.card.title,
        description: description.trim(),
        labelIds,
        dueDate: dueDate ? dueDate : null,
      })
    } else {
      props.onCreate({
        title: title.trim() || 'New task',
        description: description.trim(),
        labelIds,
        dueDate: dueDate ? dueDate : null,
      })
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50"
      onClick={props.onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg bg-[var(--bg-card)] border border-[var(--border)] shadow-xl p-5 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full text-lg font-light tracking-tight bg-transparent border-none outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] mb-2"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          rows={3}
          className="w-full text-sm font-light tracking-tight bg-transparent border border-[var(--border)] rounded p-2 outline-none resize-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] mb-4"
        />
        <div className="mb-4">
          <p className="text-xs font-light tracking-tight text-[var(--text-secondary)] mb-2">Labels</p>
          <div className="flex flex-wrap gap-2">
            {labels.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => toggleLabel(l.id)}
                className={`px-2.5 py-1 rounded text-xs font-light tracking-tight transition-opacity ${
                  labelIds.includes(l.id) ? 'opacity-100 ring-2 ring-offset-2 ring-offset-[var(--bg-card)]' : 'opacity-50 hover:opacity-70'
                }`}
                style={{
                  backgroundColor: l.color,
                  color: 'white',
                  ...(labelIds.includes(l.id) ? { ['--tw-ring-color' as string]: l.color } : {}),
                }}
              >
                {l.name}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-5">
          <label className="text-xs font-light tracking-tight text-[var(--text-secondary)] block mb-1">Due date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full text-sm font-light tracking-tight bg-transparent border border-[var(--border)] rounded p-2 outline-none text-[var(--text-primary)]"
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          {isEdit ? (
            <button
              type="button"
              onClick={props.onDelete}
              className="text-sm font-light tracking-tight text-red-500 dark:text-red-400 hover:underline"
            >
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={props.onClose}
              className="px-4 py-2 rounded text-sm font-light tracking-tight text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded text-sm font-light tracking-tight bg-[var(--text-primary)] text-[var(--bg-board)] hover:opacity-90"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
