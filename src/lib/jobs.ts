export const STATUSES = ["Saved", "Applied", "Interview", "Offer", "Rejected"] as const;
export type Status = (typeof STATUSES)[number];
export type WorkType = "Remote" | "Onsite" | "Hybrid";

export interface Job {
  id: string;
  company: string;
  role: string;
  location: string;
  workType: WorkType;
  status: Status;
  appliedOn: string; // yyyy-mm-dd
  link?: string;
  notes?: string;
}

export interface JobFilters {
  query: string;
  status: Status | "All";
  workType: WorkType | "All";
}

export function filterJobs(jobs: Job[], filters: JobFilters): Job[] {
  const q = filters.query.trim().toLowerCase();
  return jobs.filter((job) => {
    if (filters.status !== "All" && job.status !== filters.status) return false;
    if (filters.workType !== "All" && job.workType !== filters.workType) return false;
    if (!q) return true;
    return [job.company, job.role, job.location].some((field) =>
      field.toLowerCase().includes(q),
    );
  });
}

export interface JobStats {
  total: number;
  applied: number;
  interviews: number;
  offers: number;
  responseRate: number; // percent of applied jobs that reached interview or offer
}

export function jobStats(jobs: Job[]): JobStats {
  const applied = jobs.filter((j) => j.status !== "Saved").length;
  const interviews = jobs.filter((j) => j.status === "Interview").length;
  const offers = jobs.filter((j) => j.status === "Offer").length;
  const responded = interviews + offers;
  return {
    total: jobs.length,
    applied,
    interviews,
    offers,
    responseRate: applied === 0 ? 0 : Math.round((responded / applied) * 100),
  };
}

export function groupByStatus(jobs: Job[]): Record<Status, Job[]> {
  const groups = Object.fromEntries(STATUSES.map((s) => [s, [] as Job[]])) as Record<
    Status,
    Job[]
  >;
  for (const job of jobs) groups[job.status].push(job);
  return groups;
}

export const SAMPLE_JOBS: Job[] = [
  {
    id: "sample-1",
    company: "Example Labs",
    role: "Junior Frontend Developer",
    location: "Lahore",
    workType: "Hybrid",
    status: "Interview",
    appliedOn: "2026-12-20",
    notes: "Sample data. Delete me and add your real applications.",
  },
  {
    id: "sample-2",
    company: "Remote Works",
    role: "QA Engineer (Entry Level)",
    location: "Remote",
    workType: "Remote",
    status: "Applied",
    appliedOn: "2026-12-22",
  },
  {
    id: "sample-3",
    company: "City Software",
    role: "Full-Stack Developer Intern",
    location: "Lahore",
    workType: "Onsite",
    status: "Saved",
    appliedOn: "2026-12-24",
  },
];
