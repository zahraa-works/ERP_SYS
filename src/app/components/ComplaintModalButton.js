"use client";
import React, { useState, useEffect } from "react";

export default function ComplaintModalButton() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      try {
        const res = await fetch("/api/auth", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && data.authenticated) {
          setIsAuthenticated(true);
        }
      } catch (err) {
        console.error("Auth check failed:", err);
      }
    }

    checkAuth();
    return () => {
      active = false;
    };
  }, []);

  if (!isAuthenticated) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "COMPLAINT",
          subject,
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send complaint");
      }

      setFeedback("Your complaint has been sent to the company admin.");
      setSubject("");
      setMessage("");
      setTimeout(() => {
        setIsOpen(false);
        setFeedback(null);
      }, 1500);
    } catch (err) {
      setFeedback(err.message || "Error sending complaint");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setFeedback(null);
          setIsOpen(true);
        }}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1F1815]/90 border border-[#D4A373]/50 text-[#D4A373] hover:bg-[#3A2A1D] text-xs font-bold transition-all shadow-md"
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span>Submit Complaint</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#5c4033]/70 bg-[#1F1815] p-6 text-[#F5EBE6] shadow-2xl"
          >
            <h3 className="text-base font-bold text-[#D4A373]">
              Send Complaint to Company Admin
            </h3>

            {feedback && (
              <div className="rounded-xl border border-[#D4A373]/50 bg-[#2C221E] px-3 py-2 text-xs text-[#F5EBE6]">
                {feedback}
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#E3D5CA]">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief title for your complaint..."
                className="w-full rounded-xl border border-[#5c4033]/60 bg-[#2C221E] px-3 py-2 text-sm text-[#F5EBE6]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#E3D5CA]">
                Complaint Details
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe the issue clearly..."
                className="w-full rounded-xl border border-[#5c4033]/60 bg-[#2C221E] px-3 py-2 text-sm text-[#F5EBE6]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-xl border border-[#5c4033]/60 bg-[#2C221E] px-4 py-2 text-xs font-semibold text-[#E3D5CA] hover:bg-[#3A2A1D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] px-4 py-2 text-xs font-extrabold text-[#2C221E] hover:from-[#e0b182] hover:to-[#9c6534] disabled:opacity-50"
              >
                {submitting ? "Sending..." : "Send Complaint"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}