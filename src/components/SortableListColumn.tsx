import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { List as ListType } from '../types'
import { ListColumn } from './ListColumn'

interface SortableListColumnProps {
  list: ListType
}

export function SortableListColumn({ list }: SortableListColumnProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: list.id,
    data: { type: 'list', list },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style} className={isDragging ? 'opacity-80' : ''}>
      <ListColumn list={list} listDragHandleProps={{ ...attributes, ...listeners }} />
    </div>
  )
}
