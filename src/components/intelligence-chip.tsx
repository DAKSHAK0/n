import type { RelationshipHealthLabel, RelationshipTrend } from "@/lib/types";

const healthStyles: Record<RelationshipHealthLabel, string> = {
  Strong:
    "border-[rgba(49,208,170,0.32)] bg-[rgba(49,208,170,0.12)] text-[#B7FFE8] shadow-[0_0_22px_rgba(49,208,170,0.12)]",
  Warm:
    "border-[rgba(245,196,81,0.34)] bg-[rgba(245,196,81,0.12)] text-[#FFE7A1] shadow-[0_0_22px_rgba(245,196,81,0.12)]",
  Cooling:
    "border-[rgba(0,229,255,0.28)] bg-[rgba(0,229,255,0.1)] text-[#C4FAFF] shadow-[0_0_22px_rgba(0,229,255,0.1)]",
  "At Risk":
    "border-[rgba(255,77,141,0.32)] bg-[rgba(255,77,141,0.12)] text-[#FFD0E2] shadow-[0_0_22px_rgba(255,77,141,0.12)]",
};

const trendStyles: Record<RelationshipTrend, string> = {
  Improving:
    "border-[rgba(49,208,170,0.32)] bg-[rgba(49,208,170,0.12)] text-[#B7FFE8]",
  Stable:
    "border-[rgba(130,160,255,0.22)] bg-[rgba(130,160,255,0.08)] text-[#D6DEFF]",
  Declining:
    "border-[rgba(255,77,141,0.32)] bg-[rgba(255,77,141,0.12)] text-[#FFD0E2]",
};

export function IntelligenceChip({
  value,
  kind,
}: {
  value: RelationshipHealthLabel | RelationshipTrend;
  kind: "health" | "trend";
}) {
  const styles = kind === "health" ? healthStyles : trendStyles;

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${
        styles[value as keyof typeof styles]
      }`}
    >
      {value}
    </span>
  );
}
