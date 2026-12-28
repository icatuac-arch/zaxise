"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { proxyImg } from "@/lib/imgProxy";
import {
  ExternalLink,
  ChevronDown,
  ChevronUp,
  TrendingDown,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Eye,
  EyeOff,
  ShieldAlert,
} from "lucide-react";
import {
  type TechDeal,
  isCarrierDeal,
  formatPrice,
  formatDate,
  getAgeLabel,
  getDealAgeDays,
  formatVerifiedShort,
  getVerdict,
  isWatchHintShown,
  markWatchHintShown,
  getChristmasDeliveryStatus,
  getRealDiscount,
} from "@/lib/deals";
import { Gift, Store, Star, Zap } from "lucide-react";

/** Overnight price movement data passed from DealsBoard */
export interface OvernightMove {
  oldPrice: number;
  newPrice: number;
  dollarChange: number;   // positive = rose, negative = dropped
  pctChange: number;      // same sign convention
  direction: 'dropped' | 'rose';
}

interface DealCardProps {
  deal: TechDeal;
  isNew?: boolean;
  feedDate: string;
  isWatched?: boolean;
  onWatch?: (deal: TechDeal) => void;
  overnightMove?: OvernightMove | null;
  isHold?: boolean;
  isComparing?: boolean;
  onCompareToggle?: (deal: TechDeal) => void;
  compareCount?: number;
  isOnGiftList?: boolean;
  onGiftToggle?: (deal: TechDeal) => void;
  isCheapest?: boolean;
  cheapestOthers?: { retailer: string; price: number }[];
  compact?: boolean;
}

function getPriceVerdict(deal: TechDeal): { label: string; color: string } | null {
  if (deal.is_historical_low) return { label: "LOWEST EVER", color: "bg-emerald-600 text-white" };
  if (deal.price_90d_low && deal.price_90d_low > 0 && deal.price_current <= deal.price_90d_low)
    return { label: "AT ITS LOW", color: "bg-emerald-500 text-white" };
  if (deal.price_previous && deal.price_current < deal.price_previous) {
    const drop = deal.price_previous - deal.price_current;
    return { label: `PRICE DROP ↓ ${formatPrice(drop)}`, color: "bg-blue-600 text-white" };
  }
  return null;
}

