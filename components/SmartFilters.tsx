"use client";

import CompanyAutocomplete from "@/components/CompanyAutocomplete";
import type { FilterGroup, JobPattern, SearchData, SelectedFilters } from "@/types";

const groupsByPattern: Record<JobPattern, FilterGroup[]> = {
  "product-office": [
    { label: "Company type", options: ["startup", "scaleup", "enterprise", "agency"] },
    { label: "Work setup", options: ["on-site", "hybrid", "remote"] },
    { label: "Keywords", options: ["AI", "SaaS", "design systems", "product strategy", "robotics", "healthcare", "B2B", "accessibility", "AI agents"] },
    { label: "Language", options: ["English-speaking", "French-speaking"] },
  ],
  "leadership-tech": [
    { label: "Company type", options: ["startup", "scaleup", "enterprise"] },
    { label: "Work setup", options: ["on-site", "hybrid", "remote"] },
    { label: "Keywords", options: ["AI", "SaaS", "fundraising", "leadership", "equity", "robotics", "B2B", "marketplace", "enterprise"] },
    { label: "Language", options: ["English-speaking", "French-speaking"] },
  ],
  "hospitality-local": [
    { label: "Place type", options: ["café", "restaurant", "hotel", "bar"] },
    { label: "Working time", options: ["part-time", "full-time", "morning", "evening", "weekend"] },
    { label: "Language", options: ["English-speaking", "French-speaking"] },
    { label: "Experience", options: ["beginner accepted", "experienced"] },
  ],
  "craft-local": [
    { label: "Place type", options: ["bakery", "pâtisserie", "café", "hotel kitchen"] },
    { label: "Working time", options: ["full-time", "morning", "weekend"] },
    { label: "Language", options: ["English-speaking", "French-speaking"] },
    { label: "Experience", options: ["apprentice", "experienced", "artisan"] },
  ],
  general: [
    { label: "Working time", options: ["part-time", "full-time"] },
    { label: "Language", options: ["English-speaking", "French-speaking"] },
  ],
};

type Props = {
  search: SearchData;
  pattern: JobPattern;
  selected: SelectedFilters;
  onChange: (filters: SelectedFilters) => void;
  onBack: () => void;
  onContinue: () => void;
};

export default function SmartFilters({ search, pattern, selected, onChange, onBack, onContinue }: Props) {
  const toggle = (group: string, option: string) => {
    const current = selected[group] ?? [];
    onChange({ ...selected, [group]: current.includes(option) ? current.filter((item) => item !== option) : [...current, option] });
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-moss">Step 2 of 3</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Find similar open roles</h1>
        <p className="mt-3 text-stone-600">Choose what JobRadar should use when searching beyond your selected companies.</p>
        <p className="mt-3 text-sm font-medium text-stone-700">Looking for: {search.jobTitles.join(", ")} · {search.location}</p>
      </div>

      <div className="space-y-6">
        {groupsByPattern[pattern].map((group) => (
          <fieldset key={group.label}>
            <legend className="mb-2.5 text-sm font-medium">{group.label}</legend>
            {group.label === "Keywords" ? (
              <CompanyAutocomplete
                selected={selected.Keywords ?? []}
                onChange={(keywords) => onChange({ ...selected, Keywords: keywords })}
                suggestions={group.options}
                placeholder="Start typing a keyword…"
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {group.options.map((option) => {
                  const active = selected[group.label]?.includes(option);
                  return <button key={option} type="button" aria-pressed={active} onClick={() => toggle(group.label, option)} className={`rounded-full border px-4 py-2 text-sm transition ${active ? "border-moss bg-moss text-white" : "border-stone-300 bg-white text-stone-700 hover:border-moss/60"}`}>{option}</button>;
                })}
              </div>
            )}
          </fieldset>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-stone-200 pt-6">
        <button type="button" onClick={onBack} className="rounded-xl px-5 py-3 text-sm font-medium text-stone-600 hover:bg-stone-100">Back</button>
        <button type="button" onClick={onContinue} className="rounded-xl bg-ink px-6 py-3 text-sm font-medium text-white transition hover:bg-moss">Continue <span aria-hidden="true">→</span></button>
      </div>
    </div>
  );
}
