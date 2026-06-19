"use client";

import type { FormEvent } from "react";
import CompanyAutocomplete from "./CompanyAutocomplete";
import type { SearchData } from "@/types";

type Props = {
  value: SearchData;
  onChange: (value: SearchData) => void;
  onTrackOnly: () => void;
  onFindSimilar: () => void;
};

const roleSuggestions = [
  "UX Designer",
  "Product Designer",
  "Product Manager",
  "Senior Product Designer",
  "Design Lead",
  "CTO",
  "Head of Product",
  "Waitress",
  "Barista",
  "Baker",
];

export default function SearchSetup({ value, onChange, onTrackOnly, onFindSimilar }: Props) {
  const submit = (event: FormEvent, action: "track" | "similar") => {
    event.preventDefault();
    if (action === "track") onTrackOnly();
    else onFindSimilar();
  };

  return (
    <div className="space-y-7">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-moss">Step 1 of 3</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Set up your radar</h1>
        <p className="mt-3 max-w-xl text-stone-600">Choose the roles and companies you care about. JobRadar will track those places first, then optionally search for similar open roles.</p>
      </div>

      <div className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium">Job titles you want</label>
          <CompanyAutocomplete selected={value.jobTitles} onChange={(jobTitles) => onChange({ ...value, jobTitles })} suggestions={roleSuggestions} placeholder="Start typing a role…" />
        </div>
        <label className="block text-sm font-medium">
          Location
          <input required value={value.location} onChange={(e) => onChange({ ...value, location: e.target.value })} placeholder="Paris" className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3.5 font-normal outline-none transition focus:border-moss focus:ring-4 focus:ring-green-900/5" />
        </label>
        <div>
          <label className="mb-2 block text-sm font-medium">Companies or places you want to track</label>
          <CompanyAutocomplete selected={value.knownPlaces} onChange={(knownPlaces) => onChange({ ...value, knownPlaces })} />
        </div>
      </div>

      <div className="rounded-2xl bg-stone-50 p-4">
        <p className="text-sm font-medium">Also find similar open roles outside your selected companies?</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <form onSubmit={(event) => submit(event, "similar")}>
            <button type="submit" disabled={!value.jobTitles.length || !value.location} className="w-full rounded-xl bg-ink px-5 py-3 text-sm font-medium text-white transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">Yes, show similar roles too</button>
          </form>
          <form onSubmit={(event) => submit(event, "track")}>
            <button type="submit" disabled={!value.jobTitles.length || !value.location} className="w-full rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-medium transition hover:border-moss disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">No, only track selected companies</button>
          </form>
        </div>
      </div>
    </div>
  );
}
