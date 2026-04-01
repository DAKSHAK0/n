import type { Interaction, RelationshipSnapshot, RelationshipStatus } from "@/lib/types";
import { daysBetween } from "@/lib/utils";

function sortDatesAscending(left: string, right: string) {
  return new Date(left).getTime() - new Date(right).getTime();
}

export function getLastInteractionDate(interactions: Interaction[]) {
  return (
    [...interactions]
      .sort((left, right) => sortDatesAscending(right.interaction_date, left.interaction_date))
      .at(0)?.interaction_date ?? null
  );
}

export function getNextFollowUpDate(interactions: Interaction[]) {
  const followUpDates = interactions
    .map((interaction) => interaction.next_follow_up_date)
    .filter((value): value is string => Boolean(value))
    .sort(sortDatesAscending);

  return followUpDates[0] ?? null;
}

export function getRelationshipStatusSnapshot({
  createdAt,
  lastInteractionDate,
  nextFollowUpDate,
  totalInteractions,
}: {
  createdAt: string;
  lastInteractionDate: string | null;
  nextFollowUpDate: string | null;
  totalInteractions: number;
}): Omit<RelationshipSnapshot, "lastInteractionDate" | "nextFollowUpDate" | "totalInteractions"> {
  const now = Date.now();
  const followUpTimestamp = nextFollowUpDate ? new Date(nextFollowUpDate).getTime() : null;

  if (followUpTimestamp && followUpTimestamp <= now) {
    return {
      status: "follow_up_due",
      statusLabel: "Follow-up due",
      statusReason: "A planned follow-up date has arrived or passed.",
    };
  }

  if (!lastInteractionDate) {
    const createdDaysAgo = daysBetween(createdAt);
    const status: RelationshipStatus =
      createdDaysAgo <= 7 ? "new_contact" : "no_interaction";

    return {
      status,
      statusLabel: status === "new_contact" ? "New contact" : "No interaction yet",
      statusReason:
        status === "new_contact"
          ? "This person was added recently and still needs a first touchpoint."
          : "There is profile context, but no conversation history logged yet.",
    };
  }

  const daysSinceLastInteraction = daysBetween(lastInteractionDate);

  if (daysSinceLastInteraction >= 30) {
    return {
      status: "dormant",
      statusLabel: "Dormant",
      statusReason: "This relationship has been quiet for a while.",
    };
  }

  if (daysSinceLastInteraction >= 14) {
    return {
      status: "needs_touchpoint",
      statusLabel: "Needs touchpoint",
      statusReason: "The relationship is cooling off and could use a check-in.",
    };
  }

  if (totalInteractions > 0) {
    return {
      status: "active",
      statusLabel: "Active",
      statusReason: "There has been recent activity and the relationship looks warm.",
    };
  }

  return {
    status: "no_interaction",
    statusLabel: "No interaction yet",
    statusReason: "There is not enough activity history yet.",
  };
}

export function buildRelationshipSnapshot({
  createdAt,
  interactions,
}: {
  createdAt: string;
  interactions: Interaction[];
}): RelationshipSnapshot {
  const lastInteractionDate = getLastInteractionDate(interactions);
  const nextFollowUpDate = getNextFollowUpDate(interactions);
  const totalInteractions = interactions.length;
  const statusSnapshot = getRelationshipStatusSnapshot({
    createdAt,
    lastInteractionDate,
    nextFollowUpDate,
    totalInteractions,
  });

  return {
    totalInteractions,
    lastInteractionDate,
    nextFollowUpDate,
    ...statusSnapshot,
  };
}
