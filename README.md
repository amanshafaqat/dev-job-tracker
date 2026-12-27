<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:020617,50:0369a1,100:22d3ee&height=180&section=header&text=Dev%20Job%20Tracker&fontSize=42&fontColor=ffffff&animation=fadeIn&desc=React%20%2B%20TypeScript%20job%20application%20pipeline&descSize=16" alt="Dev Job Tracker" />

<img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
<img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />


**Live demo:** https://dev-job-tracker-lake.vercel.app

</div>

## Problem

During my own job hunt I was applying to many roles, onsite and remote, and losing track of who replied, who I interviewed with, and where each application stood. Spreadsheets were messy. I built this tracker to manage the full pipeline in one clean page, with no account and no backend: data stays in the browser.

## Features

- Add applications with company, role, location, work type (remote, onsite, hybrid), status and optional job link
- Pipeline view grouped by status: Saved, Applied, Interview, Offer, Rejected, with counts
- Move any job to a new status from its card; delete jobs
- Search by company, role or location
- Filter by status and work type at the same time
- Stats cards: total, applied, interviews, offers and response rate
- Persists to `localStorage`; clearly labelled sample data on first run
- Responsive dark blue and cyan UI with no CSS framework

## Architecture

```text
dev-job-tracker/
  index.html
  src/
    main.tsx              React entry point
    App.tsx               Page: stats, form, filters, pipeline
    components/
      JobForm.tsx         Add-application form with validation
      JobCard.tsx         One application card with status control
    lib/
      jobs.ts             Types, filter, stats, grouping (pure functions)
      storage.ts          localStorage load/save with safe fallback
    styles.css            Dark blue/cyan theme, responsive grid
  tests/
    jobs.test.ts          Vitest tests for filter, stats and grouping
```

All business logic lives in pure functions in `src/lib/jobs.ts`, separate from React, so it is unit tested directly. Components only render and call callbacks.

## Test coverage

| Logic | Tested cases |
| --- | --- |
| `filterJobs` | Search across company/role/location; status + work type combined |
| `jobStats` | Pipeline counts, response rate, empty list |
| `groupByStatus` | Every job grouped under its status, empty groups included |

## Setup

```bash
npm install
npm run dev       # local dev server with hot reload
npm test          # Vitest logic tests
npm run build     # strict typecheck + production build to dist/
npm run preview   # preview the production build
```

No environment variables and no backend are needed. Your data is stored under the `dev-job-tracker:jobs:v1` key in your browser's local storage.

## Security notes

- React escapes rendered text by default, so company and role names cannot inject markup.
- Job links open with `rel="noreferrer"` in a new tab.
- Data never leaves the browser; there is no account, tracking or analytics.
- Limitation: localStorage is per-browser, so data does not sync between devices. A backend version is on the roadmap, and my Secure Auth API project is the planned auth layer for it.

## Roadmap

- Edit an existing application inline
- Export and import applications as JSON/CSV
- Backend sync using my Secure Auth API (JWT + RBAC)
- Reminder dates for follow-ups and interviews
- Charts for applications per week and response rate over time

## What I learned

- Designing state around a real workflow, then keeping logic pure and testable
- Safe `localStorage` persistence with validation and fallback data
- Clean component boundaries: form, card and page each do one job
- Building a polished responsive UI without a CSS framework

---

Built by [Aman Shafaqat](https://github.com/amanshafaqat) · Open to onsite and remote roles · Applying for MS in Cyber Security
