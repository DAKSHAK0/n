import type {
  AttentionQueueItem,
  DashboardNetworkInsights,
  FollowUpStatus,
  Interaction,
  Person,
  RelationshipHealthLabel,
  RelationshipIntelligence,
  RelationshipMetrics,
  RelationshipTrend,
  Tag,
} from "@/lib/types";
import { compactLabel, daysBetween, formatRelativeDate } from "@/lib/utils";

const DAY_IN_MS = 1000 * 60 * 60 * 24;
const NEEDS_ATTENTION_THRESHOLD = 55;
const RECENT_ACTIVITY_WINDOW = 30;
const STALE_RELATIONSHIP_DAYS = 14;

const STRATEGIC_TAG_WEIGHTS: Record<string, { label: string; weight: number }> = {
  vip: { label: "VIP", weight: 25 },
  client: { label: "Client", weight: 24 },
  investor: { label: "Investor", weight: 22 },
  partner: { label: "Partner", weight: 18 },
  "design partner": { label: "Design partner", weight: 16 },
  founder: { label: "Founder", weight: 14 },
  agency: { label: "Agency", weight: 12 },
  operator: { label: "Operator", weight: 10 },
  recruiter: { label: "Recruiter", weight: 10 },
  prospect: { label: "Prospect", weight: 9 },
  candidate: { label: "Candidate", weight: 6 },
  "warm intro": { label: "Warm intro", weight: 6 },
};

type IntelligenceContact = Pick<
  Person,
  "created_at" | "full_name" | "company" | "role" | "notes"
> & {
  tags: Tag[];
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function roundScore(value: number) {
  return Math.round(clamp(value, 0, 100));
}

function getDateDiffFromToday(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.valueOf())) {
    return null;
  }

  const targetUtcMidnight = Date.UTC(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
  );
  const now = new Date();
  const todayUtcMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );

  return Math.round((targetUtcMidnight - todayUtcMidnight) / DAY_IN_MS);
}

function sortInteractionsDescending(interactions: Interaction[]) {
  return [...interactions].sort((left, right) => {
    return (
      new Date(right.interaction_date).getTime() - new Date(left.interaction_date).getTime()
    );
  });
}

function getLastInteractionDate(interactions: Interaction[]) {
  return sortInteractionsDescending(interactions)[0]?.interaction_date ?? null;
}

function sortFollowUpsByDueDate(left: Interaction, right: Interaction) {
  return (
    new Date(left.next_follow_up_date ?? 0).getTime() -
    new Date(right.next_follow_up_date ?? 0).getTime()
  );
}

export function getInteractionFollowUpStatus(
  interaction: Pick<Interaction, "next_follow_up_date" | "follow_up_completed_at">,
): FollowUpStatus {
  if (interaction.follow_up_completed_at) {
    return "completed";
  }

  if (!interaction.next_follow_up_date) {
    return "not_scheduled";
  }

  return new Date(interaction.next_follow_up_date).getTime() < Date.now()
    ? "overdue"
    : "pending";
}

export function getFollowUpStatusLabel(status: FollowUpStatus) {
  switch (status) {
    case "pending":
      return "Pending";
    case "overdue":
      return "Overdue";
    case "completed":
      return "Completed";
    default:
      return "Not scheduled";
  }
}

function countInteractionsWithinDays(interactions: Interaction[], dayWindow: number) {
  return interactions.filter((interaction) => {
    return daysBetween(interaction.interaction_date) <= dayWindow;
  }).length;
}

function countInteractionsBetweenDays(
  interactions: Interaction[],
  minDaysAgo: number,
  maxDaysAgo: number,
) {
  return interactions.filter((interaction) => {
    const interactionAge = daysBetween(interaction.interaction_date);
    return interactionAge > minDaysAgo && interactionAge <= maxDaysAgo;
  }).length;
}

function getPrimaryStrategicTag(tags: Tag[]) {
  return [...tags]
    .map((tag) => STRATEGIC_TAG_WEIGHTS[tag.name.toLowerCase()])
    .filter(Boolean)
    .sort((left, right) => right.weight - left.weight)[0] ?? null;
}

function getHealthLabel(score: number): RelationshipHealthLabel {
  if (score >= 80) {
    return "Strong";
  }

  if (score >= 60) {
    return "Warm";
  }

  if (score >= 40) {
    return "Cooling";
  }

  return "At Risk";
}

