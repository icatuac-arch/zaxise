"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Briefcase, MapPin, Clock, ExternalLink, Calendar, DollarSign, X, Filter, Sparkles, ArrowUpDown } from "lucide-react";
import { companyToSlug } from "@/lib/internships";

type SortMode = "deadline" | "newest" | "highest_pay" | "lowest_pay";

function parsePay(payString: string | null): { low: number; high: number } | null {
  if (!payString || !payString.trim()) return null;
  // Match dollar amounts like $34, $43.50, etc.
  const matches = payString.match(/\$[\d,]+(?:\.\d+)?/g);
  if (!matches || matches.length === 0) {
    // Check for bare numbers
    const nums = payString.match(/[\d,]+(?:\.\d+)?/g);
    if (!nums || nums.length === 0) return null;
    const parsed = nums.map((n) => parseFloat(n.replace(/,/g, ""))).filter((n) => !isNaN(n) && n > 0);
    if (parsed.length === 0) return null;
    return { low: Math.min(...parsed), high: Math.max(...parsed) };
  }
  const parsed = matches.map((m) => parseFloat(m.replace(/[$,]/g, ""))).filter((n) => !isNaN(n) && n > 0);
  if (parsed.length === 0) return null;
  return { low: Math.min(...parsed), high: Math.max(...parsed) };
}

interface Posting {
  id: string;
  title: string;
  company: string;
  vertical: string;
  location: string;
  work_mode: string;
  term: string;
  apply_url: string;
  source: string;
  application_deadline: string | null;
  posted_date: string | null;
  description: string;
  requirements: string;
  pay: string | null;
  first_seen_at: string;
  last_verified_at: string;
}

const WORK_MODES: Record<string, string> = {
  onsite: "On-site",
  hybrid: "Hybrid",
  remote: "Remote",
};

const WORK_MODE_COLORS: Record<string, string> = {
  onsite: "bg-blue-50 text-blue-700",
  hybrid: "bg-purple-50 text-purple-700",
  remote: "bg-green-50 text-green-700",
};

