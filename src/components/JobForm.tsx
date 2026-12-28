import { useEffect, useState, type FormEvent } from "react";
import { STATUSES, type Job, type Priority, type Status, type WorkType } from "../lib/jobs";

interface Props {
  editing: Job | null;
  onSave: (job: Job) => void;
  onCancelEdit: () => void;
}

const today = () => new Date().toISOString().slice(0, 10);

export function JobForm({ editing, onSave, onCancelEdit }: Props) {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [workType, setWorkType] = useState<WorkType>("Remote");
  const [status, setStatus] = useState<Status>("Applied");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [appliedOn, setAppliedOn] = useState(today());
  const [deadline, setDeadline] = useState("");
  const [salary, setSalary] = useState("");
  const [source, setSource] = useState("");
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editing) return;
    setCompany(editing.company); setRole(editing.role); setLocation(editing.location);
    setWorkType(editing.workType); setStatus(editing.status); setPriority(editing.priority);
    setAppliedOn(editing.appliedOn); setDeadline(editing.deadline ?? "");
    setSalary(editing.salary ?? ""); setSource(editing.source ?? "");
    setLink(editing.link ?? ""); setNotes(editing.notes ?? ""); setError("");
  }, [editing]);

  function reset() {
    setCompany(""); setRole(""); setLocation(""); setWorkType("Remote");
    setStatus("Applied"); setPriority("Medium"); setAppliedOn(today());
    setDeadline(""); setSalary(""); setSource(""); setLink(""); setNotes(""); setError("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!company.trim() || !role.trim()) { setError("Company and role are required."); return; }
    if (link.trim() && !/^https?:\/\//i.test(link.trim())) {
      setError("Job link must start with http:// or https://");
      return;
    }
    if (deadline && appliedOn && deadline < appliedOn && status === "Saved") {
      setError("Deadline is before the saved date. Check the dates.");
      return;
    }
    onSave({
      id: editing?.id ?? crypto.randomUUID(),
      company: company.trim(), role: role.trim(),
      location: location.trim() || "Remote",
      workType, status, priority,
      appliedOn: appliedOn || today(),
      deadline: deadline || undefined,
      salary: salary.trim() || undefined,
      source: source.trim() || undefined,
      link: link.trim() || undefined,
      notes: notes.trim() || undefined,
      updatedAt: new Date().toISOString(),
    });
    reset();
  }

  return (
    <form className="panel form-panel" onSubmit={submit} id="job-form">
      <div className="panel-head">
        <div>
          <h2>{editing ? "Edit application" : "Add application"}</h2>
          <p className="muted small">{editing ? `Editing ${editing.role} at ${editing.company}` : "Record every detail once. Deadlines and follow-ups stay visible."}</p>
        </div>
        {editing && (
          <button type="button" className="btn ghost" onClick={() => { reset(); onCancelEdit(); }}>
            Cancel edit
          </button>
        )}
      </div>
      <div className="grid">
        <label>Company<input value={company} onChange={(e) => setCompany(e.target.value)} required placeholder="e.g. Acme Software" /></label>
        <label>Role<input value={role} onChange={(e) => setRole(e.target.value)} required placeholder="e.g. Junior Frontend Developer" /></label>
        <label>Location<input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or Remote" /></label>
        <label>Work type
          <select value={workType} onChange={(e) => setWorkType(e.target.value as WorkType)}>
            <option>Remote</option><option>Onsite</option><option>Hybrid</option>
          </select>
        </label>
        <label>Status
          <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Priority
          <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            <option>High</option><option>Medium</option><option>Low</option>
          </select>
        </label>
        <label>Applied / saved date<input type="date" value={appliedOn} onChange={(e) => setAppliedOn(e.target.value)} /></label>
        <label>Deadline / follow-up<input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></label>
        <label>Salary<input value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="e.g. PKR 90,000 / month" /></label>
        <label>Source<input value={source} onChange={(e) => setSource(e.target.value)} placeholder="LinkedIn, referral, careers page" /></label>
        <label className="span-2">Job link<input value={link} onChange={(e) => setLink(e.target.value)} type="url" placeholder="https://..." /></label>
        <label className="span-2">Notes<textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Interview prep, contact name, follow-up plan, CV version sent..." /></label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="btn primary">{editing ? "Save changes" : "Add job"}</button>
    </form>
  );
}
