"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  Tag,
  TrendingDown,
  Zap,
  Eye,
  TrendingUp,
  ArrowDown,
  DollarSign,
  ShieldAlert,
  X,
  Gift,
  Store,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Check,
  ArrowUpDown,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  type TechDeal,
  type WatchedDealsMap,
  type GiftBundle,
  type GiftListMap,
  findCheapestOnBoard,
  groupByCategory,
  CATEGORY_ICONS,
  CATEGORY_ORDER,
  formatVerifiedDate,
  formatPrice,
  getDealAgeDays,
  getAgeLabel,
  countVerdicts,
  isCarrierDeal,
  isHoldDeal,
  getHoldOverpay,
  getWatchedDeals,
  toggleWatchDeal,
  setWatchedDeals,
  canArriveByChristmas,
  getChristmasDeliveryStatus,
  getVerdict,
  getGiftList,
  setGiftList,
  toggleGiftListItem,
  toggleGiftBought,
  getGiftBudget,
  setGiftBudget,
} from "@/lib/deals";
import { proxyImg } from "@/lib/imgProxy";
import DealCard from "./DealCard";
import type { OvernightMove } from "./DealCard";

interface DealsBoardProps {
  deals: TechDeal[];
  feedDate: string;
  lastVerified: string | null;
  previousDeals: TechDeal[];
  previousFeedDate: string | null;
  giftBundles?: GiftBundle[];
  initialSearch?: string;
  totalCount?: number;
}

type FilterMode = "all" | "historical-low" | "biggest-savings" | "christmas-delivery";
type PriceBand = null | "under50" | "under100" | "under300" | "under500" | "under1000" | "1000plus";
type SortMode = "relevance" | "best-deal" | "price-low" | "price-high" | "newest";

// ── Fuzzy search helpers ──────────────────────────────────────────
function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  // Optimization: skip if lengths differ too much
  if (Math.abs(m - n) > 3) return Math.max(m, n);
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[n];
}

function fuzzyMatch(query: string, target: string): boolean {
  // Pre-process query: "inch" after a number means screen size — match against " or -inch in product names
  const q = query.toLowerCase()
    .replace(/(\d+)\s*inch/g, '$1')  // "65 inch" → "65" (the " in product names already stripped)
    .replace(/\s+/g, ' ').trim();
  // Normalize target: strip quotes, special chars for matching
  const t = target.toLowerCase().replace(/["""''″]/g, ' ').replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ');
  // Exact substring match
  if (t.includes(q)) return true;
  // Check each word in query against each word in target
  const qWords = q.split(/\s+/).filter(Boolean);
  const tWords = t.split(/\s+/).filter(Boolean);
  return qWords.every(qw => {
    // Direct substring match — query word must be 3+ chars to substring match
    if (qw.length >= 3 && t.includes(qw)) return true;
    // Exact word match
    if (tWords.some(tw => tw === qw)) return true;
    // Fuzzy: only for query words 4+ chars, target word must be similar length
    if (qw.length >= 4) {
      return tWords.some(tw => {
        // Target word must be within 2 chars length of query word
        if (Math.abs(tw.length - qw.length) > 2) return false;
        // Target word contains query word (e.g. "airpod" in "airpods")
        if (tw.includes(qw)) return true;
        const maxDist = qw.length <= 6 ? 1 : 2;
        return levenshtein(qw, tw) <= maxDist;
      });
    }
    return false;
  });
}

/** Score a deal's relevance to a query — higher = better match */
function relevanceScore(query: string, deal: { product_name: string; brand: string; category: string }): number {
  const q = query.toLowerCase();
  const name = deal.product_name.toLowerCase();
  const brand = deal.brand.toLowerCase();
  const cat = deal.category.toLowerCase();
  let score = 0;

  // Category match is a strong signal (laptop → Laptops category)
  const qWords = q.split(/\s+/).filter(Boolean);
  const catMatch = qWords.some(w => cat.includes(w) || w.includes(cat.replace(/s$/, '')));
  if (catMatch) score += 50;

  // Exact name match
  if (name === q) return score + 100;
  // Name starts with query
  if (name.startsWith(q)) return score + 90;
  // Name contains query as substring (but check it's not just in "compatible with" context)
  if (name.includes(q)) {
    // Penalize if match is in a "compatible with" clause
    const compatIdx = name.indexOf('compatible');
    const matchIdx = name.indexOf(q);
    if (compatIdx >= 0 && matchIdx > compatIdx) return score + 20;
    return score + 80;
  }
  // Brand match
  if (brand.includes(q)) return score + 70;
  // All query words in primary name (before "compatible" or comma lists)
  const primaryName = name.split(/,|compatible/i)[0];
  const allInPrimary = qWords.every(w => primaryName.includes(w));
  if (allInPrimary) return score + 60;
  // All query words anywhere in name
  const nameNorm = name.replace(/["""'']/g, ' ');
  const allInName = qWords.every(w => nameNorm.includes(w));
  if (allInName) return score + 30;
  // Fuzzy match only
  return score + 10;
}

/** Parse natural language price constraints from search query.
 *  Returns { cleanQuery, maxPrice } where cleanQuery has price terms removed. */
function parseSearchPrice(query: string): { cleanQuery: string; maxPrice: number | null } {
  let maxPrice: number | null = null;
  let cleanQuery = query;
  // Match patterns like "under $500", "under 500", "below $800", "< $1000", "<$1000"
  const pricePattern = /(?:under|below|less than|cheaper than|<)\s*\$?\s*(\d+(?:,\d{3})*)/gi;
  let match;
  while ((match = pricePattern.exec(query)) !== null) {
    const price = parseFloat(match[1].replace(/,/g, ''));
    if (!maxPrice || price < maxPrice) maxPrice = price;
    cleanQuery = cleanQuery.replace(match[0], '');
  }
  // Also match "$500 or less", "$500 and under"
  const suffixPattern = /\$?\s*(\d+(?:,\d{3})*)\s*(?:or less|and under|or under|max)/gi;
  while ((match = suffixPattern.exec(query)) !== null) {
    const price = parseFloat(match[1].replace(/,/g, ''));
    if (!maxPrice || price < maxPrice) maxPrice = price;
    cleanQuery = cleanQuery.replace(match[0], '');
  }
  cleanQuery = cleanQuery.replace(/\s+/g, ' ').trim();
  return { cleanQuery, maxPrice };
}

