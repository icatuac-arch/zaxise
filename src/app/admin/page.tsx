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

  const login = async () => {
    setChecking(true);
    const res = await fetch("/api/v1/admin/appearance", { headers: { "x-admin-key": key } });
    if (res.ok) setAuth(true);
    setChecking(false);
  };

  if (!auth) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)" }}>
        <div className="w-full max-w-sm rounded-2xl border p-8" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <div className="mb-6 text-center"><JayotiLogo size="lg" showTagline /></div>
          <h1 className="text-xl font-bold mb-4" style={{ color: "var(--ink)" }}>Admin</h1>
          <input type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && login()} placeholder="Admin key" autoFocus
            className="w-full rounded-lg border px-4 py-3 text-sm outline-none mb-3" style={{ borderColor: "var(--line)" }} />
          <button onClick={login} disabled={checking || !key}
            className="w-full rounded-lg px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
            style={{ background: "var(--primary)" }}>Sign in</button>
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
