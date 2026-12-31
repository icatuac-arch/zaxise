"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, Briefcase, MapPin, Clock, ExternalLink, Calendar, DollarSign, X, Filter, Sparkles, ArrowUpDown, GraduationCap, Wrench, Home, Timer, Bookmark, BookmarkCheck, CheckCircle2, EyeOff, CalendarPlus, BarChart3 } from "lucide-react";
import { companyToSlug } from "@/lib/internships";
import {
  extractDuration, extractHousingRelocation, extractSkills, extractMajors,
  extractHoursPerWeek, canonicalizeLocation,
  type DurationChip, type HousingChip, type SkillChip, type MajorsResult, type HoursChip,
} from "@/lib/internships-extractors";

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

/**
 * Normalize pay display: detect when value > 1000 and labeled "hour"
 * (likely annual salary mislabeled) and re-format with correct unit.
 */
function formatPay(payString: string | null): string {
  if (!payString || !payString.trim()) return "";
  const s = payString.trim();
  const lc = s.toLowerCase();

  // Detect "per hour" or "/hr" or "/hour" variants
  const isHourlyLabel = /\b(per\s*hour|\/\s*h(ou)?r|hourly)\b/i.test(s);

  if (isHourlyLabel) {
    const parsed = parsePay(s);
    if (parsed) {
      // If the "hourly" value is > 1000, it's almost certainly annual
      if (parsed.high > 1000) {
        const fmtLow = "$" + parsed.low.toLocaleString("en-US", { maximumFractionDigits: 0 });
        if (parsed.low !== parsed.high) {
          const fmtHigh = "$" + parsed.high.toLocaleString("en-US", { maximumFractionDigits: 0 });
          return `${fmtLow} - ${fmtHigh}/yr`;
        }
        return `${fmtLow}/yr`;
      }
      // If hourly value is > 200, also suspicious — treat as monthly
      if (parsed.high > 200) {
        const fmtLow = "$" + parsed.low.toLocaleString("en-US", { maximumFractionDigits: 0 });
        if (parsed.low !== parsed.high) {
          const fmtHigh = "$" + parsed.high.toLocaleString("en-US", { maximumFractionDigits: 0 });
          return `${fmtLow} - ${fmtHigh}/mo`;
        }
        return `${fmtLow}/mo`;
      }
    }
  }

  // Add unit label if none present
  if (!/\/(hr|hour|mo|month|yr|year|wk|week)/i.test(s) && !/per\s+(hour|month|year|week)/i.test(s)) {
    const parsed = parsePay(s);
    if (parsed) {
      if (parsed.high > 1000) {
        // Bare number > 1000 with no unit — probably monthly or annual
        if (parsed.high >= 10000) return s + "/yr";
        return s + "/mo";
      }
      return s + "/hr";
    }
  }

  return s;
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
  const today = new Date();
  const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const deadlineMid = new Date(d + "T00:00:00").getTime();
  return Math.round((deadlineMid - todayMid) / 86400000);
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

// ─── localStorage helpers ──────────────────────────────────────────
const SAVED_KEY = "zx-saved-internships";
const APPLIED_KEY = "zx-applied-internships";
const HIDDEN_KEY = "zx-hidden-internships";
const MUTED_KEY = "zx-muted-companies";

function getSet(key: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try { return new Set(JSON.parse(localStorage.getItem(key) || "[]")); } catch { return new Set(); }
}
function saveSet(key: string, s: Set<string>) {
  localStorage.setItem(key, JSON.stringify([...s]));
}

// ─── ICS calendar export ───────────────────────────────────────────
function downloadICS(posting: Posting) {
  if (!posting.application_deadline) return;
  const d = posting.application_deadline.replace(/-/g, "");
  const summary = `Deadline: ${posting.title} at ${posting.company}`;
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jayoti//Internships//EN",
    "BEGIN:VEVENT",
    `DTSTART;VALUE=DATE:${d}`,
    `DTEND;VALUE=DATE:${d}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:Apply at ${posting.apply_url}`,
    `URL:${posting.apply_url}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${summary}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `deadline-${posting.company.replace(/[^a-z0-9]/gi, "-")}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ─── Location deduplication ────────────────────────────────────────
function dedupeLocation(raw: string): string {
  // Split by semicolons or " | ", trim, and deduplicate
  const parts = raw.split(/[;|]/).map((s) => s.trim()).filter(Boolean);
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const part of parts) {
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(part);
    }
  }
  return unique.join("; ");
}