function getMetrics(interactions: Interaction[]): RelationshipMetrics {
  const lastInteractionDate = getLastInteractionDate(interactions);
  const latestInteraction = sortInteractionsDescending(interactions)[0] ?? null;
  const openFollowUp = [...interactions]
    .filter((interaction) => {
      return Boolean(interaction.next_follow_up_date) && !interaction.follow_up_completed_at;
    })
    .sort(sortFollowUpsByDueDate)[0] ?? null;
  const latestCompletedFollowUp =
    [...interactions]
      .filter((interaction) => Boolean(interaction.follow_up_completed_at))
      .sort((left, right) => {
        return (
          new Date(right.follow_up_completed_at ?? 0).getTime() -
          new Date(left.follow_up_completed_at ?? 0).getTime()
        );
      })[0] ?? null;
  const nextFollowUpDate = openFollowUp?.next_follow_up_date ?? null;
  const followUpDayDiff = getDateDiffFromToday(nextFollowUpDate);
  const completedStillCurrent =
    !openFollowUp &&
    Boolean(latestCompletedFollowUp?.follow_up_completed_at) &&
    (!latestInteraction ||
      new Date(latestCompletedFollowUp?.follow_up_completed_at ?? 0).getTime() >=
        new Date(latestInteraction.interaction_date).getTime());
  const overdueFollowUpDays =
    followUpDayDiff !== null && followUpDayDiff < 0 ? Math.abs(followUpDayDiff) : 0;
  const upcomingFollowUpInDays =
    followUpDayDiff !== null && followUpDayDiff >= 0 ? followUpDayDiff : null;
  const interactionsLast30Days = countInteractionsWithinDays(interactions, 30);
  const interactionsPrevious30Days = countInteractionsBetweenDays(interactions, 30, 60);

  return {
    totalInteractions: interactions.length,
    lastInteractionDate,
    nextFollowUpDate,
    followUpStatus: openFollowUp
      ? getInteractionFollowUpStatus(openFollowUp)
      : completedStillCurrent
        ? "completed"
        : "not_scheduled",
    followUpActionInteractionId: openFollowUp?.id ?? latestInteraction?.id ?? null,
    followUpCompletedAt: completedStillCurrent
      ? latestCompletedFollowUp?.follow_up_completed_at ?? null
      : null,
    daysSinceLastInteraction: lastInteractionDate ? daysBetween(lastInteractionDate) : null,
    overdueFollowUpDays,
    upcomingFollowUpInDays,
    interactionsLast30Days,
    interactionsPrevious30Days,
    recentMomentum: interactionsLast30Days - interactionsPrevious30Days,
  };
}

function scoreRecency(contact: IntelligenceContact, metrics: RelationshipMetrics) {
  if (metrics.daysSinceLastInteraction === null) {
    return daysBetween(contact.created_at) <= 7 ? 10 : 0;
  }

  if (metrics.daysSinceLastInteraction <= 7) {
    return 40;
  }

  if (metrics.daysSinceLastInteraction <= 14) {
    return 32;
  }

  if (metrics.daysSinceLastInteraction <= 30) {
    return 22;
  }

  if (metrics.daysSinceLastInteraction <= 45) {
    return 10;
  }

  return 0;
}

function scoreDepth(metrics: RelationshipMetrics) {
  if (metrics.totalInteractions >= 5) {
    return 20;
  }

  if (metrics.totalInteractions === 4) {
    return 17;
  }

  if (metrics.totalInteractions === 3) {
    return 14;
  }

  if (metrics.totalInteractions === 2) {
    return 10;
  }

  if (metrics.totalInteractions === 1) {
    return 6;
  }

  return 0;
}

function scoreFollowUp(metrics: RelationshipMetrics) {
  if (metrics.overdueFollowUpDays > 7) {
    return 0;
  }

  if (metrics.overdueFollowUpDays > 0) {
    return 6;
  }

  if (metrics.upcomingFollowUpInDays !== null && metrics.upcomingFollowUpInDays <= 3) {
    return 20;
  }

  if (metrics.upcomingFollowUpInDays !== null && metrics.upcomingFollowUpInDays <= 7) {
    return 18;
  }

  if (metrics.upcomingFollowUpInDays !== null) {
    return 14;
  }

  return metrics.totalInteractions > 0 ? 12 : 8;
}

function scoreMomentum(metrics: RelationshipMetrics) {
  if (metrics.interactionsLast30Days >= 3) {
    return 20;
  }

  if (metrics.interactionsLast30Days === 2) {
    return 16;
  }

  if (
    metrics.interactionsLast30Days === 1 &&
    metrics.interactionsPrevious30Days === 0
  ) {
    return 12;
  }

  if (metrics.interactionsLast30Days === 1) {
    return 10;
  }

  if (metrics.interactionsPrevious30Days >= 2) {
    return 6;
  }

  return 0;
}

