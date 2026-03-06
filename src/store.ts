import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Card, List, Label, ThemeMode, CustomGrayScale } from './types'
import { DEFAULT_CUSTOM_GRAY } from './types'

const STORAGE_KEY = 'aesthetic-trello-board'

const defaultLabels: Label[] = [
  { id: 'l1', name: 'Urgent', color: '#ef4444' },
  { id: 'l2', name: 'Idea', color: '#8b5cf6' },
  { id: 'l3', name: 'Later', color: '#6b7280' },
]

const defaultLists: List[] = [
  { id: 'list-1', title: 'To Do', order: 0 },
  { id: 'list-2', title: 'In Progress', order: 1 },
  { id: 'list-3', title: 'Done', order: 2 },
]

function generateId(): string {
  return Math.random().toString(36).slice(2, 11)
}

function applyCustomGrayToDocument(scale: CustomGrayScale): void {
  const root = document.documentElement
  const keys = ['gray0', 'gray35', 'gray50', 'gray65', 'gray75', 'gray95', 'gray98', 'gray100'] as const
  keys.forEach((k) => {
    const L = scale[k]
    root.style.setProperty(`--custom-gray-${k.replace('gray', '')}`, `hsl(0, 0%, ${L}%)`)
  })
  root.style.setProperty('--bg-board', `hsl(0, 0%, ${scale.gray98}%)`)
  root.style.setProperty('--bg-list', `hsl(0, 0%, ${scale.gray95}%)`)
  root.style.setProperty('--bg-card', `hsl(0, 0%, ${scale.gray100}%)`)
  root.style.setProperty('--text-primary', `hsl(0, 0%, ${scale.gray0}%)`)
  root.style.setProperty('--text-secondary', `hsl(0, 0%, ${scale.gray50}%)`)
  root.style.setProperty('--border', `hsl(0, 0%, ${scale.gray75}%)`)
  root.style.setProperty('--shadow', `0 1px 3px rgba(0, 0, 0, ${scale.gray0 / 100 * 0.15})`)
  root.style.setProperty('--shadow-hover', `0 4px 12px rgba(0, 0, 0, ${scale.gray0 / 100 * 0.2})`)
}

