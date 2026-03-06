export type ThemeMode = 'light' | 'dark' | 'gray' | 'custom'

export type CustomGrayScale = {
  gray0: number
  gray35: number
  gray50: number
  gray65: number
  gray75: number
  gray95: number
  gray98: number
  gray100: number
}

export const DEFAULT_CUSTOM_GRAY: CustomGrayScale = {
  gray0: 0,
  gray35: 22,
  gray50: 35,
  gray65: 45,
  gray75: 55,
  gray95: 96,
  gray98: 98,
  gray100: 100,
}

export interface Label {
  id: string
  name: string
  color: string
}

export interface Card {
  id: string
  listId: string
  title: string
  description: string
  labelIds: string[]
  dueDate: string | null
  order: number
}

export interface List {
  id: string
  title: string
  order: number
}

export interface Board {
  id: string
  title: string
  lists: List[]
  cards: Card[]
  labels: Label[]
  theme: ThemeMode
}