export function scoreRelationship(contact: IntelligenceContact, interactions: Interaction[]) {
  const metrics = getMetrics(interactions);
  const breakdown = {
    recency: scoreRecency(contact, metrics),
    depth: scoreDepth(metrics),
    followUp: scoreFollowUp(metrics),
    momentum: scoreMomentum(metrics),
  };
  const score = roundScore(
    breakdown.recency + breakdown.depth + breakdown.followUp + breakdown.momentum,
  );

  return {
    score,
    label: getHealthLabel(score),
    metrics,
    breakdown,
  };
}

export function detectTrend(
  contact: IntelligenceContact,
  interactions: Interaction[],
  metrics = getMetrics(interactions),
): RelationshipTrend {
  if (metrics.totalInteractions === 0) {
    return daysBetween(contact.created_at) <= 7 ? "Stable" : "Declining";
  }

  if (metrics.overdueFollowUpDays > 0) {
    return "Declining";
  }

  if (
    metrics.interactionsLast30Days > metrics.interactionsPrevious30Days &&
    metrics.interactionsLast30Days >= 2
  ) {
    return "Improving";
  }

  if (
    metrics.daysSinceLastInteraction !== null &&
    metrics.daysSinceLastInteraction >= 21
  ) {
    return "Declining";
  }

  if (metrics.interactionsLast30Days < metrics.interactionsPrevious30Days) {
    return "Declining";
  }

  return "Stable";
}

function getUrgencyScore(metrics: RelationshipMetrics) {
  if (metrics.overdueFollowUpDays > 14) {
    return 40;
  }

  if (metrics.overdueFollowUpDays > 7) {
    return 34;
  }

  if (metrics.overdueFollowUpDays > 0) {
    return 28;
  }

  if (metrics.upcomingFollowUpInDays !== null && metrics.upcomingFollowUpInDays <= 3) {
    return 20;
  }

  if (metrics.upcomingFollowUpInDays !== null && metrics.upcomingFollowUpInDays <= 7) {
    return 14;
  }

  return 0;
}

function getInactivityScore(contact: IntelligenceContact, metrics: RelationshipMetrics) {
  if (metrics.totalInteractions === 0 && daysBetween(contact.created_at) > 7) {
    return 16;
  }

  if (metrics.daysSinceLastInteraction === null) {
    return 0;
  }

  if (metrics.daysSinceLastInteraction >= 45) {
    return 20;
  }

  if (metrics.daysSinceLastInteraction >= 30) {
    return 18;
  }

  if (metrics.daysSinceLastInteraction >= 14) {
    return 10;
  }

  return 0;
}

export function calculatePriority(
  contact: IntelligenceContact,
  interactions: Interaction[],
  tags: Tag[],
  options?: {
    metrics?: RelationshipMetrics;
    healthScore?: number;
    trend?: RelationshipTrend;
  },
) {
  const metrics = options?.metrics ?? getMetrics(interactions);
  const urgency = getUrgencyScore(metrics);
  const strategicValue = getPrimaryStrategicTag(tags)?.weight ?? 0;
  const inactivity = getInactivityScore(contact, metrics);
  let risk = 0;

  if ((options?.healthScore ?? 100) < 40) {
    risk += 10;
  } else if ((options?.healthScore ?? 100) < 60) {
    risk += 6;
  }

  if (metrics.totalInteractions <= 1) {
    risk += 5;
  }

  if ((options?.trend ?? "Stable") === "Declining") {
    risk += 5;
  }

  const breakdown = {
    urgency,
    strategicValue,
    inactivity,
    risk: clamp(risk, 0, 15),
  };
  const score = roundScore(
    breakdown.urgency +
      breakdown.strategicValue +
      breakdown.inactivity +
      breakdown.risk,
  );

  return {
    score,
    breakdown,
    metrics,
  };
}

function formatDayCount(days: number) {
  return `${days} day${days === 1 ? "" : "s"}`;
}

