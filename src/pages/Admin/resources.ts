import type { Item } from "../../catalog";
export const resources = {
  categories: "Categories",
  companies: "Companies",
  jobposts: "Jobs",
  vacationtypes: "Job types",
  skills: "Skills",
  settings: "Settings",
};
export type Resource = keyof typeof resources;
export const keys = Object.keys(resources) as Resource[];
export const route = (key: Resource) =>
  key === "jobposts"
    ? "jobs"
    : key === "vacationtypes"
      ? "vacation-types"
      : key;

export function jobStatus(job: Item) {
  if (!job.isActive) return "Inactive";
  if (job.lastDate && Date.parse(job.lastDate) < Date.now()) return "Expired";
  return "Open";
}