interface BoardState {
  boardTitle: string
  lists: List[]
  cards: Card[]
  labels: Label[]
  theme: ThemeMode
  customGrayScale: CustomGrayScale
  customThemePanelOpen: boolean
  // Actions
  setBoardTitle: (title: string) => void
  setTheme: (theme: ThemeMode) => void
  setCustomThemePanelOpen: (open: boolean) => void
  setCustomGray: (key: keyof CustomGrayScale, value: number) => void
  resetCustomGray: () => void
  applyCustomTheme: () => void
  // rest
  clearBoard: () => void
  addList: (title?: string) => string
  renameList: (id: string, title: string) => void
  deleteList: (id: string) => void
  reorderLists: (listIds: string[]) => void
  addCard: (listId: string, title?: string) => string
  updateCard: (id: string, patch: Partial<Card>) => void
  deleteCard: (id: string) => void
  moveCard: (cardId: string, listId: string, index: number) => void
  reorderCardsInList: (listId: string, cardIds: string[]) => void
  addLabel: (name: string, color: string) => void
  getCardsForList: (listId: string) => Card[]
}

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => ({
      boardTitle: 'My Board',
      lists: defaultLists,
      cards: [],
      labels: defaultLabels,
      theme: 'light',
      customGrayScale: DEFAULT_CUSTOM_GRAY,
      customThemePanelOpen: false,

      setBoardTitle: (title) => set({ boardTitle: title }),

      setTheme: (theme) => {
        set({ theme })
        const root = document.documentElement
        root.classList.remove('light', 'dark', 'gray', 'custom')
        root.classList.add(theme)
        if (theme === 'custom') {
          get().applyCustomTheme()
        } else {
          const vars = ['--bg-board', '--bg-list', '--bg-card', '--text-primary', '--text-secondary', '--border', '--shadow', '--shadow-hover']
          vars.forEach((v) => root.style.removeProperty(v))
        }
      },

      setCustomThemePanelOpen: (open) => set({ customThemePanelOpen: open }),

      setCustomGray: (key, value) => {
        const next = { ...get().customGrayScale, [key]: Math.min(100, Math.max(0, value)) }
        set({ customGrayScale: next })
        if (get().theme === 'custom') applyCustomGrayToDocument(next)
      },

      resetCustomGray: () => {
        set({ customGrayScale: DEFAULT_CUSTOM_GRAY })
        if (get().theme === 'custom') applyCustomGrayToDocument(DEFAULT_CUSTOM_GRAY)
      },

      applyCustomTheme: () => applyCustomGrayToDocument(get().customGrayScale),

      clearBoard: () =>
        set({
          lists: defaultLists,
          cards: [],
        }),

      addList: (title = 'New List') => {
        const lists = get().lists
        const order = lists.length
        const id = `list-${generateId()}`
        set({
          lists: [...lists, { id, title, order }],
        })
        return id
      },

      renameList: (id, title) =>
        set((s) => ({
          lists: s.lists.map((l) => (l.id === id ? { ...l, title } : l)),
        })),

      deleteList: (id) =>
        set((s) => ({
          lists: s.lists.filter((l) => l.id !== id),
          cards: s.cards.filter((c) => c.listId !== id),
        })),

      reorderLists: (listIds) =>
        set((s) => {
          const map = new Map(listIds.map((id, i) => [id, i]))
          return {
            lists: [...s.lists]
              .sort((a, b) => (map.get(a.id) ?? 0) - (map.get(b.id) ?? 0))
              .map((l, i) => ({ ...l, order: i })),
          }
        }),

      addCard: (listId, title = 'New task') => {
        const cards = get().cards
        const listCards = cards.filter((c) => c.listId === listId)
        const order = listCards.length
        const id = `card-${generateId()}`
        set({
          cards: [...cards, { id, listId, title, description: '', labelIds: [], dueDate: null, order }],
        })
        return id
      },

      updateCard: (id, patch) =>
        set((s) => ({
          cards: s.cards.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      deleteCard: (id) =>
        set((s) => ({
          cards: s.cards.filter((c) => c.id !== id),
        })),

      moveCard: (cardId, listId, index) =>
        set((s) => {
          const card = s.cards.find((c) => c.id === cardId)
          if (!card) return s
          const withoutCard = s.cards.filter((c) => c.id !== cardId)
          const inTarget = withoutCard.filter((c) => c.listId === listId)
          const before = inTarget.slice(0, index).map((c, i) => ({ ...c, order: i }))
          const after = inTarget.slice(index).map((c, i) => ({ ...c, order: i + index + 1 }))
          const moved = { ...card, listId, order: index }
          const otherLists = withoutCard.filter((c) => c.listId !== listId)
          const otherReindexed = otherLists
            .filter((c) => c.listId === card.listId)
            .sort((a, b) => a.order - b.order)
            .map((c, i) => ({ ...c, order: i }))
          const otherRest = otherLists.filter((c) => c.listId !== card.listId)
          return {
            cards: [...otherRest, ...otherReindexed, ...before, moved, ...after],
          }
        }),

      reorderCardsInList: (listId, cardIds) =>
        set((s) => {
          const byId = new Map(s.cards.map((c) => [c.id, c]))
          const updated = cardIds
            .map((id, order) => {
              const c = byId.get(id)
              return c ? { ...c, order } : null
            })
            .filter(Boolean) as Card[]
          const rest = s.cards.filter((c) => c.listId !== listId)
          return { cards: [...rest, ...updated] }
        }),

      addLabel: (name, color) =>
        set((s) => ({
          labels: [...s.labels, { id: `label-${generateId()}`, name, color }],
        })),

      getCardsForList: (listId) =>
        get().cards.filter((c) => c.listId === listId).sort((a, b) => a.order - b.order),
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => {
        const { customThemePanelOpen, ...rest } = state
        return rest
      },
      migrate: (state: unknown) => {
        const s = state as { theme?: string; customGrayScale?: CustomGrayScale; [k: string]: unknown }
        const out = { ...s, theme: s.theme === 'sepia' ? 'gray' : s.theme }
        if (!out.customGrayScale) out.customGrayScale = DEFAULT_CUSTOM_GRAY
        return out
      },
    }
  )
)
