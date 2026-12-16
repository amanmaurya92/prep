# Intern Practice

Personal software engineering internship preparation workspace for the **2027 internship season**.

- **Live Website:** https://amanmaurya92.github.io/prep/
- **Repository:** `amanmaurya92/prep` (Public — GitHub Free Pages)

---

## Purpose

1. **Structured Workspace:** Organize DSA sheets, C++ solutions, Core CS notes, Software Engineering topics, Projects, Open Source (LLVM), Interview Prep, Planning, and Career tracking in Markdown and JSON.
2. **Static Web Dashboard:** A minimal, fast React + TypeScript + Tailwind dashboard to track DSA problem statuses, attempt history, revision queues, study sessions, and preparation analytics.

---

## Repository Structure

```text
Intern Practice/
├── apps/web/              # React + Vite + TypeScript + Tailwind web app
├── content/               # Markdown & JSON learning content (source of truth)
│   ├── dsa/               # DSA sheets (JSON), topics, patterns
│   ├── core-cs/           # OS, DBMS, CN, OOP, SQL, Computer Architecture
│   ├── software-engineering/
│   ├── projects/
│   ├── open-source/       # Including dedicated LLVM section
│   └── interview-preparation/
├── solutions/dsa/         # C++ DSA solutions organized by topic
├── planning/              # Roadmap, goals, skill matrix, weekly/monthly reviews
├── career/                # Companies, applications, networking, resume notes
├── private/               # Gitignored local-only directory (never committed)
├── docs/                  # Architecture, schemas, development log
└── .github/workflows/     # GitHub Pages deployment workflow
```

---

## Local Development

```bash
cd apps/web
npm install
npm run dev
```

Build for production (mirrors GitHub Pages `/prep/` base path):

```bash
cd apps/web
npm run build
npm run preview
```

---

## Data Persistence & Privacy

- **LocalStorage:** Interactive progress (question statuses, attempt histories, revision dates, study sessions, daily priorities, deadlines) is stored in your browser's `localStorage`.
- **Browser-Specific:** `localStorage` is **browser-specific and device-specific** — it does **not** automatically synchronize across devices or browsers.
- **Backup & Restore:** Use the built-in **Export JSON** and **Import JSON** controls in the web app to back up or transfer your progress.
- **Public Repo Warning:** This repository is **public**. **Do not commit** personal progress exports, passwords, API keys, academic records, or sensitive personal information. Keep local-only files in `private/` (which is excluded by `.gitignore`).

---

## Content Management

Learning content is driven by JSON and Markdown files in `content/`:

- **Add a DSA Sheet:** Add a JSON file under `content/dsa/sheets/` following `docs/database-schema.md` and register it in `content/dsa/sheets/index.json` (or the sheet manifest).
- **Add Questions:** Edit the sheet JSON or `content/dsa/sheets/questions.json` without modifying React components.
- **Add Notes:** Add `.md` files in `content/core-cs/`, `content/software-engineering/`, `content/open-source/`, etc.
- **Add C++ Solutions:** Save `.cpp` files under `solutions/dsa/<topic>/` and reference the relative path in the question's `solutionPath` field.