export default function DealsBoard({
  deals,
  feedDate,
  lastVerified,
  previousDeals,
  previousFeedDate,
  giftBundles = [],
  initialSearch = "",
  totalCount,
}: DealsBoardProps) {
  const totalDeals = totalCount ?? deals.length;
  const [search, setSearch] = useState(initialSearch);
  const [fromPrice, setFromPrice] = useState("");
  const [toPrice, setToPrice] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("relevance");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activePriceBand, setActivePriceBand] = useState<PriceBand>(null);
  const [watchedDeals, setWatchedDealsState] = useState<WatchedDealsMap>({});
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());
  const [showCompareModal, setShowCompareModal] = useState(false);
  // Day 25: Pickup filter
  const [pickupFilter, setPickupFilter] = useState(false);
  // Day 26: Gift list
  const [giftListItems, setGiftListItems] = useState<GiftListMap>({});
  const [showGiftList, setShowGiftList] = useState(false);
  const [giftBudget, setGiftBudgetState] = useState<number | null>(null);
  // Day 27: Price adjustment filter
  const [priceAdjFilter, setPriceAdjFilter] = useState(false);
  // Pagination — show 48 at a time with "Load More"
  const DEALS_PER_PAGE = 48;
  const [visibleCount, setVisibleCount] = useState(DEALS_PER_PAGE);

  // Close dropdowns on click outside or scroll
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setShowSortMenu(false);
      }
    }
    function handleScroll() {
      setShowSuggestions(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleCompareToggle = useCallback((deal: TechDeal) => {
    setCompareIds((prev) => {
      const next = new Set(prev);
      if (next.has(deal.id)) {
        next.delete(deal.id);
      } else if (next.size < 4) {
        next.add(deal.id);
      }
      return next;
    });
  }, []);

  const removeFromCompare = useCallback((dealId: string) => {
    setCompareIds((prev) => {
      const next = new Set(prev);
      next.delete(dealId);
      return next;
    });
  }, []);

  const compareDeals = deals.filter((d) => compareIds.has(d.id));
  const today = new Date().toISOString().slice(0, 10);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(DEALS_PER_PAGE);
  }, [search, filterMode, activeCategory, activePriceBand, pickupFilter, priceAdjFilter, sortMode]);

  // Load watched deals and gift list from localStorage on mount
  useEffect(() => {
    setWatchedDealsState(getWatchedDeals());
    setGiftListItems(getGiftList());
    setGiftBudgetState(getGiftBudget());
  }, []);

  const handleWatch = useCallback(
    (deal: TechDeal) => {
      const next = toggleWatchDeal(deal, watchedDeals);
      setWatchedDealsState(next);
    },
    [watchedDeals]
  );

  // ── Watchlist computation ─────────────────────────────────────────
  const boardProductNames = new Set(deals.map((d) => d.product_name));
  const watchedKeys = Object.keys(watchedDeals);
  const hasWatched = watchedKeys.length > 0;

  // Deals still on the board that are watched
  const watchedOnBoard = hasWatched
    ? deals.filter((d) => watchedDeals[d.product_name])
    : [];

  // Watched names no longer on the board
  const goneWatchedNames = hasWatched
    ? watchedKeys.filter((name) => !boardProductNames.has(name))
    : [];

  // Auto-clear gone watched deals from localStorage
  useEffect(() => {
    if (goneWatchedNames.length > 0) {
      const timer = setTimeout(() => {
        const next = { ...watchedDeals };
        for (const name of goneWatchedNames) {
          delete next[name];
        }
        setWatchedDeals(next);
        setWatchedDealsState(next);
      }, 8000); // 8s delay so the user sees the "gone" message first
      return () => clearTimeout(timer);
    }
  }, [goneWatchedNames.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps

  // Count drops for sub-header
  const droppedCount = watchedOnBoard.filter((d) => {
    const w = watchedDeals[d.product_name];
    return w && w.price_at_watch > 0 && d.price_current < w.price_at_watch;
  }).length;

  // ── Black Friday strip logic ──────────────────────────────────────
  const verdictCounts = countVerdicts(deals, feedDate);
  const BF_DATE = '2026-11-27'; // Black Friday 2026
  const BF_END  = '2026-12-01'; // After Cyber Monday
  const feedMs  = new Date(feedDate + 'T12:00:00').getTime();
  const bfMs    = new Date(BF_DATE + 'T12:00:00').getTime();
  const endMs   = new Date(BF_END + 'T23:59:59').getTime();
  const daysToBF = Math.ceil((bfMs - feedMs) / (1000 * 60 * 60 * 24));
  const showBFStrip = feedMs <= endMs;

  function getBFMessage(): string | null {
    if (!showBFStrip) return null;
    const lowCount = verdictCounts.newLow + verdictCounts.atLow;
    const roseCount = verdictCounts.priceRose;
    const total = verdictCounts.total;
    const lowPart = lowCount > 0 ? `${lowCount} are at a new low` : '';
    const rosePart = roseCount > 0 ? `${roseCount} cost more than earlier this month` : '';
    const statsParts = [lowPart, rosePart].filter(Boolean).join(' and ');
    const dealWord = total === 1 ? 'deal' : 'deals';
    const statsLine = statsParts
      ? `Of today\u2019s ${total} verified ${dealWord}, ${statsParts}.`
      : `${total} verified ${dealWord} today.`;

    if (daysToBF > 0) {
      return `Black Friday is in ${daysToBF} day${daysToBF !== 1 ? 's' : ''}. ${statsLine} We\u2019ll re-verify every price on Black Friday morning.`;
    }
    if (daysToBF === 0) {
      return `Black Friday prices \u2014 re-verified today. ${statsLine}`;
    }
    // Nov 28 through Dec 1
    if (feedMs <= endMs) {
      return `Black Friday weekend prices \u2014 re-verified today. ${statsLine}`;
    }
    return null;
  }
  const bfMessage = getBFMessage();

  // "New Today" logic — deals where first_posted_at equals feed date
  const newTodayDeals = deals
    .filter((d) => d.first_posted_at === feedDate)
    .sort((a, b) => {
      // Historical lows first, then by discount_pct
      if (a.is_historical_low && !b.is_historical_low) return -1;
      if (!a.is_historical_low && b.is_historical_low) return 1;
      return b.discount_pct - a.discount_pct;
    })
    .slice(0, 10);

  // If no deals new today, find the most recent first_posted_at
  let stripDeals = newTodayDeals;
  let stripTitle = "New Today";
  if (newTodayDeals.length === 0) {
    const dates = [...new Set(deals.map((d) => d.first_posted_at).filter(Boolean))].sort().reverse();
    const latestDate = dates[0];
    if (latestDate) {
      stripDeals = deals
        .filter((d) => d.first_posted_at === latestDate)
        .sort((a, b) => {
          if (a.is_historical_low && !b.is_historical_low) return -1;
          if (!a.is_historical_low && b.is_historical_low) return 1;
          return b.discount_pct - a.discount_pct;
        })
        .slice(0, 10);
      stripTitle = "Latest Additions";
    }
  }

  // Track new deal IDs for badge on the main board
  const newDealIds = new Set(stripDeals.map((d) => d.id));

  // "Last Chance" — deals live 14+ days, sorted oldest first
  const lastChanceDeals = deals
    .filter((d) => getDealAgeDays(d.first_posted_at, feedDate) >= 14)
    .sort((a, b) => getDealAgeDays(b.first_posted_at, feedDate) - getDealAgeDays(a.first_posted_at, feedDate));

  // "Gone since yesterday" — deals in previous feed but not in today's
  const currentDealKeys = new Set(
    deals.map((d) => `${d.product_name}|||${d.retailer}`)
  );
  const goneDeals = previousDeals.filter(
    (d) => !currentDealKeys.has(`${d.product_name}|||${d.retailer}`)
  );
  // Find dominant category among gone deals
  let goneCategoryInfo = "";
  if (goneDeals.length > 0) {
    const catCounts = new Map<string, number>();
    for (const d of goneDeals) {
      catCounts.set(d.category, (catCounts.get(d.category) || 0) + 1);
    }
    const topCat = [...catCounts.entries()].sort((a, b) => b[1] - a[1])[0];
    if (topCat && topCat[1] > goneDeals.length * 0.4 && goneDeals.length > 1) {
      goneCategoryInfo = ` — mostly ${topCat[0]}`;
    }
  }

  // "Moved Overnight" — compare current prices with previous feed prices
  const previousDealMap = new Map<string, TechDeal>();
  for (const d of previousDeals) {
    previousDealMap.set(`${d.product_name}|||${d.retailer}`, d);
  }

  const overnightMoveMap = new Map<string, OvernightMove>();
  interface MovedDeal {
    deal: TechDeal;
    move: OvernightMove;
  }
  const movedDeals: MovedDeal[] = [];

  if (previousDeals.length > 0) {
    for (const deal of deals) {
      const key = `${deal.product_name}|||${deal.retailer}`;
      const prev = previousDealMap.get(key);
      if (!prev || prev.price_current === deal.price_current) continue;
      const dollarChange = deal.price_current - prev.price_current;
      const pctChange = prev.price_current > 0 ? (dollarChange / prev.price_current) * 100 : 0;
      const move: OvernightMove = {
        oldPrice: prev.price_current,
        newPrice: deal.price_current,
        dollarChange,
        pctChange,
        direction: dollarChange < 0 ? 'dropped' : 'rose',
      };
      overnightMoveMap.set(key, move);
      movedDeals.push({ deal, move });
    }
  }

  // Sort: drops first (biggest dollar drop first), then rises (biggest dollar rise first)
  const droppedDeals = movedDeals.filter((m) => m.move.direction === 'dropped')
    .sort((a, b) => a.move.dollarChange - b.move.dollarChange); // most negative first
  const roseDeals = movedDeals.filter((m) => m.move.direction === 'rose')
    .sort((a, b) => b.move.dollarChange - a.move.dollarChange); // biggest rise first
  const sortedMovedDeals = [...droppedDeals, ...roseDeals];

  // "Gifts Under $100" rail — non-carrier deals under $100, sorted by discount
  const giftsUnder100 = deals
    .filter((d) => d.price_current > 0 && d.price_current < 100 && !isCarrierDeal(d))
    .sort((a, b) => b.discount_pct - a.discount_pct)
    .slice(0, 15);

  // "Arrives by Christmas" rail — deals with valid delivery cutoff >= today, sorted by soonest cutoff
  const christmasDeals = deals
    .filter((d) => canArriveByChristmas(d, today))
    .sort((a, b) => {
      // Sort by earliest cutoff date (standard first, then expedited)
      const aCutoff = a.delivery_cutoff_standard && a.delivery_cutoff_standard >= today
        ? a.delivery_cutoff_standard
        : a.delivery_cutoff_expedited || '9999-12-31';
      const bCutoff = b.delivery_cutoff_standard && b.delivery_cutoff_standard >= today
        ? b.delivery_cutoff_standard
        : b.delivery_cutoff_expedited || '9999-12-31';
      return aCutoff.localeCompare(bCutoff);
    });

  // "Hold List" — deals priced >5% above their 90-day low (deduplicated by product name, keep cheapest)
  const holdListDeals = (() => {
    const raw = deals.filter((d) => isHoldDeal(d)).sort((a, b) => a.price_current - b.price_current);
    const seen = new Set<string>();
    const deduped: typeof raw = [];
    for (const d of raw) {
      const key = d.product_name.toLowerCase().replace(/\s+/g, " ").trim();
      if (!seen.has(key)) { seen.add(key); deduped.push(d); }
    }
    return deduped.sort((a, b) => getHoldOverpay(b) - getHoldOverpay(a));
  })();
  const holdDealIds = new Set(holdListDeals.map((d) => d.id));

  // ── Gift list handlers ─────────────────────────────────────────
  const handleGiftToggle = useCallback(
    (deal: TechDeal) => {
      const next = toggleGiftListItem(deal, giftListItems);
      setGiftListItems(next);
    },
    [giftListItems]
  );

  const handleGiftBought = useCallback(
    (key: string) => {
      const next = toggleGiftBought(key, giftListItems);
      setGiftListItems(next);
    },
    [giftListItems]
  );

  const handleBudgetChange = useCallback((val: string) => {
    const n = val === '' ? null : parseFloat(val);
    if (n !== null && isNaN(n)) return;
    setGiftBudgetState(n);
    setGiftBudget(n);
  }, []);

  // Gift list computed values
  const giftListEntries = Object.entries(giftListItems);
  const giftListCount = giftListEntries.length;
  const giftTotal = giftListEntries
    .filter(([, item]) => !item.bought && !item.is_carrier)
    .reduce((sum, [, item]) => sum + item.price_at_add, 0);
  const giftSaved = giftListEntries
    .filter(([, item]) => !item.bought && !item.is_carrier)
    .reduce((sum, [, item]) => {
      const deal = deals.find(d => d.product_name === item.product_name && d.retailer === item.retailer);
      return sum + (deal ? deal.price_list - deal.price_current : 0);
    }, 0);
  const giftBoughtCount = giftListEntries.filter(([, item]) => item.bought).length;

  // Group gift list by retailer
  const giftByRetailer = new Map<string, [string, typeof giftListItems[string]][]>();
  for (const entry of giftListEntries) {
    const retailer = entry[1].retailer;
    const existing = giftByRetailer.get(retailer);
    if (existing) existing.push(entry);
    else giftByRetailer.set(retailer, [entry]);
  }

  // Earliest deadline among gift list items
  const giftEarliestDeadline = (() => {
    let earliest: string | null = null;
    for (const [, item] of giftListEntries) {
      if (item.bought) continue;
      // Find this deal's sale_end or delivery cutoff
      const deal = deals.find(d => d.product_name === item.product_name && d.retailer === item.retailer);
      if (deal?.delivery_cutoff_standard && deal.delivery_cutoff_standard >= today) {
        if (!earliest || deal.delivery_cutoff_standard < earliest) earliest = deal.delivery_cutoff_standard;
      }
    }
    return earliest;
  })();

  // Pickup counts for filter
  const pickupVerifiedCount = deals.filter(d => d.pickup_state === 'pickup_verified').length;

  // Price adjustment counts for filter
  const priceAdjCount = deals.filter(d => d.price_adjustment_offered === true).length;

  // December strip for price adjustment
  const hasDealsEndingSoon = deals.some(d => {
    if (!d.delivery_cutoff_standard) return false;
    const cutoffDate = new Date(d.delivery_cutoff_standard + 'T23:59:59');
    const nowDate = new Date();
    return (cutoffDate.getTime() - nowDate.getTime()) / (1000 * 60 * 60) <= 48;
  });

  // Filter: valid gift bundles (both items on board and in stock, not $0 carrier)
  const validBundles = giftBundles.filter(b => {
    const main = deals.find(d => d.product_name === b.main_name || d.product_url === b.main_url);
    const addon = deals.find(d => d.product_name === b.add_on_name || d.product_url === b.add_on_url);
    if (!main || !addon) return false;
    if (!main.in_stock || !addon.in_stock) return false;
    if (isCarrierDeal(main) || isCarrierDeal(addon)) return false;
    return true;
  }).sort((a, b) => b.combined_discount_pct - a.combined_discount_pct).slice(0, 8);

  // Cheapest on the board map (Day 18)
  const cheapestMap = useMemo(() => findCheapestOnBoard(deals), [deals]);

  // ── Smart search: parse price constraints and apply fuzzy matching ──
  const { cleanQuery: parsedQuery, maxPrice: searchMaxPrice } = useMemo(
    () => parseSearchPrice(search),
    [search]
  );

  // Autocomplete suggestions — top 6 matching product names, respecting From/To price
  const suggestions = useMemo(() => {
    const q = parsedQuery.trim();
    if (q.length < 2) return [];
    const seen = new Set<string>();
    const results: { name: string; brand: string; price: number; category: string }[] = [];
    const minP = fromPrice ? parseFloat(fromPrice) : null;
    const maxP = toPrice ? parseFloat(toPrice) : null;
    const priceOk = (p: number) => {
      if (minP !== null && !isNaN(minP) && p < minP) return false;
      if (maxP !== null && !isNaN(maxP) && p > maxP) return false;
      return true;
    };
    // Exact substring matches first
    for (const d of deals) {
      if (seen.has(d.product_name)) continue;
      if (!priceOk(d.price_current)) continue;
      if (d.product_name.toLowerCase().includes(q.toLowerCase())) {
        seen.add(d.product_name);
        results.push({ name: d.product_name, brand: d.brand, price: d.price_current, category: d.category });
      }
      if (results.length >= 12) break;
    }
    // Then fuzzy matches
    if (results.length < 12) {
      for (const d of deals) {
        if (seen.has(d.product_name)) continue;
        if (!priceOk(d.price_current)) continue;
        const target = `${d.product_name} ${d.brand} ${d.category}`;
        if (fuzzyMatch(q, target)) {
          seen.add(d.product_name);
          results.push({ name: d.product_name, brand: d.brand, price: d.price_current, category: d.category });
        }
        if (results.length >= 12) break;
      }
    }
    // Sort by relevance so category matches rank higher, take top 6
    return results.sort((a, b) =>
      relevanceScore(q, { product_name: b.name, brand: b.brand, category: b.category }) -
      relevanceScore(q, { product_name: a.name, brand: a.brand, category: a.category })
    ).slice(0, 6);
  }, [parsedQuery, deals, fromPrice, toPrice]);

  // Apply filters
  let filtered = deals;

  if (parsedQuery.trim()) {
    const q = parsedQuery.trim().toLowerCase();
    filtered = filtered
      .filter((d) => {
        // Exact product name match (for links from search results with full titles)
        if (d.product_name.toLowerCase() === q) return true;
        // Substring match in product name
        if (d.product_name.toLowerCase().includes(q)) return true;
        // Fuzzy match across all fields
        const target = `${d.product_name} ${d.brand} ${d.category}`;
        return fuzzyMatch(q, target);
      })
      .sort((a, b) => relevanceScore(q, b) - relevanceScore(q, a));
  }

  // Apply inline price constraint from search query (e.g. "laptop under $800")
  if (searchMaxPrice !== null) {
    filtered = filtered.filter((d) => d.price_current > 0 && d.price_current <= searchMaxPrice);
  }

  // Apply visible From/To price range
  const fromPriceNum = fromPrice ? parseFloat(fromPrice) : null;
  const toPriceNum = toPrice ? parseFloat(toPrice) : null;
  if (fromPriceNum !== null && !isNaN(fromPriceNum)) {
    filtered = filtered.filter((d) => d.price_current >= fromPriceNum);
  }
  if (toPriceNum !== null && !isNaN(toPriceNum)) {
    filtered = filtered.filter((d) => d.price_current > 0 && d.price_current <= toPriceNum);
  }

  if (filterMode === "historical-low") {
    filtered = filtered.filter((d) => d.is_historical_low);
  } else if (filterMode === "biggest-savings") {
    filtered = [...filtered].sort((a, b) => b.discount_pct - a.discount_pct);
  } else if (filterMode === "christmas-delivery") {
    filtered = filtered.filter((d) => canArriveByChristmas(d, today));
  }

  if (activeCategory) {
    filtered = filtered.filter((d) => d.category === activeCategory);
  }

  if (activePriceBand === "under50") {
    filtered = filtered.filter((d) => d.price_current > 0 && d.price_current < 50);
  } else if (activePriceBand === "under100") {
    filtered = filtered.filter((d) => d.price_current > 0 && d.price_current < 100);
  } else if (activePriceBand === "under300") {
    filtered = filtered.filter((d) => d.price_current >= 100 && d.price_current < 300);
  } else if (activePriceBand === "under500") {
    filtered = filtered.filter((d) => d.price_current >= 300 && d.price_current < 500);
  } else if (activePriceBand === "under1000") {
    filtered = filtered.filter((d) => d.price_current >= 500 && d.price_current < 1000);
  } else if (activePriceBand === "1000plus") {
    filtered = filtered.filter((d) => d.price_current >= 1000);
  }

  // Day 25: Pickup filter
  if (pickupFilter) {
    filtered = filtered.filter((d) => d.pickup_state === 'pickup_verified');
  }

  // Day 27: Price adjustment filter
  if (priceAdjFilter) {
    filtered = filtered.filter((d) => d.price_adjustment_offered === true);
  }

  // ── Sort ──────────────────────────────────────────────────────────
  if (sortMode === "best-deal") {
    filtered = [...filtered].sort((a, b) => b.discount_pct - a.discount_pct);
  } else if (sortMode === "price-low") {
    filtered = [...filtered].sort((a, b) => a.price_current - b.price_current);
  } else if (sortMode === "price-high") {
    filtered = [...filtered].sort((a, b) => b.price_current - a.price_current);
  } else if (sortMode === "newest") {
    filtered = [...filtered].sort((a, b) => {
      const aDate = a.first_posted_at || '0000-00-00';
      const bDate = b.first_posted_at || '0000-00-00';
      return bDate.localeCompare(aDate);
    });
  }

  // Pagination: slice filtered for display, track total for "Load More"
  const totalFiltered = filtered.length;
  const paginatedFiltered = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < totalFiltered;

  // When user is actively filtering, show flat list (no category grouping, no rails)
  const isFiltering = !!(search.trim() || fromPrice || toPrice || activeCategory || activePriceBand || sortMode !== "relevance");

  const grouped = groupByCategory(paginatedFiltered);
  const presentCategories = Array.from(grouped.keys());

  // All categories present in today's feed for the filter chips (uses normalized values)
  // Use the filtered set (before category filter) so counts reflect active search/price filters
  const filteredBeforeCategory = (() => {
    let f = deals;
    if (parsedQuery.trim()) {
      const q = parsedQuery.trim().toLowerCase();
      f = f.filter((d) => { const target = `${d.product_name} ${d.brand} ${d.category}`; return fuzzyMatch(q, target); });
    }
    if (searchMaxPrice !== null) f = f.filter((d) => d.price_current > 0 && d.price_current <= searchMaxPrice);
    const fpn = fromPrice ? parseFloat(fromPrice) : null;
    const tpn = toPrice ? parseFloat(toPrice) : null;
    if (fpn !== null && !isNaN(fpn)) f = f.filter((d) => d.price_current >= fpn);
    if (tpn !== null && !isNaN(tpn)) f = f.filter((d) => d.price_current > 0 && d.price_current <= tpn);
    if (filterMode === "historical-low") f = f.filter((d) => d.is_historical_low);
    if (filterMode === "christmas-delivery") f = f.filter((d) => canArriveByChristmas(d, today));
    if (activePriceBand === "under50") f = f.filter((d) => d.price_current > 0 && d.price_current < 50);
    else if (activePriceBand === "under100") f = f.filter((d) => d.price_current > 0 && d.price_current < 100);
    else if (activePriceBand === "under300") f = f.filter((d) => d.price_current >= 100 && d.price_current < 300);
    else if (activePriceBand === "under500") f = f.filter((d) => d.price_current >= 300 && d.price_current < 500);
    else if (activePriceBand === "under1000") f = f.filter((d) => d.price_current >= 500 && d.price_current < 1000);
    else if (activePriceBand === "1000plus") f = f.filter((d) => d.price_current >= 1000);
    if (pickupFilter) f = f.filter((d) => d.pickup_state === 'pickup_verified');
    if (priceAdjFilter) f = f.filter((d) => d.price_adjustment_offered === true);
    return f;
  })();
  const categoryCounts = new Map<string, number>();
  for (const d of filteredBeforeCategory) {
    categoryCounts.set(d.category, (categoryCounts.get(d.category) || 0) + 1);
  }
  const allCategories = Array.from(categoryCounts.keys()).sort(
    (a, b) =>
      (CATEGORY_ORDER.indexOf(a as any) ?? 99) -
      (CATEGORY_ORDER.indexOf(b as any) ?? 99)
  );

  // ── Deal of the Day computation (rotates daily) ──────────────────
  const dealOfTheDay = (() => {
    const candidates = deals.filter((d) => d.price_current > 0 && !isCarrierDeal(d));
    if (candidates.length === 0) return null;

    // Score all candidates
    const scored: { deal: TechDeal; score: number }[] = [];
    for (const d of candidates) {
      let score = d.discount_pct * 2;
      if (d.is_historical_low) score += 50;
      if (d.first_posted_at === feedDate) score += 30;
      if (d.price_90d_low && d.price_90d_low > 0 && d.price_current <= d.price_90d_low) score += 20;
      if (score >= 30) scored.push({ deal: d, score });
    }

    if (scored.length === 0) return null;

    // Stable pick: hash(feedDate+dealId) per deal, pick highest
    // Adding/removing other deals cannot change today's pick
    function stableHash(s: string) {
      let h = 0;
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
      return Math.abs(h);
    }
    let pick = scored[0];
    let bestHash = 0;
    for (const entry of scored) {
      const h = stableHash(feedDate + entry.deal.id);
      if (h > bestHash) { bestHash = h; pick = entry; }
    }

    const verdict = getVerdict(pick.deal, feedDate);
    return { deal: pick.deal, score: pick.score, verdict };
  })();

  return (
    <div>
      {/* SR-only h1 for heading hierarchy — visible h1 appears in the main header below */}
      <h1 className="sr-only" style={{ scrollMarginTop: "80px" }}>Tech Deals</h1>

      {/* Header */}
      <div className="mb-8" style={{ scrollMarginTop: "80px" }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500">
                <Tag className="h-5 w-5 text-white" />
              </div>
              <p className="text-3xl font-extrabold sm:text-4xl" aria-hidden="true">
                Tech <span className="gradient-text">Deals</span>
              </p>
            </div>
            <p className="text-muted">
              {totalDeals} verified {totalDeals === 1 ? "deal" : "deals"}
              {(() => {
                const todayPT = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })).toISOString().split("T")[0];
                if (feedDate === todayPT) {
                  return <> for {new Date(feedDate + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</>;
                }
                return null;
              })()}
            </p>
          </div>

          {/* Search with autocomplete */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div ref={searchRef} className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                ref={inputRef}
                type="text"
                placeholder={`Search ${totalCount || deals.length} deals — try "laptop under $800"...`}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowSuggestions(true);
                  setSelectedSuggestion(-1);
                }}
                onFocus={() => search.trim().length >= 2 && setShowSuggestions(true)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setSelectedSuggestion(prev => Math.min(prev + 1, suggestions.length - 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setSelectedSuggestion(prev => Math.max(prev - 1, -1));
                  } else if (e.key === 'Enter' && selectedSuggestion >= 0 && suggestions[selectedSuggestion]) {
                    e.preventDefault();
                    setSearch(suggestions[selectedSuggestion].name);
                    setShowSuggestions(false);
                  } else if (e.key === 'Escape') {
                    setShowSuggestions(false);
                  }
                }}
                className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
              {search && (
                <button
                  onClick={() => { setSearch(""); setShowSuggestions(false); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted hover:bg-surface-hover hover:text-foreground transition-colors"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              {/* Autocomplete dropdown */}
              {showSuggestions && suggestions.length > 0 && search.trim().length >= 2 && (
                <div className="absolute z-[60] mt-1 w-full rounded-xl border border-border bg-surface shadow-2xl overflow-hidden">
                  {suggestions.map((s, i) => (
                    <button
                      key={s.name}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSearch(s.name);
                        setShowSuggestions(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 flex items-center gap-3 text-sm transition-colors ${
                        i === selectedSuggestion
                          ? "bg-[var(--tint)] text-[var(--primary)]"
                          : "hover:bg-surface-hover text-foreground"
                      }`}
                    >
                      <Search className="h-3.5 w-3.5 flex-shrink-0 text-muted" />
                      <div className="flex-1 min-w-0">
                        <p className="truncate font-medium text-xs">{s.name}</p>
                        <p className="text-[10px] text-muted truncate">{s.brand} &middot; {s.category} &middot; {formatPrice(s.price)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* From/To Price */}
            <div className="flex items-center gap-1.5">
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted">$</span>
                <input
                  type="number"
                  min={0}
                  placeholder="From"
                  value={fromPrice}
                  onChange={(e) => setFromPrice(e.target.value)}
                  className="w-20 sm:w-24 rounded-xl border border-border bg-surface py-2.5 pl-6 pr-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  aria-label="From price"
                />
              </div>
              <span className="text-xs text-muted">–</span>
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted">$</span>
                <input
                  type="number"
                  min={0}
                  placeholder="To"
                  value={toPrice}
                  onChange={(e) => setToPrice(e.target.value)}
                  className="w-20 sm:w-24 rounded-xl border border-border bg-surface py-2.5 pl-6 pr-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  aria-label="To price"
                />
              </div>
              {(fromPrice || toPrice) && (
                <button
                  onClick={() => { setFromPrice(""); setToPrice(""); }}
                  className="rounded-lg p-1.5 text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
                  aria-label="Clear price range"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              {/* Inverted range warning */}
              {fromPrice && toPrice && parseFloat(fromPrice) > parseFloat(toPrice) && (
                <button
                  onClick={() => { setFromPrice(toPrice); setToPrice(fromPrice); }}
                  className="flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[10px] font-medium text-amber-400 hover:bg-amber-500/25 transition-colors whitespace-nowrap"
                  title="Click to swap values"
                >
                  <ArrowUpDown className="h-3 w-3" />
                  Range inverted — tap to swap
                </button>
              )}
            </div>

            {/* Sort dropdown */}
            <div ref={sortRef} className="relative">
              <button
                onClick={() => setShowSortMenu(!showSortMenu)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all whitespace-nowrap ${
                  sortMode !== "relevance"
                    ? "border-[var(--primary)] bg-[var(--tint)] text-[var(--primary)]"
                    : "border-border bg-surface text-muted hover:text-foreground hover:bg-surface-hover"
                }`}
                aria-label="Sort deals"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {sortMode === "relevance" ? "Sort" : sortMode === "best-deal" ? "Best deal" : sortMode === "price-low" ? "Price: Low" : sortMode === "price-high" ? "Price: High" : "Newest"}
                </span>
                <ChevronDown className="h-3 w-3" />
              </button>
              {showSortMenu && (
                <div className="absolute right-0 z-50 mt-1 w-48 rounded-xl border border-border bg-surface shadow-xl overflow-hidden">
                  {([
                    { key: "relevance" as SortMode, label: "Relevance", icon: <Sparkles className="h-3.5 w-3.5" /> },
                    { key: "best-deal" as SortMode, label: "Best deal (% off)", icon: <TrendingDown className="h-3.5 w-3.5" /> },
                    { key: "price-low" as SortMode, label: "Price: Low to High", icon: <ArrowDown className="h-3.5 w-3.5" /> },
                    { key: "price-high" as SortMode, label: "Price: High to Low", icon: <TrendingUp className="h-3.5 w-3.5" /> },
                    { key: "newest" as SortMode, label: "Newest first", icon: <Clock className="h-3.5 w-3.5" /> },
                  ]).map(({ key, label, icon }) => (
                    <button
                      key={key}
                      onClick={() => { setSortMode(key); setShowSortMenu(false); }}
                      className={`w-full text-left px-4 py-2.5 flex items-center gap-2.5 text-xs transition-colors ${
                        sortMode === key
                          ? "bg-[var(--tint)] text-[var(--primary)] font-semibold"
                          : "hover:bg-surface-hover text-foreground"
                      }`}
                    >
                      {icon}
                      {label}
                      {sortMode === key && <Check className="h-3 w-3 ml-auto" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Freshness line — hidden when filtering to save viewport */}
        {!isFiltering && lastVerified && (
          <p className="mt-3 text-xs text-muted">
            Prices verified {formatVerifiedDate(lastVerified)} — prices and
            stock can change; the retailer&apos;s page is final.
          </p>
        )}

        {/* Search result count with active filters */}
        {(search.trim() || fromPrice || toPrice) && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-[var(--primary)]">
              {totalFiltered} {totalFiltered !== 1 ? "results" : "result"}
              {search.trim() && <> for &lsquo;{search.trim()}&rsquo;</>}
            </p>
            {searchMaxPrice !== null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                <DollarSign className="h-3 w-3" /> Under {formatPrice(searchMaxPrice)}
              </span>
            )}
            {fromPriceNum !== null && !isNaN(fromPriceNum) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                From {formatPrice(fromPriceNum)}
              </span>
            )}
            {toPriceNum !== null && !isNaN(toPriceNum) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                Up to {formatPrice(toPriceNum)}
              </span>
            )}
            {(search.trim() || fromPrice || toPrice) && (
              <button
                onClick={() => { setSearch(""); setFromPrice(""); setToPrice(""); }}
                className="text-xs text-muted hover:text-[var(--primary)] underline"
              >
                Clear all
              </button>
            )}
          </div>
        )}
      </div>

      {/* Deal of the Day hero — hidden when filtering */}
      {!isFiltering && dealOfTheDay && (
        <div
          className="mb-8 rounded-2xl border-2 p-6 shadow-lg"
          style={{
            borderColor: "var(--primary)",
            background: "linear-gradient(135deg, #FDF2F6, #FFFFFF, #FDF2F6)",
            boxShadow: "0 8px 32px rgba(128, 28, 69, 0.12)",
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">⭐</span>
            <h2 className="text-xl font-extrabold" style={{ color: "var(--primary)" }}>Deal of the Day</h2>
            {(() => {
              const todayPT = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })).toISOString().split("T")[0];
              const isToday = feedDate === todayPT;
              const feedLabel = new Date(feedDate + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
              return isToday ? (
                <span className="text-xs font-medium ml-auto" style={{ color: "var(--muted)" }}>{feedLabel}</span>
              ) : null;
            })()}
          </div>

          <div className="flex flex-col sm:flex-row gap-6">
            {/* Product image */}
            {dealOfTheDay.deal.image_url && (
              <div className="flex-shrink-0 w-full sm:w-48 h-48 rounded-xl bg-white flex items-center justify-center p-4 border" style={{ borderColor: "var(--line)" }}>
                <img
                  src={proxyImg(dealOfTheDay.deal.image_url)}
                  alt={dealOfTheDay.deal.product_name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}

            {/* Deal details */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: "var(--tint)", color: "var(--primary)" }}>
                  {dealOfTheDay.deal.retailer}
                </span>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">
                  {CATEGORY_ICONS[dealOfTheDay.deal.category] || "📦"} {dealOfTheDay.deal.category}
                </span>
              </div>

              <h3 className="text-lg font-bold leading-snug mb-3" style={{ color: "var(--ink)" }}>
                {dealOfTheDay.deal.product_name}
              </h3>

              {/* Pricing row */}
              <div className="flex flex-wrap items-baseline gap-3 mb-3">
                <span className="text-3xl font-extrabold" style={{ color: "var(--primary)" }}>
                  {formatPrice(dealOfTheDay.deal.price_current)}
                </span>
                {dealOfTheDay.deal.price_list > dealOfTheDay.deal.price_current && (
                  <span className="text-lg text-gray-400 line-through">
                    {formatPrice(dealOfTheDay.deal.price_list)}
                  </span>
                )}
                {dealOfTheDay.deal.discount_pct > 0 && (
                  <span className="inline-flex items-center rounded-full px-3 py-1 text-sm font-bold text-white" style={{ background: "#dc2626" }}>
                    -{Math.round(dealOfTheDay.deal.discount_pct)}%
                  </span>
                )}
              </div>

              {/* Verdict badge */}
              {dealOfTheDay.verdict && (
                <div className="mb-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                      dealOfTheDay.verdict.color === "green"
                        ? "bg-emerald-100 text-emerald-700"
                        : dealOfTheDay.verdict.color === "amber"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {dealOfTheDay.verdict.icon} {dealOfTheDay.verdict.type === "new_low" ? "New Historical Low" : dealOfTheDay.verdict.type === "at_low" ? "At Tracked Low" : dealOfTheDay.verdict.type === "wait" ? "Was Cheaper Before" : "Price Rose"}
                  </span>
                </div>
              )}

              <p className="text-xs mb-4" style={{ color: "var(--muted)" }}>
                Selected for best value today
              </p>

              {/* CTA button */}
              <a
                href={dealOfTheDay.deal.product_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white transition-all hover:brightness-110 shadow-md"
                style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-light))", boxShadow: "0 4px 16px rgba(128, 28, 69, 0.3)" }}
              >
                Get This Deal
                <Zap className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Moved Overnight rail — hidden when filtering */}
      {!isFiltering && sortedMovedDeals.length > 0 && previousFeedDate && (
        <div className="mb-6 rounded-2xl border bg-gradient-to-r from-[var(--tint)] via-white to-[var(--tint)] p-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-3 py-1 text-xs font-bold text-white">
              <TrendingUp className="h-3 w-3" /> Moved Overnight
            </span>
            <span className="text-xs text-muted">
              {sortedMovedDeals.length} {sortedMovedDeals.length !== 1 ? "prices" : "price"} moved overnight: {droppedDeals.length} dropped, {roseDeals.length} rose
            </span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 mt-3">
            {sortedMovedDeals.map(({ deal, move }) => (
              <a
                key={deal.id}
                href={deal.product_url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex-shrink-0 w-[220px] rounded-xl border bg-white p-3 hover:shadow-md transition-all ${
                  move.direction === 'dropped'
                    ? 'border-emerald-200 hover:border-emerald-400'
                    : 'border-red-200 hover:border-red-400'
                }`}
              >
                {deal.image_url && (
                  <div className="h-20 w-full rounded-lg bg-gray-50 flex items-center justify-center p-2 mb-2">
                    <img
                      src={deal.image_url.startsWith("https://muse.ai") ? `/api/img?url=${encodeURIComponent(deal.image_url)}` : deal.image_url}
                      alt={deal.product_name}
                      className="max-h-full max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                )}
                <p className="text-xs font-semibold leading-snug line-clamp-2 text-gray-900">{deal.product_name}</p>
                <div className="mt-1.5 flex items-baseline gap-1.5 text-xs">
                  <span className="text-muted line-through">{formatPrice(move.oldPrice)}</span>
                  <span className="font-extrabold text-sm">
                    {move.direction === 'dropped' ? (
                      <span className="text-emerald-600">{formatPrice(move.newPrice)}</span>
                    ) : (
                      <span className="text-red-600">{formatPrice(move.newPrice)}</span>
                    )}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  {move.direction === 'dropped' ? (
                    <span className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      ▼ {formatPrice(Math.abs(move.dollarChange))}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                      ▲ {formatPrice(Math.abs(move.dollarChange))}
                    </span>
                  )}
                  <span className={`text-[10px] font-semibold ${move.direction === 'dropped' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {move.direction === 'dropped' ? '' : '+'}{Math.round(move.pctChange)}%
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Hold List rail — hidden when filtering */}
      {!isFiltering && holdListDeals.length >= 2 && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-amber-50/30 to-amber-50 p-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-3 py-1 text-xs font-bold text-white">
              <ShieldAlert className="h-3 w-3" /> Hold List — priced above recent low ({holdListDeals.length})
            </span>
          </div>
          <p className="mb-3 text-[11px] text-amber-800/70">
            These deals cost more than their recent low. Consider waiting for a better price.
          </p>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {holdListDeals.map((deal) => {
              const overpay = getHoldOverpay(deal);
              return (
                <a
                  key={deal.id}
                  href={deal.product_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 w-[220px] rounded-xl border border-amber-200 bg-white p-3 hover:border-amber-400 hover:shadow-md transition-all"
                >
                  {deal.image_url && (
                    <div className="h-20 w-full rounded-lg bg-gray-50 flex items-center justify-center p-2 mb-2">
                      <img
                        src={deal.image_url.startsWith("https://muse.ai") ? `/api/img?url=${encodeURIComponent(deal.image_url)}` : deal.image_url}
                        alt={deal.product_name}
                        className="max-h-full max-w-full object-contain"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <p className="text-xs font-semibold leading-snug line-clamp-2 text-gray-900">{deal.product_name}</p>
                  <div className="mt-1.5 flex items-baseline gap-1.5 text-xs">
                    <span className="font-extrabold text-sm text-red-600">
                      ▲ {formatPrice(deal.price_current)}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-emerald-600 font-medium">
                    Fair price: {formatPrice(deal.price_90d_low!)}
                  </div>
                  <div className="mt-1.5">
                    <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                      You&apos;d overpay: {formatPrice(overpay)}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* Black Friday strip */}
      {!isFiltering && bfMessage && (
        <div className="mb-6 rounded-2xl border border-[var(--primary)] bg-gradient-to-r from-[var(--tint)] via-white to-[var(--tint)] px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-lg flex-shrink-0">{daysToBF > 0 ? '\uD83D\uDDD3\uFE0F' : '\uD83C\uDF1F'}</span>
            <div>
              <p className="text-sm font-semibold text-[var(--ink)] leading-relaxed">
                {bfMessage}
              </p>
              <div className="mt-2 flex flex-wrap gap-3 text-xs">
                {verdictCounts.newLow > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 font-medium text-emerald-700">
                    {verdictCounts.newLow} new low{verdictCounts.newLow !== 1 ? 's' : ''}
                  </span>
                )}
                {verdictCounts.atLow > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-600">
                    {verdictCounts.atLow} at tracked low
                  </span>
                )}
                {verdictCounts.wait > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-medium text-amber-700">
                    {verdictCounts.wait} were cheaper
                  </span>
                )}
                {verdictCounts.priceRose > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 font-medium text-red-700">
                    {verdictCounts.priceRose} price rose
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hide non-essential sections when user is actively filtering */}
      {/* "Gone since yesterday" strip */}
      {!isFiltering && goneDeals.length > 0 && previousFeedDate && (
        <div className="mb-4 rounded-xl border bg-[var(--tint)] px-4 py-2.5 flex items-center gap-2">
          <span className="text-sm">📉</span>
          <p className="text-xs font-medium text-[var(--primary)]/80">
            {goneDeals.length} deal{goneDeals.length !== 1 ? "s" : ""} ended overnight{goneCategoryInfo}
          </p>
        </div>
      )}

      {/* New Today / Latest Additions strip — hidden when filtering */}
      {!isFiltering && stripDeals.length > 0 && (
        <div className="mb-6 rounded-2xl border bg-gradient-to-r from-[var(--tint)] via-white to-[var(--tint)] p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-3 py-1 text-xs font-bold text-white">
              ✦ {stripTitle}
            </span>
            <span className="text-xs text-muted">
              {stripDeals.length} deal{stripDeals.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {stripDeals.map((deal) => (
              <a
                key={deal.id}
                href={deal.product_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 w-[200px] rounded-xl border bg-white p-3 hover:border-[var(--primary)] hover:shadow-md transition-all"
              >
                {deal.image_url && (
                  <div className="h-20 w-full rounded-lg bg-gray-50 flex items-center justify-center p-2 mb-2">
                    <img
                      src={deal.image_url.startsWith("https://muse.ai") ? `/api/img?url=${encodeURIComponent(deal.image_url)}` : deal.image_url}
                      alt={deal.product_name}
                      className="max-h-full max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                )}
                <p className="text-xs font-semibold leading-snug line-clamp-2 text-gray-900">{deal.product_name}</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-sm font-extrabold text-emerald-600">{formatPrice(deal.price_current)}</span>
                  {deal.price_list > deal.price_current && (
                    <span className="text-[10px] text-gray-400 line-through">{formatPrice(deal.price_list)}</span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  {deal.is_historical_low && (
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">LOW</span>
                  )}
                  {deal.discount_pct > 0 && (
                    <span className="text-[10px] font-bold text-red-500">-{Math.round(deal.discount_pct)}%</span>
                  )}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Hide all discovery rails when user is actively filtering */}
      {!isFiltering && (<>
      {/* Lowest Ever rail */}
      {(() => {
        const lowestEver = deals
          .filter((d) => d.is_historical_low || (d.price_90d_low && d.price_90d_low > 0 && d.price_current <= d.price_90d_low))
          .sort((a, b) => b.discount_pct - a.discount_pct)
          .slice(0, 10);
        if (lowestEver.length === 0) return null;
        return (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-emerald-50 p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
                <TrendingDown className="h-3 w-3" /> Lowest Ever
              </span>
              <span className="text-xs text-muted">{lowestEver.length} at tracked lows</span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {lowestEver.map((deal) => (
                <a
                  key={deal.id}
                  href={deal.product_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 w-[200px] rounded-xl border border-emerald-100 bg-white p-3 hover:border-emerald-300 hover:shadow-md transition-all"
                >
                  {deal.image_url && (
                    <div className="h-20 w-full rounded-lg bg-gray-50 flex items-center justify-center p-2 mb-2">
                      <img
                        src={deal.image_url.startsWith("https://muse.ai") ? `/api/img?url=${encodeURIComponent(deal.image_url)}` : deal.image_url}
                        alt={deal.product_name}
                        className="max-h-full max-w-full object-contain"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <p className="text-xs font-semibold leading-snug line-clamp-2 text-gray-900">{deal.product_name}</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-sm font-extrabold text-emerald-600">{formatPrice(deal.price_current)}</span>
                    {deal.price_list > deal.price_current && (
                      <span className="text-[10px] text-gray-400 line-through">{formatPrice(deal.price_list)}</span>
                    )}
                  </div>
                  <span className="mt-1 inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">
                    LOWEST TRACKED
                  </span>
                </a>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Last Chance rail — deals live 14+ days */}
      {lastChanceDeals.length > 0 && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-white to-amber-50 p-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white">
              ⏳ Last Chance
            </span>
            <span className="text-xs text-muted">{lastChanceDeals.length} deal{lastChanceDeals.length !== 1 ? "s" : ""}</span>
          </div>
          <p className="mb-3 text-[11px] text-muted">
            These deals have run unusually long and can be pulled by the retailer at any time.
          </p>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {lastChanceDeals.map((deal) => (
              <a
                key={deal.id}
                href={deal.product_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 w-[200px] rounded-xl border border-amber-200 bg-white p-3 hover:border-amber-400 hover:shadow-md transition-all"
              >
                {deal.image_url && (
                  <div className="h-20 w-full rounded-lg bg-gray-50 flex items-center justify-center p-2 mb-2">
                    <img
                      src={deal.image_url.startsWith("https://muse.ai") ? `/api/img?url=${encodeURIComponent(deal.image_url)}` : deal.image_url}
                      alt={deal.product_name}
                      className="max-h-full max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                )}
                <p className="text-xs font-semibold leading-snug line-clamp-2 text-gray-900">{deal.product_name}</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-sm font-extrabold text-emerald-600">{formatPrice(deal.price_current)}</span>
                  {deal.price_list > deal.price_current && (
                    <span className="text-[10px] text-gray-400 line-through">{formatPrice(deal.price_list)}</span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-700">
                    LAST CHANCE
                  </span>
                  <span className="text-[10px] text-muted">
                    Day {getDealAgeDays(deal.first_posted_at, feedDate) + 1}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* My Watchlist rail */}
      {(watchedOnBoard.length > 0 || goneWatchedNames.length > 0) && (
        <div className="mb-6 rounded-2xl border border-[var(--primary)] bg-gradient-to-r from-[var(--tint)] via-white to-[var(--tint)] p-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-3 py-1 text-xs font-bold text-white">
              <Eye className="h-3 w-3" /> My Watchlist ({watchedOnBoard.length})
            </span>
            {droppedCount > 0 && (
              <span className="text-xs font-medium text-emerald-600">
                {droppedCount} of your watches dropped
              </span>
            )}
          </div>

          {/* Watched deals still on the board */}
          {watchedOnBoard.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-2 mt-3">
              {watchedOnBoard.map((deal) => {
                const w = watchedDeals[deal.product_name];
                if (!w) return null;
                const carrier = isCarrierDeal(deal);
                const priceDiff = deal.price_current - w.price_at_watch;
                const showBadge = !carrier && w.price_at_watch > 0;
                const dropped = showBadge && priceDiff < 0;
                const rose = showBadge && priceDiff > 0;
                const atLow =
                  deal.price_90d_low != null &&
                  deal.price_90d_low > 0 &&
                  deal.price_current <= deal.price_90d_low;

                return (
                  <div
                    key={deal.id}
                    className="flex-shrink-0 w-[220px] rounded-xl border bg-white p-3 hover:border-[var(--primary)] hover:shadow-md transition-all relative"
                  >
                    {deal.image_url && (
                      <div className="h-20 w-full rounded-lg bg-gray-50 flex items-center justify-center p-2 mb-2">
                        <img
                          src={proxyImg(deal.image_url)}
                          alt={deal.product_name}
                          className="max-h-full max-w-full object-contain"
                          loading="lazy"
                        />
                      </div>
                    )}
                    <p className="text-xs font-semibold leading-snug line-clamp-2 text-gray-900">
                      {deal.product_name}
                    </p>

                    {/* Price when watched -> current */}
                    <div className="mt-1.5 flex items-baseline gap-1.5 text-xs">
                      <span className="text-muted line-through">
                        {formatPrice(w.price_at_watch)}
                      </span>
                      <span className="font-bold text-sm text-emerald-600">
                        {formatPrice(deal.price_current)}
                      </span>
                    </div>

                    {/* Badges */}
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {dropped && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">
                          <ArrowDown className="h-2.5 w-2.5" />
                          DROPPED {formatPrice(Math.abs(priceDiff))}
                        </span>
                      )}
                      {rose && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold text-red-700">
                          <TrendingUp className="h-2.5 w-2.5" />
                          ROSE {formatPrice(Math.abs(priceDiff))}
                        </span>
                      )}
                      {atLow && (
                        <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                          AT ITS LOW
                        </span>
                      )}
                    </div>

                    {/* Unwatch button */}
                    <button
                      onClick={() => handleWatch(deal)}
                      className="mt-2 flex items-center gap-1 text-[10px] font-medium text-[var(--primary)]/60 hover:text-[var(--primary)] transition-colors"
                    >
                      <Eye className="h-3 w-3" /> Unwatch
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Gone from the board */}
          {goneWatchedNames.length > 0 && (
            <p className="mt-2 text-[11px] text-muted">
              Gone from the board: {goneWatchedNames.join(", ")}
            </p>
          )}
        </div>
      )}

      {/* Gifts Under $100 rail */}
      {giftsUnder100.length >= 2 && (
        <div className="mb-6 rounded-2xl border border-pink-200 bg-gradient-to-r from-pink-50 via-white to-pink-50 p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-600 px-3 py-1 text-xs font-bold text-white">
              🎁 Gifts Under $100 ({giftsUnder100.length})
            </span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {giftsUnder100.map((deal) => (
              <a
                key={deal.id}
                href={deal.product_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 w-[200px] rounded-xl border border-pink-100 bg-white p-3 hover:border-pink-300 hover:shadow-md transition-all relative"
              >
                {deal.price_current < 25 && (
                  <span className="absolute -top-2 -right-2 z-10 rounded-full bg-pink-600 px-2 py-0.5 text-[9px] font-bold text-white shadow-md">
                    Under $25
                  </span>
                )}
                {deal.image_url && (
                  <div className="h-20 w-full rounded-lg bg-gray-50 flex items-center justify-center p-2 mb-2">
                    <img
                      src={deal.image_url.startsWith("https://muse.ai") ? `/api/img?url=${encodeURIComponent(deal.image_url)}` : deal.image_url}
                      alt={deal.product_name}
                      className="max-h-full max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                )}
                <p className="text-xs font-semibold leading-snug line-clamp-2 text-gray-900">{deal.product_name}</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-sm font-extrabold text-emerald-600">{formatPrice(deal.price_current)}</span>
                  {deal.price_list > deal.price_current && (
                    <span className="text-[10px] text-gray-400 line-through">{formatPrice(deal.price_list)}</span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  {deal.is_historical_low && (
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">LOW</span>
                  )}
                  {deal.discount_pct > 0 && (
                    <span className="text-[10px] font-bold text-red-500">-{Math.round(deal.discount_pct)}%</span>
                  )}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Arrives by Christmas rail */}
      {christmasDeals.length > 0 && (
        <div className="mb-6 rounded-2xl border border-green-300 bg-gradient-to-r from-green-50 via-white to-red-50 p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-700 px-3 py-1 text-xs font-bold text-white">
              🎄 Arrives by Christmas ({christmasDeals.length})
            </span>
            <span className="text-xs text-muted">Sorted by order-by date (soonest first)</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {christmasDeals.slice(0, 15).map((deal) => {
              const xmasStatus = getChristmasDeliveryStatus(deal, today);
              const cutoffDisplay = deal.delivery_cutoff_standard && deal.delivery_cutoff_standard >= today
                ? new Date(deal.delivery_cutoff_standard + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                : deal.delivery_cutoff_expedited
                ? new Date(deal.delivery_cutoff_expedited + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' (express)'
                : '';
              return (
                <a
                  key={deal.id}
                  href={deal.product_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 w-[220px] rounded-xl border border-green-200 bg-white p-3 hover:border-green-400 hover:shadow-md transition-all"
                >
                  {deal.image_url && (
                    <div className="h-20 w-full rounded-lg bg-gray-50 flex items-center justify-center p-2 mb-2">
                      <img
                        src={deal.image_url.startsWith("https://muse.ai") ? `/api/img?url=${encodeURIComponent(deal.image_url)}` : deal.image_url}
                        alt={deal.product_name}
                        className="max-h-full max-w-full object-contain"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <p className="text-xs font-semibold leading-snug line-clamp-2 text-gray-900">{deal.product_name}</p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-sm font-extrabold text-emerald-600">{formatPrice(deal.price_current)}</span>
                    {deal.price_list > deal.price_current && (
                      <span className="text-[10px] text-gray-400 line-through">{formatPrice(deal.price_list)}</span>
                    )}
                  </div>
                  <div className="mt-1.5">
                    {xmasStatus && xmasStatus.type === 'last_day' ? (
                      <span className="rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold text-red-700">
                        LAST DAY!
                      </span>
                    ) : (
                      <span className="rounded bg-green-100 px-1.5 py-0.5 text-[9px] font-bold text-green-700">
                        Order by {cutoffDisplay}
                      </span>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {/* Complete the Gift bundles rail (Day 24) */}
      {validBundles.length > 0 && (
        <div className="mb-6 rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 via-white to-pink-50 p-5">
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-600 px-3 py-1 text-xs font-bold text-white">
              <Gift className="h-3 w-3" /> Complete the gift ({validBundles.length})
            </span>
          </div>
          <p className="mb-3 text-[11px]" style={{ color: "var(--muted)" }}>
            Pairs already on today&apos;s board &mdash; combined price, both links direct to the retailer.
          </p>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {validBundles.map((bundle, i) => (
              <div key={i} className="flex-shrink-0 w-[300px] rounded-xl border border-purple-100 bg-white p-4 hover:shadow-md transition-all">
                {/* Two thumbnails */}
                <div className="flex items-center gap-2 mb-3">
                  {bundle.main_image_url && (
                    <div className="h-16 w-16 rounded-lg bg-gray-50 flex items-center justify-center p-1.5 flex-shrink-0">
                      <img src={bundle.main_image_url} alt={bundle.main_name || 'Bundle main product'} className="max-h-full max-w-full object-contain" loading="lazy" />
                    </div>
                  )}
                  <span className="text-lg font-bold" style={{ color: "var(--primary)" }}>+</span>
                  {bundle.add_on_image_url && (
                    <div className="h-16 w-16 rounded-lg bg-gray-50 flex items-center justify-center p-1.5 flex-shrink-0">
                      <img src={bundle.add_on_image_url} alt={bundle.add_on_name || 'Bundle add-on product'} className="max-h-full max-w-full object-contain" loading="lazy" />
                    </div>
                  )}
                </div>
                <p className="text-[10px] font-medium mb-1" style={{ color: "var(--muted)" }}>{bundle.label}</p>
                <p className="text-xs font-semibold leading-snug line-clamp-1" style={{ color: "var(--ink)" }}>{bundle.main_name}</p>
                <p className="text-xs leading-snug line-clamp-1 mb-2" style={{ color: "var(--muted)" }}>+ {bundle.add_on_name}</p>
                {/* Pricing */}
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-lg font-extrabold text-emerald-600">{formatPrice(bundle.combined_total)}</span>
                  {bundle.combined_list > bundle.combined_total && (
                    <span className="text-xs text-gray-400 line-through">{formatPrice(bundle.combined_list)}</span>
                  )}
                  {bundle.combined_discount_pct > 0 && (
                    <span className="text-xs font-bold text-red-500">-{Math.round(bundle.combined_discount_pct)}%</span>
                  )}
                </div>
                {bundle.combined_savings > 0 && (
                  <p className="text-[10px] font-medium text-emerald-600 mb-3">
                    Saves {formatPrice(bundle.combined_savings)} vs combined list
                  </p>
                )}
                {/* Two shop buttons */}
                <div className="flex gap-2">
                  <a href={bundle.main_url} target="_blank" rel="noopener noreferrer"
                    className="flex-1 text-center rounded-lg py-2 text-[11px] font-bold text-white" style={{ background: "var(--primary)" }}>
                    {bundle.main_retailer} &mdash; {formatPrice(bundle.main_price)}
                  </a>
                  <a href={bundle.add_on_url} target="_blank" rel="noopener noreferrer"
                    className="flex-1 text-center rounded-lg py-2 text-[11px] font-bold text-white" style={{ background: "var(--primary)" }}>
                    {bundle.add_on_retailer} &mdash; {formatPrice(bundle.add_on_price)}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Price adjustment December strip (Day 27) */}
      {priceAdjCount > 0 && hasDealsEndingSoon && (
        <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50/50 px-4 py-2.5 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-blue-600 flex-shrink-0" />
          <p className="text-xs font-medium text-blue-800">
            Buying against tonight&apos;s deadline? {priceAdjCount} of today&apos;s deals refund the difference if the price drops after you buy.
          </p>
        </div>
      )}

      </>)}

      {/* Filter bar */}
      <div className="mb-6 space-y-3">
        {/* Mode filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterMode("all")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              filterMode === "all"
                ? "shadow-lg"
                : "bg-surface text-muted hover:text-foreground hover:bg-surface-hover"
            }`}
            style={filterMode === "all" ? { background: "var(--primary)", color: "#FFFFFF" } : undefined}
          >
            <Zap className="h-3.5 w-3.5" />
            All Deals
          </button>
          <button
            onClick={() => setFilterMode("historical-low")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              filterMode === "historical-low"
                ? "shadow-lg"
                : "bg-surface text-muted hover:text-foreground hover:bg-surface-hover"
            }`}
            style={filterMode === "historical-low" ? { background: "#059669", color: "#FFFFFF" } : undefined}
          >
            <TrendingDown className="h-3.5 w-3.5" />
            Historical Lows
          </button>
          <button
            onClick={() => setFilterMode("biggest-savings")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              filterMode === "biggest-savings"
                ? "bg-red-600 text-white shadow-lg shadow-red-600/25"
                : "bg-surface text-muted hover:text-foreground hover:bg-surface-hover"
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            Biggest Savings
          </button>
          {christmasDeals.length > 0 && (
            <button
              onClick={() => setFilterMode("christmas-delivery")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                filterMode === "christmas-delivery"
                  ? "bg-green-700 text-white shadow-lg shadow-green-700/25"
                  : "bg-surface text-muted hover:text-foreground hover:bg-surface-hover"
              }`}
            >
              Arrives by Christmas 🎄
            </button>
          )}
        </div>

        {/* Category chips — hidden when filtering since results are already filtered */}
        {!isFiltering && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCategory(null)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                !activeCategory
                  ? "bg-[var(--primary)] text-white"
                  : "bg-surface text-muted hover:text-foreground hover:bg-surface-hover"
              }`}
            >
              All Categories
            </button>
            {allCategories.map((cat) => (
              <button
                key={cat}
                onClick={() =>
                  setActiveCategory(activeCategory === cat ? null : cat)
                }
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                  activeCategory === cat
                    ? "bg-[var(--primary)] text-white"
                    : "bg-surface text-muted hover:text-foreground hover:bg-surface-hover"
                }`}
              >
                {CATEGORY_ICONS[cat] || "📦"} {cat} (
                {categoryCounts.get(cat) || 0})
              </button>
            ))}
          </div>
        )}

        {/* Price band chips */}
        <div className="flex flex-wrap gap-2">
          <span className="flex items-center gap-1 text-xs font-medium text-muted mr-1">
            <DollarSign className="h-3 w-3" /> Price:
          </span>
          {([
            { key: "under100" as PriceBand, label: "Under $100" },
            { key: "under300" as PriceBand, label: "$100 - $300" },
            { key: "under500" as PriceBand, label: "$300 - $500" },
            { key: "under1000" as PriceBand, label: "$500 - $1000" },
            { key: "1000plus" as PriceBand, label: "$1000+" },
          ]).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActivePriceBand(activePriceBand === key ? null : key)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                activePriceBand === key
                  ? "bg-pink-600 text-white"
                  : "bg-surface text-muted hover:text-foreground hover:bg-surface-hover"
              }`}
            >
              {label}
            </button>
          ))}
          {/* Day 25: Pickup filter */}
          {pickupVerifiedCount > 0 && (
            <button
              onClick={() => setPickupFilter(!pickupFilter)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                pickupFilter
                  ? "bg-green-700 text-white"
                  : "bg-surface text-muted hover:text-foreground hover:bg-surface-hover"
              }`}
            >
              <Store className="h-3 w-3" />
              Pickup available ({pickupVerifiedCount})
            </button>
          )}
          {/* Day 27: Price adjustment filter */}
          {priceAdjCount > 0 && (
            <button
              onClick={() => setPriceAdjFilter(!priceAdjFilter)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                priceAdjFilter
                  ? "bg-blue-600 text-white"
                  : "bg-surface text-muted hover:text-foreground hover:bg-surface-hover"
              }`}
            >
              <ShieldCheck className="h-3 w-3" />
              Price-adjustment protected ({priceAdjCount})
            </button>
          )}
        </div>
      </div>

      {/* Deals grid grouped by category */}
      {totalFiltered === 0 ? (
        <div className="rounded-2xl border border-border bg-surface py-16 px-6 text-center">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-lg font-semibold text-foreground">No deals match your search</p>
          {search.trim() && (
            <p className="mt-2 text-sm text-muted max-w-md mx-auto">
              We couldn&apos;t find deals matching &ldquo;{search.trim()}&rdquo;
              {searchMaxPrice !== null && <> under {formatPrice(searchMaxPrice)}</>}
              {activeCategory && <> in {activeCategory}</>}.
            </p>
          )}
          <div className="mt-5 space-y-3">
            <p className="text-xs font-medium text-muted uppercase tracking-wider">Try these instead</p>
            <div className="flex flex-wrap justify-center gap-2">
              {search.trim() && (
                <button
                  onClick={() => setSearch("")}
                  className="rounded-full bg-[var(--tint)] px-4 py-2 text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors"
                >
                  Clear search
                </button>
              )}
              {activeCategory && (
                <button
                  onClick={() => setActiveCategory(null)}
                  className="rounded-full bg-[var(--tint)] px-4 py-2 text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors"
                >
                  All categories
                </button>
              )}
              {activePriceBand && (
                <button
                  onClick={() => setActivePriceBand(null)}
                  className="rounded-full bg-[var(--tint)] px-4 py-2 text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors"
                >
                  Any price
                </button>
              )}
              {(fromPrice || toPrice) && (
                <button
                  onClick={() => { setFromPrice(""); setToPrice(""); }}
                  className="rounded-full bg-[var(--tint)] px-4 py-2 text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors"
                >
                  Clear price range{fromPrice && toPrice ? ` ($${fromPrice}–$${toPrice})` : ""}
                </button>
              )}
              {filterMode !== "all" && (
                <button
                  onClick={() => setFilterMode("all")}
                  className="rounded-full bg-[var(--tint)] px-4 py-2 text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors"
                >
                  All deals
                </button>
              )}
            </div>
            {/* Popular categories as suggestions */}
            {search.trim() && (
              <div className="mt-4">
                <p className="text-xs text-muted mb-2">Browse by category</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {allCategories.slice(0, 6).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => { setSearch(""); setActiveCategory(cat); }}
                      className="rounded-full bg-surface-hover px-3 py-1.5 text-xs font-medium text-foreground hover:bg-[var(--tint)] hover:text-[var(--primary)] transition-colors"
                    >
                      {CATEGORY_ICONS[cat] || "📦"} {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (activeCategory || isFiltering) ? (
        // Flat grid when filtering or single category
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {paginatedFiltered.map((deal) => (
            <DealCard key={deal.id} deal={deal} isNew={newDealIds.has(deal.id)} feedDate={feedDate} isWatched={!!watchedDeals[deal.product_name]} onWatch={handleWatch} overnightMove={overnightMoveMap.get(`${deal.product_name}|||${deal.retailer}`) || null} isHold={holdDealIds.has(deal.id)} isComparing={compareIds.has(deal.id)} onCompareToggle={handleCompareToggle} compareCount={compareIds.size} isOnGiftList={!!giftListItems[`${deal.product_name}|||${deal.retailer}`]} onGiftToggle={handleGiftToggle} isCheapest={!!cheapestMap.get(deal.id)} cheapestOthers={cheapestMap.get(deal.id)?.otherPrices} compact={isFiltering} />
          ))}
        </div>
      ) : (
        // Grouped by category
        <div className="space-y-12">
          {Array.from(grouped.entries()).map(([category, catDeals]) => (
            <section key={category}>
              <div className="mb-4 flex items-center gap-3">
                <span className="text-2xl">
                  {CATEGORY_ICONS[category] || "📦"}
                </span>
                <h2 className="text-xl font-bold">{category}</h2>
                <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-muted">
                  {catDeals.length} {catDeals.length === 1 ? "deal" : "deals"}
                </span>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {catDeals.map((deal) => (
                  <DealCard key={deal.id} deal={deal} isNew={newDealIds.has(deal.id)} feedDate={feedDate} isWatched={!!watchedDeals[deal.product_name]} onWatch={handleWatch} overnightMove={overnightMoveMap.get(`${deal.product_name}|||${deal.retailer}`) || null} isHold={holdDealIds.has(deal.id)} isComparing={compareIds.has(deal.id)} onCompareToggle={handleCompareToggle} compareCount={compareIds.size} isOnGiftList={!!giftListItems[`${deal.product_name}|||${deal.retailer}`]} onGiftToggle={handleGiftToggle} isCheapest={!!cheapestMap.get(deal.id)} cheapestOthers={cheapestMap.get(deal.id)?.otherPrices} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Load More button */}
      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => setVisibleCount((prev) => prev + DEALS_PER_PAGE)}
            className="rounded-xl border border-border bg-surface px-8 py-3 text-sm font-semibold text-foreground transition-all hover:bg-surface-hover hover:shadow-md"
          >
            Load More ({totalFiltered - visibleCount} remaining)
          </button>
        </div>
      )}

      {/* Sticky Gift List bar (Day 26) */}
      {giftListCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-pink-200 bg-white/95 backdrop-blur-md shadow-2xl shadow-black/10">
          <div className="mx-auto max-w-7xl px-4 py-2">
            <button
              onClick={() => setShowGiftList(!showGiftList)}
              className="w-full flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Gift className="h-4 w-4 text-pink-600" />
                <span className="text-sm font-bold text-[var(--ink)]">
                  My Gift List ({giftListCount})
                </span>
                <span className="text-xs text-muted">
                  {formatPrice(giftTotal)} total
                  {giftSaved > 0 && ` · saves ${formatPrice(giftSaved)} vs list`}
                </span>
                {giftBoughtCount > 0 && (
                  <span className="text-xs text-emerald-600 font-medium">
                    {giftBoughtCount} of {giftListCount} bought
                  </span>
                )}
              </div>
              {showGiftList ? <ChevronDown className="h-4 w-4 text-muted" /> : <ChevronUp className="h-4 w-4 text-muted" />}
            </button>

            {/* Expanded gift list panel */}
            {showGiftList && (
              <div className="mt-3 pb-3 max-h-[60vh] overflow-auto">
                {/* Budget input */}
                <div className="flex items-center gap-3 mb-3 pb-3 border-b border-pink-100">
                  <label className="text-xs font-medium text-muted">Budget:</label>
                  <div className="relative">
                    <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted" />
                    <input
                      type="number"
                      placeholder="Set budget"
                      value={giftBudget ?? ''}
                      onChange={(e) => handleBudgetChange(e.target.value)}
                      className="w-28 rounded-lg border border-pink-200 bg-white pl-6 pr-2 py-1.5 text-xs"
                    />
                  </div>
                  {giftBudget !== null && (
                    <span className={`text-xs font-semibold ${giftTotal > giftBudget ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {formatPrice(giftTotal)} of {formatPrice(giftBudget)} · {formatPrice(Math.max(0, giftBudget - giftTotal))} left
                    </span>
                  )}
                  {giftEarliestDeadline && (
                    <span className="text-xs text-amber-600 font-medium ml-auto">
                      Earliest deadline in your list: {new Date(giftEarliestDeadline + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>

                {/* Items grouped by retailer */}
                {Array.from(giftByRetailer.entries()).map(([retailer, items]) => {
                  const subtotal = items.filter(([, i]) => !i.bought && !i.is_carrier).reduce((s, [, i]) => s + i.price_at_add, 0);
                  return (
                    <div key={retailer} className="mb-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-[var(--ink)]">{retailer} &mdash; {items.length} item{items.length !== 1 ? 's' : ''}</span>
                        <span className="text-xs text-muted">{formatPrice(subtotal)}</span>
                      </div>
                      {items.map(([key, item]) => {
                        const liveDeal = deals.find(d => d.product_name === item.product_name && d.retailer === item.retailer);
                        const priceChanged = liveDeal && liveDeal.price_current !== item.price_at_add;
                        const gone = !liveDeal;
                        return (
                          <div key={key} className={`flex items-center gap-3 py-1.5 px-2 rounded-lg ${item.bought ? 'opacity-60' : ''}`}>
                            <button
                              onClick={() => handleGiftBought(key)}
                              className={`flex-shrink-0 h-5 w-5 rounded border flex items-center justify-center transition-colors ${
                                item.bought ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-gray-300 hover:border-emerald-500'
                              }`}
                            >
                              {item.bought && <Check className="h-3 w-3" />}
                            </button>
                            <span className={`text-xs flex-1 ${item.bought ? 'line-through' : 'font-medium'} text-[var(--ink)]`}>
                              {item.product_name}
                            </span>
                            {item.is_carrier ? (
                              <span className="text-[10px] text-amber-600">Carrier terms</span>
                            ) : (
                              <span className="text-xs font-semibold text-[var(--ink)]">{formatPrice(item.price_at_add)}</span>
                            )}
                            {priceChanged && liveDeal && (
                              <span className="text-[10px] text-amber-600">
                                Price changed: {formatPrice(item.price_at_add)} → {formatPrice(liveDeal.price_current)}
                              </span>
                            )}
                            {gone && (
                              <span className="text-[10px] text-red-500">No longer on today&apos;s board</span>
                            )}
                            <button
                              onClick={() => { const next = { ...giftListItems }; delete next[key]; setGiftList(next); setGiftListItems(next); }}
                              className="text-muted hover:text-red-500 transition-colors"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Compare Bar */}
      {compareIds.size >= 2 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[var(--line)] bg-white/95 backdrop-blur-md shadow-2xl shadow-black/20">
          <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-[var(--ink)]">
                Compare ({compareIds.size})
              </span>
              <div className="flex gap-2">
                {compareDeals.map((deal) => (
                  <div key={deal.id} className="flex items-center gap-1 rounded-full bg-[var(--tint)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)]">
                    <span className="max-w-[120px] truncate">{deal.product_name}</span>
                    <button
                      onClick={() => removeFromCompare(deal.id)}
                      className="ml-0.5 text-[var(--primary)] hover:text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCompareIds(new Set())}
                className="rounded-lg px-3 py-2 text-xs font-medium text-muted hover:text-[var(--ink)] transition-colors"
              >
                Clear
              </button>
              <button
                onClick={() => setShowCompareModal(true)}
                className="rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--primary-light)] px-5 py-2 text-sm font-bold text-white shadow-lg shadow-[var(--primary)]/20 hover:brightness-110 transition-all"
              >
                Compare Side by Side
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {showCompareModal && compareDeals.length >= 2 && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="relative max-h-[90vh] w-full max-w-6xl overflow-auto rounded-2xl bg-white shadow-2xl">
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--line)] bg-white px-6 py-4 rounded-t-2xl">
              <h2 className="text-lg font-bold text-[var(--ink)]">
                Compare Deals ({compareDeals.length})
              </h2>
              <button
                onClick={() => setShowCompareModal(false)}
                className="rounded-lg p-2 text-muted hover:bg-[var(--tint)] hover:text-[var(--ink)] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Comparison table */}
            <div className="p-6">
              <div className={`grid gap-4 ${compareDeals.length === 2 ? 'grid-cols-2' : compareDeals.length === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
                {compareDeals.map((deal) => {
                  const v = getVerdict(deal, feedDate);
                  const age = getDealAgeDays(deal.first_posted_at, feedDate);
                  const ageText = age === 0 ? 'NEW TODAY' : `Day ${age + 1}`;
                  return (
                    <div key={deal.id} className="rounded-xl border p-4 relative">
                      {/* Remove button */}
                      <button
                        onClick={() => removeFromCompare(deal.id)}
                        className="absolute top-2 right-2 rounded-full p-1 text-muted hover:bg-red-50 hover:text-red-600 transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>

                      {/* Image */}
                      {deal.image_url && (
                        <div className="h-32 w-full rounded-lg bg-[var(--tint)] flex items-center justify-center p-3 mb-3">
                          <img
                            src={proxyImg(deal.image_url)}
                            alt={deal.product_name}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      )}

                      {/* Product name */}
                      <h3 className="text-sm font-bold leading-snug mb-4 line-clamp-3 text-[var(--ink)]">
                        {deal.product_name}
                      </h3>

                      {/* Comparison rows */}
                      <div className="space-y-3">
                        {/* Price */}
                        <div className="rounded-lg bg-[var(--tint)] px-3 py-2">
                          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-1">Current Price</p>
                          <p className="text-xl font-extrabold text-emerald-600">{formatPrice(deal.price_current)}</p>
                        </div>

                        {/* List Price */}
                        <div className="rounded-lg bg-[var(--tint)] px-3 py-2">
                          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-1">List Price</p>
                          <p className="text-sm font-semibold text-[var(--ink)]">{formatPrice(deal.price_list)}</p>
                        </div>

                        {/* Discount */}
                        <div className="rounded-lg bg-[var(--tint)] px-3 py-2">
                          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-1">Discount</p>
                          <p className="text-sm font-bold text-red-600">
                            {deal.discount_pct > 0 ? `-${Math.round(deal.discount_pct)}%` : 'None'}
                          </p>
                        </div>

                        {/* Verdict */}
                        <div className="rounded-lg bg-[var(--tint)] px-3 py-2">
                          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-1">Price Verdict</p>
                          {v ? (
                            <p className={`text-xs font-semibold ${
                              v.color === 'green' ? 'text-emerald-600' : v.color === 'amber' ? 'text-amber-600' : 'text-red-600'
                            }`}>
                              {v.icon} {v.type === 'new_low' ? 'BUY — New Low' : v.type === 'at_low' ? 'BUY — At Low' : v.type === 'wait' ? 'WAIT' : 'CAUTION — Rose'}
                            </p>
                          ) : (
                            <p className="text-xs text-muted">No verdict</p>
                          )}
                        </div>

                        {/* Retailer */}
                        <div className="rounded-lg bg-[var(--tint)] px-3 py-2">
                          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-1">Retailer</p>
                          <p className="text-sm font-semibold text-[var(--ink)]">{deal.retailer}</p>
                        </div>

                        {/* Category */}
                        <div className="rounded-lg bg-[var(--tint)] px-3 py-2">
                          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-1">Category</p>
                          <p className="text-sm text-[var(--ink)]">{CATEGORY_ICONS[deal.category] || '📦'} {deal.category}</p>
                        </div>

                        {/* Age */}
                        <div className="rounded-lg bg-[var(--tint)] px-3 py-2">
                          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-1">Age on Board</p>
                          <p className="text-sm font-semibold text-[var(--ink)]">{ageText}</p>
                        </div>

                        {/* Historical Low */}
                        <div className="rounded-lg bg-[var(--tint)] px-3 py-2">
                          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted mb-1">Historical Low</p>
                          {deal.is_historical_low ? (
                            <span className="inline-flex items-center rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
                              Yes — lowest ever
                            </span>
                          ) : deal.price_90d_low && deal.price_90d_low > 0 ? (
                            <p className="text-xs text-[var(--ink)]">
                              90-day low: {formatPrice(deal.price_90d_low)}
                              {deal.price_current <= deal.price_90d_low && (
                                <span className="ml-1 text-emerald-600 font-semibold">At low!</span>
                              )}
                            </p>
                          ) : (
                            <p className="text-xs text-muted">No data</p>
                          )}
                        </div>
                      </div>

                      {/* Get Deal button */}
                      <a
                        href={deal.product_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--primary-light)] py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110 transition-all"
                      >
                        Get Deal
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
