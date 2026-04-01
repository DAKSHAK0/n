"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import type { FollowUpStatus } from "@/lib/types";

import { FollowUpStatusBadge } from "@/components/follow-up-status-badge";

function toDateInputValue(value: string | null) {
  if (!value) {
    return "";
  }

  return value.slice(0, 10);
}

function addDays(days: number) {
  const value = new Date();
  value.setDate(value.getDate() + days);
  return value.toISOString().slice(0, 10);
}

export function FollowUpActionsPanel({
  interactionId,
  status,
  nextFollowUpDate,
  followUpCompletedAt,
}: {
  interactionId: string | null;
  status: FollowUpStatus;
  nextFollowUpDate: string | null;
  followUpCompletedAt: string | null;
}) {
  const router = useRouter();
  const [customDate, setCustomDate] = useState(toDateInputValue(nextFollowUpDate));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const helperText = useMemo(() => {
    if (status === "overdue") {
      return "A planned follow-up has slipped. Reschedule it or close the loop.";
    }

    if (status === "pending") {
      return "There is already a follow-up on the calendar. You can complete or move it.";
    }

    if (status === "completed") {
      return "The last follow-up was completed. Schedule a new one if another step is needed.";
    }

    return "No follow-up is scheduled right now.";
  }, [status]);

  async function updateFollowUp(payload: {
    action: "complete" | "reschedule";
    next_follow_up_date?: string;
  }) {
    if (!interactionId) {
      setError("Log an interaction before managing follow-up actions.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`/api/interactions/${interactionId}/follow-up`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const responseBody = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(responseBody.error ?? "Unable to update the follow-up.");
        return;
      }

      setSuccessMessage(
        payload.action === "complete"
          ? "Follow-up marked as completed."
          : "Follow-up updated.",
      );
      if (payload.action === "reschedule" && payload.next_follow_up_date) {
        setCustomDate(payload.next_follow_up_date);
      }
      router.refresh();
    } catch {
      setError("Unable to update the follow-up.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="glass-panel rounded-[20px] p-6" data-cursor="card">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-secondary-accent/85">
              Follow-up status
            </p>
            <h2 className="font-display mt-3 text-xl font-semibold tracking-tight text-foreground">
              Follow-up actions
            </h2>
          </div>

          <FollowUpStatusBadge status={status} />
        </div>

        <p className="text-sm leading-6 text-muted">{helperText}</p>

        {nextFollowUpDate ? (
          <p className="text-sm text-muted">
            Current due date: {toDateInputValue(nextFollowUpDate)}
          </p>
        ) : null}

        {followUpCompletedAt ? (
          <p className="text-sm text-muted">
            Completed on {toDateInputValue(followUpCompletedAt)}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {[3, 7, 14].map((days) => (
            <button
              key={days}
              type="button"
              disabled={isSubmitting || !interactionId}
              onClick={() =>
                updateFollowUp({
                  action: "reschedule",
                  next_follow_up_date: addDays(days),
                })
              }
              data-cursor="interactive"
              className="button-secondary rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-60"
            >
              Set +{days} days
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground/88">
            Reschedule follow-up
          </label>
          <div className="flex flex-wrap gap-3">
            <input
              type="date"
              value={customDate}
              onChange={(event) => setCustomDate(event.target.value)}
              data-cursor="interactive"
              className="input-shell min-h-12 flex-1 px-4 outline-none transition"
            />
            <button
              type="button"
              disabled={isSubmitting || !interactionId || !customDate}
              onClick={() =>
                updateFollowUp({
                  action: "reschedule",
                  next_follow_up_date: customDate,
                })
              }
              data-cursor="interactive"
              className="button-primary rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-60"
            >
              Save date
            </button>
          </div>
        </div>

        <button
          type="button"
          disabled={
            isSubmitting || !interactionId || status === "completed" || status === "not_scheduled"
          }
          onClick={() => updateFollowUp({ action: "complete" })}
          data-cursor="interactive"
          className="button-success self-start rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-60"
        >
          Mark completed
        </button>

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
      </div>
    </div>
  );
}
