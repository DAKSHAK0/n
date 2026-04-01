import { AppShell } from "@/components/app-shell";
import { CreatePersonPanel } from "@/components/create-person-panel";
import { EmptyState } from "@/components/empty-state";
import { PersonCard } from "@/components/person-card";
import { SearchForm } from "@/components/search-form";
import { SectionCard } from "@/components/section-card";
import { listPeople } from "@/lib/crm";
import { isSupabaseSetupError } from "@/lib/errors";
import { getQueryValue } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ query?: string | string[] }>;
}) {
  const resolvedSearchParams = await searchParams;
  const query = getQueryValue(resolvedSearchParams.query).trim();
  let people;

  try {
    people = await listPeople(query);
  } catch (error) {
    if (!isSupabaseSetupError(error)) {
      throw error;
    }

    return (
      <AppShell>
        <EmptyState
          title="People page is waiting on Supabase setup"
          description="The app deployed correctly, but the connected Supabase project is missing its environment variables or schema. Once those are in place, your people directory will appear here."
          action={<CreatePersonPanel buttonLabel="Try create form" />}
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="panel-highlight relative overflow-hidden rounded-[28px] px-8 py-9">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(124,92,255,0.1),transparent_36%,rgba(0,229,255,0.05)_100%)]" />
          <div className="relative">
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-secondary-accent/85">
              Directory
            </p>
            <h1 className="font-display mt-4 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              People
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
              Search across names, companies, notes, and interaction content to keep
              the right relationship context close at hand.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <CreatePersonPanel />
            </div>
          </div>
        </div>

        <SectionCard className="flex flex-col justify-between gap-6 p-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-alert-accent/80">
              Search
            </p>
            <h2 className="font-display mt-3 text-2xl font-semibold tracking-tight text-foreground">
              Filter the network
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Search names, companies, roles, notes, and interaction content from a
              single place.
            </p>
          </div>

          <div className="glass-panel-soft rounded-[20px] px-4 py-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Active contacts
            </p>
            <p className="mt-2 text-3xl font-semibold text-foreground">
              {people.length}
            </p>
            <p className="mt-2 text-sm text-muted">
              {query
                ? `Matching "${query}"`
                : "Currently visible in your relationship system"}
            </p>
          </div>
        </SectionCard>
      </section>

      <SectionCard className="p-6">
        <SearchForm
          action="/people"
          defaultValue={query}
          placeholder="Search names, companies, roles, notes, or interactions"
          submitLabel="Search people"
        />

        <p className="mt-4 text-sm text-muted">
          {query
            ? `${people.length} match${people.length === 1 ? "" : "es"} for "${query}".`
            : `${people.length} contact${people.length === 1 ? "" : "s"} in your CRM.`}
        </p>
      </SectionCard>

      {people.length > 0 ? (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {people.map((person, index) => (
            <PersonCard key={person.id} person={person} index={index} />
          ))}
        </section>
      ) : (
        <EmptyState
          title={query ? "No people matched that search" : "No people added yet"}
          description={
            query
              ? "Try a different name, company, tag, or note keyword."
              : "Create your first contact to start building relationship history."
          }
          action={!query ? <CreatePersonPanel buttonLabel="Add first contact" /> : null}
        />
      )}
    </AppShell>
  );
}
