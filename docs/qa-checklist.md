# Manual QA Checklist

## Core flows

1. Add a person from the dashboard.
2. Add a person from the people page.
3. Search by full name.
4. Search by company.
5. Search by notes or interaction content.
6. Open a person profile from the list and dashboard.
7. Add an interaction.
8. Add a tag.
9. Remove a tag.

## Relationship intelligence flows

1. Open a profile and verify Relationship Snapshot renders.
2. Open a profile and verify Suggested Next Message renders.
3. Verify health score, priority score, trend, and reason all render together.
4. Confirm an overdue follow-up raises priority and changes the displayed reason.
5. Confirm a warm or improving relationship gets a more natural check-in message.

## Follow-up flows

1. Use `+3`, `+7`, and `+14` day quick-set actions in the interaction form.
2. Use the profile follow-up panel to reschedule an existing follow-up.
3. Mark a pending or overdue follow-up as completed.
4. Verify completed, pending, overdue, and not scheduled states render cleanly.
5. Verify timeline cards show the correct follow-up status badge. A date-only follow-up due today stays pending for the UTC calendar day and becomes overdue the next day.
6. Run `npm test` for the follow-up date and status regression cases.

## Dashboard flows

1. Confirm total contacts, average health, needs attention, and strong relationships cards render.
2. Confirm Today’s Focus shows 3 to 5 recommended contacts with message previews.
3. Confirm Needs Attention shows a broader ranked queue.
4. Confirm network insight sections load.
5. Confirm recent interactions and recently added contacts load.

## Resilience states

1. Run the app with no data and verify dashboard and people empty states.
2. Verify profile with no tags shows clean fallback copy.
3. Verify profile with no interactions shows clean fallback copy.
4. Verify a contact with no scheduled follow-up shows the correct no-follow-up state.
5. Verify loading skeletons appear on dashboard, people, and profile routes.

## Deployment sanity check

1. Confirm Netlify production build succeeds.
2. Confirm Netlify environment variables are set.
3. Confirm Supabase schema exists in production.
4. Confirm Day 5 follow-up actions work on the deployed URL.
