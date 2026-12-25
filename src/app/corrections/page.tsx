"use client";

import { useState } from "react";
import Link from "next/link";

export default function CorrectionsPage() {
  const [route, setRoute] = useState("");
  const [reason, setReason] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [ticketId, setTicketId] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/v1/corrections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ route, reason, sourceUrl: sourceUrl || undefined, contact: contact || undefined }),
      });
      const data = await res.json();

      if (res.ok) {
        setTicketId(data.data?.ticketId || "");
        setStatus("success");
        setRoute("");
        setReason("");
        setSourceUrl("");
        setContact("");
      } else {
        setErrorMsg(data.error?.message || "Something went wrong. Please try again.");
        setStatus("error");
      }
    } catch {
      setErrorMsg("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link href="/" className="text-[13px] font-[600] mb-4 inline-block" style={{ color: "var(--primary)" }}>
        ← Home
      </Link>
      <h1 className="text-[34px] font-[700]" style={{ letterSpacing: "-1.5px", color: "var(--ink)" }}>
        Report a correction
      </h1>
      <p className="mt-2 text-[16px]" style={{ color: "var(--muted)" }}>
        Found something inaccurate? Help us fix it. We review every report.
      </p>

      {status === "success" ? (
        <div className="mt-8 rounded-[18px] border p-6" style={{ borderColor: "var(--line)", background: "var(--tint)" }}>
          <h2 className="text-[20px] font-[650] mb-2" style={{ color: "var(--primary)" }}>
            Thank you!
          </h2>
          <p className="text-[14px]" style={{ color: "var(--muted)" }}>
            Your correction has been submitted and is pending review.
            {ticketId && <> Ticket ID: <code className="text-[12px]">{ticketId.slice(0, 8)}</code></>}
          </p>
          <button
            onClick={() => setStatus("idle")}
            className="mt-4 rounded-full px-5 py-2.5 text-[13px] font-[650] text-white"
            style={{ background: "var(--primary)" }}
          >
            Submit another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="block text-[14px] font-[600] mb-1.5">
              Page or section <span style={{ color: "var(--primary)" }}>*</span>
            </label>
            <input
              type="text"
              required
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              placeholder="e.g. /life/documents or 'OCI renewal page'"
              className="w-full rounded-lg border px-4 py-3 text-[14px] outline-none"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
          </div>

          <div>
            <label className="block text-[14px] font-[600] mb-1.5">
              What needs to be corrected? <span style={{ color: "var(--primary)" }}>*</span>
            </label>
            <textarea
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe the inaccuracy and what the correct information should be."
              rows={4}
              maxLength={2000}
              className="w-full rounded-lg border px-4 py-3 text-[14px] outline-none resize-y"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
            <small className="text-[11px]" style={{ color: "var(--muted)" }}>{reason.length}/2000</small>
          </div>

          <div>
            <label className="block text-[14px] font-[600] mb-1.5">Source URL (optional)</label>
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="Link to the correct official source"
              className="w-full rounded-lg border px-4 py-3 text-[14px] outline-none"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
          </div>

          <div>
            <label className="block text-[14px] font-[600] mb-1.5">Contact email (optional)</label>
            <input
              type="email"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="In case we need to follow up"
              className="w-full rounded-lg border px-4 py-3 text-[14px] outline-none"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            />
          </div>

          {errorMsg && (
            <p className="text-[13px] font-[600]" style={{ color: "#dc2626" }}>{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="rounded-full px-6 py-3 text-[14px] font-[650] text-white disabled:opacity-50"
            style={{ background: "var(--primary)" }}
          >
            {status === "sending" ? "Submitting..." : "Submit correction"}
          </button>
        </form>
      )}

      <p className="mt-8 text-[12px]" style={{ color: "var(--muted)" }}>
        We review corrections against official sources before making changes.
        Submissions are rate-limited. No personal information beyond what you provide is stored.
      </p>
    </div>
  );
}
