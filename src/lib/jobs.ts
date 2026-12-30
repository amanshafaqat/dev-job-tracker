export const STATUSES = ["Saved", "Applied", "Interview", "Offer", "Rejected"] as const;
export type Status = (typeof STATUSES)[number];
export type WorkType = "Remote" | "Onsite" | "Hybrid";
export type Priority = "High" | "Medium" | "Low";
export type SortKey = "deadline" | "applied-desc" | "applied-asc" | "company" | "salary-desc";

export interface Job {
  id: string;
  company: string;
  role: string;
  location: string;
  workType: WorkType;
  status: Status;
  appliedOn: string;
  deadline?: string;
  salary?: string;
  source?: string;
  priority: Priority;
  link?: string;
  notes?: string;
  updatedAt?: string;
}

export interface JobFilters {
  query: string;
  status: Status | "All";
  workType: WorkType | "All";
  company: string;
}

export function filterJobs(jobs: Job[], filters: JobFilters): Job[] {
  const q = filters.query.trim().toLowerCase();
  return jobs.filter((job) => {
    if (filters.status !== "All" && job.status !== filters.status) return false;
    if (filters.workType !== "All" && job.workType !== filters.workType) return false;
    if (filters.company !== "All" && job.company !== filters.company) return false;
    if (!q) return true;
    return [job.company, job.role, job.location, job.notes ?? "", job.salary ?? "", job.source ?? ""]
      .some((f) => f.toLowerCase().includes(q));
  });
}

export function salaryValue(salary?: string): number {
  if (!salary) return 0;
  const m = salary.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*([km])?/i);
  if (!m) return 0;
  const n = Number(m[1]);
  return m[2]?.toLowerCase() === "k" ? n * 1_000 : m[2]?.toLowerCase() === "m" ? n * 1_000_000 : n;
}

export function sortJobs(jobs: Job[], sort: SortKey): Job[] {
  const copy = [...jobs];
  const date = (v?: string) => (v ? Date.parse(v) : Number.POSITIVE_INFINITY);
  switch (sort) {
    case "deadline":
      return copy.sort((a, b) => date(a.deadline) - date(b.deadline) || a.company.localeCompare(b.company));
    case "applied-asc":
      return copy.sort((a, b) => date(a.appliedOn) - date(b.appliedOn));
    case "company":
      return copy.sort((a, b) => a.company.localeCompare(b.company) || a.role.localeCompare(b.role));
    case "salary-desc":
      return copy.sort((a, b) => salaryValue(b.salary) - salaryValue(a.salary));
    default:
      return copy.sort((a, b) => date(b.appliedOn) - date(a.appliedOn));
  }
}

export type DeadlineState = "overdue" | "due-soon" | "upcoming" | "none" | "closed";

export function daysUntil(deadline: string, today = new Date()): number {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.round((Date.parse(`${deadline}T00:00:00`) - start) / 86_400_000);
}

export function deadlineState(job: Job, today = new Date()): DeadlineState {
  if (!job.deadline) return "none";
  if (job.status === "Offer" || job.status === "Rejected") return "closed";
  const days = daysUntil(job.deadline, today);
  if (Number.isNaN(days)) return "none";
  if (days < 0) return "overdue";
  if (days <= 7) return "due-soon";
  return "upcoming";
}

export interface JobStats {
  total: number; applied: number; active: number; interviews: number; offers: number;
  rejected: number; overdue: number; dueSoon: number; responseRate: number; interviewRate: number;
}

export function jobStats(jobs: Job[], today = new Date()): JobStats {
  const applied = jobs.filter((j) => j.status !== "Saved").length;
  const interviews = jobs.filter((j) => j.status === "Interview").length;
  const offers = jobs.filter((j) => j.status === "Offer").length;
  return {
    total: jobs.length,
    applied,
    active: jobs.filter((j) => ["Saved", "Applied", "Interview"].includes(j.status)).length,
    interviews,
    offers,
    rejected: jobs.filter((j) => j.status === "Rejected").length,
    overdue: jobs.filter((j) => deadlineState(j, today) === "overdue").length,
    dueSoon: jobs.filter((j) => deadlineState(j, today) === "due-soon").length,
    responseRate: applied === 0 ? 0 : Math.round(((interviews + offers) / applied) * 100),
    interviewRate: applied === 0 ? 0 : Math.round((interviews / applied) * 100),
  };
}

export function groupByStatus(jobs: Job[]): Record<Status, Job[]> {
  const groups = Object.fromEntries(STATUSES.map((s) => [s, [] as Job[]])) as Record<Status, Job[]>;
  for (const job of jobs) groups[job.status].push(job);
  return groups;
}

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

export function jobsToCsv(jobs: Job[]): string {
  const head = ["Company", "Role", "Location", "Work type", "Status", "Priority", "Applied on", "Deadline", "Salary", "Source", "Link", "Notes"];
  const rows = jobs.map((j) =>
    [j.company, j.role, j.location, j.workType, j.status, j.priority, j.appliedOn, j.deadline ?? "", j.salary ?? "", j.source ?? "", j.link ?? "", j.notes ?? ""]
      .map(csvCell).join(","));
  return [head.map(csvCell).join(","), ...rows].join("\n");
}

