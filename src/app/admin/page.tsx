"use client";

import { useState } from "react";
import Link from "next/link";
import JayotiLogo from "@/components/JayotiLogo";

const ADMIN_PAGES = [
  { href: "/admin/dashboard", title: "Dashboard", desc: "Record counts, deployment info, operational status", icon: "📊" },
  { href: "/admin/appearance", title: "Appearance", desc: "Preview, publish and restore themes", icon: "🎨" },
  { href: "/admin/flags", title: "Feature Flags", desc: "Toggle modules and tools on/off", icon: "🚩" },
];

export default function AdminIndex() {
  const [key, setKey] = useState("");
  const [auth, setAuth] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  const login = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!key) return;
    setChecking(true);
    setError("");
    try {
      const res = await fetch("/api/v1/admin/appearance", { headers: { "x-admin-key": key } });
      if (res.ok) {
        setAuth(true);
      } else {
        setError("Invalid admin key. Please try again.");
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setChecking(false);
    }
  };

  if (!auth) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)" }}>
        <div className="w-full max-w-sm rounded-2xl border p-8" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <div className="mb-6 text-center"><JayotiLogo size="lg" showTagline /></div>
          <h1 className="text-xl font-bold mb-4" style={{ color: "var(--ink)" }}>Admin</h1>
          <form onSubmit={login}>
            <label htmlFor="admin-key" className="block text-sm font-medium mb-1.5" style={{ color: "var(--muted)" }}>Admin key</label>
            <input id="admin-key" type="password" autoComplete="off" value={key} onChange={(e) => { setKey(e.target.value); setError(""); }}
              placeholder="Enter admin key" autoFocus
              className="w-full rounded-lg border px-4 py-3 text-sm mb-3 focus:outline-none focus:ring-2" style={{ borderColor: error ? "#ef4444" : "var(--line)", "--tw-ring-color": "var(--focus-ring)" } as React.CSSProperties} />
            {error && <p className="text-sm text-red-600 mb-3" role="alert">{error}</p>}
            <button type="submit" disabled={checking || !key}
              className="w-full rounded-lg px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
              style={{ background: "var(--primary)" }}>{checking ? "Checking..." : "Sign in"}</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--paper)" }}>
      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--ink)" }}>Jayoti Admin</h1>
        <p className="text-sm mb-8" style={{ color: "var(--muted)" }}>Manage your site.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {ADMIN_PAGES.map((p) => (
            <Link key={p.href} href={p.href}
              className="group rounded-[18px] border p-6 text-center transition-all hover:shadow-lg"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
              <span className="text-[32px]">{p.icon}</span>
              <h2 className="mt-3 text-[17px] font-[650]">{p.title}</h2>
              <p className="mt-1 text-[13px]" style={{ color: "var(--muted)" }}>{p.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
