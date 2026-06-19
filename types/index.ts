export type JobPattern =
  | "leadership-tech"
  | "product-office"
  | "hospitality-local"
  | "craft-local"
  | "general";

export type SearchData = {
  jobTitles: string[];
  location: string;
  knownPlaces: string[];
};

export type SelectedFilters = Record<string, string[]>;

export type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  pattern: JobPattern;
  companyType?: string;
  workSetup?: string;
  placeType?: string;
  workingTime?: string[];
  keywords: string[];
  language: string[];
  experience?: string[];
  checkBeforeApplying: string;
};

export type RankedJob = Job & {
  reasons: string[];
};

export type SavedJobStatus = "saved" | "not_for_me" | "applied";

export type FilterGroup = {
  label: string;
  options: string[];
};
