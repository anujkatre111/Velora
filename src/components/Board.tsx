import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  pointerWithin,
  defaultDropAnimation,
} from '@dnd-kit/core'
import { horizontalListSortingStrategy, SortableContext } from '@dnd-kit/sortable'
import { useBoardStore } from '../store'
import { SortableListColumn } from './SortableListColumn'
import { Card } from './Card'
import type { Card as CardType } from '../types'

function AddListButton() {
  const addList = useBoardStore((s) => s.addList)
  return (
    <button
      type="button"
      onClick={() => addList()}
      className="flex-shrink-0 w-72 rounded-lg border-2 border-dashed border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center justify-center min-h-[120px] font-light tracking-tight"
    >
      + Add list
    </button>
  )
}

const dropAnimationConfig = {
  ...defaultDropAnimation,
  duration: 200,
}

export function Board() {
  const { lists, getCardsForList, reorderLists, moveCard } = useBoardStore()
  const [activeCard, setActiveCard] = useState<CardType | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { delay: 0, tolerance: 5 },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as { type?: string; card?: CardType } | undefined
    if (data?.type === 'card' && data.card) setActiveCard(data.card)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveCard(null)
    const { active, over } = event
    if (!over) return

    const activeData = active.data.current as { type?: string; list?: { id: string }; card?: { id: string; listId: string } } | undefined
    const overId = String(over.id)

    if (activeData?.type === 'list') {
      const listIds = lists.map((l) => l.id)
      const oldIndex = listIds.indexOf(active.id as string)
      const newIndex = listIds.indexOf(overId)
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const reordered = [...listIds]
        const [removed] = reordered.splice(oldIndex, 1)
        reordered.splice(newIndex, 0, removed)
        reorderLists(reordered)
      }
      return
    }

    if (activeData?.type === 'card') {
      const cardId = active.id as string
      const sourceListId = activeData.card?.listId
      if (!sourceListId) return

      const isOverList = lists.some((l) => l.id === overId)
      if (isOverList) {
        moveCard(cardId, overId, 0)
        return
      }

      const overCardId = overId
      for (const list of lists) {
        const cards = getCardsForList(list.id)
        const idx = cards.findIndex((c) => c.id === overCardId)
        if (idx !== -1) {
          moveCard(cardId, list.id, idx)
          return
        }
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={lists.map((l) => l.id)} strategy={horizontalListSortingStrategy}>
        <div className="flex gap-4 overflow-x-auto pb-4 min-h-[400px]">
          {lists.map((list) => (
            <SortableListColumn key={list.id} list={list} />
          ))}
          <AddListButton />
        </div>
      </SortableContext>

      <DragOverlay dropAnimation={dropAnimationConfig}>
        {activeCard ? (
          <div className="shadow-2xl rounded-lg opacity-95">
            <Card card={activeCard} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
