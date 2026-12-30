import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { JobCard, deadlineLabel } from "./components/JobCard";
import { JobForm } from "./components/JobForm";
import {
  deadlineState, filterJobs, groupByStatus, jobStats, jobsToCsv, parseCsvJobs, parseImportedJobs,
  SAMPLE_JOBS, sortJobs, STATUSES,
  type Job, type SortKey, type Status, type WorkType,
} from "./lib/jobs";
import { loadJobs, saveJobs } from "./lib/storage";

type View = "board" | "table";

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [jobs, setJobs] = useState<Job[]>(loadJobs);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Status | "All">("All");
  const [workTypeFilter, setWorkTypeFilter] = useState<WorkType | "All">("All");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [sort, setSort] = useState<SortKey>("deadline");
  const [view, setView] = useState<View>("board");
  const [editing, setEditing] = useState<Job | null>(null);
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => saveJobs(jobs), [jobs]);

  const companies = useMemo(
    () => [...new Set(jobs.map((j) => j.company))].sort((a, b) => a.localeCompare(b)),
    [jobs],
  );
  const visible = useMemo(
    () => sortJobs(filterJobs(jobs, { query, status: statusFilter, workType: workTypeFilter, company: companyFilter }), sort),
    [jobs, query, statusFilter, workTypeFilter, companyFilter, sort],
  );
  const stats = useMemo(() => jobStats(jobs), [jobs]);
  const pipeline = useMemo(() => groupByStatus(visible), [visible]);
  const allByStatus = useMemo(() => groupByStatus(jobs), [jobs]);
  const urgent = useMemo(
    () => sortJobs(jobs.filter((j) => ["overdue", "due-soon"].includes(deadlineState(j))), "deadline"),
    [jobs],
  );

  function save(job: Job) {
    setJobs((prev) => editing ? prev.map((j) => (j.id === job.id ? job : j)) : [job, ...prev]);
    setNotice(editing ? `Updated ${job.role} at ${job.company}.` : `Added ${job.role} at ${job.company}.`);
    setEditing(null);
  }

  function startEdit(job: Job) {
    setEditing(job);
    document.getElementById("job-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function remove(id: string) {
    const job = jobs.find((j) => j.id === id);
    if (!job || !window.confirm(`Delete ${job.role} at ${job.company}?`)) return;
    setJobs((prev) => prev.filter((j) => j.id !== id));
    if (editing?.id === id) setEditing(null);
    setNotice(`Deleted ${job.role} at ${job.company}.`);
  }

  function resetSample() {
    if (!window.confirm("Replace all current jobs with the sample data? Export first if you need a backup.")) return;
    setJobs(SAMPLE_JOBS); setEditing(null); setNotice("Sample data restored.");
  }

  function clearAll() {
    if (!window.confirm("Delete every job in the tracker? This cannot be undone.")) return;
    setJobs([]); setEditing(null); setNotice("Tracker cleared. Add your first application.");
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const imported = file.name.toLowerCase().endsWith(".csv") ? parseCsvJobs(text) : parseImportedJobs(text);
      setJobs((prev) => [...imported, ...prev]);
      setNotice(`Imported ${imported.length} job${imported.length === 1 ? "" : "s"} from ${file.name}.`);
    } catch (err) {
      setNotice(err instanceof Error ? `Import failed: ${err.message}` : "Import failed: invalid file.");
    }
  }

  const kpis: Array<[string, string, string]> = [
    ["Total tracked", String(stats.total), `${stats.active} still active`],
    ["Applications sent", String(stats.applied), "Excludes saved roles"],
    ["Interviews", String(stats.interviews), `${stats.interviewRate}% interview rate`],
    ["Offers", String(stats.offers), `${stats.responseRate}% response rate`],
    ["Overdue follow-ups", String(stats.overdue), `${stats.dueSoon} due within 7 days`],
  ];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">JT</span>
          <div><strong>Dev Job Tracker</strong><span>Application command center</span></div>
        </div>
        <nav aria-label="Sections">
          <a href="#overview">Overview</a>
          <a href="#pipeline">Application pipeline</a>
          <a href="#deadlines">Deadline radar</a>
          <a href="#job-form">Add application</a>
          <a href="#applications">Applications</a>
        </nav>
        <div className="side-box">
          <h2>Data controls</h2>
          <button type="button" className="btn side" onClick={() => download("dev-job-tracker.csv", jobsToCsv(jobs), "text/csv")}>Export CSV</button>
          <button type="button" className="btn side" onClick={() => download("dev-job-tracker.json", JSON.stringify(jobs, null, 2), "application/json")}>Export JSON</button>
          <button type="button" className="btn side" onClick={() => fileRef.current?.click()}>Import JSON / CSV</button>
          <input ref={fileRef} type="file" accept="application/json,.json,text/csv,.csv" hidden onChange={importFile} aria-label="Import jobs JSON or CSV file" />
          <button type="button" className="btn side" onClick={resetSample}>Reset sample data</button>
          <button type="button" className="btn side danger-side" onClick={clearAll}>Clear all data</button>
          <p>Data stays in this browser. Export a backup before clearing.</p>
        </div>
        <p className="side-foot">Built by Aman Shafaqat<br />React · TypeScript · Vite</p>
      </aside>

      <main className="page">
        <header className="topbar" id="overview">
          <div>
            <p className="eyebrow">Job search operations</p>
            <h1>Application pipeline</h1>
            <p className="muted">Every application, deadline, salary and follow-up in one professional workspace.</p>
          </div>
          <a className="btn primary link-btn" href="#job-form">Add application</a>
        </header>

        {notice && <p className="notice" role="status">{notice}</p>}

        <section className="stats" aria-label="Application stats">
          {kpis.map(([label, value, sub]) => (
            <div key={label} className={label.startsWith("Overdue") && stats.overdue > 0 ? "kpi alert" : "kpi"}>
              <span>{label}</span><strong>{value}</strong><small>{sub}</small>
            </div>
          ))}
        </section>

        <section className="panel" id="pipeline">
          <div className="panel-head">
            <div><h2>Pipeline health</h2><p className="muted small">Select a stage to filter the list. Select it again to clear.</p></div>
            <span className="muted small">{stats.responseRate}% response rate</span>
          </div>
          <div className="funnel">
            {STATUSES.map((s) => {
              const count = allByStatus[s].length;
              const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
              return (
                <button key={s} type="button" className={statusFilter === s ? "funnel-row active" : "funnel-row"}
                  onClick={() => setStatusFilter(statusFilter === s ? "All" : s)} aria-pressed={statusFilter === s}>
                  <span className="funnel-label">{s}</span>
                  <span className="bar"><span className={`bar-fill fill-${s.toLowerCase()}`} style={{ width: `${pct}%` }} /></span>
                  <span className="funnel-count">{count} · {pct}%</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel" id="deadlines">
          <div className="panel-head">
            <div><h2>Deadline radar</h2><p className="muted small">Overdue and next-7-day follow-ups, soonest first.</p></div>
            <span className={urgent.length ? "badge badge-rejected" : "badge badge-offer"}>{urgent.length} need attention</span>
          </div>
          {urgent.length === 0 ? (
            <p className="muted">Nothing overdue or due this week. Set a deadline on a job and it will appear here.</p>
          ) : (
            <ul className="urgent-list">
              {urgent.map((job) => (
                <li key={job.id}>
                  <div><strong>{job.role}</strong><span>{job.company} · {job.status}</span></div>
                  <span className={`deadline deadline-text-${deadlineState(job)}`}>{deadlineLabel(job)}</span>
                  <button type="button" className="btn ghost" onClick={() => startEdit(job)}>Edit</button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <JobForm editing={editing} onSave={save} onCancelEdit={() => setEditing(null)} />

        <section className="panel" id="applications">
          <div className="panel-head">
            <div><h2>Applications</h2><p className="muted small">Showing {visible.length} of {jobs.length} jobs.</p></div>
            <div className="view-toggle" role="group" aria-label="View mode">
              <button type="button" className={view === "board" ? "btn primary" : "btn ghost"} onClick={() => setView("board")}>Board view</button>
              <button type="button" className={view === "table" ? "btn primary" : "btn ghost"} onClick={() => setView("table")}>Table view</button>
            </div>
          </div>
          <div className="filters">
            <input aria-label="Search jobs" placeholder="Search company, role, location, notes, salary..." value={query} onChange={(e) => setQuery(e.target.value)} />
            <select aria-label="Filter by company" value={companyFilter} onChange={(e) => setCompanyFilter(e.target.value)}>
              <option value="All">All companies</option>
              {companies.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as Status | "All")}>
              <option value="All">All statuses</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select aria-label="Filter by work type" value={workTypeFilter} onChange={(e) => setWorkTypeFilter(e.target.value as WorkType | "All")}>
              <option value="All">All work types</option><option>Remote</option><option>Onsite</option><option>Hybrid</option>
            </select>
            <select aria-label="Sort jobs" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="deadline">Sort: deadline soonest</option>
              <option value="applied-desc">Sort: applied newest</option>
              <option value="applied-asc">Sort: applied oldest</option>
              <option value="company">Sort: company A to Z</option>
              <option value="salary-desc">Sort: salary highest</option>
            </select>
            <button type="button" className="btn ghost" onClick={() => { setQuery(""); setStatusFilter("All"); setWorkTypeFilter("All"); setCompanyFilter("All"); }}>
              Clear filters
            </button>
          </div>

          {visible.length === 0 ? (
            <div className="empty">
              <h3>No jobs match</h3>
              <p className="muted">Clear the filters or add a new application above.</p>
            </div>
          ) : view === "table" ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Role</th><th>Company</th><th>Status</th><th>Location</th><th>Salary</th><th>Applied</th><th>Deadline</th><th>Actions</th></tr></thead>
                <tbody>
                  {visible.map((job) => (
                    <tr key={job.id}>
                      <td><strong>{job.role}</strong><span className="cell-sub">{job.priority} priority{job.source ? ` · ${job.source}` : ""}</span></td>
                      <td>{job.company}</td>
                      <td><span className={`badge badge-${job.status.toLowerCase()}`}>{job.status}</span></td>
                      <td>{job.location}<span className="cell-sub">{job.workType}</span></td>
                      <td>{job.salary ?? "Not listed"}</td>
                      <td>{job.appliedOn}</td>
                      <td>{job.deadline ? <span className={`deadline deadline-text-${deadlineState(job)}`}>{deadlineLabel(job)}</span> : "None"}</td>
                      <td className="row-actions">
                        <button type="button" className="btn ghost" onClick={() => startEdit(job)}>Edit</button>
                        <button type="button" className="btn danger" onClick={() => remove(job.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="pipeline">
              {STATUSES.map((status) => (
                <div key={status} className="column">
                  <h3>{status} <span className="muted">({pipeline[status].length})</span></h3>
                  {pipeline[status].length === 0
                    ? <p className="column-empty">No jobs in this stage.</p>
                    : pipeline[status].map((job) => (
                      <JobCard key={job.id} job={job}
                        onStatusChange={(id, next) => setJobs((prev) => prev.map((j) => j.id === id ? { ...j, status: next, updatedAt: new Date().toISOString() } : j))}
                        onEdit={startEdit} onDelete={remove} />
                    ))}
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="foot muted small">
          Local-first by design: no account, no tracking, records persist in your browser with CSV and JSON backup.
        </footer>
      </main>
    </div>
  );
}
