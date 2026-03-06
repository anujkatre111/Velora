# Aesthetic Trello Board

Lightweight Kanban-style task board. No auth, no backend — everything runs in the browser and persists in LocalStorage.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

## Features

- **Board**: Rename title, clear all lists/cards
- **Lists**: Add, rename, delete, reorder (drag column)
- **Cards**: Create, edit, delete, move between lists, reorder (drag card). Fields: title, description, labels, due date
- **Themes**: Toggle left side — **Light**, **Dark**, **Sepia**
- **Persistence**: LocalStorage (lists, cards, labels, theme)

## Stack

React, TypeScript, Vite, Tailwind CSS, Zustand, @dnd-kit
