import Link from "next/link";
import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { FollowUpActionsPanel } from "@/components/follow-up-actions-panel";
import { FollowUpStatusBadge } from "@/components/follow-up-status-badge";
import { IntelligenceChip } from "@/components/intelligence-chip";
import { IntelligenceScoreCard } from "@/components/intelligence-score-card";
import { InteractionForm } from "@/components/interaction-form";
import { RelationshipSnapshotCard } from "@/components/relationship-snapshot-card";
import { SectionCard } from "@/components/section-card";
import { SuggestedNextMessageCard } from "@/components/suggested-next-message-card";
import { TagManager } from "@/components/tag-manager";
import { getAllTags, getPersonProfile } from "@/lib/crm";
import { isSupabaseSetupError } from "@/lib/errors";
import {
  buildRelationshipIntelligence,
  getInteractionFollowUpStatus,
} from "@/lib/intelligence";
import {
  generateRelationshipSnapshot,
  generateSuggestedMessage,
} from "@/lib/relationship-templates";
import { formatFollowUpDate, formatFollowUpRelativeDate } from "@/lib/follow-up-dates";
import { compactLabel, formatDate, formatRelativeDate, getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PersonProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let person;
  let allTags;

  try {
    [person, allTags] = await Promise.all([getPersonProfile(id), getAllTags()]);
  } catch (error) {
    if (!isSupabaseSetupError(error)) {
      throw error;
    }

    return (
      <AppShell>
        <EmptyState
          title="Contact details will appear after setup"
          description="This route is working, but the connected Supabase database is not fully configured yet. Add the correct environment variables and run the schema to load person records here."
        />
      </AppShell>
    );
  }

  if (!person) {
    notFound();
  }

  const intelligence = buildRelationshipIntelligence(
    {
      created_at: person.created_at,
      full_name: person.full_name,
      company: person.company,
      role: person.role,
      notes: person.notes,
      tags: person.tags,
    },
    person.interactions,
  );

  const snapshot = generateRelationshipSnapshot(
    {
      full_name: person.full_name,
      company: person.company,
      role: person.role,
      notes: person.notes,
      tags: person.tags,
    },
    intelligence,
    person.interactions,
  );

  const suggestedMessage = generateSuggestedMessage(
    {
      full_name: person.full_name,
      company: person.company,
      role: person.role,
      notes: person.notes,
      tags: person.tags,
    },
    intelligence,
    person.interactions,
  );

  const contactRows = [
    { label: "Email", value: person.email },
    { label: "Phone", value: person.phone },
    { label: "Location", value: person.location },
    { label: "LinkedIn", value: person.linkedin },
  ].filter((item) => item.value);

  return (
    <AppShell>
      <SectionCard className="relative overflow-hidden p-8 sm:p-9">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(124,92,255,0.1),transparent_38%,rgba(0,229,255,0.06)_100%)]" />

        <div className="relative">
          <Link
            href="/people"
            data-cursor="interactive"
            className="button-secondary inline-flex rounded-full px-4 py-2 text-sm font-medium transition"
          >
            Back to people
          </Link>

          <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="glass-panel flex h-16 w-16 shrink-0 items-center justify-center rounded-[24px] text-lg font-semibold text-foreground/80">
                {getInitials(person.full_name)}
              </div>

              <div>
                <p className="font-mono text-xs uppercase tracking-[0.32em] text-secondary-accent/85">
                  Contact overview
                </p>
                <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                  {person.full_name}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
                  {compactLabel(person.role, person.company) ||
                    "Add role and company context as this relationship evolves."}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <IntelligenceChip value={intelligence.healthLabel} kind="health" />
                  <IntelligenceChip value={intelligence.trend} kind="trend" />
                  <FollowUpStatusBadge status={intelligence.metrics.followUpStatus} />
                </div>

                <p className="mt-5 max-w-2xl text-sm leading-7 text-foreground/76">
                  {intelligence.whyThisMatters}
                </p>
              </div>
            </div>

            <div className="glass-panel-soft max-w-md rounded-[24px] px-5 py-5 lg:min-w-[320px]">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-alert-accent/80">
                Why this matters
              </p>
              <p className="mt-3 text-sm leading-7 text-foreground/78">
                {intelligence.reason}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 xl:grid-cols-4">
            <IntelligenceScoreCard
              eyebrow="Relationship health"
              title={intelligence.healthLabel}
              score={intelligence.healthScore}
              detail="Scored from recency, interaction depth, follow-up hygiene, and recent momentum."
              kind="health"
            />
            <IntelligenceScoreCard
              eyebrow="Priority score"
              title={intelligence.priorityScore >= 55 ? "Act today" : "Monitor"}
              score={intelligence.priorityScore}
              detail="Weighted by follow-up urgency, strategic tags, inactivity, and relationship risk."
              kind="priority"
            />

            <div className="glass-panel-soft rounded-[24px] px-5 py-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                Trend
              </p>
              <div className="mt-4">
                <IntelligenceChip value={intelligence.trend} kind="trend" />
              </div>
              <p className="mt-4 text-sm leading-6 text-muted">
                Comparing recent activity with the previous 30-day window.
              </p>
            </div>

            <div className="glass-panel-soft rounded-[24px] px-5 py-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                Follow-up status
              </p>
              <div className="mt-4">
                <FollowUpStatusBadge status={intelligence.metrics.followUpStatus} />
              </div>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted">Last interaction</p>
                  <p className="mt-1 text-base font-semibold text-foreground">
                    {formatDate(intelligence.metrics.lastInteractionDate, true)}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {formatRelativeDate(intelligence.metrics.lastInteractionDate)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted">Next follow-up</p>
                  <p className="mt-1 text-base font-semibold text-foreground">
                    {formatFollowUpDate(intelligence.metrics.nextFollowUpDate)}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {intelligence.metrics.followUpCompletedAt
                      ? `Completed ${formatRelativeDate(intelligence.metrics.followUpCompletedAt).toLowerCase()}`
                      : formatFollowUpRelativeDate(intelligence.metrics.nextFollowUpDate)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="grid gap-3 sm:grid-cols-2">
              {contactRows.length > 0 ? (
                contactRows.map((item) => (
                  <div
                    key={item.label}
                    className="glass-panel-soft rounded-[18px] px-4 py-4"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                      {item.label}
                    </p>
                    <p className="mt-2 break-words text-sm font-medium text-foreground/82">
                      {item.value}
                    </p>
                  </div>
                ))
              ) : (
                <div className="glass-panel-soft rounded-[18px] px-4 py-4 text-sm text-muted">
                  No contact details added yet.
                </div>
              )}
            </div>

            <div className="glass-panel-soft rounded-[24px] px-5 py-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                Tags
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {person.tags.length > 0 ? (
                  person.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="rounded-full border border-[rgba(0,229,255,0.22)] bg-[rgba(0,229,255,0.08)] px-3 py-1 text-xs font-medium text-[#BFF9FF]"
                    >
                      {tag.name}
                    </span>
                  ))
                ) : (
                  <span className="glass-panel rounded-full px-3 py-1 text-xs font-medium text-muted">
                    No tags yet
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <RelationshipSnapshotCard snapshot={snapshot} />

          <SectionCard className="p-6">
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-secondary-accent/85">
              Relationship context
            </p>
            <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight text-foreground">
              Notes
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-foreground/74">
              {person.notes || "No relationship notes yet."}
            </p>
          </SectionCard>

          <SectionCard className="p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.32em] text-secondary-accent/85">
                  Relationship timeline
                </p>
                <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight text-foreground">
                  Interactions
                </h2>
              </div>
              <span className="text-sm text-muted">
                {person.interactions.length} logged
              </span>
            </div>

            {person.interactions.length > 0 ? (
              <div className="mt-6 space-y-4">
                {person.interactions.map((interaction, index) => {
                  const interactionFollowUpStatus =
                    getInteractionFollowUpStatus(interaction);

                  return (
                    <div key={interaction.id} className="relative pl-8">
                      {index < person.interactions.length - 1 ? (
                        <div className="absolute left-[11px] top-10 h-[calc(100%-0.5rem)] w-px bg-[linear-gradient(180deg,rgba(124,92,255,0.35),rgba(0,229,255,0.08))]" />
                      ) : null}
                      <div className="absolute left-0 top-2 h-[22px] w-[22px] rounded-full border border-[rgba(0,229,255,0.28)] bg-[rgba(0,229,255,0.12)] shadow-[0_0_18px_rgba(0,229,255,0.22)]" />

                      <div className="glass-panel-soft rounded-[24px] px-5 py-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="rounded-full border border-[rgba(124,92,255,0.18)] bg-[rgba(124,92,255,0.12)] px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-[#D7CCFF]">
                                {interaction.interaction_type}
                              </span>
                              <FollowUpStatusBadge status={interactionFollowUpStatus} />
                              <span className="text-sm text-foreground/74">
                                {formatDate(interaction.interaction_date, true)}
                              </span>
                              <span className="text-sm text-muted">
                                {formatRelativeDate(interaction.interaction_date)}
                              </span>
                            </div>

                            {interaction.follow_up_completed_at ? (
                              <p className="mt-3 text-sm text-emerald-300">
                                Follow-up completed{" "}
                                {formatRelativeDate(
                                  interaction.follow_up_completed_at,
                                ).toLowerCase()}
                              </p>
                            ) : interaction.next_follow_up_date ? (
                              <p className="mt-3 text-sm text-secondary-accent">
                                Follow up by {formatFollowUpDate(interaction.next_follow_up_date)} (
                                {formatFollowUpRelativeDate(interaction.next_follow_up_date)})
                              </p>
                            ) : (
                              <p className="mt-3 text-sm text-muted">
                                No follow-up date was set on this interaction.
                              </p>
                            )}
                          </div>
                        </div>

                        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-foreground/74">
                          {interaction.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6">
                <EmptyState
                  title="No interactions logged yet"
                  description="Use the form on the right to capture the first note, call, or meeting."
                />
              </div>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <SuggestedNextMessageCard message={suggestedMessage} />

          <FollowUpActionsPanel
            interactionId={intelligence.metrics.followUpActionInteractionId}
            status={intelligence.metrics.followUpStatus}
            nextFollowUpDate={intelligence.metrics.nextFollowUpDate}
            followUpCompletedAt={intelligence.metrics.followUpCompletedAt}
          />

          <SectionCard className="p-6">
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-secondary-accent/85">
              Relationship drivers
            </p>
            <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight text-foreground">
              Score breakdown
            </h2>

            <div className="mt-5 space-y-4">
              <div className="glass-panel-soft rounded-[20px] px-4 py-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  Health score factors
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium text-muted">Recency</p>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {intelligence.healthBreakdown.recency}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted">Depth</p>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {intelligence.healthBreakdown.depth}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted">Follow-up</p>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {intelligence.healthBreakdown.followUp}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted">Momentum</p>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {intelligence.healthBreakdown.momentum}
                    </p>
                  </div>
                </div>
              </div>

              <div className="glass-panel-soft rounded-[20px] px-4 py-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  Priority score factors
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium text-muted">Urgency</p>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {intelligence.priorityBreakdown.urgency}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted">
                      Strategic value
                    </p>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {intelligence.priorityBreakdown.strategicValue}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted">Inactivity</p>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {intelligence.priorityBreakdown.inactivity}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted">Risk</p>
                    <p className="mt-1 text-lg font-semibold text-foreground">
                      {intelligence.priorityBreakdown.risk}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </SectionCard>

          <TagManager personId={person.id} tags={person.tags} allTags={allTags} />
          <InteractionForm personId={person.id} />
        </div>
      </section>
    </AppShell>
  );
}
