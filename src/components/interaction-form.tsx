"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { INTERACTION_TYPES } from "@/lib/constants";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(days: number) {
  const value = new Date();
  value.setDate(value.getDate() + days);
  return value.toISOString().slice(0, 10);
}

export function InteractionForm({ personId }: { personId: string }) {
  const router = useRouter();
  const [interactionType, setInteractionType] = useState("meeting");
  const [content, setContent] = useState("");
  const [interactionDate, setInteractionDate] = useState(today());
  const [nextFollowUpDate, setNextFollowUpDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/people/${personId}/interactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          interaction_type: interactionType,
          content,
          interaction_date: interactionDate,
          next_follow_up_date: nextFollowUpDate,
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(payload.error ?? "Unable to save interaction.");
        return;
      }

      setContent("");
      setNextFollowUpDate("");
      setSuccessMessage("Interaction saved.");
      router.refresh();
    } catch {
      setError("Unable to save interaction.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="glass-panel rounded-[20px] p-6">
      <div className="mb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-secondary-accent/85">
          New interaction
        </p>
        <h2 className="font-display mt-3 text-xl font-semibold tracking-tight text-foreground">
          Log a note or touchpoint
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm">
            <span className="font-medium text-foreground/88">Type</span>
            <select
              value={interactionType}
              onChange={(event) => setInteractionType(event.target.value)}
              data-cursor="interactive"
              className="input-shell w-full px-4 outline-none transition"
            >
              {INTERACTION_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm">
            <span className="font-medium text-foreground/88">Interaction date</span>
            <input
              type="date"
              value={interactionDate}
              onChange={(event) => setInteractionDate(event.target.value)}
              data-cursor="interactive"
              className="input-shell w-full px-4 outline-none transition"
            />
          </label>
        </div>

        <label className="block space-y-2 text-sm">
          <span className="font-medium text-foreground/88">Details</span>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={5}
            required
            data-cursor="interactive"
            className="input-shell w-full px-4 py-3 outline-none transition"
            placeholder="What happened, what matters, and what you should remember next time."
          />
        </label>

        <label className="block space-y-2 text-sm">
          <span className="font-medium text-foreground/88">Next follow-up date</span>
          <input
            type="date"
            value={nextFollowUpDate}
            onChange={(event) => setNextFollowUpDate(event.target.value)}
            data-cursor="interactive"
            className="input-shell w-full px-4 outline-none transition"
          />
          <div className="flex flex-wrap gap-2">
            {[3, 7, 14].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setNextFollowUpDate(addDays(days))}
                data-cursor="interactive"
                className="button-secondary rounded-full px-3 py-1.5 text-xs font-medium transition"
              >
                +{days} days
              </button>
            ))}
          </div>
        </label>

        {error ? (
          <p className="rounded-2xl border border-[rgba(255,77,141,0.3)] bg-[rgba(255,77,141,0.12)] px-4 py-3 text-sm text-[#FFD2E2]">
            {error}
          </p>
        ) : null}

        {successMessage ? (
          <p className="rounded-2xl border border-[rgba(49,208,170,0.3)] bg-[rgba(49,208,170,0.12)] px-4 py-3 text-sm text-[#D9FFF3]">
            {successMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          data-cursor="interactive"
          className="button-primary rounded-full px-5 py-3 text-sm font-semibold transition disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Add interaction"}
        </button>
      </form>
    </div>
  );
}
