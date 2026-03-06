import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { List as ListType } from '../types'
import { useBoardStore } from '../store'
import { SortableCard } from './SortableCard'
import { CardEditor } from './CardEditor'

interface ListColumnProps {
  list: ListType
  listDragHandleProps?: React.HTMLAttributes<HTMLDivElement>
}

export function ListColumn({ list, listDragHandleProps }: ListColumnProps) {
  const { getCardsForList, addCard, updateCard, renameList, deleteList } = useBoardStore()
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleValue, setTitleValue] = useState(list.title)
  const [showNewCardEditor, setShowNewCardEditor] = useState(false)

  const cards = getCardsForList(list.id)
  const cardIds = cards.map((c) => c.id)

  const { setNodeRef, isOver } = useDroppable({ id: list.id })

  const saveTitle = () => {
    const v = titleValue.trim()
    if (v) renameList(list.id, v)
    setEditingTitle(false)
  }

  return (
    <div
      ref={setNodeRef}
      className={`
        flex-shrink-0 w-72 rounded-lg p-3 flex flex-col
        bg-[var(--bg-list)] border border-[var(--border)] shadow-[var(--shadow)]
        transition-colors
        ${isOver ? 'ring-2 ring-[var(--text-primary)] ring-opacity-30' : ''}
      `}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        {listDragHandleProps && (
          <div
            {...listDragHandleProps}
            className="flex-shrink-0 p-1 rounded cursor-grab active:cursor-grabbing touch-none text-[var(--text-secondary)] hover:text-[var(--text-primary)] self-center"
            aria-label="Drag to reorder list"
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
        {editingTitle ? (
          <input
            type="text"
            value={titleValue}
            onChange={(e) => setTitleValue(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) => e.key === 'Enter' && saveTitle()}
            className="flex-1 font-light tracking-tight text-[var(--text-primary)] bg-transparent border-b border-[var(--border)] outline-none text-sm py-0.5"
            autoFocus
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setTitleValue(list.title)
              setEditingTitle(true)
            }}
            className="flex-1 text-left font-light tracking-tight text-[var(--text-primary)] hover:opacity-80 text-sm"
          >
            {list.title}
          </button>
        )}
        <button
          type="button"
          onClick={() => deleteList(list.id)}
          className="text-[var(--text-secondary)] hover:text-red-500 dark:hover:text-red-400 p-1 text-sm"
          aria-label="Delete list"
        >
          ×
        </button>
      </div>

      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-2 min-h-[60px]">
          {cards.map((card) => (
            <SortableCard key={card.id} card={card} />
          ))}
        </div>
      </SortableContext>

      <button
        type="button"
        onClick={() => setShowNewCardEditor(true)}
        className="mt-3 py-2 rounded-md text-sm font-light tracking-tight text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
      >
        + Add task
      </button>
      {showNewCardEditor && (
        <CardEditor
          mode="create"
          listId={list.id}
          onClose={() => setShowNewCardEditor(false)}
          onCreate={(data) => {
            const id = addCard(list.id, data.title)
            updateCard(id, {
              description: data.description,
              labelIds: data.labelIds,
              dueDate: data.dueDate,
            })
            setShowNewCardEditor(false)
          }}
        />
      )}
    </div>
  )
}
