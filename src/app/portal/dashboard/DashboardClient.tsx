"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Plus, Inbox, Pencil, Trash2, Clock } from "lucide-react";

interface Business {
  id: string;
  business_name: string;
  category: string;
  city: string;
  state: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  description: string | null;
  hours: string | null;
  languages_spoken: string[] | null;
  price_hint: string | null;
  service_area: string | null;
  photo_gallery: string[] | null;
  verified: boolean;
  owner_confirmed_at: string | null;
}

interface Offer {
  id: string;
  title: string;
  description: string | null;
  discount_value: string | null;
  expires_at: string;
  is_active: boolean;
}

interface Lead {
  id: string;
  requester_name: string;
  message: string;
  category: string | null;
  event_date: string | null;
  status: string;
  created_at: string;
}

export default function DashboardClient() {
  const searchParams = useSearchParams();
  const claimId = searchParams.get("claim_id") || "";
  const [business, setBusiness] = useState<Business | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({ description: "", phone: "", email: "", hours: "", languages_spoken: "", price_hint: "" });
  const [saving, setSaving] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerForm, setOfferForm] = useState({ title: "", description: "", discount_value: "", expires_days: "30" });
  const [creatingOffer, setCreatingOffer] = useState(false);

  useEffect(() => {
    if (!claimId) { setError("No claim_id. Please claim your business first."); setLoading(false); return; }
    fetch(`/api/portal/profile?claim_id=${claimId}`)
      .then(r => r.json())
      .then(d => {
        if (d.error) { setError(d.error); return; }
        setBusiness(d.business);
        setOffers(d.offers || []);
        setLeads(d.leads || []);
        setEditForm({
          description: d.business?.description || "",
          phone: d.business?.phone || "",
          email: d.business?.email || "",
          hours: d.business?.hours || "",
          languages_spoken: (d.business?.languages_spoken || []).join(", "),
          price_hint: d.business?.price_hint || "",
        });
      })
      .catch(() => setError("Failed to load profile"))
      .finally(() => setLoading(false));
  }, [claimId]);

  const saveProfile = async () => {
    setSaving(true);
    const updates: Record<string, unknown> = {};
    if (editForm.description !== (business?.description || "")) updates.description = editForm.description;
    if (editForm.phone !== (business?.phone || "")) updates.phone = editForm.phone;
    if (editForm.email !== (business?.email || "")) updates.email = editForm.email;
    if (editForm.hours !== (business?.hours || "")) updates.hours = editForm.hours;
    if (editForm.price_hint !== (business?.price_hint || "")) updates.price_hint = editForm.price_hint;
    const langs = editForm.languages_spoken.split(",").map(s => s.trim()).filter(Boolean);
    updates.languages_spoken = langs;

    const res = await fetch("/api/portal/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claim_id: claimId, updates }),
    });
    const data = await res.json();
    if (res.ok) { setEditMode(false); window.location.reload(); }
    else alert(data.error || "Failed to save");
    setSaving(false);
  };

  const createOffer = async () => {
    setCreatingOffer(true);
    const expiresAt = new Date(Date.now() + Number(offerForm.expires_days) * 86400000).toISOString();
    const res = await fetch("/api/portal/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claim_id: claimId, title: offerForm.title, description: offerForm.description || undefined, discount_value: offerForm.discount_value || undefined, expires_at: expiresAt }),
    });
    const data = await res.json();
    if (res.ok) { setShowOfferForm(false); setOfferForm({ title: "", description: "", discount_value: "", expires_days: "30" }); window.location.reload(); }
    else alert(data.error || "Failed to create offer");
    setCreatingOffer(false);
  };

  const deleteOffer = async (offerId: string) => {
    await fetch("/api/portal/offers", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claim_id: claimId, offer_id: offerId }),
    });
    window.location.reload();
  };

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-12"><p style={{ color: "var(--muted)" }}>Loading dashboard...</p></div>;
  if (error) return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm mb-4" style={{ color: "#ef4444" }}>{error}</p>
      <Link href="/portal/claim" className="text-sm font-semibold" style={{ color: "var(--primary)" }}>Claim your business →</Link>
    </div>
  );
  if (!business) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/portal" className="inline-flex items-center gap-1 text-sm font-medium mb-6" style={{ color: "var(--primary)" }}>
        <ArrowLeft className="h-4 w-4" /> Portal
      </Link>

      {/* Business header */}
      <div className="flex items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold" style={{ color: "var(--ink)" }}>{business.business_name}</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>{business.category} · {business.city}, {business.state}</p>
        </div>
        {business.owner_confirmed_at && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full" style={{ background: "#dcfce7", color: "#15803d" }}>
            <ShieldCheck className="h-3 w-3" /> Owner Verified
          </span>
        )}
      </div>

      {/* Profile section */}
      <section className="rounded-2xl border p-5 mb-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold" style={{ color: "var(--ink)" }}>Profile</h2>
          <button onClick={() => setEditMode(!editMode)} className="text-xs font-semibold flex items-center gap-1" style={{ color: "var(--primary)" }}>
            <Pencil className="h-3 w-3" /> {editMode ? "Cancel" : "Edit"}
          </button>
        </div>

        {editMode ? (
          <div className="space-y-3">
            <div><label className="block text-xs font-semibold mb-1" style={{ color: "var(--muted)" }}>Description</label><textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} rows={3} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "var(--line)", color: "var(--ink)" }} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{ color: "var(--muted)" }}>Phone</label><input value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "var(--line)", color: "var(--ink)" }} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{ color: "var(--muted)" }}>Email</label><input value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "var(--line)", color: "var(--ink)" }} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{ color: "var(--muted)" }}>Hours</label><input value={editForm.hours} onChange={e => setEditForm({...editForm, hours: e.target.value})} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "var(--line)", color: "var(--ink)" }} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{ color: "var(--muted)" }}>Languages (comma-separated)</label><input value={editForm.languages_spoken} onChange={e => setEditForm({...editForm, languages_spoken: e.target.value})} placeholder="English, Hindi, Telugu" className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "var(--line)", color: "var(--ink)" }} /></div>
            <div><label className="block text-xs font-semibold mb-1" style={{ color: "var(--muted)" }}>Price Hint</label><input value={editForm.price_hint} onChange={e => setEditForm({...editForm, price_hint: e.target.value})} placeholder="$$ - Moderate" className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "var(--line)", color: "var(--ink)" }} /></div>
            <button onClick={saveProfile} disabled={saving} className="rounded-lg px-6 py-2.5 text-sm font-bold text-white" style={{ background: "var(--primary)" }}>{saving ? "Saving..." : "Save Changes"}</button>
          </div>
        ) : (
          <div className="space-y-2 text-sm" style={{ color: "var(--ink)" }}>
            {business.description && <p>{business.description}</p>}
            {business.phone && <p><strong>Phone:</strong> {business.phone}</p>}
            {business.email && <p><strong>Email:</strong> {business.email}</p>}
            {business.website && <p><strong>Website:</strong> <a href={business.website} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: "var(--primary)" }}>{business.website}</a></p>}
            {business.hours && <p><strong>Hours:</strong> {business.hours}</p>}
            {business.languages_spoken?.length ? <p><strong>Languages:</strong> {business.languages_spoken.join(", ")}</p> : null}
            {business.price_hint && <p><strong>Price:</strong> {business.price_hint}</p>}
          </div>
        )}
      </section>

      {/* Offers section */}
      <section className="rounded-2xl border p-5 mb-6" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold" style={{ color: "var(--ink)" }}>Offers ({offers.length})</h2>
          <button onClick={() => setShowOfferForm(!showOfferForm)} className="text-xs font-semibold flex items-center gap-1" style={{ color: "var(--primary)" }}>
            <Plus className="h-3 w-3" /> New Offer
          </button>
        </div>

        {showOfferForm && (
          <div className="mb-4 p-4 rounded-xl" style={{ background: "var(--tint)" }}>
            <div className="space-y-2">
              <input value={offerForm.title} onChange={e => setOfferForm({...offerForm, title: e.target.value})} placeholder="Offer title (e.g. 20% off first order)" className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "var(--line)", color: "var(--ink)" }} />
              <input value={offerForm.discount_value} onChange={e => setOfferForm({...offerForm, discount_value: e.target.value})} placeholder="Discount (e.g. 20%, $10 off)" className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "var(--line)", color: "var(--ink)" }} />
              <textarea value={offerForm.description} onChange={e => setOfferForm({...offerForm, description: e.target.value})} placeholder="Details (optional)" rows={2} className="w-full rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "var(--line)", color: "var(--ink)" }} />
              <select value={offerForm.expires_days} onChange={e => setOfferForm({...offerForm, expires_days: e.target.value})} className="rounded-lg border px-3 py-2 text-sm outline-none" style={{ borderColor: "var(--line)", color: "var(--ink)" }}>
                <option value="7">Expires in 7 days</option>
                <option value="14">Expires in 14 days</option>
                <option value="30">Expires in 30 days</option>
                <option value="60">Expires in 60 days</option>
                <option value="90">Expires in 90 days</option>
              </select>
              <button onClick={createOffer} disabled={creatingOffer || !offerForm.title} className="rounded-lg px-4 py-2 text-sm font-bold text-white" style={{ background: "var(--primary)" }}>{creatingOffer ? "Creating..." : "Create Offer"}</button>
            </div>
          </div>
        )}

        {offers.length === 0 ? (
          <p className="text-xs" style={{ color: "var(--muted)" }}>No active offers. Create one to attract customers.</p>
        ) : (
          <div className="space-y-2">
            {offers.map(o => (
              <div key={o.id} className="flex items-center justify-between rounded-lg border p-3" style={{ borderColor: "var(--line)" }}>
                <div>
                  <p className="text-sm font-semibold" style={{ color: "var(--ink)" }}>{o.title}</p>
                  <p className="text-xs flex items-center gap-1" style={{ color: "var(--muted)" }}>
                    <Clock className="h-3 w-3" /> Expires {new Date(o.expires_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </div>
                <button onClick={() => deleteOffer(o.id)} className="p-1.5 rounded-lg" style={{ color: "var(--muted)" }} title="Deactivate">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Leads section */}
      <section className="rounded-2xl border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        <div className="flex items-center gap-2 mb-3">
          <Inbox className="h-4 w-4" style={{ color: "var(--primary)" }} />
          <h2 className="text-sm font-bold" style={{ color: "var(--ink)" }}>Leads ({leads.length})</h2>
        </div>

        {leads.length === 0 ? (
          <p className="text-xs" style={{ color: "var(--muted)" }}>No leads yet. Leads from customers will appear here.</p>
        ) : (
          <div className="space-y-2">
            {leads.map(l => (
              <div key={l.id} className="rounded-lg border p-3" style={{ borderColor: "var(--line)" }}>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold" style={{ color: "var(--ink)" }}>{l.requester_name}</p>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: l.status === "new" ? "var(--tint)" : "#dcfce7", color: l.status === "new" ? "var(--primary)" : "#15803d" }}>
                    {l.status}
                  </span>
                </div>
                <p className="text-xs mt-1 line-clamp-2" style={{ color: "var(--muted)" }}>{l.message}</p>
                <p className="text-[10px] mt-1" style={{ color: "var(--muted)" }}>{new Date(l.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
