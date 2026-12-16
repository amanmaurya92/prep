# Architecture — Intern Practice

## Overview

**Intern Practice** is a static-first React + TypeScript + Vite web application paired with a Git-tracked Markdown and JSON knowledge base. It is deployed to GitHub Pages at `https://amanmaurya92.github.io/prep/` via GitHub Actions.

## Key Design Decisions

1. **Zero Backend:** No server, database, or authentication service is used. The repository is public on GitHub Free Pages.
2. **Content as Code (`content/`, `solutions/`, `planning/`, `career/`):**
   - Vite bundles JSON sheets and Markdown notes at build time using `import.meta.glob`.
   - Adding a new DSA sheet JSON, adding questions to `questions.json`, or adding a `.md` note automatically surfaces in the UI without editing React components.
3. **Client-Side Persistence (`localStorage`):**
   - Personal progress (problem statuses, attempt histories, revision dates, study sessions, daily priorities, deadlines) is stored in `localStorage` under `intern-practice:progress:v1`.
   - JSON export/import provides manual backup and cross-device portability.
   - Pre-import backups are automatically saved to `intern-practice:progress:pre-import-backup` before any import overwrites or merges state.
4. **GitHub Pages Routing:**
   - Vite is configured with `base: '/prep/'`.
   - `HashRouter` is used so all client-side routes work reliably on GitHub Pages without server rewrite rules, with `apps/web/public/404.html` as a fallback redirect.
