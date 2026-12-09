import assert from "node:assert/strict";
import test from "node:test";

import {
  buildRelationshipIntelligence,
  getInteractionFollowUpStatus,
} from "@/lib/intelligence";
import { formatFollowUpDate } from "@/lib/follow-up-dates";
import { generateRelationshipSnapshot } from "@/lib/relationship-templates";
import type { Interaction } from "@/lib/types";
import { normalizeFollowUpDate, ValidationError } from "@/lib/validation";

const contact = {
  created_at: "2026-12-01T00:00:00Z",
  full_name: "Sample Contact",
  company: null,
  role: null,
  notes: null,
  tags: [],
};

function interaction(due: string | null, completed: string | null = null): Interaction {
  return {
    id: "sample-interaction",
    person_id: "sample-person",
    interaction_type: "meeting",
    content: "Agreed to follow up with an example.",
    interaction_date: "2026-12-08T10:00:00Z",
    next_follow_up_date: due,
    follow_up_completed_at: completed,
    created_at: "2026-12-08T10:00:00Z",
  };
}

test("a due-today follow-up stays pending and displays Today through the due date", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-09T23:45:00Z") });
  const record = interaction("2026-12-09T00:00:00Z");
  const result = buildRelationshipIntelligence(contact, [record]);

  assert.equal(getInteractionFollowUpStatus(record), "pending");
  assert.equal(result.metrics.followUpStatus, "pending");
  assert.equal(result.metrics.upcomingFollowUpInDays, 0);
  assert.equal(result.metrics.overdueFollowUpDays, 0);
  assert.ok(result.keySignals.includes("Follow-up Today"));
  assert.match(generateRelationshipSnapshot(contact, result, [record]).lines.join(" "), /due today/i);
});

test("the follow-up becomes overdue at the next UTC calendar day", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-10T00:00:00Z") });
  const record = interaction("2026-12-09T16:00:00-08:00");
  // That saved timestamp is midnight Dec 10 in UTC.
  assert.equal(getInteractionFollowUpStatus(record), "pending");

  const yesterday = interaction("2026-12-09T00:00:00Z");
  const result = buildRelationshipIntelligence(contact, [yesterday]);
  assert.equal(getInteractionFollowUpStatus(yesterday), "overdue");
  assert.equal(result.metrics.followUpStatus, "overdue");
  assert.equal(result.metrics.upcomingFollowUpInDays, null);
  assert.equal(result.metrics.overdueFollowUpDays, 1);
  assert.ok(result.keySignals.includes("Follow-up overdue by 1 day"));
});

test("tomorrow, completed, and not scheduled keep their distinct statuses", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-09T23:45:00Z") });
  const tomorrow = interaction("2026-12-10T00:00:00+00:00");
  const result = buildRelationshipIntelligence(contact, [tomorrow]);
  assert.equal(getInteractionFollowUpStatus(tomorrow), "pending");
  assert.equal(result.metrics.upcomingFollowUpInDays, 1);
  assert.ok(result.keySignals.includes("Follow-up Tomorrow"));
  assert.equal(getInteractionFollowUpStatus(interaction("2026-12-01T00:00:00Z", "2026-12-08T12:00:00Z")), "completed");
  assert.equal(getInteractionFollowUpStatus(interaction(null)), "not_scheduled");
});

test("the saved day and absolute label do not shift with the server time zone", () => {
  const stored = normalizeFollowUpDate("2026-12-09");
  assert.equal(stored, "2026-12-09T00:00:00.000Z");
  assert.equal(formatFollowUpDate(stored!), "Dec 9, 2026");
  assert.equal(normalizeFollowUpDate("2026-12-09T23:30:00-08:00"), "2026-12-10T07:30:00.000Z");
});

test("blank input stays optional but impossible days are rejected", () => {
  assert.equal(normalizeFollowUpDate(" "), null);
  assert.throws(() => normalizeFollowUpDate("2026-02-29"), ValidationError);
  assert.throws(() => normalizeFollowUpDate(123), ValidationError);
  assert.equal(normalizeFollowUpDate("2028-02-29"), "2028-02-29T00:00:00.000Z");
});
