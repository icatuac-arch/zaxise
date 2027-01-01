"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ShieldCheck, ArrowLeft } from "lucide-react";

interface SearchResult {
  id: string;
  business_name: string;
  category: string;
  city: string;
  state: string;
  phone: string | null;
  email: string | null;
  claimed_by: string | null;
}

export default function ClaimClient() {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [claimForm, setClaimForm] = useState({ name: "", email: "", phone: "" });
  const [claiming, setClaiming] = useState(false);
  const [claimResult, setClaimResult] = useState<{ ok: boolean; message: string; claim_id?: string; status?: string } | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{ ok: boolean; message: string } | null>(null);

  const [searchError, setSearchError] = useState("");
  const [searched, setSearched] = useState(false);

  const searchBusinesses = async () => {
    if (search.length < 2) return;
    setSearching(true);
    setSearchError("");
    setSearched(true);
    try {
      const res = await fetch(`/api/v1/places?q=${encodeURIComponent(search)}&limit=10`);
      const data = await res.json();
      if (!res.ok) { setSearchError(data.error?.message || "Search failed"); setResults([]); return; }
      setResults(data.data || []);
    } catch {
      setSearchError("Network error. Please try again.");
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const submitClaim = async () => {
    if (!selected || !claimForm.name || !claimForm.email) return;
    setClaiming(true);
    setClaimResult(null);
    try {
      const res = await fetch("/api/portal/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_id: selected.id,
          claimant_name: claimForm.name,
          claimant_email: claimForm.email,
          claimant_phone: claimForm.phone || undefined,
        }),
      });
      const data = await res.json();
      setClaimResult({ ok: res.ok, message: data.message || data.error, claim_id: data.claim_id, status: data.status });
    } catch {
      setClaimResult({ ok: false, message: "Network error. Please try again." });
    } finally {
      setClaiming(false);
    }
  };

  const submitVerify = async () => {
    if (!claimResult?.claim_id || !verifyCode) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await fetch("/api/portal/claim", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim_id: claimResult.claim_id, code: verifyCode }),
      });
      const data = await res.json();
      setVerifyResult({ ok: res.ok, message: data.message || data.error });
    } catch {
      setVerifyResult({ ok: false, message: "Network error. Please try again." });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/portal" className="inline-flex items-center gap-1 text-sm font-medium mb-6" style={{ color: "var(--primary)" }}>
        <ArrowLeft className="h-4 w-4" /> Back to Portal
      </Link>

      <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--ink)" }}>Claim Your Business</h1>
      <p className="text-sm mb-8" style={{ color: "var(--muted)" }}>
        Search for your business, then verify ownership via email, phone, or domain match.
      </p>

      {/* Step 1: Search */}
      {!selected && !claimResult && (
        <div>
          <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "var(--muted)" }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchBusinesses()}
                placeholder="Search by business name..."
                className="w-full rounded-xl border pl-10 pr-4 py-3 text-sm outline-none"
                style={{ borderColor: "var(--line)", background: "var(--surface)", color: "var(--ink)" }}
              />
            </div>
            <button
              onClick={searchBusinesses}
              disabled={searching || search.length < 2}
              className="rounded-xl px-6 py-3 text-sm font-semibold text-white"
              style={{ background: "var(--primary)", opacity: searching ? 0.5 : 1 }}
            >
              {searching ? "Searching..." : "Search"}
            </button>
          </div>

          {searchError && (
            <div className="rounded-xl border p-4 mt-2" style={{ borderColor: "#ef4444", background: "#fef2f2" }}>
              <p className="text-sm" style={{ color: "#ef4444" }}>{searchError}</p>
            </div>
          )}

          {searched && !searching && results.length === 0 && !searchError && (
            <div className="rounded-xl border p-6 mt-2 text-center" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
              <p className="text-sm font-semibold mb-1" style={{ color: "var(--ink)" }}>No businesses found for &ldquo;{search}&rdquo;</p>
              <p className="text-xs" style={{ color: "var(--muted)" }}>Try a different name or check the spelling.</p>
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>{results.length} results</p>
              {results.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelected(r)}
                  className="block w-full text-left rounded-xl border p-4 transition-shadow hover:shadow-md"
                  style={{ borderColor: "var(--line)", background: "var(--surface)" }}
                  disabled={!!r.claimed_by}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm" style={{ color: "var(--ink)" }}>{r.business_name}</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{r.category} · {r.city}, {r.state}</p>
                    </div>
                    {r.claimed_by ? (
                      <span className="text-xs font-semibold px-2 py-1 rounded-full" style={{ background: "#dcfce7", color: "#15803d" }}>
                        <ShieldCheck className="h-3 w-3 inline mr-1" />Claimed
                      </span>
                    ) : (
                      <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ background: "var(--tint)", color: "var(--primary)" }}>
                        Claim →
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Claim form */}
      {selected && !claimResult && (
        <div className="rounded-2xl border p-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold" style={{ color: "var(--ink)" }}>{selected.business_name}</h2>
              <p className="text-xs" style={{ color: "var(--muted)" }}>{selected.category} · {selected.city}, {selected.state}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-xs" style={{ color: "var(--muted)" }}>Change</button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "var(--ink)" }}>Your Name *</label>
              <input
                type="text"
                value={claimForm.name}
                onChange={(e) => setClaimForm({ ...claimForm, name: e.target.value })}
                className="w-full rounded-lg border px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: "var(--line)", background: "var(--paper)", color: "var(--ink)" }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "var(--ink)" }}>Email *</label>
              <input
                type="email"
                value={claimForm.email}
                onChange={(e) => setClaimForm({ ...claimForm, email: e.target.value })}
                placeholder="Use the email listed on your business for auto-verification"
                className="w-full rounded-lg border px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: "var(--line)", background: "var(--paper)", color: "var(--ink)" }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "var(--ink)" }}>Phone (optional)</label>
              <input
                type="tel"
                value={claimForm.phone}
                onChange={(e) => setClaimForm({ ...claimForm, phone: e.target.value })}
                placeholder="Matching phone auto-verifies"
                className="w-full rounded-lg border px-4 py-2.5 text-sm outline-none"
                style={{ borderColor: "var(--line)", background: "var(--paper)", color: "var(--ink)" }}
              />
            </div>
            <button
              onClick={submitClaim}
              disabled={claiming || !claimForm.name || !claimForm.email}
              className="w-full rounded-xl py-3 text-sm font-bold text-white"
              style={{ background: "var(--primary)", opacity: claiming ? 0.5 : 1 }}
            >
              {claiming ? "Submitting..." : "Claim This Business"}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Result */}
      {claimResult && (
        <div className="rounded-2xl border p-6" style={{ borderColor: claimResult.ok ? "var(--primary)" : "#ef4444", background: "var(--surface)" }}>
          <p className="text-sm font-semibold mb-2" style={{ color: claimResult.ok ? "var(--primary)" : "#ef4444" }}>
            {claimResult.ok ? (claimResult.status === "verified" ? "✓ Verified!" : "Claim Submitted") : "Error"}
          </p>
          <p className="text-sm" style={{ color: "var(--ink)" }}>{claimResult.message}</p>

          {claimResult.ok && claimResult.status === "verified" && (
            <Link href={`/portal/dashboard?claim_id=${claimResult.claim_id}`} className="mt-4 inline-block rounded-xl px-6 py-3 text-sm font-bold text-white" style={{ background: "var(--primary)" }}>
              Go to Dashboard →
            </Link>
          )}

          {claimResult.ok && claimResult.status === "pending" && (
            <div className="mt-4 space-y-3">
              <p className="text-xs" style={{ color: "var(--muted)" }}>Enter the verification code sent to your email:</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  placeholder="6-digit code"
                  maxLength={6}
                  className="flex-1 rounded-lg border px-4 py-2.5 text-sm text-center tracking-widest outline-none"
                  style={{ borderColor: "var(--line)", background: "var(--paper)", color: "var(--ink)" }}
                />
                <button
                  onClick={submitVerify}
                  disabled={verifying || verifyCode.length !== 6}
                  className="rounded-lg px-6 py-2.5 text-sm font-bold text-white"
                  style={{ background: "var(--primary)", opacity: verifying ? 0.5 : 1 }}
                >
                  {verifying ? "..." : "Verify"}
                </button>
              </div>
              {verifyResult && (
                <p className="text-sm" style={{ color: verifyResult.ok ? "#15803d" : "#ef4444" }}>{verifyResult.message}</p>
              )}
            </div>
          )}

          {!claimResult.ok && (
            <button onClick={() => { setClaimResult(null); setSelected(null); }} className="mt-4 text-sm font-semibold" style={{ color: "var(--primary)" }}>
              Try again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
