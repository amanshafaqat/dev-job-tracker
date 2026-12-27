import { describe, expect, it } from "vitest";
import { filterJobs, groupByStatus, jobStats, SAMPLE_JOBS } from "../src/lib/jobs";

describe("filterJobs", () => {
  it("searches company, role and location", () => {
    const result = filterJobs(SAMPLE_JOBS, { query: "qa", status: "All", workType: "All" });
    expect(result).toHaveLength(1);
    expect(result[0].company).toBe("Remote Works");
  });

  it("filters by status and work type together", () => {
    const result = filterJobs(SAMPLE_JOBS, {
      query: "",
      status: "Saved",
      workType: "Onsite",
    });
    expect(result.map((j) => j.company)).toEqual(["City Software"]);
  });
});

describe("jobStats", () => {
  it("counts the pipeline and response rate", () => {
    const stats = jobStats(SAMPLE_JOBS);
    expect(stats.total).toBe(3);
    expect(stats.applied).toBe(2);
    expect(stats.interviews).toBe(1);
    expect(stats.responseRate).toBe(50);
  });

  it("handles an empty list", () => {
    expect(jobStats([]).responseRate).toBe(0);
  });
});

describe("groupByStatus", () => {
  it("groups every job under its status", () => {
    const groups = groupByStatus(SAMPLE_JOBS);
    expect(groups.Interview).toHaveLength(1);
    expect(groups.Offer).toHaveLength(0);
  });
});
