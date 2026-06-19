import { jobs } from "@/data/jobs";
import type { Job, JobPattern, RankedJob, SearchData, SelectedFilters } from "@/types";

const normal = (value: string) => value.trim().toLocaleLowerCase();

function roleMatches(job: Job, selectedTitles: string[], selectedPattern: JobPattern): boolean {
  if (!selectedTitles.length) return true;
  const title = normal(job.title);
  const titleMatch = selectedTitles.some((selected) => {
    const role = normal(selected);
    return title.includes(role) || role.includes(title);
  });
  return titleMatch || (selectedPattern !== "general" && job.pattern === selectedPattern);
}

const strictTitleMatches: Record<string, string[]> = {
  "ux designer": ["ux designer", "ui/ux designer", "product designer", "senior product designer"],
  "product designer": ["product designer", "senior product designer", "ux designer", "ui/ux designer"],
  "product manager": ["product manager", "senior product manager", "pm"],
  cto: ["cto", "chief technology officer"],
  "head of product": ["head of product", "product lead", "product director"],
  waitress: ["waitress", "waiter", "server"],
  barista: ["barista"],
  baker: ["baker", "baker assistant", "bakery assistant", "pâtisserie apprentice"],
};

function strictSelectedCompanyTitleMatches(jobTitle: string, selectedTitles: string[]): boolean {
  if (!selectedTitles.length) return true;
  const title = normal(jobTitle);
  return selectedTitles.some((selected) => {
    const allowedTitles = strictTitleMatches[normal(selected)] ?? [normal(selected)];
    return allowedTitles.some((allowed) => title === allowed);
  });
}

function valuesFor(job: Job, group: string): string[] {
  const valueByGroup: Record<string, string | string[] | undefined> = {
    "Company type": job.companyType,
    "Work setup": job.workSetup,
    "Place type": job.placeType,
    "Working time": job.workingTime,
    Keywords: job.keywords,
    Language: job.language,
    Experience: job.experience,
  };
  const value = valueByGroup[group];
  return value ? (Array.isArray(value) ? value : [value]) : [];
}

export function filterJobs(
  search: SearchData,
  pattern: JobPattern,
  filters: SelectedFilters,
  skipped: boolean,
): RankedJob[] {
  const known = search.knownPlaces.map(normal);
  const activeFilters = Object.entries(filters).filter(([, values]) => values.length > 0);

  return jobs
    .map((job) => {
      const knownMatch = known.includes(normal(job.company));
      const locationMatch = normal(job.location).includes(normal(search.location));
      const titleMatch = roleMatches(job, search.jobTitles, pattern);
      const patternMatch = pattern === "general" || job.pattern === pattern;
      let score = (knownMatch ? 100 : 0) + (titleMatch ? 35 : 0) + (patternMatch ? 20 : 0) + (locationMatch ? 15 : 0);
      const matchedFilters: Array<{ group: string; option: string }> = [];

      for (const [group, selected] of activeFilters) {
        const available = valuesFor(job, group).map(normal);
        const match = selected.find((option) => available.includes(normal(option)));
        if (match) {
          score += 8;
          matchedFilters.push({ group, option: match });
        }
      }

      const reasons = [
        "Matches your job search",
        locationMatch ? `Located in ${search.location}` : `Available near ${job.location}`,
      ];
      if (knownMatch) reasons.push(`${job.company} is a company/place you added`);

      if (!skipped) {
        const labels: Record<string, string> = {
          Keywords: "keyword", "Work setup": "work setup", "Place type": "place type", Language: "language",
        };
        matchedFilters
          .filter(({ group }) => labels[group])
          .slice(0, 2)
          .forEach(({ group, option }) => reasons.push(`${option} ${labels[group]} match`));
      }

      return { ...job, score, reasons };
    })
    .filter((job) => roleMatches(job, search.jobTitles, pattern) && normal(job.location).includes(normal(search.location)))
    .sort((a, b) => b.score - a.score || a.id - b.id)
    .map(({ score: _score, ...job }) => job);
}

export function filterSelectedCompanyJobs(
  search: SearchData,
  _pattern: JobPattern,
  _filters: SelectedFilters,
  _skipped: boolean,
): RankedJob[] {
  const selectedCompanies = search.knownPlaces.map(normal);
  if (!selectedCompanies.length) return [];
  return jobs
    .filter((job) => selectedCompanies.includes(normal(job.company)))
    .filter((job) => normal(job.location).includes(normal(search.location)))
    .filter((job) => strictSelectedCompanyTitleMatches(job.title, search.jobTitles))
    .map((job) => ({
      ...job,
      reasons: [
        "Matches your job search",
        `Located in ${search.location}`,
        `${job.company} is a company/place you added`,
      ],
    }));
}

export function filterSimilarJobs(
  search: SearchData,
  pattern: JobPattern,
  filters: SelectedFilters,
  skipped: boolean,
): RankedJob[] {
  const selectedCompanies = search.knownPlaces.map(normal);
  return filterJobs(search, pattern, filters, skipped)
    .filter((job) => !selectedCompanies.includes(normal(job.company)))
    .slice(0, 6);
}
