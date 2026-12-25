"use client";

import { useEffect, useState, useCallback } from "react";
import JayotiLogo from "@/components/JayotiLogo";

interface Flag {
  id: string;
  key: string;
  label: string;
  description: string;
  category: string;
  enabled: boolean;
  href: string;
}

export default function FlagsAdmin() {
  const [adminKey, setAdminKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [flags, setFlags] = useState<Flag[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchFlags = useCallback(async () => {
    const res = await fetch("/api/v1/admin/flags", { headers: { "x-admin-key": adminKey } });
    if (!res.ok) return false;
    const data = await res.json();
    setFlags(data.flags ?? []);
    return true;
  }, [adminKey]);

  const handleLogin = async () => {
    setLoading(true);
    const ok = await fetchFlags();
    if (ok) setAuthenticated(true);
    else setMessage("Invalid admin key");
    setLoading(false);
  };

  const toggleFlag = async (key: string, enabled: boolean) => {
    const res = await fetch("/api/v1/admin/flags", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
      body: JSON.stringify({ key, enabled }),
    });
    if (res.ok) {
      setFlags((prev) => prev.map((f) => (f.key === key ? { ...f, enabled } : f)));
      setMessage(`${key} → ${enabled ? "enabled" : "disabled"}`);
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)" }}>
        <div className="w-full max-w-sm rounded-2xl border p-8" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <div className="mb-6 text-center"><JayotiLogo size="lg" showTagline /></div>
          <h1 className="text-xl font-bold mb-1" style={{ color: "var(--ink)" }}>Feature Flags</h1>
          <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>Enter admin key to manage flags.</p>
          <input type="password" value={adminKey} onChange={(e) => setAdminKey(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            placeholder="Admin key" autoFocus
            className="w-full rounded-lg border px-4 py-3 text-sm outline-none mb-3" style={{ borderColor: "var(--line)" }} />
          <button onClick={handleLogin} disabled={loading || !adminKey}
            className="w-full rounded-lg px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
            style={{ background: "var(--primary)" }}>
            {loading ? "Checking..." : "Sign in"}
          </button>
          {message && <p className="mt-3 text-sm text-center" style={{ color: "#dc2626" }}>{message}</p>}
        </div>
      </div>
    );
  }

  const modules = flags.filter((f) => f.category === "module");
  const tools = flags.filter((f) => f.category !== "module");

  return (
    <div className="min-h-screen" style={{ background: "var(--paper)" }}>
      <div className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--ink)" }}>Feature Flags</h1>
        <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>
          Toggle modules on/off. Changes take effect on next page load.
        </p>
        {message && <p className="mb-4 text-sm font-medium" style={{ color: "var(--primary)" }}>{message}</p>}

        {/* Module flags */}
        <h2 className="text-lg font-bold mb-3" style={{ color: "var(--ink)" }}>Modules</h2>
        <div className="space-y-2 mb-8">
          {modules.map((f) => (
            <div key={f.key} className="flex items-center justify-between gap-4 rounded-xl border p-4"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
              <div>
                <span className="text-sm font-bold">{f.label}</span>
                <span className="ml-2 text-xs" style={{ color: "var(--muted)" }}>{f.description}</span>
                <span className="ml-2 text-xs font-mono" style={{ color: "var(--muted)" }}>{f.href}</span>
              </div>
              <button
                onClick={() => toggleFlag(f.key, !f.enabled)}
                className="shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors"
                style={{
                  background: f.enabled ? "var(--primary)" : "var(--line)",
                  color: f.enabled ? "white" : "var(--muted)",
                }}
              >
                {f.enabled ? "ON" : "OFF"}
              </button>
            </div>
          ))}
        </div>

        {/* Tool flags */}
        {tools.length > 0 && (
          <>
            <h2 className="text-lg font-bold mb-3" style={{ color: "var(--ink)" }}>Tools ({tools.length})</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {tools.map((f) => (
                <div key={f.key} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                  style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
                  <span className="text-xs font-medium truncate">{f.label}</span>
                  <button
                    onClick={() => toggleFlag(f.key, !f.enabled)}
                    className="shrink-0 rounded-full px-3 py-1 text-[10px] font-bold"
                    style={{
                      background: f.enabled ? "var(--primary)" : "var(--line)",
                      color: f.enabled ? "white" : "var(--muted)",
                    }}
                  >
                    {f.enabled ? "ON" : "OFF"}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