// ─── Term normalization ────────────────────────────────────────────
function normalizeTerm(raw: string): string {
  if (!raw) return "";
  const t = raw.trim();
  // Normalize slug-form: "summer-2027" → "Summer 2027"
  const slugMatch = t.match(/^([a-z]+)-(\d{4})$/);
  if (slugMatch) return slugMatch[1].charAt(0).toUpperCase() + slugMatch[1].slice(1) + " " + slugMatch[2];
  // Capitalize first letter
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const PAGE_SIZE = 48;

export default function InternshipsBoard({ postings, feedDate, totalCount, initialSearch = "" }: { postings: Posting[]; feedDate: string; totalCount?: number; initialSearch?: string }) {
  const [search, setSearch] = useState(initialSearch);
  const [vertical, setVertical] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [location, setLocation] = useState("");
  const [paidOnly, setPaidOnly] = useState(false);
  const [newThisWeekOnly, setNewThisWeekOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("deadline");
  const [durationFilter, setDurationFilter] = useState("");
  const [housingFilter, setHousingFilter] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedMajors, setSelectedMajors] = useState<string[]>([]);
  const [hoursFilter, setHoursFilter] = useState<string[]>([]);
  const [chipTooltip, setChipTooltip] = useState<string | null>(null);
  const [termFilter, setTermFilter] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  // localStorage-backed state
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [mutedCompanies, setMutedCompanies] = useState<Set<string>>(new Set());
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Load localStorage on mount
  useEffect(() => {
    setSavedIds(getSet(SAVED_KEY));
    setAppliedIds(getSet(APPLIED_KEY));
    setHiddenIds(getSet(HIDDEN_KEY));
    setMutedCompanies(getSet(MUTED_KEY));
  }, []);

  const toggleSaved = useCallback((id: string) => {
    setSavedIds(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); saveSet(SAVED_KEY, next); return next; });
  }, []);
  const toggleApplied = useCallback((id: string) => {
    setAppliedIds(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); saveSet(APPLIED_KEY, next); return next; });
  }, []);
  const toggleHidden = useCallback((id: string) => {
    setHiddenIds(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); saveSet(HIDDEN_KEY, next); return next; });
  }, []);
  const toggleMuted = useCallback((company: string) => {
    setMutedCompanies(prev => { const next = new Set(prev); next.has(company) ? next.delete(company) : next.add(company); saveSet(MUTED_KEY, next); return next; });
  }, []);

  // Hide Top Companies (server-rendered above this component) when searching
  useEffect(() => {
    const el = document.getElementById('internships-top-companies');
    if (el) el.style.display = search.trim() ? 'none' : '';
  }, [search]);

  // ── Extraction caches (computed once per posting set) ──────────────
  const extractionCache = useMemo(() => {
    const cache = new Map<string, {
      duration: DurationChip[];
      housing: HousingChip[];
      skills: SkillChip[];
      majorsResult: MajorsResult;
      hours: HoursChip[];
      canonicalLocation: ReturnType<typeof canonicalizeLocation>;
    }>();
    for (const p of postings) {
      cache.set(p.id, {
        duration: extractDuration(p.description, p.requirements),
        housing: extractHousingRelocation(p.description, p.requirements),
        skills: extractSkills(p.description, p.requirements),
        majorsResult: extractMajors(p.description, p.requirements),
        hours: extractHoursPerWeek(p.description, p.requirements),
        canonicalLocation: canonicalizeLocation(p.location),
      });
    }
    return cache;
  }, [postings]);

  // ── Skill counts for filter display ──────────────────────────────
  const skillCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const [, ext] of extractionCache) {
      for (const s of ext.skills) {
        counts[s.skill] = (counts[s.skill] || 0) + 1;
      }
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [extractionCache]);

  // ── Major counts for filter display ──────────────────────────────
  const majorCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    let allMajorsCount = 0;
    for (const [, ext] of extractionCache) {
      if (ext.majorsResult.allMajors) allMajorsCount++;
      for (const m of ext.majorsResult.majors) {
        counts[m.major] = (counts[m.major] || 0) + 1;
      }
    }
    return { entries: Object.entries(counts).sort((a, b) => b[1] - a[1]), allMajorsCount };
  }, [extractionCache]);

  // ── Canonical location options ───────────────────────────────────
  const canonicalLocationOptions = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const [, ext] of extractionCache) {
      const cl = ext.canonicalLocation;
      if (cl.canonical) {
        counts[cl.canonical] = (counts[cl.canonical] || 0) + 1;
      }
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([value, count]) => ({ value, count }));
  }, [extractionCache]);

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

  // Location options now use canonicalized values
  const locationOptions = canonicalLocationOptions;

  // Term options for filter
  const termOptions = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of postings) {
      const t = normalizeTerm(p.term);
      if (t) counts[t] = (counts[t] || 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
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
    durationFilter ? 1 : 0,
    housingFilter ? 1 : 0,
    selectedSkills.length > 0 ? 1 : 0,
    selectedMajors.length > 0 ? 1 : 0,
    hoursFilter.length > 0 ? 1 : 0,
    termFilter.length > 0 ? 1 : 0,
    showSavedOnly ? 1 : 0,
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
  if (location) {
    filtered = filtered.filter((p) => {
      const ext = extractionCache.get(p.id);
      return ext ? ext.canonicalLocation.canonical === location : false;
    });
  }
  if (paidOnly) filtered = filtered.filter((p) => p.pay !== null && p.pay.trim() !== "");
  if (newThisWeekOnly) filtered = filtered.filter((p) => isNewThisWeek(p.first_seen_at));

  // Duration filter
  if (durationFilter) {
    filtered = filtered.filter((p) => {
      const ext = extractionCache.get(p.id);
      if (!ext || ext.duration.length === 0) return false;
      for (const chip of ext.duration) {
        // Parse the chip label to get weeks
        const rangeMatch = chip.label.match(/^(\d+)–(\d+)\s+weeks$/);
        const singleMatch = chip.label.match(/^(\d+)\s+weeks$/);
        if (rangeMatch) {
          const low = parseInt(rangeMatch[1], 10);
          const high = parseInt(rangeMatch[2], 10);
          if (durationFilter === "lte10" && low <= 10) return true;
          if (durationFilter === "11-12" && high >= 11 && low <= 12) return true;
          if (durationFilter === "13plus" && high >= 13) return true;
        } else if (singleMatch) {
          const n = parseInt(singleMatch[1], 10);
          if (durationFilter === "lte10" && n <= 10) return true;
          if (durationFilter === "11-12" && n >= 11 && n <= 12) return true;
          if (durationFilter === "13plus" && n >= 13) return true;
        }
      }
      return false;
    });
  }

  // Housing/relocation filter
  if (housingFilter) {
    filtered = filtered.filter((p) => {
      const ext = extractionCache.get(p.id);
      return ext ? ext.housing.length > 0 : false;
    });
  }

  // Skills filter (AND semantics — all selected skills must be present)
  if (selectedSkills.length > 0) {
    filtered = filtered.filter((p) => {
      const ext = extractionCache.get(p.id);
      if (!ext) return false;
      const postingSkills = new Set(ext.skills.map(s => s.skill));
      return selectedSkills.every(s => postingSkills.has(s));
    });
  }

  // Majors filter (OR semantics — any selected major matches; "all majors" postings always included)
  if (selectedMajors.length > 0) {
    filtered = filtered.filter((p) => {
      const ext = extractionCache.get(p.id);
      if (!ext) return false;
      if (ext.majorsResult.allMajors) return true;
      const postingMajors = new Set(ext.majorsResult.majors.map(m => m.major));
      return selectedMajors.some(m => postingMajors.has(m));
    });
  }

  // Hours filter (OR semantics — any selected bucket matches)
  if (hoursFilter.length > 0) {
    filtered = filtered.filter((p) => {
      const ext = extractionCache.get(p.id);
      if (!ext || ext.hours.length === 0) return false;
      const allBuckets = new Set(ext.hours.flatMap(h => h.buckets));
      return hoursFilter.some(b => allBuckets.has(b as 'lte20' | '21_39' | '40' | 'parttime'));
    });
  }

  // Term filter
  if (termFilter.length > 0) {
    filtered = filtered.filter((p) => termFilter.includes(normalizeTerm(p.term)));
  }

  // Saved only
  if (showSavedOnly) {
    filtered = filtered.filter((p) => savedIds.has(p.id));
  }

  // Hide hidden postings and muted companies
  filtered = filtered.filter((p) => !hiddenIds.has(p.id) && !mutedCompanies.has(p.company));

  function clearAllFilters() {
    setSearch("");
    setVertical("");
    setWorkMode("");
    setLocation("");
    setPaidOnly(false);
    setNewThisWeekOnly(false);
    setSortMode("deadline");
    setDurationFilter("");
    setHousingFilter(false);
    setSelectedSkills([]);
    setSelectedMajors([]);
    setHoursFilter([]);
    setTermFilter([]);
    setShowSavedOnly(false);
    setVisibleCount(PAGE_SIZE);
  }

  // Reset pagination when any filter changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, vertical, workMode, location, paidOnly, newThisWeekOnly, sortMode, durationFilter, housingFilter, selectedSkills, selectedMajors, hoursFilter, termFilter, showSavedOnly]);

  // Count postings with housing/relocation for the filter label
  const housingCount = useMemo(() => {
    let count = 0;
    for (const [, ext] of extractionCache) {
      if (ext.housing.length > 0) count++;
    }
    return count;
  }, [extractionCache]);

  // Duration bucket counts
  const durationBuckets = useMemo(() => {
    let lte10 = 0, mid = 0, gte13 = 0;
    for (const [, ext] of extractionCache) {
      if (ext.duration.length === 0) continue;
      let inLte10 = false, inMid = false, inGte13 = false;
      for (const chip of ext.duration) {
        const rangeMatch = chip.label.match(/^(\d+)–(\d+)\s+weeks$/);
        const singleMatch = chip.label.match(/^(\d+)\s+weeks$/);
        if (rangeMatch) {
          const low = parseInt(rangeMatch[1], 10);
          const high = parseInt(rangeMatch[2], 10);
          if (low <= 10) inLte10 = true;
          if (high >= 11 && low <= 12) inMid = true;
          if (high >= 13) inGte13 = true;
        } else if (singleMatch) {
          const n = parseInt(singleMatch[1], 10);
          if (n <= 10) inLte10 = true;
          if (n >= 11 && n <= 12) inMid = true;
          if (n >= 13) inGte13 = true;
        }
      }
      if (inLte10) lte10++;
      if (inMid) mid++;
      if (inGte13) gte13++;
    }
    return { lte10, mid, gte13 };
  }, [extractionCache]);

  // Hours bucket counts for filter display
  const hoursBuckets = useMemo(() => {
    let lte20 = 0, mid = 0, forty = 0, parttime = 0;
    for (const [, ext] of extractionCache) {
      if (ext.hours.length === 0) continue;
      const allBuckets = new Set(ext.hours.flatMap(h => h.buckets));
      if (allBuckets.has('lte20')) lte20++;
      if (allBuckets.has('21_39')) mid++;
      if (allBuckets.has('40')) forty++;
      if (allBuckets.has('parttime')) parttime++;
    }
    return { lte20, mid, forty, parttime };
  }, [extractionCache]);

  // All-majors count included in filter results
  const allMajorsInSelection = selectedMajors.length > 0 ? majorCounts.allMajorsCount : 0;

  // Keyword search result count for display
  const isSearching = search.trim().length > 0;

  return (
    <div>
      {/* Header — hidden when searching */}
      {!search.trim() && (
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: "var(--tint)" }}>
            <Briefcase className="h-5 w-5" style={{ color: "var(--primary)" }} />
          </div>
          <h1 className="text-3xl font-extrabold" style={{ color: "var(--ink)" }}>Internships</h1>
        </div>
        <p style={{ color: "var(--muted)" }}>
          {totalCount ?? postings.length} verified positions · Showing {postings.length} · Updated daily ·{" "}
          <Link href="/internships/locations" className="underline hover:no-underline" style={{ color: "var(--primary)" }}>
            Browse by city
          </Link>
        </p>
      </div>
      )}

      {/* Keyword Search Box — prominent, above all sections */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: "var(--primary)" }} />
          <input
            type="text"
            placeholder={`Search ${totalCount ?? postings.length} internships...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border-2 py-3.5 pl-12 pr-12 text-base outline-none bg-white shadow-sm transition-all focus:shadow-md"
            style={{ borderColor: search.trim() ? "var(--primary)" : "var(--line)" }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 transition-colors hover:bg-gray-100"
              style={{ color: "var(--muted)" }}
              aria-label="Clear search"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        {isSearching && (
          <p className="mt-2 text-sm font-semibold" style={{ color: "var(--primary)" }}>
            {`${filtered.length} ${filtered.length !== 1 ? "results" : "result"} for`} &lsquo;{search.trim()}&rsquo;
          </p>
        )}
      </div>

      {/* Discovery rails moved to AFTER the grid — see end of component */}
      {/* New Today strip — hidden when searching, now renders after grid */}
      {false && !search.trim() && stripPostings.length > 0 && (
        <div className="mb-6 rounded-2xl border p-5" style={{ borderColor: "var(--line)", background: "linear-gradient(135deg, var(--tint), #fff, var(--tint))" }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: "var(--primary)" }}>
              ✦ {stripTitle}
            </span>
            <span className="text-xs" style={{ color: "var(--muted)" }}>{`${stripPostings.length} ${stripPostings.length !== 1 ? "postings" : "posting"}`}</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {stripPostings.map((p) => (
              <div
                key={p.id}
                className="flex-shrink-0 w-[220px] rounded-xl border bg-white p-3 hover:shadow-md transition-all"
                style={{ borderColor: "var(--line)" }}
              >
                <Link
                  href={`/internships/company/${companyToSlug(p.company)}`}
                  className="text-xs font-bold hover:underline block"
                  style={{ color: "var(--primary)" }}
                >
                  {p.company}
                </Link>
                <a href={p.apply_url} target="_blank" rel="noopener noreferrer" className="block">
                  <p className="text-sm font-semibold leading-snug line-clamp-2 mt-1" style={{ color: "var(--ink)" }}>{p.title}</p>
                </a>
                <div className="flex items-center gap-2 mt-2 text-[10px]" style={{ color: "var(--muted)" }}>
                  <span>{p.location || p.work_mode}</span>
                  {p.application_deadline && (
                    <span>· Due {formatDate(p.application_deadline)}</span>
                  )}
                </div>
                {p.pay && p.pay.trim() ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 mt-1.5 text-[9px] font-bold" style={{ background: "#F0FDF4", color: "#16a34a", border: "1px solid #bbf7d0" }}>
                    <DollarSign className="h-2 w-2" />{formatPay(p.pay)}
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full px-1.5 py-0.5 mt-1.5 text-[9px] font-semibold" style={{ background: "#F3F4F6", color: "#9CA3AF" }}>
                    Pay not disclosed
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Closing Soon — moved after grid */}
      {false && !search.trim() && closingSoon.length > 0 && (
        <div className="mb-6 rounded-2xl border-2 p-5" style={{ borderColor: "#d97706", background: "linear-gradient(135deg, #FFFBEB, #FFF, #FFFBEB)" }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: "#d97706" }}>
              ⏰ Closing Soon ({closingSoon.length})
            </span>
          </div>
          <div className="space-y-2">
            {closingSoon.slice(0, 5).map((p) => {
              const days = daysUntil(p.application_deadline);
              return (
                <div
                  key={`closing-${p.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border bg-white p-3 transition-all hover:shadow-md"
                  style={{ borderColor: days !== null && days <= 3 ? "#fca5a5" : "var(--line)" }}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/internships/company/${companyToSlug(p.company)}`}
                        className="text-sm font-bold hover:underline"
                        style={{ color: "var(--primary)" }}
                      >
                        {p.company}
                      </Link>
                      <DeadlineBadge deadline={p.application_deadline} />
                      {isNewThisWeek(p.first_seen_at) && <NewBadge />}
                      {p.pay && p.pay.trim() ? (
                        <span className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "#F0FDF4", color: "#16a34a", border: "1px solid #bbf7d0" }}>
                          <DollarSign className="h-2.5 w-2.5" />{formatPay(p.pay)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: "#F3F4F6", color: "#9CA3AF" }}>
                          Pay not disclosed
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold leading-snug mt-0.5" style={{ color: "var(--ink)" }}>{p.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: "var(--muted)" }}>
                      {p.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.location}</span>}
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />Apply by {formatDate(p.application_deadline)}
                      </span>
                    </div>
                  </div>
                  <a
                    href={p.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-white"
                    style={{ background: "var(--primary)" }}
                  >
                    Apply <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* New This Week — moved after grid */}
      {false && !search.trim() && newThisWeek.length > 0 && (
        <div className="mb-6 rounded-2xl border-2 p-5" style={{ borderColor: "#16a34a", background: "linear-gradient(135deg, #F0FDF4, #FFF, #F0FDF4)" }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: "#16a34a" }}>
              <Sparkles className="h-3 w-3" /> New This Week ({newThisWeek.length})
            </span>
            <span className="text-xs" style={{ color: "var(--muted)" }}>{newThisWeek.length} new this week</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {newThisWeek.slice(0, 15).map((p) => (
              <div
                key={`new-${p.id}`}
                className="flex-shrink-0 w-[240px] rounded-xl border bg-white p-3 hover:shadow-md transition-all"
                style={{ borderColor: "#bbf7d0" }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Link
                    href={`/internships/company/${companyToSlug(p.company)}`}
                    className="text-xs font-bold hover:underline"
                    style={{ color: "var(--primary)" }}
                  >
                    {p.company}
                  </Link>
                  <NewBadge />
                </div>
                <a href={p.apply_url} target="_blank" rel="noopener noreferrer" className="block">
                  <p className="text-sm font-semibold leading-snug line-clamp-2" style={{ color: "var(--ink)" }}>{p.title}</p>
                </a>
                <div className="flex items-center gap-2 mt-2 text-[10px]" style={{ color: "var(--muted)" }}>
                  <span>{p.location || (WORK_MODES[p.work_mode] || p.work_mode)}</span>
                  {p.pay && <span className="font-semibold" style={{ color: "#16a34a" }}>· {formatPay(p.pay)}</span>}
                </div>
                {p.application_deadline && (
                  <div className="mt-1 text-[10px]" style={{ color: "var(--muted)" }}>
                    Due {formatDate(p.application_deadline)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters — hidden when searching */}
      {!search.trim() && (
      <div className="mb-6 rounded-2xl border p-5" style={{ borderColor: "var(--line)", background: "var(--paper)" }}>
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-4 w-4" style={{ color: "var(--primary)" }} />
          <span className="text-sm font-bold" style={{ color: "var(--ink)" }}>Filters</span>
          {activeFilterCount > 0 && (
            <>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-white" style={{ background: "var(--primary)" }}>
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
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>Vertical</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setVertical("")}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                vertical === ""
                  ? "text-white border-transparent"
                  : "bg-white border-gray-200 hover:border-gray-300"
              }`}
              style={vertical === "" ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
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
                style={vertical === v.value ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
              >
                {v.label} ({v.count})
              </button>
            ))}
          </div>
        </div>

        {/* Filter row 2: Work mode chips */}
        <div className="mb-3">
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>Work Mode</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setWorkMode("")}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                workMode === ""
                  ? "text-white border-transparent"
                  : "bg-white border-gray-200 hover:border-gray-300"
              }`}
              style={workMode === "" ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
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
                style={workMode === wm.value ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
              >
                {wm.label} ({wm.count})
              </button>
            ))}
          </div>
        </div>

        {/* Filter row 3: Location dropdown + Paid only + New This Week */}
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>Location</p>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-xl border px-3 py-2 text-sm bg-white min-w-[180px]"
              style={{ borderColor: "var(--line)" }}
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
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>Options</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setPaidOnly(!paidOnly)}
                className={`rounded-full px-3 py-2 text-xs font-semibold border transition-colors ${
                  paidOnly
                    ? "text-white border-transparent"
                    : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                style={paidOnly ? { background: "#16a34a", color: "#fff" } : { color: "var(--ink)" }}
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
                style={newThisWeekOnly ? { background: "#16a34a", color: "#fff" } : { color: "var(--ink)" }}
              >
                <Sparkles className="h-3 w-3 inline -mt-0.5 mr-0.5" />
                New This Week
              </button>
              <button
                onClick={() => setHousingFilter(!housingFilter)}
                className={`rounded-full px-3 py-2 text-xs font-semibold border transition-colors ${
                  housingFilter
                    ? "text-white border-transparent"
                    : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                style={housingFilter ? { background: "#16a34a", color: "#fff" } : { color: "var(--ink)" }}
              >
                <Home className="h-3 w-3 inline -mt-0.5 mr-0.5" />
                Housing / relocation help ({housingCount})
              </button>
            </div>
          </div>
        </div>

        {/* Filter row 4: Duration (where stated) */}
        <div className="mt-3">
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>Duration (where stated)</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setDurationFilter("")}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                durationFilter === ""
                  ? "text-white border-transparent"
                  : "bg-white border-gray-200 hover:border-gray-300"
              }`}
              style={durationFilter === "" ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
            >
              Any duration
            </button>
            {[
              { key: "lte10", label: "\u226410 weeks", count: durationBuckets.lte10 },
              { key: "11-12", label: "11\u201312 weeks", count: durationBuckets.mid },
              { key: "13plus", label: "13+ weeks", count: durationBuckets.gte13 },
            ].map(({ key, label, count }) => (
              <button
                key={key}
                onClick={() => setDurationFilter(durationFilter === key ? "" : key)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  durationFilter === key
                    ? "text-white border-transparent"
                    : "bg-white border-gray-200 hover:border-gray-300"
                }`}
                style={durationFilter === key ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
              >
                {label} ({count})
              </button>
            ))}
          </div>
        </div>

        {/* Filter row 4b: Hours (where stated) */}
        <div className="mt-3">
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>Hours (where stated)</p>
          <div className="flex flex-wrap gap-2">
            {[
              { key: "lte20", label: "20 or fewer", count: hoursBuckets.lte20 },
              { key: "21_39", label: "21\u201339", count: hoursBuckets.mid },
              { key: "40", label: "40", count: hoursBuckets.forty },
              { key: "parttime", label: "Part-time stated", count: hoursBuckets.parttime },
            ].map(({ key, label, count }) => {
              const active = hoursFilter.includes(key);
              return (
                <button
                  key={key}
                  onClick={() => setHoursFilter(active ? hoursFilter.filter(h => h !== key) : [...hoursFilter, key])}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                    active
                      ? "text-white border-transparent"
                      : "bg-white border-gray-200 hover:border-gray-300"
                  }`}
                  style={active ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter row 5: Skill mentioned (where stated) */}
        {skillCounts.length > 0 && (
          <div className="mt-3">
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>Skill mentioned (where stated)</p>
            <div className="flex flex-wrap gap-1.5">
              {skillCounts.slice(0, 20).map(([skill, count]) => {
                const active = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    onClick={() => setSelectedSkills(active ? selectedSkills.filter(s => s !== skill) : [...selectedSkills, skill])}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                      active
                        ? "text-white border-transparent"
                        : "bg-white border-gray-200 hover:border-gray-300"
                    }`}
                    style={active ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
                  >
                    {skill} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter row 6: Major mentioned (where stated) */}
        {majorCounts.entries.length > 0 && (
          <div className="mt-3">
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>Major mentioned (where stated)</p>
            <div className="flex flex-wrap gap-1.5">
              {majorCounts.entries.slice(0, 20).map(([major, count]) => {
                const active = selectedMajors.includes(major);
                return (
                  <button
                    key={major}
                    onClick={() => setSelectedMajors(active ? selectedMajors.filter(m => m !== major) : [...selectedMajors, major])}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                      active
                        ? "text-white border-transparent"
                        : "bg-white border-gray-200 hover:border-gray-300"
                    }`}
                    style={active ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
                  >
                    {major} ({count})
                  </button>
                );
              })}
            </div>
            {selectedMajors.length > 0 && allMajorsInSelection > 0 && (
              <p className="mt-1.5 text-[11px]" style={{ color: "var(--muted)" }}>
                {`Includes ${allMajorsInSelection} 'all majors welcome' ${allMajorsInSelection !== 1 ? "postings" : "posting"}`}
              </p>
            )}
          </div>
        )}

        {/* Filter row 7: Term filter */}
        {termOptions.length > 1 && (
          <div className="mt-3">
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--muted)" }}>Term</p>
            <div className="flex flex-wrap gap-1.5">
              {termOptions.map(([term, count]) => {
                const active = termFilter.includes(term);
                return (
                  <button
                    key={term}
                    onClick={() => setTermFilter(active ? termFilter.filter(t => t !== term) : [...termFilter, term])}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                      active ? "text-white border-transparent" : "bg-white border-gray-200 hover:border-gray-300"
                    }`}
                    style={active ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
                  >
                    {term} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter row 8: Saved / Applied / Hidden controls */}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => setShowSavedOnly(!showSavedOnly)}
            className={`rounded-full px-3 py-2 text-xs font-semibold border transition-colors ${
              showSavedOnly ? "text-white border-transparent" : "bg-white border-gray-200 hover:border-gray-300"
            }`}
            style={showSavedOnly ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
          >
            <Bookmark className="h-3 w-3 inline -mt-0.5 mr-0.5" />
            Saved ({savedIds.size})
          </button>
          {mutedCompanies.size > 0 && (
            <button
              onClick={() => { setMutedCompanies(new Set()); saveSet(MUTED_KEY, new Set()); }}
              className="rounded-full px-3 py-2 text-xs font-semibold bg-white border border-gray-200 hover:border-gray-300"
              style={{ color: "var(--muted)" }}
            >
              <EyeOff className="h-3 w-3 inline -mt-0.5 mr-0.5" />
              Unmute all ({mutedCompanies.size} companies)
            </button>
          )}
          {hiddenIds.size > 0 && (
            <button
              onClick={() => { setHiddenIds(new Set()); saveSet(HIDDEN_KEY, new Set()); }}
              className="rounded-full px-3 py-2 text-xs font-semibold bg-white border border-gray-200 hover:border-gray-300"
              style={{ color: "var(--muted)" }}
            >
              Show {hiddenIds.size} hidden
            </button>
          )}
        </div>
      </div>
      )}

      {/* Results summary + Sort controls — hidden when searching */}
      {!search.trim() && (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold" style={{ color: "var(--muted)" }}>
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
          <ArrowUpDown className="h-3.5 w-3.5" style={{ color: "var(--muted)" }} />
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
              style={sortMode === opt.value ? { background: "var(--primary)", color: "#fff" } : { color: "var(--ink)" }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      )}

      {/* Postings */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border bg-white py-16 text-center" style={{ borderColor: "var(--line)" }}>
          <p className="text-lg font-semibold" style={{ color: "var(--muted)" }}>No internships match your filters</p>
          {activeFilterCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="mt-3 text-sm font-semibold underline"
              style={{ color: "var(--primary)" }}
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div id="internships-grid" className="space-y-3" style={{ scrollMarginTop: "5rem" }}>
          <h2 className="sr-only">Internship Listings</h2>
          {filtered.slice(0, visibleCount).map((p) => {
            const isNew = isNewThisWeek(p.first_seen_at);
            const ext = extractionCache.get(p.id);
            return (
              <div
                key={p.id}
                className="block rounded-xl border bg-white p-5 transition-all hover:shadow-md"
                style={{ borderColor: isNew ? "#bbf7d0" : "var(--line)" }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/internships/company/${companyToSlug(p.company)}`}
                        className="text-sm font-bold hover:underline"
                        style={{ color: "var(--primary)" }}
                      >
                        {p.company}
                      </Link>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${WORK_MODE_COLORS[p.work_mode] || "bg-gray-50 text-gray-600"}`}>
                        {WORK_MODES[p.work_mode] || p.work_mode}
                      </span>
                      {p.pay && p.pay.trim() ? (
                        <span className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "#F0FDF4", color: "#16a34a", border: "1px solid #bbf7d0" }}>
                          <DollarSign className="h-2.5 w-2.5" />{formatPay(p.pay)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: "#F3F4F6", color: "#9CA3AF" }}>
                          Pay not disclosed
                        </span>
                      )}
                      {isNew && <NewBadge />}
                      <DeadlineBadge deadline={p.application_deadline} />
                    </div>
                    <h3 className="mt-1 text-base font-semibold" style={{ color: "var(--ink)" }}>{p.title}</h3>
                    {p.description && (
                      <p className="mt-1 text-sm line-clamp-2" style={{ color: "var(--muted)" }}>{p.description}</p>
                    )}

                    {/* Extracted chips: Duration, Housing, Skills, Majors */}
                    {ext && (
                      <div className="mt-2 flex flex-col gap-1.5">
                        {/* Duration chips */}
                        {ext.duration.length > 0 && (
                          <div className="flex items-center gap-1.5">
                            <Timer className="h-3 w-3 flex-shrink-0" style={{ color: "var(--muted)" }} />
                            {ext.duration.map((d, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold cursor-help"
                                style={{ background: "#EDE9FE", color: "#6D28D9" }}
                                title={d.sourceSentence}
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setChipTooltip(chipTooltip === `dur-${p.id}-${i}` ? null : `dur-${p.id}-${i}`); }}
                              >
                                {d.label}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Hours per week chips */}
                        {ext.hours.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Clock className="h-3 w-3 flex-shrink-0" style={{ color: "var(--muted)" }} />
                            {ext.hours.map((h, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold cursor-help"
                                style={{ background: "var(--tint)", color: "var(--primary)", border: "1px solid var(--line)" }}
                                title={h.sourceSentence}
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setChipTooltip(chipTooltip === `hrs-${p.id}-${i}` ? null : `hrs-${p.id}-${i}`); }}
                              >
                                {h.label}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Housing/relocation chips */}
                        {ext.housing.length > 0 && (
                          <div className="flex items-center gap-1.5">
                            <Home className="h-3 w-3 flex-shrink-0" style={{ color: "var(--muted)" }} />
                            {ext.housing.map((h, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold cursor-help"
                                style={{ background: "#DBEAFE", color: "#1D4ED8" }}
                                title={h.sourceSentence}
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setChipTooltip(chipTooltip === `hsg-${p.id}-${i}` ? null : `hsg-${p.id}-${i}`); }}
                              >
                                {h.label}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Skills chips */}
                        {ext.skills.length > 0 && (
                          <div className="flex items-center gap-1 flex-wrap">
                            <Wrench className="h-3 w-3 flex-shrink-0" style={{ color: "var(--muted)" }} />
                            <span className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Skills</span>
                            {ext.skills.slice(0, 5).map((s, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold cursor-help"
                                style={{ background: "#FEF3C7", color: "#92400E" }}
                                title={s.sourceSentence}
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setChipTooltip(chipTooltip === `sk-${p.id}-${i}` ? null : `sk-${p.id}-${i}`); }}
                              >
                                {s.skill}{s.preferred ? " (preferred)" : ""}
                              </span>
                            ))}
                            {ext.skills.length > 5 && (
                              <span className="text-[10px] font-semibold" style={{ color: "var(--muted)" }}>+{ext.skills.length - 5} more</span>
                            )}
                          </div>
                        )}

                        {/* Majors chips */}
                        {(ext.majorsResult.majors.length > 0 || ext.majorsResult.allMajors) && (
                          <div className="flex items-center gap-1 flex-wrap">
                            <GraduationCap className="h-3 w-3 flex-shrink-0" style={{ color: "var(--muted)" }} />
                            <span className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Majors</span>
                            {ext.majorsResult.allMajors && (
                              <span
                                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold cursor-help"
                                style={{ background: "#D1FAE5", color: "#065F46" }}
                                title={ext.majorsResult.allMajorsSentence}
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                              >
                                All majors
                              </span>
                            )}
                            {ext.majorsResult.majors.slice(0, 5).map((m, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold cursor-help"
                                style={{ background: "#FCE7F3", color: "#9D174D" }}
                                title={m.sourceSentence}
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setChipTooltip(chipTooltip === `mj-${p.id}-${i}` ? null : `mj-${p.id}-${i}`); }}
                              >
                                {m.major}
                              </span>
                            ))}
                            {ext.majorsResult.majors.length > 5 && (
                              <span className="text-[10px] font-semibold" style={{ color: "var(--muted)" }}>+{ext.majorsResult.majors.length - 5} more</span>
                            )}
                            {ext.majorsResult.orRelatedField && (
                              <span className="text-[10px]" style={{ color: "var(--muted)" }}>(or related field)</span>
                            )}
                            {ext.majorsResult.preferred && (
                              <span className="text-[10px]" style={{ color: "var(--muted)" }}>(preferred)</span>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs" style={{ color: "var(--muted)" }}>
                      {p.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {ext?.canonicalLocation.bucket === 'city' ? (
                            <Link
                              href={`/internships/location/${ext.canonicalLocation.slug}`}
                              className="hover:underline"
                              style={{ color: "var(--muted)" }}
                            >
                              {dedupeLocation(p.location)}
                            </Link>
                          ) : (
                            dedupeLocation(p.location)
                          )}
                        </span>
                      )}
                      {p.term && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {normalizeTerm(p.term)}
                          {normalizeTerm(p.term) !== "Summer 2027" && (
                            <span className="inline-flex items-center rounded-full px-1.5 py-0.5 text-[9px] font-bold" style={{ background: "#DBEAFE", color: "#1D4ED8" }}>
                              {normalizeTerm(p.term)}
                            </span>
                          )}
                        </span>
                      )}
                      {p.application_deadline && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {daysUntil(p.application_deadline) !== null && daysUntil(p.application_deadline)! < 0
                            ? <span style={{ color: "#9CA3AF" }}>Deadline passed {formatDate(p.application_deadline)}</span>
                            : <>Apply by {formatDate(p.application_deadline)}</>
                          }
                        </span>
                      )}
                      {/* Freshness: when added to board */}
                      {p.first_seen_at && (
                        <span className="text-[10px]" style={{ color: "#9CA3AF" }}>
                          Added {formatDate(p.first_seen_at)}
                        </span>
                      )}
                    </div>

                    {/* Action buttons: Save, Applied, ICS, Hide, Mute */}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSaved(p.id); }}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold border transition-colors ${
                          savedIds.has(p.id) ? "text-white border-transparent" : "bg-white border-gray-200 hover:border-gray-300"
                        }`}
                        style={savedIds.has(p.id) ? { background: "var(--primary)", color: "#fff" } : { color: "var(--muted)" }}
                        title={savedIds.has(p.id) ? "Remove from saved" : "Save for later"}
                      >
                        {savedIds.has(p.id) ? <BookmarkCheck className="h-3 w-3" /> : <Bookmark className="h-3 w-3" />}
                        {savedIds.has(p.id) ? "Saved" : "Save"}
                      </button>
                      <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleApplied(p.id); }}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold border transition-colors ${
                          appliedIds.has(p.id) ? "text-white border-transparent" : "bg-white border-gray-200 hover:border-gray-300"
                        }`}
                        style={appliedIds.has(p.id) ? { background: "#16a34a", color: "#fff" } : { color: "var(--muted)" }}
                        title={appliedIds.has(p.id) ? "Mark as not applied" : "Mark as applied"}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {appliedIds.has(p.id) ? "Applied" : "Applied?"}
                      </button>
                      {p.application_deadline && daysUntil(p.application_deadline) !== null && daysUntil(p.application_deadline)! >= 0 && (
                        <button
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); downloadICS(p); }}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold bg-white border border-gray-200 hover:border-gray-300 transition-colors"
                          style={{ color: "var(--muted)" }}
                          title="Add deadline to calendar"
                        >
                          <CalendarPlus className="h-3 w-3" />
                          .ics
                        </button>
                      )}
                      <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleHidden(p.id); }}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold bg-white border border-gray-200 hover:border-gray-300 transition-colors"
                        style={{ color: "#9CA3AF" }}
                        title="Hide this posting"
                      >
                        <EyeOff className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleMuted(p.company); }}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold bg-white border border-gray-200 hover:border-gray-300 transition-colors"
                        style={{ color: "#9CA3AF" }}
                        title={`Mute all from ${p.company}`}
                      >
                        <X className="h-3 w-3" />{p.company.split(" ")[0]}
                      </button>
                    </div>
                  </div>
                  <a
                    href={p.apply_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-white"
                    style={{ background: "var(--primary)" }}
                  >
                    Apply <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            );
          })}

          {/* Load More button */}
          {visibleCount < filtered.length && (
            <div className="mt-6 text-center">
              <button
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="rounded-full border px-8 py-3 text-sm font-bold transition-all hover:shadow-md"
                style={{ borderColor: "var(--line)", color: "var(--ink)", background: "var(--surface)" }}
              >
                Load more ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Note about more postings */}
      {!search.trim() && (totalCount ?? 0) > postings.length && (
        <div className="mt-4 rounded-xl border p-4 text-center" style={{ borderColor: "var(--line)", background: "var(--tint)" }}>
          <p className="text-sm" style={{ color: "var(--ink)" }}>
            Showing {postings.length} of {totalCount} internships. Use search above to find specific roles, companies, or locations.
          </p>
        </div>
      )}

      {/* Discovery section — AFTER the main grid */}
      {!search.trim() && (stripPostings.length > 0 || closingSoon.length > 0) && (
        <div className="mt-8 rounded-2xl border p-5" style={{ borderColor: "var(--line)", background: "linear-gradient(135deg, var(--tint), #fff, var(--tint))" }}>
          <h3 className="text-sm font-bold mb-3" style={{ color: "var(--ink)" }}>
            Discover More
          </h3>
          {stripPostings.length > 0 && (
            <div className="mb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white mb-2" style={{ background: "var(--primary)" }}>
                ✦ {stripPostings.length === newToday.length ? "New Today" : "Latest"} ({stripPostings.length})
              </span>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {stripPostings.slice(0, 6).map((p) => (
                  <Link key={p.id} href={`/internships/company/${companyToSlug(p.company)}`} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border hover:shadow-sm" style={{ borderColor: "var(--line)", color: "var(--primary)" }}>
                    {p.company}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {closingSoon.length > 0 && (
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white mb-2" style={{ background: "#d97706" }}>
                ⏰ Closing Soon ({closingSoon.length})
              </span>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {closingSoon.slice(0, 5).map((p) => (
                  <Link key={`cs-${p.id}`} href={`/internships/company/${companyToSlug(p.company)}`} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border hover:shadow-sm" style={{ borderColor: "#fca5a5", color: "#dc2626" }}>
                    {p.company} — {p.application_deadline}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
