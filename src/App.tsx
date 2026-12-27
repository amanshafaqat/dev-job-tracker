import { useEffect, useMemo, useState } from "react";
import { JobCard } from "./components/JobCard";
import { JobForm } from "./components/JobForm";
import {
  filterJobs,
  groupByStatus,
  jobStats,
  STATUSES,
  type Job,
  type Status,
  type WorkType,
} from "./lib/jobs";
import { loadJobs, saveJobs } from "./lib/storage";

export default function App() {
  const [jobs, setJobs] = useState<Job[]>(loadJobs);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Status | "All">("All");
  const [workTypeFilter, setWorkTypeFilter] = useState<WorkType | "All">("All");

  useEffect(() => saveJobs(jobs), [jobs]);

  const visible = useMemo(
    () => filterJobs(jobs, { query, status: statusFilter, workType: workTypeFilter }),
    [jobs, query, statusFilter, workTypeFilter],
  );
  const stats = useMemo(() => jobStats(jobs), [jobs]);
  const pipeline = useMemo(() => groupByStatus(visible), [visible]);

  return (
    <main className="page">
      <header className="hero">
        <h1>Dev Job Tracker</h1>
        <p>Track applications from Saved to Offer. Data stays in your browser.</p>
      </header>

      <section className="stats" aria-label="Application stats">
        <div><strong>{stats.total}</strong><span>Total</span></div>
        <div><strong>{stats.applied}</strong><span>Applied</span></div>
        <div><strong>{stats.interviews}</strong><span>Interviews</span></div>
        <div><strong>{stats.offers}</strong><span>Offers</span></div>
        <div><strong>{stats.responseRate}%</strong><span>Response rate</span></div>
      </section>

      <JobForm onAdd={(job) => setJobs((prev) => [job, ...prev])} />

      <section className="panel filters">
        <input
          aria-label="Search jobs"
          placeholder="Search company, role or location"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as Status | "All")}
        >
          <option>All</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Filter by work type"
          value={workTypeFilter}
          onChange={(e) => setWorkTypeFilter(e.target.value as WorkType | "All")}
        >
          <option>All</option>
          <option>Remote</option>
          <option>Onsite</option>
          <option>Hybrid</option>
        </select>
      </section>

      {visible.length === 0 ? (
        <p className="panel">No jobs match these filters yet.</p>
      ) : (
        <section className="pipeline">
          {STATUSES.filter((s) => pipeline[s].length > 0).map((status) => (
            <div key={status} className="column">
              <h2>
                {status} <span className="muted">({pipeline[status].length})</span>
              </h2>
              {pipeline[status].map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onStatusChange={(id, next) =>
                    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: next } : j)))
                  }
                  onDelete={(id) => setJobs((prev) => prev.filter((j) => j.id !== id))}
                />
              ))}
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
