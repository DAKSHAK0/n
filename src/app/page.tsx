import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { ContactFocusList } from "@/components/contact-focus-list";
import { CreatePersonPanel } from "@/components/create-person-panel";
import { EmptyState } from "@/components/empty-state";
import { FollowUpStatusBadge } from "@/components/follow-up-status-badge";
import { InsightListCard } from "@/components/insight-list-card";
import { IntelligenceChip } from "@/components/intelligence-chip";
import { SearchForm } from "@/components/search-form";
import { StatCard } from "@/components/stat-card";
import { getDashboardIntelligence } from "@/lib/crm";
import { isSupabaseSetupError } from "@/lib/errors";
import {
  compactLabel,
  formatDate,
  formatRelativeDate,
  getInitials,
  truncateText,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Home() {
  let dashboard;

  try {
    dashboard = await getDashboardIntelligence();
  } catch (error) {
    if (!isSupabaseSetupError(error)) {
      throw error;
    }

    return (
      <AppShell>
        <EmptyState
          title="Finish database setup to unlock the dashboard"
          description="This deployment is live, but Supabase is not fully configured yet. Add the Supabase environment variables in Netlify and run the project schema in the connected Supabase database."
          action={
            <Link
              href="/people"
              className="rounded-full border border-stone-200 px-5 py-3 text-sm font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 hover:text-stone-950"
            >
              Open people page
            </Link>
          }
        />
      </AppShell>
    );
  }

  const {
    metrics,
    todayFocus,
    needsAttentionQueue,
    networkInsights,
    recentInteractions,
    recentlyAddedContacts,
  } = dashboard;
  const hasAnyContacts = metrics.totalContacts > 0;

  return (
    <AppShell>
      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="panel-highlight relative overflow-hidden rounded-[28px] px-8 py-10 sm:px-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(0,229,255,0.12),transparent_30%),linear-gradient(135deg,rgba(124,92,255,0.14),transparent_42%,rgba(0,229,255,0.06)_100%)]" />

          <div className="relative">
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-secondary-accent/85">
              Relationship operating system
            </p>
            <h1 className="font-display mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Turn relationship history into clear action.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted sm:text-base">
              The product pairs explainable scoring with snapshots, suggested next
              messages, and a cleaner daily focus so you can see who matters now and
              what to do next.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <CreatePersonPanel />
              <Link
                href="/people"
                data-cursor="interactive"
                className="button-secondary inline-flex rounded-full px-5 py-3 text-sm font-medium transition"
              >
                Browse all people
              </Link>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="glass-panel-soft rounded-[20px] px-4 py-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted">
                  Attention
                </p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {metrics.needsAttentionCount} relationships need action soon
                </p>
              </div>
              <div className="glass-panel-soft rounded-[20px] px-4 py-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted">
                  Follow-up hygiene
                </p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {metrics.overdueFollowUpsCount} overdue follow-up
                  {metrics.overdueFollowUpsCount === 1 ? "" : "s"}
                </p>
              </div>
              <div className="glass-panel-soft rounded-[20px] px-4 py-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-muted">
                  Network health
                </p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {metrics.strongRelationshipsCount} strong relationships in play
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <InsightListCard
            eyebrow="Search"
            title="Find context fast"
            description="Search across profiles, notes, and relationship history."
          >
            <SearchForm
              action="/people"
              placeholder="Search by name, company, note, or interaction"
              submitLabel="Search people"
            />
          </InsightListCard>

          <div className="glass-panel-soft rounded-[24px] px-5 py-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-alert-accent/80">
              Today at a glance
            </p>
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted">Recent interactions</span>
                <span className="text-sm font-semibold text-foreground">
                  {recentInteractions.length}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted">Recently added</span>
                <span className="text-sm font-semibold text-foreground">
                  {recentlyAddedContacts.length}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted">Average health</span>
                <span className="text-sm font-semibold text-foreground">
                  {metrics.averageHealthScore}/100
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total contacts"
          value={metrics.totalContacts}
          description="Relationships currently tracked in the system."
        />
        <StatCard
          label="Average health"
          value={metrics.averageHealthScore}
          description="Blended score from recency, interaction depth, follow-up hygiene, and momentum."
        />
        <StatCard
          label="Needs attention"
          value={metrics.needsAttentionCount}
          description="Contacts that should likely get action today."
        />
        <StatCard
          label="Strong relationships"
          value={metrics.strongRelationshipsCount}
          description="Contacts that currently look healthy and active."
        />
      </section>

      {!hasAnyContacts ? (
        <EmptyState
          title="Your relationship system is ready"
          description="Add a few people and interactions to unlock snapshots, daily focus, follow-up actions, and the rest of the intelligence layer."
          action={<CreatePersonPanel buttonLabel="Add first contact" />}
        />
      ) : null}

      {hasAnyContacts ? (
        <>
          <InsightListCard
            eyebrow="Today's focus"
            title="Recommended outreach for today"
            description={`These contacts are ranked to help you act first where urgency and relationship value overlap. ${metrics.overdueFollowUpsCount} overdue follow-up${metrics.overdueFollowUpsCount === 1 ? "" : "s"} currently need cleanup.`}
          >
            {todayFocus.length > 0 ? (
              <div className="grid gap-4 xl:grid-cols-2">
                {todayFocus.map((item) => (
                  <Link
                    key={item.personId}
                    href={`/people/${item.personId}`}
                    data-cursor="interactive"
                    className="panel-highlight group relative overflow-hidden rounded-[24px] px-6 py-5 transition hover:-translate-y-1"
                  >
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(124,92,255,0.12),transparent_40%,rgba(0,229,255,0.08)_100%)] opacity-70 transition duration-300 group-hover:opacity-100" />

                    <div className="relative flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                              {item.fullName}
                            </h3>
                            <IntelligenceChip
                              value={item.intelligence.healthLabel}
                              kind="health"
                            />
                          </div>
                          <p className="mt-2 text-sm text-muted">
                            {compactLabel(item.role, item.company) ||
                              "No role or company yet"}
                          </p>
                        </div>

                        <div className="glass-panel-soft rounded-[18px] px-4 py-3 text-right">
                          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                            Priority
                          </p>
                          <p className="font-display mt-2 text-2xl font-semibold tracking-tight text-foreground">
                            {item.intelligence.priorityScore}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <IntelligenceChip value={item.intelligence.trend} kind="trend" />
                        <FollowUpStatusBadge
                          status={item.intelligence.metrics.followUpStatus}
                        />
                      </div>

                      <div className="glass-panel-soft rounded-[20px] px-4 py-4">
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                          Why selected
                        </p>
                        <p className="mt-3 text-sm leading-6 text-foreground/78">
                          {item.intelligence.reason}
                        </p>
                      </div>

                      <div className="rounded-[20px] border border-[rgba(0,229,255,0.2)] bg-[rgba(0,229,255,0.08)] px-4 py-4 shadow-[0_0_0_1px_rgba(0,229,255,0.03),0_20px_40px_-30px_rgba(0,229,255,0.5)]">
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-secondary-accent/88">
                          Suggested action
                        </p>
                        <p className="mt-2 text-sm font-semibold text-foreground">
                          {item.suggestedMessage.actionLabel}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-foreground/78">
                          {item.suggestedMessage.preview}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No outreach recommendations yet"
                description="As contacts pick up urgency and relationship context, this panel will highlight the best people to reach out to today."
              />
            )}
          </InsightListCard>

          <InsightListCard
            eyebrow="Needs attention"
            title="Broader attention queue"
            description="A fuller ranked list for relationships that are slipping, overdue, or strategically important."
          >
            <ContactFocusList
              items={needsAttentionQueue}
              emptyTitle="No urgent relationships"
              emptyDescription="Nothing is currently rising above the attention threshold."
            />
          </InsightListCard>

          <section className="grid gap-6 xl:grid-cols-2">
            <InsightListCard
              eyebrow="Network insights"
              title="Contacts by segment"
              description="Tag distribution across the network."
            >
              {networkInsights.contactsBySegment.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {networkInsights.contactsBySegment.map((segment) => (
                    <div
                      key={segment.tagName}
                      className="glass-panel-soft rounded-[18px] px-4 py-3"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                        Segment
                      </p>
                      <p className="mt-2 text-base font-semibold text-foreground">
                        {segment.tagName}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {segment.count} contact{segment.count === 1 ? "" : "s"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No segments yet"
                  description="Start tagging contacts to see network composition."
                />
              )}
            </InsightListCard>

            <InsightListCard
              eyebrow="Recent activity"
              title="Latest interactions"
              description="The most recent notes, meetings, calls, and emails across the network."
            >
              {recentInteractions.length > 0 ? (
                <div className="space-y-3">
                  {recentInteractions.map((interaction) => (
                    <Link
                      key={interaction.id}
                      href={`/people/${interaction.personId}`}
                      data-cursor="interactive"
                      className="glass-panel-soft block rounded-[20px] px-5 py-4 transition hover:-translate-y-0.5 hover:border-[rgba(124,92,255,0.28)]"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className="text-base font-semibold text-foreground">
                              {interaction.fullName}
                            </h3>
                            <span className="rounded-full border border-[rgba(124,92,255,0.18)] bg-[rgba(124,92,255,0.12)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#D7CCFF]">
                              {interaction.interactionType}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-muted">
                            {compactLabel(interaction.role, interaction.company) ||
                              "No role or company yet"}
                          </p>
                        </div>
                        <div className="text-sm text-muted">
                          {formatRelativeDate(interaction.interactionDate)}
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-foreground/72">
                        {truncateText(interaction.content, 140)}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No interactions yet"
                  description="Log calls, meetings, and notes to turn the dashboard into a real action surface."
                />
              )}
            </InsightListCard>
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
            <InsightListCard
              eyebrow="Strategic relationships"
              title="Investors not contacted recently"
              description="Investor-tagged contacts with no recent touchpoint."
            >
              <ContactFocusList
                items={networkInsights.investorsNotContactedRecently}
                emptyTitle="No stale investor relationships"
                emptyDescription="Investor contacts are staying active right now."
              />
            </InsightListCard>

            <InsightListCard
              eyebrow="Client risk"
              title="Clients with overdue follow-up"
              description="Client relationships where a promised next step has slipped."
            >
              <ContactFocusList
                items={networkInsights.clientsWithOverdueFollowUp}
                emptyTitle="No overdue client follow-ups"
                emptyDescription="Client follow-up commitments look current."
              />
            </InsightListCard>
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
            <InsightListCard
              eyebrow="Relationship depth"
              title="Contacts with only one interaction"
              description="Promising relationships that still need more history."
            >
              <ContactFocusList
                items={networkInsights.contactsWithOneInteraction}
                emptyTitle="No shallow relationships"
                emptyDescription="Every active contact already has more than one logged touchpoint."
              />
            </InsightListCard>

            <InsightListCard
              eyebrow="Relationship risk"
              title="Stale relationships"
              description="Contacts whose momentum is slipping because recent interaction has slowed."
            >
              <ContactFocusList
                items={networkInsights.staleRelationships}
                emptyTitle="No stale relationships"
                emptyDescription="Recent activity is keeping the network warm."
              />
            </InsightListCard>
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
            <InsightListCard
              eyebrow="Positive momentum"
              title="Recently active relationships"
              description="Contacts with fresh activity and signs of improving momentum."
            >
              <ContactFocusList
                items={networkInsights.recentlyActiveRelationships}
                emptyTitle="No strong momentum signals yet"
                emptyDescription="As recent touchpoints stack up, improving relationships will appear here."
              />
            </InsightListCard>

            <InsightListCard
              eyebrow="New to the network"
              title="Recently added contacts"
              description="Fresh relationships that may need an early second touchpoint."
            >
              {recentlyAddedContacts.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {recentlyAddedContacts.map((person) => (
                    <Link
                      key={person.id}
                      href={`/people/${person.id}`}
                      data-cursor="interactive"
                      className="glass-panel-soft rounded-[20px] px-5 py-4 transition hover:-translate-y-0.5 hover:border-[rgba(124,92,255,0.28)]"
                    >
                      <div className="flex items-center gap-4">
                        <div className="glass-panel flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-semibold text-foreground/80">
                          {getInitials(person.full_name)}
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-foreground">
                            {person.full_name}
                          </h3>
                          <p className="mt-1 text-sm text-muted">
                            {compactLabel(person.role, person.company) ||
                              "No role or company yet"}
                          </p>
                        </div>
                      </div>
                      <p className="mt-4 text-sm text-muted">
                        Added {formatDate(person.created_at)}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No recent contacts"
                  description="Newly added contacts will appear here."
                />
              )}
            </InsightListCard>
          </section>
        </>
      ) : null}
    </AppShell>
  );
}