export function generateReason(
  contact: IntelligenceContact,
  intelligence: {
    metrics: RelationshipMetrics;
    priorityScore: number;
    trend: RelationshipTrend;
  },
) {
  const primaryStrategicTag = getPrimaryStrategicTag(contact.tags);

  if (intelligence.metrics.overdueFollowUpDays > 0) {
    if (primaryStrategicTag) {
      return `${primaryStrategicTag.label} contact has a follow-up overdue by ${formatDayCount(intelligence.metrics.overdueFollowUpDays)}.`;
    }

    return `Follow-up overdue by ${formatDayCount(intelligence.metrics.overdueFollowUpDays)}.`;
  }

  if (
    primaryStrategicTag &&
    intelligence.metrics.daysSinceLastInteraction !== null &&
    intelligence.metrics.daysSinceLastInteraction >= STALE_RELATIONSHIP_DAYS
  ) {
    return `${primaryStrategicTag.label} contact has had no interaction in ${formatDayCount(intelligence.metrics.daysSinceLastInteraction)}.`;
  }

  if (intelligence.metrics.totalInteractions === 0) {
    return "No interaction has been logged yet, so this relationship still needs a first touchpoint.";
  }

  if (intelligence.metrics.totalInteractions === 1) {
    return "Only one interaction is logged so far, so this relationship still needs depth.";
  }

  if (intelligence.trend === "Improving") {
    return "Recent activity suggests this relationship is improving.";
  }

  if (
    intelligence.metrics.upcomingFollowUpInDays !== null &&
    intelligence.metrics.upcomingFollowUpInDays <= 7
  ) {
    return `Upcoming follow-up is scheduled ${formatRelativeDate(intelligence.metrics.nextFollowUpDate)}.`;
  }

  if (
    intelligence.metrics.daysSinceLastInteraction !== null &&
    intelligence.metrics.daysSinceLastInteraction >= STALE_RELATIONSHIP_DAYS
  ) {
    return `No interaction in ${formatDayCount(intelligence.metrics.daysSinceLastInteraction)}, so this relationship is cooling.`;
  }

  if (intelligence.priorityScore >= NEEDS_ATTENTION_THRESHOLD) {
    return "This relationship deserves attention today because urgency and contact value are both elevated.";
  }

  return "Recent activity is keeping this relationship warm.";
}

function generateWhyThisMatters(
  contact: IntelligenceContact,
  intelligence: RelationshipIntelligence,
) {
  const identity = compactLabel(contact.role, contact.company)
    ? `${contact.full_name} is ${compactLabel(contact.role, contact.company)}.`
    : `${contact.full_name} is in your network.`;
  const history =
    intelligence.metrics.totalInteractions > 0
      ? `Last interaction was ${formatRelativeDate(intelligence.metrics.lastInteractionDate)} with ${intelligence.metrics.totalInteractions} total touchpoints logged.`
      : "No interaction history has been logged yet.";
  const action =
    intelligence.priorityScore >= NEEDS_ATTENTION_THRESHOLD
      ? `Why now: ${intelligence.reason.charAt(0).toLowerCase()}${intelligence.reason.slice(1)}`
      : `Current signal: the relationship is ${intelligence.healthLabel.toLowerCase()} and trending ${intelligence.trend.toLowerCase()}.`;

  return [identity, history, action].join(" ");
}

function buildKeySignals(
  contact: IntelligenceContact,
  intelligence: Omit<RelationshipIntelligence, "keySignals" | "whyThisMatters">,
) {
  const primaryStrategicTag = getPrimaryStrategicTag(contact.tags);

  return [
    intelligence.metrics.lastInteractionDate
      ? `Last touch ${formatRelativeDate(intelligence.metrics.lastInteractionDate)}`
      : "No interaction history logged yet",
    `${intelligence.metrics.totalInteractions} interaction${
      intelligence.metrics.totalInteractions === 1 ? "" : "s"
    } logged`,
    intelligence.metrics.overdueFollowUpDays > 0
      ? `Follow-up overdue by ${formatDayCount(intelligence.metrics.overdueFollowUpDays)}`
      : intelligence.metrics.nextFollowUpDate
        ? `Follow-up ${formatRelativeDate(intelligence.metrics.nextFollowUpDate)}`
        : "No follow-up date scheduled",
    primaryStrategicTag ? `Strategic segment: ${primaryStrategicTag.label}` : null,
  ].filter((value): value is string => Boolean(value));
}

export function buildRelationshipIntelligence(
  contact: IntelligenceContact,
  interactions: Interaction[],
): RelationshipIntelligence {
  const relationshipScore = scoreRelationship(contact, interactions);
  const trend = detectTrend(contact, interactions, relationshipScore.metrics);
  const priority = calculatePriority(contact, interactions, contact.tags, {
    metrics: relationshipScore.metrics,
    healthScore: relationshipScore.score,
    trend,
  });

  const intelligenceBase = {
    healthScore: relationshipScore.score,
    healthLabel: relationshipScore.label,
    priorityScore: priority.score,
    trend,
    reason: "",
    metrics: relationshipScore.metrics,
    healthBreakdown: relationshipScore.breakdown,
    priorityBreakdown: priority.breakdown,
  };
  const reason = generateReason(contact, {
    metrics: intelligenceBase.metrics,
    priorityScore: intelligenceBase.priorityScore,
    trend: intelligenceBase.trend,
  });

  const intelligence: RelationshipIntelligence = {
    ...intelligenceBase,
    reason,
    keySignals: [],
    whyThisMatters: "",
  };

  intelligence.keySignals = buildKeySignals(contact, intelligence);
  intelligence.whyThisMatters = generateWhyThisMatters(contact, intelligence);

  return intelligence;
}

