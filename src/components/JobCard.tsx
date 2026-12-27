import { STATUSES, type Job, type Status } from "../lib/jobs";

interface Props {
  job: Job;
  onStatusChange: (id: string, status: Status) => void;
  onDelete: (id: string) => void;
}

export function JobCard({ job, onStatusChange, onDelete }: Props) {
  return (
    <article className="card">
      <header>
        <div>
          <h3>{job.role}</h3>
          <p className="muted">
            {job.company} · {job.location} · {job.workType}
          </p>
        </div>
        <span className={`badge badge-${job.status.toLowerCase()}`}>{job.status}</span>
      </header>
      <p className="muted">Applied: {job.appliedOn}</p>
      {job.notes && <p>{job.notes}</p>}
      {job.link && (
        <p>
          <a href={job.link} target="_blank" rel="noreferrer">
            Job link
          </a>
        </p>
      )}
      <div className="card-actions">
        <label>
          Move to{" "}
          <select
            value={job.status}
            onChange={(e) => onStatusChange(job.id, e.target.value as Status)}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="danger" onClick={() => onDelete(job.id)}>
          Delete
        </button>
      </div>
    </article>
  );
}
