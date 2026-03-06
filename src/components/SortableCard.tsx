import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Card } from './Card'
import type { Card as CardType } from '../types'

interface SortableCardProps {
  card: CardType
}

export function SortableCard({ card }: SortableCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', card },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`transition-transform duration-200 ease-out ${isDragging ? 'opacity-40' : ''}`}
    >
      <Card card={card} dragHandleProps={{ ...attributes, ...listeners }} />
    </div>
  )
}
