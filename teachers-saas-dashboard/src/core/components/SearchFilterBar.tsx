"use client";

import { Search, X } from "lucide-react";

type FilterOption = {
  value: string;
  label: string;
};

type SearchFilterBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  filterOptions?: FilterOption[];
  selectedFilter?: string;
  onFilterChange?: (value: string) => void;
  rightSlot?: React.ReactNode;
};

export default function SearchFilterBar({
  value,
  onChange,
  placeholder,
  filterOptions,
  selectedFilter,
  onFilterChange,
  rightSlot,
}: SearchFilterBarProps) {
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="group relative flex-1 sm:max-w-md">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3 transition-colors group-focus-within:text-primary"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-10 w-full rounded-control border border-hairline-strong bg-card pe-9 ps-10 text-sm text-ink shadow-xs transition-colors placeholder:text-ink-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-control p-1 text-ink-3 hover:cursor-pointer hover:bg-raised hover:text-ink"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filterOptions && onFilterChange ? (
          <div className="flex flex-wrap items-center gap-2">
            {filterOptions.map((option) => {
              const active = selectedFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onFilterChange(option.value)}
                  className={`h-9 rounded-control border px-3 text-xs font-medium transition-colors hover:cursor-pointer ${
                    active
                      ? "border-hairline-strong bg-raised text-ink"
                      : "border-hairline bg-card text-ink-2 hover:bg-raised"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        ) : null}
        {rightSlot}
      </div>
    </div>
  );
}
