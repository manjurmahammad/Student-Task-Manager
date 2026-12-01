# Student Task Manager

A beginner-friendly, single-user Student Task Management web application built with **React 19**, **Vite**, and **Tailwind CSS v4**, using browser `localStorage` for task and theme persistence.

## Features

- **Light, Dark & System Modes**: Switch seamlessly across **Light**, **Dark**, and **System** modes via the accessible 3-option segmented selector in the header. Preferences save separately in `localStorage` (`student_task_manager_theme_v1`), apply before paint to prevent theme flash, and follow live OS color-scheme changes in `System` mode.
- **Modern Two-Column SaaS Dashboard**: Sticky task creation/editing panel beside the search/filter toolbar and task cards on desktop (`lg:grid-cols-12`), stacking cleanly into a single column on mobile and tablet viewports.
- **Semantic Design Tokens & Loading States**: Light and Dark CSS variables mapped to Tailwind CSS v4 `@theme inline` tokens in `src/index.css`, with reusable `LoadingSkeleton` placeholders and accessible feedback banners.
- **Create & View Tasks**: Add tasks with a required title, optional description, priority (`Low`, `Medium`, `High`; defaulting to `Medium`), and optional due date, with inline validation and duplicate-submit protection.
- **Edit, Complete & Delete**: Edit existing tasks or cancel changes, toggle tasks between `Pending` and `Completed`, and delete tasks safely via inline two-step confirmation (`Delete` -> `Confirm` / `Cancel`).
- **Live Dashboard Statistics**: Real-time counts for **Total**, **Pending**, **Completed**, and **Overdue** tasks using timezone-safe local calendar-date comparisons (`YYYY-MM-DD`).
- **Filter & Search**: Filter by status (`All`, `Pending`, `Completed`), filter by priority, and search by title (case-insensitive) combined with logical AND, plus a quick filter reset.
- **Isolated Storage Layers**: Task data (`student_task_manager_tasks_v1`) and theme preference (`student_task_manager_theme_v1`) are managed through dedicated services (`src/services/taskStorage.js` and `src/services/themeStorage.js`).

## Project Structure

```text
├── index.html                    # Vite HTML entry point & anti-flash theme pre-paint script
├── package.json                  # Dependencies and npm scripts
├── vite.config.js                # Vite, Tailwind CSS v4, and Vitest configuration
├── src/
│   ├── main.jsx                  # React root mount
│   ├── App.jsx                   # Responsive two-column SaaS workspace layout
│   ├── index.css                 # Semantic Light/Dark CSS variables & Tailwind @theme tokens
│   ├── components/               # Reusable UI components
│   │   ├── Header.jsx            # SaaS header with branding, count badge & ThemeSelector
│   │   ├── ThemeSelector.jsx     # Accessible 3-option Light / Dark / System segmented control
│   │   ├── LoadingSkeleton.jsx   # Reusable themed loading skeleton cards (stats & tasks)
│   │   ├── FeedbackBanner.jsx    # Accessible success & error notification banner
│   │   ├── DashboardStats.jsx    # 4-card summary grid (Total, Pending, Completed, Overdue)
│   │   ├── TaskForm.jsx          # Sticky create/edit form with inline validation
│   │   ├── TaskFilters.jsx       # Status tabs, priority select, title search, clear button
│   │   ├── TaskList.jsx          # Task grid, loading skeletons & empty states
│   │   └── TaskCard.jsx          # Task card with badges & action buttons
│   ├── hooks/
│   │   ├── useTasks.js           # Centralized task state, derived stats/filters, & actions
│   │   └── useTheme.js           # 3-mode theme state & OS prefers-color-scheme listener
│   ├── services/
│   │   ├── taskStorage.js        # Isolated localStorage service for student tasks
│   │   └── themeStorage.js       # Isolated localStorage service for theme preference
│   └── utils/
│       ├── dateUtils.js          # Local YYYY-MM-DD calendar helpers & overdue check
│       ├── taskValidation.js     # Shared input validation & normalization rules
│       └── taskUtils.js          # Dashboard stats & task filtering helpers
└── tests/
    ├── setup.js                  # Vitest + jest-dom + DOM/storage cleanup setup
    ├── unit/                     # Unit tests for validation, task/theme storage & utilities
    └── integration/              # End-to-end UI, theme, layout & accessibility tests
```

## Setup & Commands

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Run the automated test suite (Vitest + React Testing Library)
npm test

# Build the production bundle
npm run build

# Preview the production build locally
npm run preview
```
