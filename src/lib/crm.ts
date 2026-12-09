import "server-only";

import type { PostgrestError } from "@supabase/supabase-js";

import { INTERACTION_TYPE_VALUES } from "@/lib/constants";
import {
  buildRelationshipIntelligence,
  getNeedsAttentionQueue,
  getNeedsAttentionThreshold,
  getNetworkInsights,
} from "@/lib/intelligence";
import {
  generateRelationshipSnapshot,
  generateSuggestedMessage,
} from "@/lib/relationship-templates";
import { createSupabaseServerClient } from "@/lib/supabase";
import type {
  AddInteractionInput,
  AttentionQueueItem,
  CreatePersonInput,
  DashboardIntelligence,
  DashboardMetrics,
  Interaction,
  Person,
  PersonListItem,
  PersonProfile,
  RecentInteractionInsight,
  Tag,
  TodayFocusItem,
  UpdateInteractionFollowUpInput,
} from "@/lib/types";
import {
  normalizeDate,
  normalizeFollowUpDate,
  normalizeOptionalText,
  requireText,
  ValidationError,
} from "@/lib/validation";

type TagJoinRow = {
  tag: Tag | Tag[] | null;
};

type PersonListRow = Person & {
  person_tags: TagJoinRow[] | null;
};

const personListSelect = `
  id,
  full_name,
  company,
  role,
  email,
  phone,
  location,
  linkedin,
  notes,
  created_at,
  person_tags (
    tag:tags (
      id,
      name,
      created_at
    )
  )
`;

function extractTags(rows: TagJoinRow[] | null | undefined) {
  return (rows ?? [])
    .flatMap((row) => {
      if (!row.tag) {
        return [];
      }

      return Array.isArray(row.tag) ? row.tag : [row.tag];
    })
    .sort((left, right) => left.name.localeCompare(right.name));
}

function mapPersonListItem(row: PersonListRow): PersonListItem {
  return {
    id: row.id,
    full_name: row.full_name,
    company: row.company,
    role: row.role,
    email: row.email,
    phone: row.phone,
    location: row.location,
    linkedin: row.linkedin,
    notes: row.notes,
    created_at: row.created_at,
    tags: extractTags(row.person_tags),
  };
}

function assertNoError(error: PostgrestError | null) {
  if (error) {
    throw error;
  }
}

function groupInteractionsByPerson(interactions: Interaction[]) {
  const interactionsByPerson = new Map<string, Interaction[]>();

  for (const interaction of interactions) {
    const existing = interactionsByPerson.get(interaction.person_id) ?? [];
    existing.push(interaction);
    interactionsByPerson.set(interaction.person_id, existing);
  }

  return interactionsByPerson;
}

function mapAttentionQueueItem(
  person: PersonListItem,
  interactions: Interaction[],
): AttentionQueueItem {
  return {
    personId: person.id,
    fullName: person.full_name,
    company: person.company,
    role: person.role,
    createdAt: person.created_at,
    notes: person.notes,
    tags: person.tags,
    intelligence: buildRelationshipIntelligence(
      {
        created_at: person.created_at,
        full_name: person.full_name,
        company: person.company,
        role: person.role,
        notes: person.notes,
        tags: person.tags,
      },
      interactions,
    ),
  };
}

function mapTodayFocusItem(
  contact: AttentionQueueItem,
  interactions: Interaction[],
): TodayFocusItem {
  return {
    ...contact,
    snapshot: generateRelationshipSnapshot(
      {
        full_name: contact.fullName,
        company: contact.company,
        role: contact.role,
        notes: contact.notes,
        tags: contact.tags,
      },
      contact.intelligence,
      interactions,
    ),
    suggestedMessage: generateSuggestedMessage(
      {
        full_name: contact.fullName,
        company: contact.company,
        role: contact.role,
        notes: contact.notes,
        tags: contact.tags,
      },
      contact.intelligence,
      interactions,
    ),
  };
}

