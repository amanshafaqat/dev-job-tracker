import { SAMPLE_JOBS, type Job } from "./jobs";

const KEY = "dev-job-tracker:jobs:v1";

export function loadJobs(): Job[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return SAMPLE_JOBS;
    const parsed = JSON.parse(raw) as Job[];
    return Array.isArray(parsed) ? parsed : SAMPLE_JOBS;
  } catch {
    return SAMPLE_JOBS;
  }
}

export function saveJobs(jobs: Job[]): void {
  localStorage.setItem(KEY, JSON.stringify(jobs));
}
