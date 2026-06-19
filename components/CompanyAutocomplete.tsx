"use client";

import { useMemo, useState } from "react";
import { companySuggestions } from "@/data/companies";

type Props = {
  selected: string[];
  onChange: (items: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
};

export default function CompanyAutocomplete({ selected, onChange, suggestions: suggestionList = companySuggestions, placeholder = "Start typing a name…" }: Props) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const suggestions = useMemo(
    () => suggestionList.filter(
      (item) => !selected.includes(item) && item.toLowerCase().includes(query.toLowerCase()),
    ),
    [query, selected, suggestionList],
  );

  const add = (item: string) => {
    const trimmed = item.trim();
    if (!trimmed || selected.some((selectedItem) => selectedItem.toLowerCase() === trimmed.toLowerCase())) return;
    onChange([...selected, trimmed]);
    setQuery("");
    setFocused(false);
  };

  return (
    <div className="relative">
      <div className="flex min-h-12 flex-wrap items-center gap-2 rounded-xl border border-stone-300 bg-white px-3 py-2 focus-within:border-moss focus-within:ring-4 focus-within:ring-green-900/5">
        {selected.map((item) => (
          <span key={item} className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-sm text-moss">
            {item}
            <button type="button" aria-label={`Remove ${item}`} className="text-lg leading-none text-moss/60 hover:text-moss" onClick={() => onChange(selected.filter((selectedItem) => selectedItem !== item))}>×</button>
          </span>
        ))}
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add(query);
            }
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 120)}
          placeholder={selected.length ? "Add another…" : placeholder}
          className="min-w-44 flex-1 border-0 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-stone-400"
        />
      </div>
      {focused && suggestions.length > 0 && (
        <div className="absolute z-20 mt-2 max-h-52 w-full overflow-auto rounded-xl border border-stone-200 bg-white p-1.5 shadow-soft">
          {suggestions.map((item) => (
            <button key={item} type="button" onMouseDown={() => add(item)} className="block w-full rounded-lg px-3 py-2.5 text-left text-sm hover:bg-stone-50">{item}</button>
          ))}
        </div>
      )}
    </div>
  );
}
