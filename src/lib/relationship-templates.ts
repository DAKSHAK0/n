import type {
  Interaction,
  RelationshipIntelligence,
  RelationshipSnapshotCopy,
  SuggestedNextMessage,
  Tag,
  TemplateContext,
} from "@/lib/types";
import { formatFollowUpRelativeDate } from "@/lib/follow-up-dates";
import { compactLabel, formatRelativeDate, truncateText } from "@/lib/utils";

type TemplateContact = {
  full_name: string;
  company: string | null;
  role: string | null;
  notes: string | null;
  tags: Tag[];
};

const SEGMENT_PRIORITY = [
  "VIP",
  "Client",
  "Investor",
  "Founder",
  "Partner",
  "Design Partner",
  "Operator",
  "Recruiter",
  "Agency",
  "Prospect",
  "Candidate",
  "Warm Intro",
] as const;

function getPrimarySegment(tags: Tag[]) {
  for (const segment of SEGMENT_PRIORITY) {
    if (tags.some((tag) => tag.name.toLowerCase() === segment.toLowerCase())) {
      return segment;
    }
  }

  return "Contact";
}

function getMostRecentInteraction(interactions: Interaction[]) {
  return [...interactions].sort((left, right) => {
    return (
      new Date(right.interaction_date).getTime() - new Date(left.interaction_date).getTime()
    );
  })[0] ?? null;
}

function getNotePreview(notes: string | null) {
  if (!notes) {
    return null;
  }

  const normalized = notes.trim().replace(/\s+/g, " ");
  const firstSentence = normalized.split(/[.!?]/)[0]?.trim();

  return firstSentence ? truncateText(firstSentence, 120) : truncateText(normalized, 120);
}

function getRoleLine(contact: TemplateContact) {
  return compactLabel(contact.role, contact.company)
    ? `${contact.full_name} is ${compactLabel(contact.role, contact.company)}.`
    : `${contact.full_name} is part of your network.`;
}

function getConditionLine(context: TemplateContext) {
  if (context.followUpStatus === "overdue") {
    return `This relationship is ${context.healthLabel.toLowerCase()} and currently needs attention because a follow-up is overdue.`;
  }

  if (context.healthLabel === "Strong" && context.trend === "Improving") {
    return "This relationship looks strong, with recent activity pushing it in a positive direction.";
  }

  if (context.healthLabel === "Warm") {
    return `This relationship is warm and ${context.trend === "Declining" ? "starting to lose momentum." : "worth keeping active."}`;
  }

  if (context.healthLabel === "Cooling") {
    return "This relationship is cooling and would benefit from a timely re-engagement.";
  }

  return "This relationship is at risk and likely needs a concrete next step soon.";
}

function getCurrentStateLine(context: TemplateContext, interactions: Interaction[]) {
  const recentInteraction = getMostRecentInteraction(interactions);

  if (context.totalInteractions === 0) {
    return "No interaction has been logged yet, so the first meaningful touchpoint still matters most.";
  }

  if (context.followUpStatus === "completed") {
    return `You have ${context.totalInteractions} logged interaction${
      context.totalInteractions === 1 ? "" : "s"
    }, and the last follow-up was completed ${formatRelativeDate(
      context.lastInteractionDate,
    ).toLowerCase()}.`;
  }

  if (context.followUpStatus === "pending" && context.nextFollowUpDate) {
    return `You have ${context.totalInteractions} logged interaction${
      context.totalInteractions === 1 ? "" : "s"
    }, and the next follow-up is due ${formatFollowUpRelativeDate(context.nextFollowUpDate).toLowerCase()}.`;
  }

  if (context.followUpStatus === "overdue") {
    return `You have ${context.totalInteractions} logged interaction${
      context.totalInteractions === 1 ? "" : "s"
    }, and the expected next step has slipped.`;
  }

  if (recentInteraction) {
    return `The last touchpoint was a ${recentInteraction.interaction_type} ${formatRelativeDate(
      recentInteraction.interaction_date,
    ).toLowerCase()}, but there is no current follow-up scheduled.`;
  }

  return `You have ${context.totalInteractions} logged interaction${
    context.totalInteractions === 1 ? "" : "s"
  } with limited recent movement.`;
}

function getKeepInMindLine(contact: TemplateContact, context: TemplateContext) {
  const notePreview = getNotePreview(contact.notes);

  if (notePreview) {
    return `Keep in mind: ${notePreview}.`;
  }

  if (context.segment !== "Contact") {
    return `Keep in mind: this is a ${context.segmentLabel.toLowerCase()} relationship, so consistency matters more than volume.`;
  }

  if (context.priorityScore >= 55) {
    return "Keep in mind: this relationship has enough urgency to justify a short follow-up today.";
  }

  return "Keep in mind: a concise, relevant update will work better than a long check-in.";
}

function getMessageOpening(contact: TemplateContact) {
  return `Hey ${contact.full_name.split(" ")[0]},`;
}

