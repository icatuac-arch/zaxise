"use client";

import { useEffect, useState, useCallback } from "react";
import { THEMES, THEME_IDS, DEFAULT_THEME, type ThemeId } from "@/lib/theme";
import JayotiLogo from "@/components/JayotiLogo";

interface HistoryEntry {
  id: string;
  old_theme: string;
  new_theme: string;
  changed_at: string;
  changed_by: string;
}

export default function AppearanceAdmin() {
  const [adminKey, setAdminKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTheme, setActiveTheme] = useState<ThemeId>(DEFAULT_THEME);
  const [previewTheme, setPreviewTheme] = useState<ThemeId | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const headers = useCallback(
    () => ({ "Content-Type": "application/json", "x-admin-key": adminKey }),
    [adminKey]
  );

  const fetchState = useCallback(async () => {
    const res = await fetch("/api/v1/admin/appearance", { headers: { "x-admin-key": adminKey } });
    if (!res.ok) return false;
    const data = await res.json();
    setActiveTheme(data.activeTheme);
    setUpdatedAt(data.updatedAt);
    return true;
  }, [adminKey]);

  const fetchHistory = useCallback(async () => {
    const res = await fetch("/api/v1/admin/appearance/history", { headers: { "x-admin-key": adminKey } });
    if (res.ok) {
      const data = await res.json();
      setHistory(data.history ?? []);
    }
  }, [adminKey]);

  const handleLogin = async () => {
    setLoading(true);
    const ok = await fetchState();
    if (ok) {
      setAuthenticated(true);
      await fetchHistory();
    } else {
      setMessage({ text: "Invalid admin key", type: "error" });
    }
    setLoading(false);
  };

  const handlePreview = (id: ThemeId) => {
    setPreviewTheme(id);
    document.documentElement.setAttribute("data-theme", id);
  };

  const handlePublish = async (id: ThemeId) => {
    setLoading(true);
    setMessage(null);
    const res = await fetch("/api/v1/admin/appearance", {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify({ theme: id }),
    });
    const data = await res.json();
    if (res.ok) {
      setActiveTheme(id);
      setPreviewTheme(null);
      setMessage({ text: `Published: ${THEMES[id].name}`, type: "success" });
      // Update localStorage so visitors get it immediately
      localStorage.setItem("jayoti-theme", id);
      await fetchHistory();
      await fetchState();
    } else {
      setMessage({ text: data.error ?? "Failed to publish", type: "error" });
    }
    setLoading(false);
  };

  const handleRestore = () => handlePublish(DEFAULT_THEME);

  const cancelPreview = () => {
    setPreviewTheme(null);
    document.documentElement.setAttribute("data-theme", activeTheme);
  };

  // Restore theme when leaving
  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        const stored = localStorage.getItem("jayoti-theme");
        if (stored) document.documentElement.setAttribute("data-theme", stored);
      }
    };
  }, []);

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)" }}>
        <div className="w-full max-w-sm rounded-2xl border p-8" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <div className="mb-6 text-center">
            <JayotiLogo size="lg" showTagline />
          </div>
          <h1 className="text-xl font-bold mb-1" style={{ color: "var(--ink)" }}>Appearance Admin</h1>
          <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>Enter admin key to manage themes.</p>
          <input
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            placeholder="Admin key"
            className="w-full rounded-lg border px-4 py-3 text-sm outline-none mb-3"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            autoFocus
          />
          <button
            onClick={handleLogin}
            disabled={loading || !adminKey}
            className="w-full rounded-lg px-4 py-3 text-sm font-bold text-white transition-opacity disabled:opacity-50"
            style={{ background: "var(--primary)" }}
          >
            {loading ? "Checking..." : "Sign in"}
          </button>
          {message && (
            <p className="mt-3 text-sm text-center" style={{ color: message.type === "error" ? "#dc2626" : "var(--primary)" }}>
              {message.text}
            </p>
          )}
        </div>
      </div>
    );
  }

  const displayTheme = previewTheme ?? activeTheme;

  return (
    <div className="min-h-screen" style={{ background: "var(--paper)" }}>
      <div className="mx-auto max-w-4xl px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "var(--ink)" }}>Appearance</h1>
            <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
              Active: <strong>{THEMES[activeTheme].name}</strong>
              {updatedAt && <> · Last changed {new Date(updatedAt).toLocaleDateString()}</>}
            </p>
          </div>
          {previewTheme && previewTheme !== activeTheme && (
            <div className="flex gap-2">
              <button
                onClick={cancelPreview}
                className="rounded-lg border px-4 py-2 text-sm font-semibold"
                style={{ borderColor: "var(--line)", color: "var(--ink)" }}
              >
                Cancel
              </button>
              <button
                onClick={() => handlePublish(previewTheme)}
                disabled={loading}
                className="rounded-lg px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                style={{ background: "var(--primary)" }}
              >
                {loading ? "Publishing..." : "Publish"}
              </button>
            </div>
          )}
        </div>

        {/* Message */}
        {message && (
          <div
            className="mb-6 rounded-lg border px-4 py-3 text-sm font-medium"
            style={{
              borderColor: message.type === "error" ? "#fca5a5" : "var(--line)",
              background: message.type === "error" ? "#fef2f2" : "var(--tint)",
              color: message.type === "error" ? "#dc2626" : "var(--primary)",
            }}
          >
            {message.text}
          </div>
        )}

        {/* Theme Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          {THEME_IDS.map((id) => {
            const t = THEMES[id];
            const isActive = activeTheme === id;
            const isPreviewing = previewTheme === id;

            return (
              <div
                key={id}
                className="rounded-2xl border-2 overflow-hidden transition-all"
                style={{
                  borderColor: isPreviewing ? t.primary : isActive ? t.primary : "var(--line)",
                  background: "var(--surface)",
                  boxShadow: isPreviewing ? `0 0 0 3px ${t.primary}33` : undefined,
                }}
              >
                {/* Color swatches */}
                <div className="flex h-20">
                  <div className="flex-1" style={{ background: t.dark }} />
                  <div className="flex-1" style={{ background: t.primary }} />
                  <div className="flex-1" style={{ background: t.accent }} />
                  <div className="flex-1" style={{ background: t.tint }} />
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold" style={{ color: "var(--ink)" }}>{t.name}</h3>
                    {isActive && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                        style={{ background: t.primary }}
                      >
                        ACTIVE
                      </span>
                    )}
                  </div>

                  {/* Swatch labels */}
                  <div className="flex gap-2 text-[10px] mb-4" style={{ color: "var(--muted)" }}>
                    <span>Dark</span>
                    <span>Primary</span>
                    <span>Accent</span>
                    <span>Tint</span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {!isPreviewing && !isActive && (
                      <button
                        onClick={() => handlePreview(id)}
                        className="flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors"
                        style={{ borderColor: "var(--line)", color: "var(--ink)" }}
                      >
                        Preview
                      </button>
                    )}
                    {isPreviewing && !isActive && (
                      <>
                        <button
                          onClick={cancelPreview}
                          className="flex-1 rounded-lg border px-3 py-2 text-xs font-semibold"
                          style={{ borderColor: "var(--line)", color: "var(--ink)" }}
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handlePublish(id)}
                          disabled={loading}
                          className="flex-1 rounded-lg px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                          style={{ background: t.primary }}
                        >
                          Publish
                        </button>
                      </>
                    )}
                    {isActive && id !== DEFAULT_THEME && (
                      <button
                        onClick={handleRestore}
                        disabled={loading}
                        className="flex-1 rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50"
                        style={{ borderColor: "var(--line)", color: "var(--muted)" }}
                      >
                        Restore default
                      </button>
                    )}
                    {isActive && id === DEFAULT_THEME && (
                      <span className="flex-1 rounded-lg px-3 py-2 text-xs text-center" style={{ color: "var(--muted)" }}>
                        Default theme
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-bold mb-4" style={{ color: "var(--ink)" }}>Change History</h2>
            <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--line)" }}>
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: "var(--tint)" }}>
                    <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--ink)" }}>Date</th>
                    <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--ink)" }}>From</th>
                    <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--ink)" }}>To</th>
                    <th className="text-left px-4 py-3 font-semibold" style={{ color: "var(--ink)" }}>By</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h.id} className="border-t" style={{ borderColor: "var(--line)" }}>
                      <td className="px-4 py-3" style={{ color: "var(--muted)" }}>
                        {new Date(h.changed_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="inline-block w-3 h-3 rounded-full"
                            style={{ background: THEMES[h.old_theme as ThemeId]?.primary ?? "#ccc" }}
                          />
                          {THEMES[h.old_theme as ThemeId]?.name ?? h.old_theme}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="inline-block w-3 h-3 rounded-full"
                            style={{ background: THEMES[h.new_theme as ThemeId]?.primary ?? "#ccc" }}
                          />
                          {THEMES[h.new_theme as ThemeId]?.name ?? h.new_theme}
                        </span>
                      </td>
                      <td className="px-4 py-3" style={{ color: "var(--muted)" }}>{h.changed_by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
