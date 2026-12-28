import { useState } from "react";
import { daysUntil, deadlineState, STATUSES, type Job, type Status } from "../lib/jobs";

interface Props {
  job: Job;
  onStatusChange: (id: string, status: Status) => void;
  onEdit: (job: Job) => void;
  onDelete: (id: string) => void;
}

export function deadlineLabel(job: Job): string | null {
  if (!job.deadline) return null;
  const state = deadlineState(job);
  const days = daysUntil(job.deadline);
  if (state === "overdue") return `Overdue by ${Math.abs(days)}d · ${job.deadline}`;
  if (state === "due-soon") return days === 0 ? `Due today · ${job.deadline}` : `Due in ${days}d · ${job.deadline}`;
  return `Deadline ${job.deadline}`;
}

export function JobCard({ job, onStatusChange, onEdit, onDelete }: Props) {
  const [showNotes, setShowNotes] = useState(false);
  const state = deadlineState(job);
  const label = deadlineLabel(job);
  return (
    <article className={`card deadline-${state}`}>
      <header>
        <div className="card-title">
          <h3>{job.role}</h3>
          <p className="muted">{job.company} · {job.location} · {job.workType}</p>
        </div>
        <span className={`badge badge-${job.status.toLowerCase()}`}>{job.status}</span>
      </header>
      <dl className="meta">
        <div><dt>Applied</dt><dd>{job.appliedOn}</dd></div>
        <div><dt>Priority</dt><dd><span className={`priority priority-${job.priority.toLowerCase()}`}>{job.priority}</span></dd></div>
        {job.salary && <div><dt>Salary</dt><dd>{job.salary}</dd></div>}
        {job.source && <div><dt>Source</dt><dd>{job.source}</dd></div>}
      </dl>
      {label && <p className={`deadline deadline-text-${state}`}>{label}</p>}
      {job.notes && (
        <>
          <button type="button" className="btn text" onClick={() => setShowNotes((v) => !v)} aria-expanded={showNotes}>
            {showNotes ? "Hide notes" : "Show notes"}
          </button>
          {showNotes && <p className="notes">{job.notes}</p>}
        </>
      )}
      {job.link && (
        <p><a href={job.link} target="_blank" rel="noreferrer">Open job posting</a></p>
      )}
      <div className="card-actions">
        <label className="move">
          Move to
          <select value={job.status} onChange={(e) => onStatusChange(job.id, e.target.value as Status)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <button type="button" className="btn ghost" onClick={() => onEdit(job)}>Edit</button>
        <button type="button" className="btn danger" onClick={() => onDelete(job.id)}>Delete</button>
      </div>
    </article>
  );
}
