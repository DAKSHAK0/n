import type { FollowUpStatus } from "@/lib/types";

const statusStyles: Record<FollowUpStatus, string> = {
  pending:
    "border-[rgba(0,229,255,0.28)] bg-[rgba(0,229,255,0.1)] text-[#C7F9FF] shadow-[0_0_22px_rgba(0,229,255,0.1)]",
  overdue:
    "border-[rgba(255,77,141,0.3)] bg-[rgba(255,77,141,0.12)] text-[#FFD1E2] shadow-[0_0_22px_rgba(255,77,141,0.1)]",
  completed:
    "border-[rgba(49,208,170,0.28)] bg-[rgba(49,208,170,0.12)] text-[#CCFFF0] shadow-[0_0_22px_rgba(49,208,170,0.1)]",
  not_scheduled:
    "border-[rgba(130,160,255,0.2)] bg-[rgba(130,160,255,0.08)] text-[#D6DEFF]",
};

const statusLabels: Record<FollowUpStatus, string> = {
  pending: "Pending",
  overdue: "Overdue",
  completed: "Completed",
  not_scheduled: "Not scheduled",
};

export function FollowUpStatusBadge({ status }: { status: FollowUpStatus }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}
