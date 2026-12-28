import { normalizeJob, SAMPLE_JOBS, type Job } from "./jobs";

const KEY = "dev-job-tracker:jobs:v1";

export function loadJobs(): Job[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return SAMPLE_JOBS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SAMPLE_JOBS;
    // normalize migrates older saved records that lack new fields
    return parsed.map(normalizeJob).filter((j): j is Job => j !== null);
  } catch {
    return SAMPLE_JOBS;
  }
}

export function saveJobs(jobs: Job[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(jobs));
  } catch {
    // storage full or blocked: app keeps working in memory
  }
}
