# TaskFlow — Task Management App

A clean, professional task management web app built with vanilla HTML, CSS, and JavaScript. No frameworks, no dependencies beyond Google Fonts — runs entirely in the browser.

---

## Features

### Core (original)
| Feature | Description |
|---|---|
| Add / Edit / Delete tasks | Full CRUD via a modal form |
| Mark complete / undo | Toggle tasks between Pending and Completed |
| Priority levels | Low · Medium · High with colour-coded pills |
| Due date | Date picker with today as the minimum date |
| Search | Live search by title or description |
| Filter | All · Pending · Completed · Overdue |
| Dark / Light theme | Persisted to localStorage |
| Toast notifications | Subtle feedback on every action |
| Persistent storage | All tasks saved to `localStorage` |

### New in this version
| Feature | Description |
|---|---|
| **Category sidebar** | Tasks organised by Work, Personal, Health, Learning, Finance, Other — live badge counts per category |
| **Overdue detection** | Tasks past their due date are automatically flagged with a red left-border and an Overdue pill; a dedicated filter shows only overdue tasks |
| **Sort control** | Sort by Newest · Oldest · Due Date ↑↓ · Priority · A→Z |
| **Completion progress bar** | Visual bar at the bottom of the task list showing % done |
| **CSV export** | One-click export of all tasks to a `.csv` file for use in Excel / Sheets |
| **Keyboard shortcuts** | `Ctrl+N` → New Task, `Ctrl+K` → Focus Search, `Esc` → Close modal |
| **Collapsible sidebar** | Hamburger toggle; auto-hides on screens ≤ 900 px |
| **Sidebar quick stats** | Live Overdue and Due Today counts always visible |
| **Checkbox interaction** | Inline checkbox on each card for fast complete/undo |

---

## Getting Started

1. Download the three files: `index.html`, `style.css`, `script.js`
2. Place them in the same folder
3. Open `index.html` in any modern browser — no server required

```
taskflow/
├── index.html
├── style.css
├── script.js
└── README.md
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + N` | Open New Task modal |
| `Ctrl + K` | Focus the search bar |
| `Esc` | Close modal / clear focus |

---

## Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge). Requires JavaScript enabled.

---

## Data Storage

All task data is stored in the browser's `localStorage` under the key `taskflow.tasks.v2`. No data is ever sent to a server. Clearing site data in your browser settings will erase all tasks.

---

## Design

- **Palette:** Deep slate navy (`#0d1b2a`) with emerald (`#00c896`) accent and blue (`#3b82f6`) secondary
- **Typography:** Inter (UI) + JetBrains Mono (numbers/stats)
- **Theme:** Dark by default, togglable to Light — preference is persisted

---

## License

© Nanda Kishore. All rights reserved.