function compareAttentionQueueItems(left: AttentionQueueItem, right: AttentionQueueItem) {
  if (right.intelligence.priorityScore !== left.intelligence.priorityScore) {
    return right.intelligence.priorityScore - left.intelligence.priorityScore;
  }

  if (
    right.intelligence.metrics.overdueFollowUpDays !==
    left.intelligence.metrics.overdueFollowUpDays
  ) {
    return (
      right.intelligence.metrics.overdueFollowUpDays -
      left.intelligence.metrics.overdueFollowUpDays
    );
  }

  if (left.intelligence.healthScore !== right.intelligence.healthScore) {
    return left.intelligence.healthScore - right.intelligence.healthScore;
  }

  return (
    (right.intelligence.metrics.daysSinceLastInteraction ?? 0) -
    (left.intelligence.metrics.daysSinceLastInteraction ?? 0)
  );
}

export function getNeedsAttentionQueue(
  contacts: AttentionQueueItem[],
  limit = 6,
) {
  return [...contacts]
    .filter((contact) => {
      return (
        contact.intelligence.priorityScore >= NEEDS_ATTENTION_THRESHOLD ||
        contact.intelligence.metrics.overdueFollowUpDays > 0 ||
        contact.intelligence.healthScore <= 45
      );
    })
    .sort(compareAttentionQueueItems)
    .slice(0, limit);
}

export function getNetworkInsights(
  contacts: AttentionQueueItem[],
  limit = 5,
): DashboardNetworkInsights {
  const tagCounts = new Map<string, number>();

  for (const contact of contacts) {
    for (const tag of contact.tags) {
      tagCounts.set(tag.name, (tagCounts.get(tag.name) ?? 0) + 1);
    }
  }

  return {
    contactsBySegment: Array.from(tagCounts.entries())
      .map(([tagName, count]) => ({ tagName, count }))
      .sort((left, right) => right.count - left.count || left.tagName.localeCompare(right.tagName))
      .slice(0, 8),
    investorsNotContactedRecently: [...contacts]
      .filter((contact) => {
        const hasInvestorTag = contact.tags.some(
          (tag) => tag.name.toLowerCase() === "investor",
        );

        return (
          hasInvestorTag &&
          (contact.intelligence.metrics.daysSinceLastInteraction ?? RECENT_ACTIVITY_WINDOW + 1) >=
            RECENT_ACTIVITY_WINDOW
        );
      })
      .sort(compareAttentionQueueItems)
      .slice(0, limit),
    clientsWithOverdueFollowUp: [...contacts]
      .filter((contact) => {
        const hasClientTag = contact.tags.some((tag) => tag.name.toLowerCase() === "client");
        return hasClientTag && contact.intelligence.metrics.overdueFollowUpDays > 0;
      })
      .sort(compareAttentionQueueItems)
      .slice(0, limit),
    contactsWithOneInteraction: [...contacts]
      .filter((contact) => contact.intelligence.metrics.totalInteractions === 1)
      .sort(compareAttentionQueueItems)
      .slice(0, limit),
    staleRelationships: [...contacts]
      .filter((contact) => {
        return (
          contact.intelligence.metrics.totalInteractions > 0 &&
          (contact.intelligence.metrics.daysSinceLastInteraction ?? 0) >=
            STALE_RELATIONSHIP_DAYS
        );
      })
      .sort(compareAttentionQueueItems)
      .slice(0, limit),
    recentlyActiveRelationships: [...contacts]
      .filter((contact) => {
        return (
          contact.intelligence.metrics.interactionsLast30Days >= 2 &&
          contact.intelligence.metrics.daysSinceLastInteraction !== null &&
          contact.intelligence.metrics.daysSinceLastInteraction <= 7
        );
      })
      .sort((left, right) => {
        return (
          right.intelligence.metrics.interactionsLast30Days -
            left.intelligence.metrics.interactionsLast30Days ||
          right.intelligence.healthScore - left.intelligence.healthScore
        );
      })
      .slice(0, limit),
  };
}

export function getNeedsAttentionThreshold() {
  return NEEDS_ATTENTION_THRESHOLD;
}
