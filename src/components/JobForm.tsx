import { useState, type FormEvent } from "react";
import { STATUSES, type Job, type Status, type WorkType } from "../lib/jobs";

interface Props {
  onAdd: (job: Job) => void;
}

export function JobForm({ onAdd }: Props) {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [workType, setWorkType] = useState<WorkType>("Remote");
  const [status, setStatus] = useState<Status>("Applied");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!company.trim() || !role.trim()) {
      setError("Company and role are required.");
      return;
    }
    onAdd({
      id: crypto.randomUUID(),
      company: company.trim(),
      role: role.trim(),
      location: location.trim() || "Remote",
      workType,
      status,
      appliedOn: new Date().toISOString().slice(0, 10),
      link: link.trim() || undefined,
    });
    setCompany("");
    setRole("");
    setLocation("");
    setLink("");
    setError("");
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>Add application</h2>
      <div className="grid">
        <label>
          Company
          <input value={company} onChange={(e) => setCompany(e.target.value)} required />
        </label>
        <label>
          Role
          <input value={role} onChange={(e) => setRole(e.target.value)} required />
        </label>
        <label>
          Location
          <input value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <label>
          Work type
          <select value={workType} onChange={(e) => setWorkType(e.target.value as WorkType)}>
            <option>Remote</option>
            <option>Onsite</option>
            <option>Hybrid</option>
          </select>
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Job link (optional)
          <input value={link} onChange={(e) => setLink(e.target.value)} type="url" />
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      <button type="submit">Add job</button>
    </form>
  );
}
