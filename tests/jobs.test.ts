import { describe, expect, it } from "vitest";
import {
  deadlineState, filterJobs, groupByStatus, jobStats, jobsToCsv,
  normalizeJob, parseCsvJobs, parseImportedJobs, SAMPLE_JOBS, sortJobs,
} from "../src/lib/jobs";

const all = { query: "", status: "All", workType: "All", company: "All" } as const;

describe("filterJobs", () => {
  it("searches company, role, location and notes", () => {
    expect(filterJobs(SAMPLE_JOBS, { ...all, query: "qa" }).map((j) => j.company))
      .toContain("Remote Works");
    expect(filterJobs(SAMPLE_JOBS, { ...all, query: "relocation" })).toHaveLength(1);
  });

  it("filters by status, work type and company together", () => {
    const result = filterJobs(SAMPLE_JOBS, {
      query: "", status: "Saved", workType: "Onsite", company: "City Software",
    });
    expect(result.map((j) => j.company)).toEqual(["City Software"]);
    expect(filterJobs(SAMPLE_JOBS, { ...all, company: "Nordic Cloud" })).toHaveLength(1);
  });
});

describe("sortJobs", () => {
  it("sorts by deadline soonest, jobs without deadline last", () => {
    const sorted = sortJobs(SAMPLE_JOBS, "deadline");
    expect(sorted[0].deadline).toBe("2026-12-28");
    expect(sorted[sorted.length - 1].deadline).toBeUndefined();
  });

  it("sorts by company and by salary", () => {
    expect(sortJobs(SAMPLE_JOBS, "company")[0].company).toBe("City Software");
    expect(sortJobs(SAMPLE_JOBS, "salary-desc")[0].salary).toContain("90,000");
  });
});

describe("deadlineState", () => {
  const today = new Date(2026, 11, 29);
  it("flags overdue and due-soon active jobs", () => {
    const overdue = SAMPLE_JOBS.find((j) => j.id === "sample-2")!;
    const soon = SAMPLE_JOBS.find((j) => j.id === "sample-1")!;
    expect(deadlineState(overdue, today)).toBe("overdue");
    expect(deadlineState(soon, today)).toBe("due-soon");
  });

  it("closed jobs are never overdue", () => {
    const offer = { ...SAMPLE_JOBS[4], deadline: "2026-01-01" };
    expect(deadlineState(offer, today)).toBe("closed");
    expect(deadlineState(SAMPLE_JOBS[5], today)).toBe("none");
  });
});

describe("jobStats", () => {
  it("counts pipeline, rates and deadline alerts", () => {
    const stats = jobStats(SAMPLE_JOBS, new Date(2026, 11, 29));
    expect(stats.total).toBe(6);
    expect(stats.applied).toBe(5);
    expect(stats.interviews).toBe(1);
    expect(stats.offers).toBe(1);
    expect(stats.responseRate).toBe(40);
    expect(stats.overdue).toBe(1);
    expect(stats.dueSoon).toBe(2); // 2027-01-02 and 2027-01-05 are both within 7 days
  });

  it("handles an empty list", () => {
    expect(jobStats([]).responseRate).toBe(0);
    expect(jobStats([]).total).toBe(0);
  });
});

describe("groupByStatus", () => {
  it("groups every job under its status", () => {
    const groups = groupByStatus(SAMPLE_JOBS);
    expect(groups.Interview).toHaveLength(1);
    expect(groups.Offer).toHaveLength(1);
    expect(Object.values(groups).flat()).toHaveLength(SAMPLE_JOBS.length);
  });
});

describe("export and import", () => {
  it("exports CSV with quoted, escaped cells", () => {
    const csv = jobsToCsv([{ ...SAMPLE_JOBS[0], company: 'A "quoted", Co' }]);
    expect(csv.split("\n")[0]).toContain('"Company"');
    expect(csv).toContain('"A ""quoted"", Co"');
  });

  it("imports valid JSON and rejects junk", () => {
    const imported = parseImportedJobs(JSON.stringify([SAMPLE_JOBS[0]]));
    expect(imported).toHaveLength(1);
    expect(imported[0].id).not.toBe(SAMPLE_JOBS[0].id);
    expect(() => parseImportedJobs('{"nope":1}')).toThrow();
    expect(() => parseImportedJobs('[{"company":""}]')).toThrow();
  });

  it("normalizeJob migrates old records and drops unsafe links", () => {
    const job = normalizeJob({
      id: "old-1", company: "Old Co", role: "Developer", location: "Lahore",
      workType: "Onsite", status: "Applied", appliedOn: "2026-12-01",
      link: "javascript:alert(1)",
    });
    expect(job?.priority).toBe("Medium");
    expect(job?.link).toBeUndefined();
    expect(normalizeJob({ company: "", role: "" })).toBeNull();
  });
});

describe("CSV import", () => {
  it("round-trips the app's own CSV export, including quoted commas and newlines", () => {
    const original = { ...SAMPLE_JOBS[0], company: 'A "quoted", Co', notes: "Line one\nLine two, with comma" };
    const imported = parseCsvJobs(jobsToCsv([original]));
    expect(imported).toHaveLength(1);
    expect(imported[0].company).toBe('A "quoted", Co');
    expect(imported[0].notes).toBe("Line one\nLine two, with comma");
    expect(imported[0].status).toBe(original.status);
    expect(imported[0].id).not.toBe(original.id);
  });

  it("accepts header aliases, skips invalid rows and drops unsafe links", () => {
    const csv = [
      "Company,Title,URL,Status",
      "Acme,Frontend Developer,javascript:alert(1),Applied",
      ",Missing company,https://example.com,Applied",
      "Beta,QA Engineer,https://example.com/jobs/1,Interview",
    ].join("\r\n");
    const imported = parseCsvJobs(csv);
    expect(imported.map((j) => j.company)).toEqual(["Acme", "Beta"]);
    expect(imported[0].link).toBeUndefined();
    expect(imported[1].link).toBe("https://example.com/jobs/1");
  });

  it("rejects empty files and CSV without Company and Role headers", () => {
    expect(() => parseCsvJobs("")).toThrow();
    expect(() => parseCsvJobs("Name,City\nAcme,Lahore")).toThrow(/Company and Role/);
    expect(() => parseCsvJobs("Company,Role\n,")).toThrow();
  });
});
