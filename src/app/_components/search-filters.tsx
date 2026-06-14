"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";

const CATEGORIES = [
  "all",
  "books",
  "electronics",
  "essentials",
  "services",
  "other",
];

export function SearchFilters({ isLoggedIn }: { isLoggedIn: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") ?? "";
  const currentCategory = searchParams.get("category") ?? "all";
  const viewOwn = searchParams.get("view") === "mine";

  const [search, setSearch] = useState(currentSearch);

  useEffect(() => {
    setSearch(currentSearch);
  }, [currentSearch]);

  const updateFilters = (
    newSearch: string,
    newCategory: string,
    showMine = viewOwn,
  ) => {
    const params = new URLSearchParams();
    if (newSearch) params.set("search", newSearch);
    if (newCategory && newCategory !== "all")
      params.set("category", newCategory);
    if (showMine) params.set("view", "mine");

    // 🚀 Fixed the layout jumping issue here using scroll: false
    router.push(`/?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="mx-auto mb-8 flex w-full max-w-4xl flex-col gap-6">
      {/* 🔍 Text Search Input */}
      <div className="w-full">
        <input
          type="text"
          placeholder="Search items or services on campus (e.g. Calculator)..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            updateFilters(e.target.value, currentCategory);
          }}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-lg text-white placeholder-white/40 shadow-inner transition focus:border-[hsl(280,100%,70%)] focus:ring-1 focus:ring-[hsl(280,100%,70%)] focus:outline-none"
        />
      </div>

      <div className="flex flex-col justify-between gap-4 border-b border-white/5 pb-4 sm:flex-row sm:items-center">
        {/* 🏷️ Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = currentCategory === cat;
            return (
              <button
                key={cat}
                disabled={viewOwn} // Disable subcategory filters while viewing custom dashboard
                onClick={() => updateFilters(search, cat)}
                className={`rounded-full border px-5 py-1.5 text-sm font-medium tracking-wide capitalize transition ${
                  viewOwn ? "cursor-not-allowed opacity-40" : ""
                } ${
                  isActive && !viewOwn
                    ? "border-[hsl(280,100%,70%)] bg-[hsl(280,100%,70%)] text-[#15162c]"
                    : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 💼 Private Shop View Switcher */}
        {isLoggedIn && (
          <div className="flex self-start rounded-xl border border-white/10 bg-white/5 p-1 sm:self-auto">
            <button
              onClick={() => updateFilters(search, currentCategory, false)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                !viewOwn
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Public Market
            </button>
            <button
              onClick={() => updateFilters("", "all", true)}
              className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                viewOwn
                  ? "bg-[hsl(280,100%,70%)] text-[#15162c] shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
            >
              My Listings 💼
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