export function getTemplateContext(
  contact: TemplateContact,
  intelligence: RelationshipIntelligence,
) : TemplateContext {
  const segmentLabel = getPrimarySegment(contact.tags);

  return {
    segment: segmentLabel.toLowerCase().replace(/\s+/g, "_"),
    segmentLabel,
    roleLabel: contact.role ?? "Contact",
    companyLabel: contact.company ?? "their team",
    healthLabel: intelligence.healthLabel,
    priorityScore: intelligence.priorityScore,
    trend: intelligence.trend,
    followUpStatus: intelligence.metrics.followUpStatus,
    totalInteractions: intelligence.metrics.totalInteractions,
    lastInteractionDate: intelligence.metrics.lastInteractionDate,
    nextFollowUpDate: intelligence.metrics.nextFollowUpDate,
    daysSinceLastInteraction: intelligence.metrics.daysSinceLastInteraction,
  };
}

export function generateRelationshipSnapshot(
  contact: TemplateContact,
  intelligence: RelationshipIntelligence,
  interactions: Interaction[],
): RelationshipSnapshotCopy {
  const context = getTemplateContext(contact, intelligence);

  return {
    title: `${context.healthLabel} ${context.segmentLabel.toLowerCase()} relationship`,
    lines: [
      getRoleLine(contact),
      getConditionLine(context),
      getCurrentStateLine(context, interactions),
    ],
    keepInMind: getKeepInMindLine(contact, context),
  };
}

export function chooseMessageTemplate(context: TemplateContext) {
  if (context.segment === "client" && context.followUpStatus === "overdue") {
    return "client_overdue";
  }

  if (context.segment === "investor" && context.followUpStatus === "overdue") {
    return "investor_overdue";
  }

  if (
    context.segment === "founder" &&
    (context.healthLabel === "Strong" || context.healthLabel === "Warm")
  ) {
    return "founder_warm";
  }

  if (context.segment === "recruiter" && context.trend !== "Improving") {
    return "recruiter_inactive";
  }

  if (context.segment === "operator" && context.daysSinceLastInteraction !== null) {
    return "operator_recent";
  }

  if (context.followUpStatus === "overdue") {
    return "general_overdue";
  }

  if (context.healthLabel === "At Risk" || context.trend === "Declining") {
    return "reengage";
  }

  return "general_check_in";
}

export function generateSuggestedMessage(
  contact: TemplateContact,
  intelligence: RelationshipIntelligence,
  interactions: Interaction[],
): SuggestedNextMessage {
  const context = getTemplateContext(contact, intelligence);
  const template = chooseMessageTemplate(context);
  const opening = getMessageOpening(contact);
  const recentInteraction = getMostRecentInteraction(interactions);
  const conversationReference =
    recentInteraction && context.totalInteractions > 0
      ? `our last ${recentInteraction.interaction_type}`
      : "our last conversation";

  let draft = "";
  let actionLabel = "Send a short check-in";
  let rationale = "";

  switch (template) {
    case "client_overdue":
      draft = `${opening} wanted to follow up on the next step we discussed. I’d love to keep things moving and make sure nothing is blocked on my side.`;
      actionLabel = "Close the loop";
      rationale = "Best when a client follow-up has slipped and you want to re-open momentum without sounding pushy.";
      break;
    case "investor_overdue":
      draft = `${opening} wanted to circle back with a concise update since ${conversationReference}. Happy to send over the clearest traction signal when useful.`;
      actionLabel = "Send a concise update";
      rationale = "Useful for investor relationships where the best next move is a short, signal-heavy touchpoint.";
      break;
    case "founder_warm":
      draft = `${opening} enjoyed our recent conversation and wanted to check back in. I’d love to hear how things are moving at ${context.companyLabel} and whether it would be helpful to compare notes again soon.`;
      actionLabel = "Reconnect while warm";
      rationale = "Works well when a founder relationship is warm and recent enough to justify a natural follow-up.";
      break;
    case "recruiter_inactive":
      draft = `${opening} wanted to reconnect after a little gap and compare notes on what you’re seeing in the market right now. Happy to swap specifics when helpful.`;
      actionLabel = "Re-open the relationship";
      rationale = "Designed for recruiter relationships that benefit from a light, specific re-entry instead of a hard ask.";
      break;
    case "operator_recent":
      draft = `${opening} kept thinking about ${conversationReference}. If it’s useful, I can send a tighter follow-up with the practical takeaways we discussed.`;
      actionLabel = "Send practical follow-up";
      rationale = "Fits operator relationships where concrete next steps land better than broad networking language.";
      break;
    case "general_overdue":
      draft = `${opening} wanted to follow up on our last conversation. It’s been a little while, and I’d love to reconnect when timing makes sense on your side.`;
      actionLabel = "Revive the thread";
      rationale = "A simple reset when a planned follow-up has gone stale.";
      break;
    case "reengage":
      draft = `${opening} wanted to reach out and reconnect. It feels like a good time to pick the thread back up and hear what’s most relevant for you right now.`;
      actionLabel = "Re-engage soon";
      rationale = "Best for relationships that are cooling or trending down without a stronger segment-specific template.";
      break;
    default:
      draft = `${opening} wanted to check in after ${conversationReference}. Would be great to hear what’s top of mind for you right now.`;
      actionLabel = "Send a quick check-in";
      rationale = "A lightweight message for warm relationships that need a small, human touchpoint.";
      break;
  }

  return {
    draft,
    preview: truncateText(draft, 110),
    actionLabel,
    rationale,
  };
}