async function fetchPeopleByIds(personIds: string[]) {
  if (personIds.length === 0) {
    return [];
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("people")
    .select(personListSelect)
    .in("id", personIds)
    .order("full_name", { ascending: true });

  assertNoError(error);

  return (data as PersonListRow[]).map(mapPersonListItem);
}

async function findTagByName(name: string) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("tags")
    .select("id, name, created_at")
    .ilike("name", name)
    .limit(1)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  return (data as Tag | null) ?? null;
}

async function getTagsForPerson(personId: string) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("person_tags")
    .select(
      `
        tag:tags (
          id,
          name,
          created_at
        )
      `,
    )
    .eq("person_id", personId);

  assertNoError(error);

  return extractTags((data as TagJoinRow[]) ?? []);
}

async function searchPersonIds(query: string) {
  const supabase = createSupabaseServerClient();
  const searchTerm = `%${query}%`;

  const [nameMatches, companyMatches, roleMatches, noteMatches, interactionMatches] =
    await Promise.all([
      supabase.from("people").select("id").ilike("full_name", searchTerm).limit(50),
      supabase.from("people").select("id").ilike("company", searchTerm).limit(50),
      supabase.from("people").select("id").ilike("role", searchTerm).limit(50),
      supabase.from("people").select("id").ilike("notes", searchTerm).limit(50),
      supabase
        .from("interactions")
        .select("person_id")
        .ilike("content", searchTerm)
        .limit(50),
    ]);

  assertNoError(nameMatches.error);
  assertNoError(companyMatches.error);
  assertNoError(roleMatches.error);
  assertNoError(noteMatches.error);
  assertNoError(interactionMatches.error);

  const ids = new Set<string>();

  for (const row of nameMatches.data ?? []) {
    ids.add(row.id as string);
  }

  for (const row of companyMatches.data ?? []) {
    ids.add(row.id as string);
  }

  for (const row of roleMatches.data ?? []) {
    ids.add(row.id as string);
  }

  for (const row of noteMatches.data ?? []) {
    ids.add(row.id as string);
  }

  for (const row of interactionMatches.data ?? []) {
    ids.add(row.person_id as string);
  }

  return Array.from(ids);
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  return (await getDashboardIntelligence()).metrics;
}

export async function getDashboardIntelligence(
  limit = 6,
): Promise<DashboardIntelligence> {
  const supabase = createSupabaseServerClient();

  const [peopleResult, interactionsResult] = await Promise.all([
    supabase
      .from("people")
      .select(personListSelect)
      .order("created_at", { ascending: false }),
    supabase
      .from("interactions")
      .select(
        "id, person_id, interaction_type, content, interaction_date, next_follow_up_date, follow_up_completed_at, created_at",
      )
      .order("interaction_date", { ascending: false }),
  ]);

  assertNoError(peopleResult.error);
  assertNoError(interactionsResult.error);

  const people = ((peopleResult.data as PersonListRow[]) ?? []).map(mapPersonListItem);
  const interactions = (interactionsResult.data as Interaction[]) ?? [];
  const peopleById = new Map(people.map((person) => [person.id, person]));
  const interactionsByPerson = groupInteractionsByPerson(interactions);
  const intelligenceContacts = people.map((person) =>
    mapAttentionQueueItem(person, interactionsByPerson.get(person.id) ?? []),
  );
  const needsAttentionThreshold = getNeedsAttentionThreshold();
  const needsAttentionQueue = getNeedsAttentionQueue(intelligenceContacts, limit);
  const todayFocus = needsAttentionQueue
    .slice(0, 4)
    .map((contact) =>
      mapTodayFocusItem(contact, interactionsByPerson.get(contact.personId) ?? []),
    );
  const networkInsights = getNetworkInsights(intelligenceContacts, limit);

  const recentInteractions = interactions
    .slice(0, limit)
    .map((interaction) => {
      const person = peopleById.get(interaction.person_id);

      if (!person) {
        return null;
      }

      const item: RecentInteractionInsight = {
        id: interaction.id,
        personId: person.id,
        fullName: person.full_name,
        company: person.company,
        role: person.role,
        interactionType: interaction.interaction_type,
        interactionDate: interaction.interaction_date,
        nextFollowUpDate: interaction.next_follow_up_date,
        content: interaction.content,
      };

      return item;
    })
    .filter((item): item is RecentInteractionInsight => Boolean(item));

  return {
    metrics: {
      totalContacts: people.length,
      totalInteractions: interactions.length,
      averageHealthScore:
        people.length > 0
          ? Math.round(
              intelligenceContacts.reduce((sum, contact) => {
                return sum + contact.intelligence.healthScore;
              }, 0) / people.length,
            )
          : 0,
      needsAttentionCount: intelligenceContacts.filter((contact) => {
        return (
          contact.intelligence.priorityScore >= needsAttentionThreshold ||
          contact.intelligence.metrics.overdueFollowUpDays > 0 ||
          contact.intelligence.healthScore <= 45
        );
      }).length,
      overdueFollowUpsCount: intelligenceContacts.filter((contact) => {
        return contact.intelligence.metrics.overdueFollowUpDays > 0;
      }).length,
      strongRelationshipsCount: intelligenceContacts.filter((contact) => {
        return contact.intelligence.healthLabel === "Strong";
      }).length,
    },
    todayFocus,
    needsAttentionQueue,
    recentlyAddedContacts: people.slice(0, limit),
    recentInteractions,
    networkInsights,
  };
}

