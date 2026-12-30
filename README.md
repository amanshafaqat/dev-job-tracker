<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0b1220,55:155e75,100:0e7490&height=180&section=header&text=Dev%20Job%20Tracker&fontSize=42&fontColor=ffffff&animation=fadeIn&desc=Professional%20job%20application%20pipeline%20dashboard&descSize=16" alt="Dev Job Tracker" />

<img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
<img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />

**Live demo:** https://dev-job-tracker-lake.vercel.app

</div>

## Problem

During my own job hunt I was applying to many roles, onsite and remote, and losing track of who replied, which deadline was close, what salary was listed, and where each application stood. Spreadsheets were messy and easy to forget. I built this tracker as a proper operations dashboard for a job search: full pipeline, deadline follow-ups, and backup, with no account and no backend. Data stays in the browser.

## What it looks like

A dark sidebar with section navigation and data controls, beside a light workspace: KPI cards on top, a clickable pipeline-health funnel, a deadline radar panel, a detailed add/edit form, then applications in board or table view. The layout is responsive down to phone width, with the sidebar stacking above the workspace.

## Features

- **Full CRUD**: add, edit, delete (with confirmation) and move jobs between Saved, Applied, Interview, Offer and Rejected
- **Detail-oriented records**: company, role, location, work type, status, priority, applied date, deadline / follow-up date, salary, source, job link and free-form notes per job
- **KPI dashboard**: total tracked, applications sent, interviews, offers, overdue follow-ups, response rate and interview rate
- **Pipeline health funnel**: per-stage counts and percentages; click a stage to filter, click again to clear
- **Deadline radar**: overdue and due-within-7-days jobs listed soonest first, with red and amber highlighting on cards and in the table; closed jobs (Offer, Rejected) never count as overdue
- **Search, filter, sort**: search across company, role, location, notes, salary and source; filter by company, status and work type together; sort by deadline, applied date, company or salary
- **Board and table views**: Kanban-style columns for every stage, or a dense table for scanning many applications
- **Backup and restore**: export CSV, export JSON, import JSON or CSV (validated, fresh ids, unsafe links dropped; CSV import reads this app's own export back in, quoted commas and multi-line notes included), reset clearly-labelled sample data, clear all data
- **Persistence**: `localStorage`, with automatic migration of older saved records that lack the newer fields
- **Safe rendering**: React text rendering only, no `innerHTML` with user input; job links must be http(s) and open with `rel="noreferrer"`

## Architecture

```text
dev-job-tracker/
  index.html
  src/
    main.tsx              React entry point
    App.tsx               Dashboard: sidebar, KPIs, funnel, deadline radar,
                          filters, board/table views, import/export
    components/
      JobForm.tsx         Add/edit form with validation
      JobCard.tsx         Application card with deadline state and notes toggle
    lib/
      jobs.ts             Types, filter, sort, stats, deadline logic,
                          CSV export, import validation (pure functions)
      storage.ts          localStorage load/save with migration and fallback
    styles.css            Professional sidebar dashboard theme, responsive
  tests/
    jobs.test.ts          Vitest tests for all pure logic
```

All business logic lives in pure functions in `src/lib/jobs.ts`, separate from React, so it is unit tested directly. Components only render and call callbacks.

## Test coverage

15 Vitest tests, all passing, plus a strict TypeScript production build.

| Logic | Tested cases |
| --- | --- |
| `filterJobs` | Search across company/role/location/notes; status + work type + company combined |
| `sortJobs` | Deadline soonest with no-deadline last; company A–Z; salary highest |
| `deadlineState` | Overdue, due soon, closed jobs never overdue, no deadline |
| `jobStats` | Pipeline counts, response rate, overdue/due-soon counts, empty list |
| `groupByStatus` | Every job grouped under its status |
| Export / import | CSV quoting and escaping; CSV import round-trip, header aliases, invalid rows skipped; JSON import validation; old-record migration; unsafe `javascript:` links dropped |

## Setup

```bash
npm install
npm run dev       # local dev server with hot reload
npm test          # Vitest logic tests
npm run build     # strict typecheck + production build to dist/
npm run preview   # preview the production build
```

No environment variables and no backend are needed. Your data is stored under the `dev-job-tracker:jobs:v1` key in your browser's local storage. First run shows clearly labelled sample data so every feature can be tried immediately; use **Reset sample data** or **Clear all data** in the sidebar to start fresh.

## Security notes

- React escapes rendered text by default, so company, role and notes cannot inject markup. No `dangerouslySetInnerHTML` anywhere.
- Job links are accepted only with `http://` or `https://`, including on JSON import, and open in a new tab with `rel="noreferrer"`.
- Imported files are validated record by record; invalid records are rejected instead of crashing the app.
- Data never leaves the browser; there is no account, tracking or analytics.
- Limitation: localStorage is per-browser, so data does not sync between devices. Export JSON for backup or to move data. A backend version is on the roadmap, and my Secure Auth API project is the planned auth layer for it.

## Roadmap

- Backend sync using my Secure Auth API (JWT + RBAC)
- Charts for applications per week and response rate over time
- Email or calendar reminders for follow-up dates

## What I learned

- Designing state around a real workflow, then keeping logic pure and testable
- Deadline and priority logic that stays correct for closed applications
- Safe import/export: validating untrusted files instead of trusting their shape
- Migrating persisted data forward when the record format grows
- Building a mature, dense dashboard UI without a CSS framework

---

Built by [Aman Shafaqat](https://github.com/amanshafaqat) · Open to onsite and remote roles · Applying for MS in Cyber Security