function formatDate(d: string | null): string {
  if (!d) return "";
  return new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function daysUntil(d: string | null): number | null {
  if (!d) return null;
  const diff = (new Date(d + "T23:59:59").getTime() - Date.now()) / 86400000;
  return Math.ceil(diff);
}

function daysSince(d: string): number {
  const diff = (Date.now() - new Date(d + "T00:00:00").getTime()) / 86400000;
  return Math.floor(diff);
}

function isNewThisWeek(firstSeenAt: string): boolean {
  return daysSince(firstSeenAt) <= 7;
}

function DeadlineBadge({ deadline }: { deadline: string | null }) {
  const days = daysUntil(deadline);
  if (days === null || days < 0) return null;

  if (days === 0) {
    return (
      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white bg-red-600">
        Closes today
      </span>
    );
  }
  if (days <= 7) {
    return (
      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
        style={{ background: days <= 3 ? "#dc2626" : "#d97706" }}>
        Closes in {days} day{days !== 1 ? "s" : ""}
      </span>
    );
  }
  if (days <= 30) {
    return (
      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold bg-gray-100 text-gray-600">
        Closes {formatDate(deadline)}
      </span>
    );
  }
  return null;
}

function NewBadge() {
  return (
    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white" style={{ background: "#16a34a" }}>
      NEW
    </span>
  );
}

export default function InternshipsBoard({ postings, feedDate }: { postings: Posting[]; feedDate: string }) {
  const [search, setSearch] = useState("");
  const [vertical, setVertical] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [location, setLocation] = useState("");
  const [paidOnly, setPaidOnly] = useState(false);
  const [newThisWeekOnly, setNewThisWeekOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("deadline");

  // Sort postings based on selected sort mode
  const sortedPostings = useMemo(() => [...postings].sort((a, b) => {
    if (sortMode === "deadline") {
      const dA = a.application_deadline;
      const dB = b.application_deadline;
      if (dA && dB) {
        const cmp = dA.localeCompare(dB);
        if (cmp !== 0) return cmp;
      } else if (dA && !dB) return -1;
      else if (!dA && dB) return 1;
      return b.first_seen_at.localeCompare(a.first_seen_at);
    }
    if (sortMode === "newest") {
      return b.first_seen_at.localeCompare(a.first_seen_at);
    }
    if (sortMode === "highest_pay") {
      const pA = parsePay(a.pay);
      const pB = parsePay(b.pay);
      if (pA && pB) return pB.high - pA.high;
      if (pA && !pB) return -1;
      if (!pA && pB) return 1;
      return b.first_seen_at.localeCompare(a.first_seen_at);
    }
    if (sortMode === "lowest_pay") {
      const pA = parsePay(a.pay);
      const pB = parsePay(b.pay);
      if (pA && pB) return pA.low - pB.low;
      if (pA && !pB) return -1;
      if (!pA && pB) return 1;
      return b.first_seen_at.localeCompare(a.first_seen_at);
    }
    return 0;
  }), [postings, sortMode]);

  // Derive unique verticals from data with counts
  const verticalOptions = useMemo(() => {
    const counts: Record<string, number> = {};
    const labels: Record<string, string> = {};
    for (const p of postings) {
      if (!p.vertical) continue;
      counts[p.vertical] = (counts[p.vertical] || 0) + 1;
      if (!labels[p.vertical]) {
        // Convert slug to readable label
        labels[p.vertical] = p.vertical
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
      }
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([value, count]) => ({ value, label: labels[value], count }));
  }, [postings]);

  // Derive unique locations from data
  const locationOptions = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of postings) {
      if (!p.location) continue;
      counts[p.location] = (counts[p.location] || 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([value, count]) => ({ value, count }));
  }, [postings]);

  // Derive unique work modes from data with counts
  const workModeOptions = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of postings) {
      if (!p.work_mode) continue;
      counts[p.work_mode] = (counts[p.work_mode] || 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([value, count]) => ({ value, label: WORK_MODES[value] || value, count }));
  }, [postings]);

  // Closing Soon — postings with deadline within 7 days
  const closingSoon = sortedPostings.filter((p) => {
    const days = daysUntil(p.application_deadline);
    return days !== null && days >= 0 && days <= 7;
  });

  // New This Week — postings with first_seen_at within last 7 days, newest first
  const newThisWeek = useMemo(() =>
    [...postings]
      .filter((p) => isNewThisWeek(p.first_seen_at))
      .sort((a, b) => b.first_seen_at.localeCompare(a.first_seen_at)),
    [postings]
  );

  // New Today strip
  const newToday = sortedPostings
    .filter((p) => p.first_seen_at === feedDate)
    .slice(0, 10);

  let stripPostings = newToday;
  let stripTitle = "New Today";
  if (newToday.length === 0) {
    const dates = [...new Set(sortedPostings.map((p) => p.first_seen_at))].sort().reverse();
    if (dates[0]) {
      stripPostings = sortedPostings.filter((p) => p.first_seen_at === dates[0]).slice(0, 10);
      stripTitle = "Latest Additions";
    }
  }

  // Active filter count
  const activeFilterCount = [
    search.trim() ? 1 : 0,
    vertical ? 1 : 0,
    workMode ? 1 : 0,
    location ? 1 : 0,
    paidOnly ? 1 : 0,
    newThisWeekOnly ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  // Filter
  let filtered = sortedPostings;
  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter((p) =>
      p.title.toLowerCase().includes(q) ||
      p.company.toLowerCase().includes(q) ||
      p.vertical.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.requirements.toLowerCase().includes(q) ||
      (p.pay && p.pay.toLowerCase().includes(q))
    );
  }
  if (vertical) filtered = filtered.filter((p) => p.vertical === vertical);
  if (workMode) filtered = filtered.filter((p) => p.work_mode === workMode);
  if (location) filtered = filtered.filter((p) => p.location === location);
  if (paidOnly) filtered = filtered.filter((p) => p.pay !== null && p.pay.trim() !== "");
  if (newThisWeekOnly) filtered = filtered.filter((p) => isNewThisWeek(p.first_seen_at));

  function clearAllFilters() {
    setSearch("");
    setVertical("");
    setWorkMode("");
    setLocation("");
    setPaidOnly(false);
    setNewThisWeekOnly(false);
    setSortMode("deadline");
  }

  // Keyword search result count for display
  const isSearching = search.trim().length > 0;

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "#F3E6ED" }}>
            <Briefcase className="h-5 w-5" style={{ color: "#801C45" }} />
          </div>
          <h1 className="text-3xl font-extrabold" style={{ color: "#29232B" }}>Internships</h1>
        </div>
        <p style={{ color: "#71646C" }}>{postings.length} verified positions · Updated daily</p>
      </div>

      {/* Keyword Search Box — prominent, above all sections */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: "#801C45" }} />
          <input
            type="text"
            placeholder={`Search ${postings.length} internships...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border-2 py-3.5 pl-12 pr-12 text-base outline-none bg-white shadow-sm transition-all focus:shadow-md"
            style={{ borderColor: search.trim() ? "#801C45" : "#E9DFE4" }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 transition-colors hover:bg-gray-100"
              style={{ color: "#71646C" }}
              aria-label="Clear search"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        {isSearching && (
          <p className="mt-2 text-sm font-semibold" style={{ color: "#801C45" }}>
            {filtered.length} result{filtered.length !== 1 ? "s" : ""} for &lsquo;{search.trim()}&rsquo;
          </p>
        )}
      </div>

      {/* New Today strip */}
      {stripPostings.length > 0 && (
        <div className="mb-6 rounded-2xl border p-5" style={{ borderColor: "#E9DFE4", background: "linear-gradient(135deg, #FFF5F8, #fff, #FFF5F8)" }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: "#801C45" }}>
              ✦ {stripTitle}
            </span>
            <span className="text-xs" style={{ color: "#71646C" }}>{stripPostings.length} posting{stripPostings.length !== 1 ? "s" : ""}</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {stripPostings.map((p) => (
              <a
                key={p.id}
                href={p.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 w-[220px] rounded-xl border bg-white p-3 hover:shadow-md transition-all"
                style={{ borderColor: "#E9DFE4" }}
              >
                <Link
                  href={`/internships/company/${companyToSlug(p.company)}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs font-bold hover:underline block"
                  style={{ color: "#801C45" }}
                >
                  {p.company}
                </Link>
                <p className="text-sm font-semibold leading-snug line-clamp-2 mt-1" style={{ color: "#29232B" }}>{p.title}</p>
                <div className="flex items-center gap-2 mt-2 text-[10px]" style={{ color: "#71646C" }}>
                  <span>{p.location || p.work_mode}</span>
                  {p.application_deadline && (
                    <span>· Due {formatDate(p.application_deadline)}</span>
                  )}
                </div>
                {p.pay && p.pay.trim() ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 mt-1.5 text-[9px] font-bold" style={{ background: "#F0FDF4", color: "#16a34a", border: "1px solid #bbf7d0" }}>
                    <DollarSign className="h-2 w-2" />{p.pay}
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full px-1.5 py-0.5 mt-1.5 text-[9px] font-semibold" style={{ background: "#F3F4F6", color: "#9CA3AF" }}>
                    Unpaid
                  </span>
                )}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Closing Soon section */}
      {closingSoon.length > 0 && (
        <div className="mb-6 rounded-2xl border-2 p-5" style={{ borderColor: "#d97706", background: "linear-gradient(135deg, #FFFBEB, #FFF, #FFFBEB)" }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: "#d97706" }}>
              ⏰ Closing Soon ({closingSoon.length})
            </span>
          </div>
          <div className="space-y-2">
            {closingSoon.map((p) => {
              const days = daysUntil(p.application_deadline);
              return (
                <a
                  key={`closing-${p.id}`}
                  href={p.apply_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-xl border bg-white p-3 transition-all hover:shadow-md"
                  style={{ borderColor: days !== null && days <= 3 ? "#fca5a5" : "#E9DFE4" }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/internships/company/${companyToSlug(p.company)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-sm font-bold hover:underline"
                        style={{ color: "#801C45" }}
                      >
                        {p.company}
                      </Link>
                      <DeadlineBadge deadline={p.application_deadline} />
                      {isNewThisWeek(p.first_seen_at) && <NewBadge />}
                      {p.pay && p.pay.trim() ? (
                        <span className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "#F0FDF4", color: "#16a34a", border: "1px solid #bbf7d0" }}>
                          <DollarSign className="h-2.5 w-2.5" />{p.pay}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: "#F3F4F6", color: "#9CA3AF" }}>
                          Unpaid
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold leading-snug mt-0.5" style={{ color: "#29232B" }}>{p.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: "#71646C" }}>
                      {p.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.location}</span>}
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />Apply by {formatDate(p.application_deadline)}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-white" style={{ background: "#801C45" }}>
                    Apply <ExternalLink className="h-3 w-3" />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* New This Week section */}
      {newThisWeek.length > 0 && (
        <div className="mb-6 rounded-2xl border-2 p-5" style={{ borderColor: "#16a34a", background: "linear-gradient(135deg, #F0FDF4, #FFF, #F0FDF4)" }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: "#16a34a" }}>
              <Sparkles className="h-3 w-3" /> New This Week ({newThisWeek.length})
            </span>
            <span className="text-xs" style={{ color: "#71646C" }}>{newThisWeek.length} new this week</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {newThisWeek.slice(0, 15).map((p) => (
              <a
                key={`new-${p.id}`}
                href={p.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 w-[240px] rounded-xl border bg-white p-3 hover:shadow-md transition-all"
                style={{ borderColor: "#bbf7d0" }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Link
                    href={`/internships/company/${companyToSlug(p.company)}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs font-bold hover:underline"
                    style={{ color: "#801C45" }}
                  >
                    {p.company}
                  </Link>
                  <NewBadge />
                </div>
                <p className="text-sm font-semibold leading-snug line-clamp-2" style={{ color: "#29232B" }}>{p.title}</p>
                <div className="flex items-center gap-2 mt-2 text-[10px]" style={{ color: "#71646C" }}>
                  <span>{p.location || (WORK_MODES[p.work_mode] || p.work_mode)}</span>
                  {p.pay && <span className="font-semibold" style={{ color: "#16a34a" }}>· {p.pay}</span>}
                </div>
                {p.application_deadline && (
                  <div className="mt-1 text-[10px]" style={{ color: "#71646C" }}>
                    Due {formatDate(p.application_deadline)}
                  </div>
                )}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 rounded-2xl border p-5" style={{ borderColor: "#E9DFE4", background: "#FAF8F9" }}>
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-4 w-4" style={{ color: "#801C45" }} />
          <span className="text-sm font-bold" style={{ color: "#29232B" }}>Filters</span>
          {activeFilterCount > 0 && (
            <>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-white" style={{ background: "#801C45" }}>
                {activeFilterCount} active
              </span>
              <button
                onClick={clearAllFilters}
                className="ml-auto flex items-center gap-1 text-xs font-semibold rounded-lg px-3 py-1.5 transition-colors hover:bg-red-50"
                style={{ color: "#dc2626" }}
              >
                <X className="h-3 w-3" />
                Clear all filters
              </button>
            </>
          )}
        </div>

        {/* Filter row 1: Vertical chips */}
        <div className="mb-3">
          <p className="text-xs font-semibold mb-2" style={{ color: "#71646C" }}>Vertical</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setVertical("")}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                vertical === ""
                  ? "text-white border-transparent"
                  : "bg-white border-gray-200 hover:border-gray-300"
              }`}
              style={vertical === "" ? { background: "#801C45", color: "#fff" } : { color: "#29232B" }}
            >
              All ({postings.length})
            </button>
            {verticalOptions.map((v) => (
              <button
                key={v.value}
                onClick={() => setVertical(vertical === v.value ? "" : v.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  vertical === v.value
                    ? "text-white border-transparent"
                    : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                style={vertical === v.value ? { background: "#801C45", color: "#fff" } : { color: "#29232B" }}
              >
                {v.label} ({v.count})
              </button>
            ))}
          </div>
        </div>

        {/* Filter row 2: Work mode chips */}
        <div className="mb-3">
          <p className="text-xs font-semibold mb-2" style={{ color: "#71646C" }}>Work Mode</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setWorkMode("")}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                workMode === ""
                  ? "text-white border-transparent"
                  : "bg-white border-gray-200 hover:border-gray-300"
              }`}
              style={workMode === "" ? { background: "#801C45", color: "#fff" } : { color: "#29232B" }}
            >
              All
            </button>
            {workModeOptions.map((wm) => (
              <button
                key={wm.value}
                onClick={() => setWorkMode(workMode === wm.value ? "" : wm.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  workMode === wm.value
                    ? "text-white border-transparent"
                    : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                style={workMode === wm.value ? { background: "#801C45", color: "#fff" } : { color: "#29232B" }}
              >
                {wm.label} ({wm.count})
              </button>
            ))}
          </div>
        </div>

        {/* Filter row 3: Location dropdown + Paid only + New This Week */}
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <p className="text-xs font-semibold mb-2" style={{ color: "#71646C" }}>Location</p>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-xl border px-3 py-2 text-sm bg-white min-w-[180px]"
              style={{ borderColor: "#E9DFE4" }}
            >
              <option value="">All Locations</option>
              {locationOptions.map((loc) => (
                <option key={loc.value} value={loc.value}>
                  {loc.value} ({loc.count})
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-semibold mb-2" style={{ color: "#71646C" }}>Options</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPaidOnly(!paidOnly)}
                className={`rounded-full px-3 py-2 text-xs font-semibold border transition-colors ${
                  paidOnly
                    ? "text-white border-transparent"
                    : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                style={paidOnly ? { background: "#16a34a", color: "#fff" } : { color: "#29232B" }}
              >
                <DollarSign className="h-3 w-3 inline -mt-0.5 mr-0.5" />
                Paid Only
              </button>
              <button
                onClick={() => setNewThisWeekOnly(!newThisWeekOnly)}
                className={`rounded-full px-3 py-2 text-xs font-semibold border transition-colors ${
                  newThisWeekOnly
                    ? "text-white border-transparent"
                    : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                style={newThisWeekOnly ? { background: "#16a34a", color: "#fff" } : { color: "#29232B" }}
              >
                <Sparkles className="h-3 w-3 inline -mt-0.5 mr-0.5" />
                New This Week
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results summary + Sort controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold" style={{ color: "#71646C" }}>
            {activeFilterCount > 0
              ? `Showing ${filtered.length} of ${postings.length} internships`
              : `${postings.length} internships`
            }
          </p>
          {newThisWeek.length > 0 && activeFilterCount === 0 && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: "#F0FDF4", color: "#16a34a" }}>
              {newThisWeek.length} new this week
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <ArrowUpDown className="h-3.5 w-3.5" style={{ color: "#71646C" }} />
          {(
            [
              { value: "deadline", label: "Deadline first" },
              { value: "newest", label: "Newest first" },
              { value: "highest_pay", label: "Highest pay" },
              { value: "lowest_pay", label: "Lowest pay" },
            ] as { value: SortMode; label: string }[]
          ).map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSortMode(opt.value)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                sortMode === opt.value
                  ? "text-white border-transparent"
                  : "bg-white border-gray-200 hover:border-gray-300"
              }`}
              style={sortMode === opt.value ? { background: "#801C45", color: "#fff" } : { color: "#29232B" }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Postings */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border bg-white py-16 text-center" style={{ borderColor: "#E9DFE4" }}>
          <p className="text-lg font-semibold" style={{ color: "#71646C" }}>No internships match your filters</p>
          {activeFilterCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="mt-3 text-sm font-semibold underline"
              style={{ color: "#801C45" }}
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const isNew = isNewThisWeek(p.first_seen_at);
            return (
              <a
                key={p.id}
                href={p.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border bg-white p-5 transition-all hover:shadow-md"
                style={{ borderColor: isNew ? "#bbf7d0" : "#E9DFE4" }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/internships/company/${companyToSlug(p.company)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-sm font-bold hover:underline"
                        style={{ color: "#801C45" }}
                      >
                        {p.company}
                      </Link>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${WORK_MODE_COLORS[p.work_mode] || "bg-gray-50 text-gray-600"}`}>
                        {WORK_MODES[p.work_mode] || p.work_mode}
                      </span>
                      {p.pay && p.pay.trim() ? (
                        <span className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "#F0FDF4", color: "#16a34a", border: "1px solid #bbf7d0" }}>
                          <DollarSign className="h-2.5 w-2.5" />{p.pay}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: "#F3F4F6", color: "#9CA3AF" }}>
                          Unpaid
                        </span>
                      )}
                      {isNew && <NewBadge />}
                      <DeadlineBadge deadline={p.application_deadline} />
                    </div>
                    <h3 className="mt-1 text-base font-semibold" style={{ color: "#29232B" }}>{p.title}</h3>
                    {p.description && (
                      <p className="mt-1 text-sm line-clamp-2" style={{ color: "#71646C" }}>{p.description}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs" style={{ color: "#71646C" }}>
                      {p.location && (
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.location}</span>
                      )}
                      {p.term && (
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{p.term}</span>
                      )}
                      {p.application_deadline && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Apply by {formatDate(p.application_deadline)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-white" style={{ background: "#801C45" }}>
                    Apply <ExternalLink className="h-3 w-3" />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
