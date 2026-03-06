import { useState } from 'react'
import type { Card as CardType } from '../types'
import { useBoardStore } from '../store'
import { CardEditor } from './CardEditor'

interface CardProps {
  card: CardType
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>
}

export function Card({ card, dragHandleProps }: CardProps) {
  const { labels, updateCard, deleteCard } = useBoardStore()
  const [editing, setEditing] = useState(false)

  const cardLabels = labels.filter((l) => card.labelIds.includes(l.id))
  const due = card.dueDate ? new Date(card.dueDate) : null
  const isOverdue = due && due.toDateString() < new Date().toDateString()

  return (
    <>
      <article
        onClick={() => setEditing(true)}
        className="group rounded-lg p-3 pr-9 bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--shadow)] hover:shadow-[var(--shadow-hover)] transition-all cursor-pointer text-left animate-fade-in relative"
      >
        {dragHandleProps && (
          <div
            {...dragHandleProps}
            className="absolute top-2 right-2 p-1 rounded cursor-grab active:cursor-grabbing touch-none text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10"
            onClick={(e) => e.stopPropagation()}
            aria-label="Drag to move card"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <circle cx="9" cy="6" r="1.5" />
              <circle cx="15" cy="6" r="1.5" />
              <circle cx="9" cy="12" r="1.5" />
              <circle cx="15" cy="12" r="1.5" />
              <circle cx="9" cy="18" r="1.5" />
              <circle cx="15" cy="18" r="1.5" />
            </svg>
          </div>
        )}
        <h3 className="font-light tracking-tight text-[var(--text-primary)] break-words">{card.title}</h3>
        {card.description && (
          <p className="text-sm font-light tracking-tight text-[var(--text-secondary)] mt-1 line-clamp-2">{card.description}</p>
        )}
        <div className="flex flex-wrap gap-1.5 mt-2">
          {cardLabels.map((l) => (
            <span
              key={l.id}
              className="px-2 py-0.5 rounded text-xs font-light tracking-tight text-white"
              style={{ backgroundColor: l.color }}
            >
              {l.name}
            </span>
          ))}
        </div>
        {due && (
          <p
            className={`text-xs mt-2 font-light tracking-tight ${isOverdue ? 'text-red-500 dark:text-red-400' : 'text-[var(--text-secondary)]'}`}
          >
            Due {due.toLocaleDateString()}
          </p>
        )}
      </article>
      {editing && (
        <CardEditor
          mode="edit"
          card={card}
          onClose={() => setEditing(false)}
          onSave={(patch) => {
            updateCard(card.id, patch)
            setEditing(false)
          }}
          onDelete={() => {
            deleteCard(card.id)
            setEditing(false)
          }}
        />
      )}
    </>
  )
}