export default function DealCard({ deal, isNew, feedDate, isWatched, onWatch, overnightMove, isHold, isComparing, onCompareToggle, compareCount = 0, isOnGiftList, onGiftToggle, isCheapest, cheapestOthers, compact }: DealCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const hintTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const carrier = isCarrierDeal(deal);
  const savings = deal.price_list - deal.price_current;
  const verdict = getPriceVerdict(deal);
  const buyOrWait = getVerdict(deal, feedDate);
  const ageLabel = getAgeLabel(deal.first_posted_at, feedDate);
  const ageDays = getDealAgeDays(deal.first_posted_at, feedDate);
  const isNewToday = ageDays === 0;
  const isLastChance = ageDays >= 14;
  const verifiedShort = formatVerifiedShort(deal.last_verified_at);
  const today = new Date().toISOString().slice(0, 10);
  const christmasDelivery = getChristmasDeliveryStatus(deal, today);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-all hover:shadow-xl" style={{ borderColor: "var(--line)" }}>
      {/* Image */}
      <div className={`relative ${compact ? 'h-28' : 'h-48'} flex items-center justify-center p-4`} style={{ background: "var(--tint)" }}>
        <img
          src={proxyImg(deal.image_url)}
          alt={deal.product_name}
          className="max-h-full max-w-full object-contain"
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {isNewToday && (
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-white shadow-lg" style={{ background: "var(--primary)" }}>
              NEW TODAY
            </span>
          )}
          {isLastChance && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white shadow-lg">
              LAST CHANCE
            </span>
          )}
          {verdict && (
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-lg ${verdict.color}`}>
              {verdict.label.startsWith("LOWEST") && <TrendingDown className="h-3 w-3" />}
              {verdict.label}
            </span>
          )}
          {carrier && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2.5 py-1 text-xs font-bold text-white shadow-lg">
              <AlertTriangle className="h-3 w-3" />
              Carrier Terms
            </span>
          )}
          {overnightMove && overnightMove.direction === 'dropped' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white shadow-lg">
              ▼ {formatPrice(Math.abs(overnightMove.dollarChange))}
            </span>
          )}
          {overnightMove && overnightMove.direction === 'rose' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white shadow-lg">
              ▲ {formatPrice(Math.abs(overnightMove.dollarChange))}
            </span>
          )}
          {isHold && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white shadow-lg">
              <ShieldAlert className="h-3 w-3" />
              HOLD
            </span>
          )}
        </div>

        {/* Discount badge */}
        {deal.discount_pct > 0 && (
          <div className="absolute right-3 top-3 rounded-full bg-red-500/90 px-3 py-1 text-sm font-bold text-white shadow-lg">
            -{Math.round(deal.discount_pct)}%
          </div>
        )}

        {/* Watch button */}
        {onWatch && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onWatch(deal);
            }}
            onMouseEnter={() => {
              if (!isWatchHintShown()) {
                setShowHint(true);
                markWatchHintShown();
                hintTimeout.current = setTimeout(() => setShowHint(false), 3000);
              }
            }}
            onTouchStart={() => {
              if (!isWatchHintShown()) {
                setShowHint(true);
                markWatchHintShown();
                hintTimeout.current = setTimeout(() => setShowHint(false), 3000);
              }
            }}
            className={`absolute right-3 bottom-3 z-10 flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold shadow-md transition-all ${
              isWatched
                ? "text-white"
                : "bg-white/90 backdrop-blur-sm"
            }`}
            style={isWatched ? { background: "var(--primary)" } : { color: "var(--primary)" }}
            title={isWatched ? "Stop watching" : "Watch this deal"}
          >
            {isWatched ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                Watching
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Watch
              </>
            )}
          </button>
        )}

        {/* Watch hint tooltip */}
        <AnimatePresence>
          {showHint && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="absolute right-3 bottom-12 z-20 rounded-lg px-3 py-2 text-[11px] text-white shadow-lg max-w-[180px] leading-snug"
              style={{ background: "var(--ink)" }}
            >
              Watch it — we&apos;ll flag it here if the price drops.
              <div className="absolute -bottom-1 right-4 h-2 w-2 rotate-45" style={{ background: "var(--ink)" }} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        {/* Retailer */}
        <div className="mb-2 flex items-center gap-2">
          <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: "color-mix(in srgb, var(--primary) 10%, transparent)", color: "var(--primary)" }}>
            {deal.retailer}
          </span>
          {deal.brand && (
            <span className="text-xs text-muted">{deal.brand}</span>
          )}
        </div>

        {/* Product name */}
        <h3 className="text-sm font-semibold leading-snug line-clamp-2">
          {deal.product_name}
        </h3>

        {/* Pricing */}
        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-2xl font-extrabold text-emerald-600">
            {formatPrice(deal.price_current)}
          </span>
          {deal.price_list > deal.price_current && (
            <span className="text-sm text-muted line-through">
              {formatPrice(deal.price_list)}
            </span>
          )}
        </div>

        {savings > 0 && (
          <p className="mt-1 text-xs font-medium text-emerald-700/80">
            You save {formatPrice(savings)}
          </p>
        )}

        {/* Shipping & delivered cost */}
        {deal.shipping_cost != null && deal.shipping_cost > 0 && (
          <p className="mt-1 text-xs text-muted">
            🚚 +{formatPrice(deal.shipping_cost)} shipping
          </p>
        )}
        {deal.price_total != null && (
          <p className="mt-1 text-xs font-semibold" style={{ color: "var(--ink)" }}>
            Delivered: {formatPrice(deal.price_total)}
            {deal.shipping_note ? (
              <span className="ml-1 font-normal text-muted">({deal.shipping_note})</span>
            ) : null}
          </p>
        )}

        {/* Price context line */}
        {deal.price_90d_low && deal.price_90d_low > 0 && (
          <p className="mt-1 text-[11px] text-muted">
            Lowest tracked: {formatPrice(deal.price_90d_low)}
            {deal.price_current <= deal.price_90d_low && (
              <span className="text-emerald-400"> — today&apos;s price is the lowest we&apos;ve seen</span>
            )}
          </p>
        )}

        {/* Buy or Wait verdict */}
        {buyOrWait && (
          <div
            className={`mt-2 flex items-start gap-1.5 rounded-lg px-3 py-2 text-xs font-medium leading-snug ${
              buyOrWait.color === 'green'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : buyOrWait.color === 'amber'
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            <span className="flex-shrink-0 mt-px">{buyOrWait.icon}</span>
            <span>{buyOrWait.label}</span>
          </div>
        )}

        {/* Christmas delivery status */}
        {christmasDelivery && (
          <div
            className={`mt-2 rounded-lg px-3 py-2 text-xs font-medium leading-snug ${
              christmasDelivery.type === 'passed'
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}
          >
            <span>{christmasDelivery.label}</span>
            {christmasDelivery.expressLabel && (
              <span className="block mt-0.5 text-[11px] text-emerald-600">
                {christmasDelivery.expressLabel}
              </span>
            )}
          </div>
        )}

        {/* Star rating (Day 19) */}
        {deal.rating != null && deal.rating > 0 && (
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            <Star size={14} className="text-amber-400 fill-amber-400" />
            <span className="font-semibold" style={{ color: 'var(--ink)' }}>{deal.rating.toFixed(1)}</span>
            {deal.review_count != null && deal.review_count > 0 && (
              <span style={{ color: 'var(--muted)' }}>({deal.review_count.toLocaleString()} reviews)</span>
            )}
            {deal.rating >= 4.5 && (
              <span className="rounded-full px-1.5 py-0.5 text-[9px] font-bold bg-amber-100 text-amber-700">Top rated</span>
            )}
          </div>
        )}

        {/* Cheapest on the board (Day 18) */}
        {isCheapest && cheapestOthers && cheapestOthers.length > 0 && (
          <div className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs border border-emerald-200">
            <span className="font-semibold text-emerald-700">Cheapest on the board</span>
            <span className="text-emerald-600 ml-1">
              — also at {cheapestOthers.map(o => `${o.retailer} (${formatPrice(o.price)})`).join(', ')}
            </span>
          </div>
        )}

        {/* Real discount (Day 23) */}
        {(() => {
          const rd = getRealDiscount(deal);
          if (!rd || !rd.isInflated) return null;
          return (
            <div className="mt-2 text-[11px]" style={{ color: 'var(--muted)' }}>
              List says -{rd.vsListPct}% but lowest tracked price is only {rd.realPct}% below list
            </div>
          );
        })()}

        {/* Seller/warranty (Day 20) */}
        {deal.seller_type && deal.seller_type !== 'retailer' && (
          <div className="mt-2 text-xs" style={{ color: 'var(--muted)' }}>
            {deal.seller_type === 'marketplace' ? '🏪 Marketplace seller' : '♻️ Refurbished'}
            {deal.warranty_note && ` — ${deal.warranty_note}`}
          </div>
        )}

        {/* Extra costs (Day 21) */}
        {deal.extra_cost_note && (
          <div className="mt-2 text-xs font-medium" style={{ color: '#d97706' }}>
            💡 {deal.extra_cost_note}
          </div>
        )}

        {/* Generation label (Day 29) */}
        {deal.generation_label && (
          <div className="mt-2">
            <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: '#F3E8FF', color: '#7C3AED' }}>
              {deal.generation_label}
            </span>
          </div>
        )}

        {/* Spec glossary chips (Day 31) */}
        {deal.spec_glossary && deal.spec_glossary.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {deal.spec_glossary.slice(0, 3).map((s, i) => (
              <span key={i} className="rounded-full px-2 py-0.5 text-[9px] font-medium cursor-help" style={{ background: '#F0F4FF', color: '#3B5998' }} title={s.meaning}>
                {s.term}
              </span>
            ))}
          </div>
        )}

        {/* Digital delivery (Day 32) */}
        {deal.delivery_type === 'digital' && (
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <Zap size={14} />
            Instant delivery — email or download
          </div>
        )}
        {deal.delivery_type === 'gift_card' && (
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <Zap size={14} />
            Gift card — delivered by email
          </div>
        )}

        {/* Pickup status (Day 25) */}
        {deal.pickup_state === 'pickup_verified' && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700">
            <Store className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="font-medium">Store pickup offered &mdash; check your store</span>
          </div>
        )}
        {deal.pickup_state === 'pickup_possible' && (
          <div className="mt-2 flex items-center gap-1.5 text-xs" style={{ color: "var(--muted)" }}>
            <Store className="h-3.5 w-3.5 flex-shrink-0" />
            <span>Pickup may be available at {deal.retailer} stores</span>
          </div>
        )}

        {/* Price adjustment (Day 27) */}
        {deal.price_adjustment_offered === true && deal.adjustment_window_days != null && (
          <div className="mt-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-800 border border-blue-200">
            <p className="font-medium leading-snug">
              Price drops within {deal.adjustment_window_days} days? {deal.retailer} refunds the difference
              {deal.adjustment_claim_method ? ` — ${deal.adjustment_claim_method}` : ''}.
              {deal.adjustment_policy_url && (
                <> <a href={deal.adjustment_policy_url} target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">Policy</a></>
              )}
            </p>
            {deal.adjustment_exclusions && (
              <p className="mt-0.5 text-[11px] text-blue-600">{deal.adjustment_exclusions}</p>
            )}
          </div>
        )}
        {deal.price_adjustment_offered === false && (
          <div className="mt-2 text-xs" style={{ color: "var(--muted)" }}>
            No price adjustment at {deal.retailer} &mdash; today&apos;s price is final.
          </div>
        )}

        {/* Carrier warning */}
        {carrier && (
          <p className="mt-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-300">
            Carrier terms apply — see details below
          </p>
        )}

        {/* Age + Verified meta */}
        <div className="mt-3 flex items-center gap-3 text-xs text-muted">
          {deal.first_posted_at && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {ageLabel}
              {verifiedShort && (
                <span className="text-muted"> · Verified {verifiedShort}</span>
              )}
            </span>
          )}
          {deal.in_stock && (
            <span className="flex items-center gap-1 text-emerald-600/80">
              <ShieldCheck className="h-3 w-3" />
              In stock
            </span>
          )}
        </div>

        {/* Expand/collapse for details */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 flex items-center gap-1 text-xs font-medium transition-colors"
          style={{ color: "var(--primary)" }}
        >
          {expanded ? (
            <>
              Hide details <ChevronUp className="h-3 w-3" />
            </>
          ) : (
            <>
              View details <ChevronDown className="h-3 w-3" />
            </>
          )}
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 space-y-3 border-t border-border pt-3">
                {/* Deal note — full text, never truncated (spec §5 rule 4) */}
                {deal.deal_note && (
                  <div>
                    <p className="mb-1 text-xs font-semibold text-muted uppercase tracking-wider">
                      Deal Details
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--ink)" }}>
                      {deal.deal_note}
                    </p>
                  </div>
                )}

                {/* Stock note */}
                {deal.stock_note && (
                  <div>
                    <p className="mb-1 text-xs font-semibold text-muted uppercase tracking-wider">
                      Stock
                    </p>
                    <p className="text-xs text-muted">{deal.stock_note}</p>
                  </div>
                )}

                {/* Price history line */}
                <div>
                  <p className="mb-1 text-xs font-semibold text-muted uppercase tracking-wider">
                    Price Context
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg px-3 py-2" style={{ background: "var(--tint)" }}>
                      <span className="text-muted">List price</span>
                      <span className="ml-2 font-semibold" style={{ color: "var(--ink)" }}>
                        {formatPrice(deal.price_list)}
                      </span>
                    </div>
                    {deal.price_90d_low !== null && (
                      <div className="rounded-lg px-3 py-2" style={{ background: "var(--tint)" }}>
                        <span className="text-muted">90-day low</span>
                        <span className="ml-2 font-semibold" style={{ color: "var(--ink)" }}>
                          {formatPrice(deal.price_90d_low)}
                        </span>
                      </div>
                    )}
                    <div className="rounded-lg px-3 py-2" style={{ background: "var(--tint)" }}>
                      <span className="text-muted">Yesterday</span>
                      <span className="ml-2 font-semibold" style={{ color: "var(--ink)" }}>
                        {formatPrice(deal.price_previous)}
                      </span>
                    </div>
                    {deal.first_posted_at && (
                      <div className="rounded-lg px-3 py-2" style={{ background: "var(--tint)" }}>
                        <span className="text-muted">First posted</span>
                        <span className="ml-2 font-semibold" style={{ color: "var(--ink)" }}>
                          {formatDate(deal.first_posted_at)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compare button */}
        {onCompareToggle && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onCompareToggle(deal);
            }}
            disabled={!isComparing && compareCount >= 4}
            className={`mt-3 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
              isComparing
                ? "text-white"
                : compareCount >= 4
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : ""
            }`}
            style={isComparing ? { background: "var(--primary)" } : compareCount >= 4 ? {} : { background: "color-mix(in srgb, var(--primary) 10%, transparent)", color: "var(--primary)" }}
          >
            {isComparing ? "✓ In Comparison" : compareCount >= 4 ? "Max 4 selected" : "Compare"}
          </button>
        )}

        {/* Gift list button (Day 26) */}
        {onGiftToggle && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onGiftToggle(deal);
            }}
            className={`mt-3 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
              isOnGiftList
                ? "bg-pink-600 text-white"
                : "bg-pink-50 text-pink-700 hover:bg-pink-100"
            }`}
          >
            <Gift className="h-3.5 w-3.5" />
            {isOnGiftList ? "✓ On your list" : "+ Gift list"}
          </button>
        )}

        {/* Get Deal button — always direct retailer link (spec §5 rule 1) */}
        <a
          href={deal.product_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow-lg transition-all hover:brightness-110"
          style={{ background: "linear-gradient(to right, var(--primary), var(--primary-light))" }}
        >
          Get Deal
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