export async function getDashboardInsights(limit = 6): Promise<DashboardIntelligence> {
  return getDashboardIntelligence(limit);
}

export async function getRecentPeople(limit = 5) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("people")
    .select(personListSelect)
    .order("created_at", { ascending: false })
    .limit(limit);

  assertNoError(error);

  return (data as PersonListRow[]).map(mapPersonListItem);
}

export async function getPersonIntelligence(personId: string) {
  const person = await getPersonProfile(personId);

  if (!person) {
    return null;
  }

  return buildRelationshipIntelligence(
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
}

export async function listPeople(query?: string) {
  const normalizedQuery = query?.trim();

  if (normalizedQuery) {
    const ids = await searchPersonIds(normalizedQuery);
    return fetchPeopleByIds(ids);
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("people")
    .select(personListSelect)
    .order("full_name", { ascending: true });

  assertNoError(error);

  return (data as PersonListRow[]).map(mapPersonListItem);
}

export async function getPersonProfile(personId: string): Promise<PersonProfile | null> {
  const supabase = createSupabaseServerClient();

  const [personResult, tagsResult, interactionsResult] = await Promise.all([
    supabase
      .from("people")
      .select(
        "id, full_name, company, role, email, phone, location, linkedin, notes, created_at",
      )
      .eq("id", personId)
      .maybeSingle(),
    supabase
      .from("person_tags")
      .select(
        `
          tag:tags (
            id,
            name,
            created_at
          )
        `,
      )
      .eq("person_id", personId),
    supabase
      .from("interactions")
      .select(
        "id, person_id, interaction_type, content, interaction_date, next_follow_up_date, follow_up_completed_at, created_at",
      )
      .eq("person_id", personId)
      .order("interaction_date", { ascending: false }),
  ]);

  if (personResult.error && personResult.error.code !== "PGRST116") {
    throw personResult.error;
  }

  assertNoError(tagsResult.error);
  assertNoError(interactionsResult.error);

  if (!personResult.data) {
    return null;
  }

  return {
    ...(personResult.data as Person),
    tags: extractTags((tagsResult.data as TagJoinRow[]) ?? []),
    interactions: (interactionsResult.data as Interaction[]) ?? [],
  };
}

export async function getAllTags() {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("tags")
    .select("id, name, created_at")
    .order("name", { ascending: true });

  assertNoError(error);

  return (data as Tag[]) ?? [];
}

export async function createPerson(input: CreatePersonInput) {
  const supabase = createSupabaseServerClient();
  const payload = {
    full_name: requireText(input.full_name, "Full name"),
    company: normalizeOptionalText(input.company),
    role: normalizeOptionalText(input.role),
    email: normalizeOptionalText(input.email),
    phone: normalizeOptionalText(input.phone),
    location: normalizeOptionalText(input.location),
    linkedin: normalizeOptionalText(input.linkedin),
    notes: normalizeOptionalText(input.notes),
  };

  const { data, error } = await supabase
    .from("people")
    .insert(payload)
    .select(
      "id, full_name, company, role, email, phone, location, linkedin, notes, created_at",
    )
    .single();

  assertNoError(error);

  return data as Person;
}

export async function addInteraction(personId: string, input: AddInteractionInput) {
  const supabase = createSupabaseServerClient();
  const interactionType = requireText(input.interaction_type, "Interaction type");

  if (!INTERACTION_TYPE_VALUES.has(interactionType)) {
    throw new ValidationError("Choose a valid interaction type.");
  }

  const payload = {
    person_id: personId,
    interaction_type: interactionType,
    content: requireText(input.content, "Interaction details"),
    interaction_date: normalizeDate(input.interaction_date) ?? new Date().toISOString(),
    next_follow_up_date: normalizeFollowUpDate(input.next_follow_up_date),
    follow_up_completed_at: null,
  };

  const { data, error } = await supabase
    .from("interactions")
    .insert(payload)
    .select(
      "id, person_id, interaction_type, content, interaction_date, next_follow_up_date, follow_up_completed_at, created_at",
    )
    .single();

  assertNoError(error);

  return data as Interaction;
}

export async function updateInteractionFollowUp(
  interactionId: string,
  input: UpdateInteractionFollowUpInput,
) {
  const supabase = createSupabaseServerClient();

  if (input.action !== "complete" && input.action !== "reschedule") {
    throw new ValidationError("Choose a valid follow-up action.");
  }

  const nextFollowUpDate =
    input.action === "reschedule" ? normalizeFollowUpDate(input.next_follow_up_date) : null;

  if (input.action === "reschedule" && !nextFollowUpDate) {
    throw new ValidationError("Choose a follow-up date.");
  }

  const { data: existing, error: existingError } = await supabase
    .from("interactions")
    .select(
      "id, person_id, interaction_type, content, interaction_date, next_follow_up_date, follow_up_completed_at, created_at",
    )
    .eq("id", interactionId)
    .maybeSingle();

  if (existingError && existingError.code !== "PGRST116") {
    throw existingError;
  }

  if (!existing) {
    throw new ValidationError("Interaction not found.");
  }

  const payload =
    input.action === "complete"
      ? {
          follow_up_completed_at: new Date().toISOString(),
        }
      : {
          next_follow_up_date: nextFollowUpDate,
          follow_up_completed_at: null,
        };

  const { data, error } = await supabase
    .from("interactions")
    .update(payload)
    .eq("id", interactionId)
    .select(
      "id, person_id, interaction_type, content, interaction_date, next_follow_up_date, follow_up_completed_at, created_at",
    )
    .single();

  assertNoError(error);

  return data as Interaction;
}

export async function addTagToPerson(personId: string, tagName: string) {
  const supabase = createSupabaseServerClient();
  const cleanedName = requireText(tagName, "Tag name");
  let tag = await findTagByName(cleanedName);

  if (!tag) {
    const { data, error } = await supabase
      .from("tags")
      .insert({ name: cleanedName })
      .select("id, name, created_at")
      .single();

    if (error && error.code !== "23505") {
      throw error;
    }

    tag = (data as Tag | null) ?? (await findTagByName(cleanedName));
  }

  if (!tag) {
    throw new Error("Unable to create tag.");
  }

  const { error } = await supabase
    .from("person_tags")
    .upsert(
      {
        person_id: personId,
        tag_id: tag.id,
      },
      {
        onConflict: "person_id,tag_id",
      },
    );

  assertNoError(error);

  return getTagsForPerson(personId);
}

export async function removeTagFromPerson(personId: string, tagId: string) {
  const supabase = createSupabaseServerClient();
  const { error } = await supabase
    .from("person_tags")
    .delete()
    .eq("person_id", personId)
    .eq("tag_id", tagId);

  assertNoError(error);

  return getTagsForPerson(personId);
}
