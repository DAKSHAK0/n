export interface Person {
  id: string;
  full_name: string;
  company: string | null;
  role: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin: string | null;
  notes: string | null;
  created_at: string;
}

export interface Interaction {
  id: string;
  person_id: string;
  interaction_type: string;
  content: string;
  interaction_date: string;
  next_follow_up_date: string | null;
  follow_up_completed_at: string | null;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  created_at: string;
}

export interface PersonListItem extends Person {
  tags: Tag[];
}

export interface PersonProfile extends Person {
  interactions: Interaction[];
  tags: Tag[];
}

export type RelationshipStatus =
  | "follow_up_due"
  | "active"
  | "needs_touchpoint"
  | "dormant"
  | "new_contact"
  | "no_interaction";

export interface RelationshipSnapshot {
  totalInteractions: number;
  lastInteractionDate: string | null;
  nextFollowUpDate: string | null;
  status: RelationshipStatus;
  statusLabel: string;
  statusReason: string;
}

export interface DashboardMetrics {
  totalContacts: number;
  totalInteractions: number;
  averageHealthScore: number;
  needsAttentionCount: number;
  overdueFollowUpsCount: number;
  strongRelationshipsCount: number;
}

export interface DashboardPersonInsight {
  personId: string;
  fullName: string;
  company: string | null;
  role: string | null;
  createdAt: string;
  lastInteractionDate: string | null;
  nextFollowUpDate: string | null;
  status: RelationshipStatus;
  statusLabel: string;
  statusReason: string;
  interactionPreview: string | null;
}

export interface RecentInteractionInsight {
  id: string;
  personId: string;
  fullName: string;
  company: string | null;
  role: string | null;
  interactionType: string;
  interactionDate: string;
  nextFollowUpDate: string | null;
  content: string;
}

export interface DashboardInsights {
  dueFollowUps: DashboardPersonInsight[];
  staleRelationships: DashboardPersonInsight[];
  recentlyAddedContacts: PersonListItem[];
  peopleWithoutInteractions: DashboardPersonInsight[];
  recentInteractions: RecentInteractionInsight[];
}

export type RelationshipHealthLabel = "Strong" | "Warm" | "Cooling" | "At Risk";

export type RelationshipTrend = "Improving" | "Stable" | "Declining";

export type FollowUpStatus = "not_scheduled" | "pending" | "overdue" | "completed";

export interface RelationshipMetrics {
  totalInteractions: number;
  lastInteractionDate: string | null;
  nextFollowUpDate: string | null;
  followUpStatus: FollowUpStatus;
  followUpActionInteractionId: string | null;
  followUpCompletedAt: string | null;
  daysSinceLastInteraction: number | null;
  overdueFollowUpDays: number;
  upcomingFollowUpInDays: number | null;
  interactionsLast30Days: number;
  interactionsPrevious30Days: number;
  recentMomentum: number;
}

export interface RelationshipSnapshotCopy {
  title: string;
  lines: string[];
  keepInMind: string;
}

export interface SuggestedNextMessage {
  draft: string;
  preview: string;
  actionLabel: string;
  rationale: string;
}

export interface TemplateContext {
  segment: string;
  segmentLabel: string;
  roleLabel: string;
  companyLabel: string;
  healthLabel: RelationshipHealthLabel;
  priorityScore: number;
  trend: RelationshipTrend;
  followUpStatus: FollowUpStatus;
  totalInteractions: number;
  lastInteractionDate: string | null;
  nextFollowUpDate: string | null;
  daysSinceLastInteraction: number | null;
}

export interface RelationshipIntelligence {
  healthScore: number;
  healthLabel: RelationshipHealthLabel;
  priorityScore: number;
  trend: RelationshipTrend;
  reason: string;
  whyThisMatters: string;
  keySignals: string[];
  metrics: RelationshipMetrics;
  healthBreakdown: {
    recency: number;
    depth: number;
    followUp: number;
    momentum: number;
  };
  priorityBreakdown: {
    urgency: number;
    strategicValue: number;
    inactivity: number;
    risk: number;
  };
}

export interface AttentionQueueItem {
  personId: string;
  fullName: string;
  company: string | null;
  role: string | null;
  createdAt: string;
  notes: string | null;
  tags: Tag[];
  intelligence: RelationshipIntelligence;
}

export interface TodayFocusItem extends AttentionQueueItem {
  snapshot: RelationshipSnapshotCopy;
  suggestedMessage: SuggestedNextMessage;
}

export interface NetworkSegmentCount {
  tagName: string;
  count: number;
}

export interface DashboardNetworkInsights {
  contactsBySegment: NetworkSegmentCount[];
  investorsNotContactedRecently: AttentionQueueItem[];
  clientsWithOverdueFollowUp: AttentionQueueItem[];
  contactsWithOneInteraction: AttentionQueueItem[];
  staleRelationships: AttentionQueueItem[];
  recentlyActiveRelationships: AttentionQueueItem[];
}

export interface DashboardIntelligence {
  metrics: DashboardMetrics;
  todayFocus: TodayFocusItem[];
  needsAttentionQueue: AttentionQueueItem[];
  recentlyAddedContacts: PersonListItem[];
  recentInteractions: RecentInteractionInsight[];
  networkInsights: DashboardNetworkInsights;
}

export interface CreatePersonInput {
  full_name: string;
  company?: string | null;
  role?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  linkedin?: string | null;
  notes?: string | null;
}

export interface AddInteractionInput {
  interaction_type: string;
  content: string;
  interaction_date?: string | null;
  next_follow_up_date?: string | null;
}

export interface UpdateInteractionFollowUpInput {
  action: "complete" | "reschedule";
  next_follow_up_date?: string | null;
}