export function normalizeJob(raw: unknown): Job | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const company = String(r.company ?? "").trim();
  const role = String(r.role ?? "").trim();
  if (!company || !role) return null;
  const opt = (k: string) => (typeof r[k] === "string" && (r[k] as string).trim() ? (r[k] as string).trim() : undefined);
  const linkRaw = opt("link");
  return {
    id: typeof r.id === "string" && r.id ? r.id : crypto.randomUUID(),
    company,
    role,
    location: opt("location") ?? "Remote",
    workType: (["Remote", "Onsite", "Hybrid"] as const).includes(r.workType as WorkType) ? (r.workType as WorkType) : "Remote",
    status: STATUSES.includes(r.status as Status) ? (r.status as Status) : "Saved",
    priority: (["High", "Medium", "Low"] as const).includes(r.priority as Priority) ? (r.priority as Priority) : "Medium",
    appliedOn: opt("appliedOn") ?? new Date().toISOString().slice(0, 10),
    deadline: opt("deadline"),
    salary: opt("salary"),
    source: opt("source"),
    link: linkRaw && /^https?:\/\//i.test(linkRaw) ? linkRaw : undefined,
    notes: opt("notes"),
    updatedAt: opt("updatedAt"),
  };
}

export function parseImportedJobs(text: string): Job[] {
  const parsed: unknown = JSON.parse(text);
  const list = Array.isArray(parsed) ? parsed : (parsed as { jobs?: unknown }).jobs;
  if (!Array.isArray(list)) throw new Error("File must contain a JSON array of jobs.");
  const jobs = list.map(normalizeJob).filter((j): j is Job => j !== null);
  if (jobs.length === 0) throw new Error("No valid jobs found in that file.");
  return jobs.map((j) => ({ ...j, id: crypto.randomUUID() }));
}

/** Split CSV text into rows of cells, honouring quoted commas, escaped
 *  quotes ("") and newlines inside quoted cells. Handles CRLF and a BOM. */
export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else if (ch === '"' && cell === "") {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell); cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

const CSV_HEADER_FIELDS: Record<string, string> = {
  company: "company", role: "role", title: "role", location: "location",
  "work type": "workType", worktype: "workType", status: "status",
  priority: "priority", "applied on": "appliedOn", appliedon: "appliedOn",
  "applied date": "appliedOn", deadline: "deadline", salary: "salary",
  source: "source", link: "link", url: "link", notes: "notes",
};

/** Import jobs from CSV with a header row, e.g. this app's own CSV export.
 *  Rows without a company and role are skipped; unsafe links are dropped
 *  by normalizeJob, and every imported job gets a fresh id. */
export function parseCsvJobs(text: string): Job[] {
  const rows = parseCsvRows(text);
  if (rows.length === 0) throw new Error("That CSV file is empty.");
  const fields = rows[0].map((h) => CSV_HEADER_FIELDS[h.trim().toLowerCase()] ?? "");
  if (!fields.includes("company") || !fields.includes("role")) {
    throw new Error("CSV needs a header row with Company and Role columns.");
  }
  const jobs = rows.slice(1)
    .map((cells) => {
      const raw: Record<string, string> = {};
      fields.forEach((field, i) => { if (field) raw[field] = cells[i] ?? ""; });
      return normalizeJob(raw);
    })
    .filter((j): j is Job => j !== null);
  if (jobs.length === 0) throw new Error("No valid jobs found in that CSV file.");
  return jobs.map((j) => ({ ...j, id: crypto.randomUUID() }));
}

export const SAMPLE_JOBS: Job[] = [
  { id: "sample-1", company: "Example Labs", role: "Junior Frontend Developer", location: "Lahore", workType: "Hybrid", status: "Interview", priority: "High", appliedOn: "2026-12-20", deadline: "2027-01-02", salary: "PKR 90,000 / month", source: "Company careers page", notes: "Sample data. Technical interview scheduled. Prepare a React and TypeScript project walkthrough." },
  { id: "sample-2", company: "Remote Works", role: "QA Engineer (Entry Level)", location: "Remote", workType: "Remote", status: "Applied", priority: "Medium", appliedOn: "2026-12-22", deadline: "2026-12-28", salary: "USD 1,200 / month", source: "Remote job board", notes: "Sample data. Follow up if there is no reply after the deadline." },
  { id: "sample-3", company: "City Software", role: "Full-Stack Developer", location: "Lahore", workType: "Onsite", status: "Saved", priority: "High", appliedOn: "2026-12-24", deadline: "2027-01-05", salary: "PKR 80,000 - 110,000 / month", source: "Referral", notes: "Sample data. Tailor the CV to Next.js and REST API keywords before applying." },
  { id: "sample-4", company: "Nordic Cloud", role: "Junior Software Engineer", location: "Helsinki", workType: "Hybrid", status: "Applied", priority: "High", appliedOn: "2026-12-18", deadline: "2027-01-10", salary: "EUR 3,200 / month", source: "LinkedIn", notes: "Sample data. Relocation support was mentioned in the posting." },
  { id: "sample-5", company: "DataBridge", role: "Frontend Developer", location: "Remote", workType: "Remote", status: "Offer", priority: "Medium", appliedOn: "2026-12-10", salary: "USD 1,500 / month", source: "Company careers page", notes: "Sample data. Review contract terms before accepting." },
  { id: "sample-6", company: "Legacy Systems", role: "Software QA Analyst", location: "Karachi", workType: "Onsite", status: "Rejected", priority: "Low", appliedOn: "2026-12-08", source: "Job portal", notes: "Sample data. Rejection received. Kept for response-rate history." },
];
