import type { RelationshipStatus } from "@/lib/types";

const styles: Record<RelationshipStatus, string> = {
  follow_up_due: "border-amber-200 bg-amber-50 text-amber-900",
  active: "border-teal-200 bg-teal-50 text-teal-900",
  needs_touchpoint: "border-orange-200 bg-orange-50 text-orange-900",
  dormant: "border-stone-300 bg-stone-100 text-stone-700",
  new_contact: "border-sky-200 bg-sky-50 text-sky-900",
  no_interaction: "border-stone-200 bg-stone-50 text-stone-700",
};

export function RelationshipStatusBadge({
  status,
  label,
}: {
  status: RelationshipStatus;
  label: string;
}) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${styles[status]}`}
    >
      {label}
    </span>
  );
}
