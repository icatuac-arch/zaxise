"use client";

import { useState, useEffect, useCallback } from "react";

interface ChecklistItem {
  id: string;
  label: string;
  context?: string;
  sourceUrl?: string;
}

interface Props {
  storageKey: string;
  items: ChecklistItem[];
  title?: string;
}

export default function Checklist({ storageKey, items, title }: Props) {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setChecked(new Set(JSON.parse(saved)));
    } catch {}
  }, [storageKey]);

  const persist = useCallback(
    (next: Set<string>) => {
      setChecked(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...next]));
      } catch {}
    },
    [storageKey]
  );

  const toggle = (id: string) => {
    const next = new Set(checked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    persist(next);
  };

  const reset = () => {
    if (confirm("Reset all checkboxes? This cannot be undone.")) {
      persist(new Set());
    }
  };

  const progress = items.length ? Math.round((checked.size / items.length) * 100) : 0;

  return (
    <div>
      {/* Progress bar */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex-1">
          {title && <h3 className="text-[15px] font-[650] mb-1">{title}</h3>}
          <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "var(--line)" }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%`, background: "var(--primary)" }}
            />
          </div>
          <span className="mt-1 block text-[11px]" style={{ color: "var(--muted)" }}>
            {checked.size} of {items.length} complete ({progress}%)
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="rounded-lg border px-3 py-1.5 text-[12px] font-[600]"
            style={{ borderColor: "var(--line)", color: "var(--muted)" }}
          >
            Print
          </button>
          {checked.size > 0 && (
            <button
              onClick={reset}
              className="rounded-lg border px-3 py-1.5 text-[12px] font-[600]"
              style={{ borderColor: "var(--line)", color: "var(--muted)" }}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="space-y-1">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors"
            style={{ background: checked.has(item.id) ? "var(--tint)" : undefined }}
          >
            <input
              type="checkbox"
              checked={checked.has(item.id)}
              onChange={() => toggle(item.id)}
              className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer rounded accent-[var(--primary)]"
              id={`check-${item.id}`}
            />
            <label htmlFor={`check-${item.id}`} className="cursor-pointer flex-1">
              <span
                className="text-[14px]"
                style={{
                  textDecoration: checked.has(item.id) ? "line-through" : undefined,
                  color: checked.has(item.id) ? "var(--muted)" : "var(--ink)",
                }}
              >
                {item.label}
              </span>
              {item.context && (
                <span className="block text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>
                  {item.context}
                </span>
              )}
              {item.sourceUrl && (
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-[600]"
                  style={{ color: "var(--primary)" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  Official source ↗
                </a>
              )}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
