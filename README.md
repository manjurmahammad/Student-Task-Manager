# Student Task Manager

A beginner-friendly, single-user Student Task Management web application built with **React**, **Vite**, and **Tailwind CSS**, using browser `localStorage` for persistence.

## Features

- **Create & View Tasks**: Add tasks with a required title, optional description, priority (`Low`, `Medium`, `High`; defaulting to `Medium`), and optional due date, with inline validation and duplicate-submit protection.
- **Edit, Complete & Delete**: Edit existing tasks or cancel changes, toggle tasks between `Pending` and `Completed`, and delete tasks safely via inline two-step confirmation (`Delete` -> `Confirm` / `Cancel`).
- **Live Dashboard Statistics**: Real-time counts for **Total**, **Pending**, **Completed**, and **Overdue** tasks using timezone-safe local calendar-date comparisons (`YYYY-MM-DD`).
- **Filter & Search**: Filter by status (`All`, `Pending`, `Completed`), filter by priority, and search by title (case-insensitive) combined with logical AND, plus a quick filter reset.
- **Responsive & Accessible UI**: Mobile-first Tailwind CSS layout adapting cleanly across mobile (`375px`), tablet (`768px`), and desktop (`1280px`) viewports.
- **Isolated Storage Layer**: All `localStorage` reads/writes (`student_task_manager_tasks_v1`) run through `src/services/taskStorage.js` with error recovery and accessible `FeedbackBanner` alerts.

## Project Structure

```text
├── index.html                  # Vite HTML entry point
├── package.json                # Dependencies and npm scripts
├── vite.config.js              # Vite, Tailwind CSS, and Vitest configuration
├── src/
│   ├── main.jsx                # React root mount
│   ├── App.jsx                 # Top-level layout wiring useTasks to UI components
│   ├── index.css               # Tailwind CSS entry stylesheet
│   ├── components/             # Reusable UI components
│   │   ├── Header.jsx          # App header and task count badge
│   │   ├── FeedbackBanner.jsx  # Accessible success & error notification banner
│   │   ├── DashboardStats.jsx  # 4-card summary grid (Total, Pending, Completed, Overdue)
│   │   ├── TaskForm.jsx        # Create/edit form with inline validation
│   │   ├── TaskFilters.jsx     # Status tabs, priority select, title search, clear button
│   │   ├── TaskList.jsx        # Task grid & empty-list / empty-filter states
│   │   └── TaskCard.jsx        # Task card with badges & action buttons
│   ├── hooks/
│   │   └── useTasks.js         # Centralized state, derived stats/filters, & actions
│   ├── services/
│   │   └── taskStorage.js      # Isolated browser localStorage read/write service
│   └── utils/
│       ├── dateUtils.js        # Local YYYY-MM-DD calendar helpers & overdue check
│       ├── taskValidation.js   # Shared input validation & normalization rules
│       └── taskUtils.js        # Dashboard stats & task filtering helpers
└── tests/
    ├── setup.js                # Vitest + jest-dom + localStorage test setup
    ├── unit/                   # Unit tests for validation, storage, and utilities
    └── integration/            # End-to-end UI integration tests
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
