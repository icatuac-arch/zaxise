"use client";

import { useEffect, useState, useCallback } from "react";
import JayotiLogo from "@/components/JayotiLogo";
import Link from "next/link";

interface StatusData {
  status: string;
  deployment: { sha: string; env: string; region: string };
  data: Record<string, { count: number; error?: string }>;
  appearance: { activeTheme: string; historyCount: number };
  meta: { asOf: string };
}

export default function AdminDashboard() {
  const [adminKey, setAdminKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [status, setStatus] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchStatus = useCallback(async () => {
    const res = await fetch("/api/v1/status");
    if (res.ok) {
      setStatus(await res.json());
      return true;
    }
    return false;
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    // Dashboard is read-only, just verify the key works
    const res = await fetch("/api/v1/admin/appearance", { headers: { "x-admin-key": adminKey } });
    if (res.ok) {
      setAuthenticated(true);
      await fetchStatus();
    }
    setLoading(false);
  };

  useEffect(() => {
    if (authenticated) {
      const id = setInterval(fetchStatus, 30000);
      return () => clearInterval(id);
    }
  }, [authenticated, fetchStatus]);

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)" }}>
        <div className="w-full max-w-sm rounded-2xl border p-8" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <div className="mb-6 text-center"><JayotiLogo size="lg" showTagline /></div>
          <h1 className="text-xl font-bold mb-1" style={{ color: "var(--ink)" }}>Admin Dashboard</h1>
          <input type="password" value={adminKey} onChange={(e) => setAdminKey(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()} placeholder="Admin key" autoFocus
            className="w-full rounded-lg border px-4 py-3 text-sm outline-none mb-3" style={{ borderColor: "var(--line)" }} />
          <button onClick={handleLogin} disabled={loading}
            className="w-full rounded-lg px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
            style={{ background: "var(--primary)" }}>Sign in</button>
        </div>
      </div>
    );
  }

  if (!status) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const tables = Object.entries(status.data);

  return (
    <div className="min-h-screen" style={{ background: "var(--paper)" }}>
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "var(--ink)" }}>Dashboard</h1>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Last updated: {new Date(status.meta.asOf).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/appearance" className="rounded-lg border px-3 py-2 text-xs font-semibold"
              style={{ borderColor: "var(--line)" }}>Themes</Link>
            <Link href="/admin/flags" className="rounded-lg border px-3 py-2 text-xs font-semibold"
              style={{ borderColor: "var(--line)" }}>Flags</Link>
          </div>
        </div>

        {/* Deployment */}
        <div className="mb-6 rounded-xl border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <h2 className="text-sm font-bold mb-3" style={{ color: "var(--muted)" }}>DEPLOYMENT</h2>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span style={{ color: "var(--muted)" }}>Status</span>
              <p className="font-bold" style={{ color: "var(--primary)" }}>{status.status}</p>
            </div>
            <div>
              <span style={{ color: "var(--muted)" }}>Commit</span>
              <p className="font-mono font-bold">{status.deployment.sha}</p>
            </div>
            <div>
              <span style={{ color: "var(--muted)" }}>Environment</span>
              <p className="font-bold">{status.deployment.env}</p>
            </div>
          </div>
        </div>

        {/* Data counts */}
        <h2 className="text-sm font-bold mb-3" style={{ color: "var(--muted)" }}>DATA</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 mb-6">
          {tables.map(([table, info]) => (
            <div key={table} className="rounded-xl border p-4" style={{ borderColor: info.error ? "#fca5a5" : "var(--line)", background: "var(--surface)" }}>
              <span className="text-xs font-mono" style={{ color: "var(--muted)" }}>{table}</span>
              <p className="text-2xl font-bold mt-1" style={{ color: info.error ? "#dc2626" : "var(--ink)" }}>
                {info.count.toLocaleString()}
              </p>
              {info.error && <p className="text-xs mt-1" style={{ color: "#dc2626" }}>{info.error}</p>}
            </div>
          ))}
        </div>

        {/* Appearance */}
        <div className="rounded-xl border p-5" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <h2 className="text-sm font-bold mb-3" style={{ color: "var(--muted)" }}>APPEARANCE</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span style={{ color: "var(--muted)" }}>Active theme</span>
              <p className="font-bold">{status.appearance.activeTheme}</p>
            </div>
            <div>
              <span style={{ color: "var(--muted)" }}>Theme changes</span>
              <p className="font-bold">{status.appearance.historyCount}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
