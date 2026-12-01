# Quickstart & Validation Guide: Light and Dark Mode + Frontend Redesign

**Feature**: `003-theme-and-ui-redesign`  
**Date**: 2026-12-01  
**Related Docs**: [spec.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/spec.md) | [data-model.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/data-model.md) | [theme-and-ui-contract.md](file:///c:/Users/Lenovo/Desktop/FDE/Student-Task-Manager/specs/003-theme-and-ui-redesign/contracts/theme-and-ui-contract.md)

## 1. Prerequisites & Commands

```bash
# Run full automated test suite (Vitest + React Testing Library)
npm test

# Start local dev server for manual visual & responsive check
npm run dev

# Verify clean production build
npm run build
```

## 2. End-to-End Validation Scenarios

### Scenario 1: Theme Modes (`Light`, `Dark`, `System`) & Anti-Flash Persistence
1. Clear `student_task_manager_theme_v1` in `localStorage` and reload.
2. **Expected**: Header `ThemeSelector` shows `System` selected (`aria-pressed="true"`), and document matches OS `prefers-color-scheme`.
3. Toggle OS appearance in browser DevTools Rendering panel while `System` is active.
4. **Expected**: UI switches immediately between Light and Dark palettes without reload.
5. Click `Dark` in the header segmented control, verify `localStorage.getItem('student_task_manager_theme_v1') === 'dark'`, and reload (`F5`).
6. **Expected**: `index.html` pre-paint script applies `.dark` before React mounts (zero white flash), `Dark` remains active, and saved tasks under `student_task_manager_tasks_v1` remain intact.

### Scenario 2: Redesigned Two-Column SaaS Layout & Loading State
1. Open at desktop width (`1280px+`).
2. **Expected**: `DashboardStats` spans 4 cards across top; below it, `TaskForm` sits in a sticky left column while `TaskFilters` and `TaskList` occupy the right workspace column.
3. Resize to `768px` (tablet) and `375px` (mobile).
4. **Expected**: Layout stacks cleanly into a single column with zero horizontal overflow, readable cards, and accessible segmented theme buttons.
5. Verify loading skeleton rendering in automated test (`isLoading={true}`) in both Light and Dark modes.

### Scenario 3: Full Feature Preservation in Both Themes
1. Run all CRUD, validation, overdue badge, dashboard counter, filter, search, and `localStorage` persistence scenarios in both Light and Dark themes.
2. **Expected**: All existing tests pass alongside new theme, skeleton, and contrast/accessibility tests (`npm test` + `npm run build` succeed).
