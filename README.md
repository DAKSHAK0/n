# People Ledger

Lightweight Relationship Intelligence System for tracking who matters, what is changing, and what to do next.

## Overview

People Ledger started as a lightweight personal CRM and evolved into a portfolio project focused on relationship intelligence. Instead of using external AI, it turns stored interaction history into explainable product outputs:

- relationship health scores
- priority scores
- trend signals
- today’s focus recommendations
- deterministic relationship snapshots
- template-based suggested next messages

The goal is to feel more useful than CRUD while staying honest, lightweight, and deployable.

## Why this project is interesting

Most CRM demos stop at forms, tables, and generic dashboards. This project pushes further by answering three practical questions:

1. Which relationships are healthy, weakening, or at risk?
2. Who should I contact today?
3. What is a useful next step I can actually take?

It does that with transparent rules and templates instead of pretending to have hidden AI memory.

## Key Features

### Foundation

- People directory
- Person profile pages
- Interaction timeline
- Tags
- Search across people and interaction content
- Add person and add interaction flows

### Relationship intelligence

- Relationship health score
- Priority score
- Trend signal
- Needs Attention queue
- Network insights by segment and activity

### Action layer

- Relationship Snapshot
- Suggested Next Message
- Today’s Focus panel
- Follow-up status with pending, overdue, completed, and not scheduled states
- Quick-set follow-up actions for 3 / 7 / 14 days

### Polish

- Better empty, loading, and error states
- Realistic demo data
- Polished dashboard and profile UI
- Netlify-ready deployment setup

## Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- Supabase / Postgres
- Netlify-ready deployment setup

## Screenshots

Add screenshots here before publishing the repo:

- `docs/screenshots/dashboard.png`
- `docs/screenshots/people-list.png`
- `docs/screenshots/person-profile.png`
- `docs/screenshots/todays-focus.png`

Suggested captions:

1. Dashboard with Today’s Focus and relationship health metrics
2. People directory with search, tags, and clean card hierarchy
3. Profile page acting as a relationship command center
4. Today’s Focus cards with deterministic message previews

## Project Structure

```text
src/
  app/
    api/
    people/
  components/
  lib/
supabase/
docs/
```

## Local Setup

### 1. Clone and install

```bash
npm install
```

### 2. Create environment variables

Copy `.env.example` to `.env.local` and set:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

### 3. Set up the database

Run these in Supabase SQL Editor:

1. [`supabase/schema.sql`](/C:/Users/saksh/Music/Backened/personal-crm/supabase/schema.sql)
2. [`supabase/seed.sql`](/C:/Users/saksh/Music/Backened/personal-crm/supabase/seed.sql)

### 4. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public Supabase key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side database access for route handlers and server components |

## Deployment

This app is prepared for Netlify deployment.

Quick version:

1. Import the repo into Netlify
2. Let Netlify detect Next.js
3. Set the environment variables in the Netlify UI
4. Run the Supabase schema in production
5. Deploy

Detailed deployment notes:

- [`docs/deployment.md`](/C:/Users/saksh/Music/Backened/personal-crm/docs/deployment.md)
- [`docs/qa-checklist.md`](/C:/Users/saksh/Music/Backened/personal-crm/docs/qa-checklist.md)

## Demo Data

The seed data is designed to look like a real founder, investor, operator, client, recruiter, and partner network. It includes:

- realistic notes
- useful tags
- multiple interactions
- pending, overdue, and completed follow-up examples
- enough relationship context for snapshots and suggested messages to feel believable

## Manual QA

Use the full checklist here:

- [`docs/qa-checklist.md`](/C:/Users/saksh/Music/Backened/personal-crm/docs/qa-checklist.md)

High-level flows to verify:

- add person
- search people
- open profile
- add interaction
- tag a person
- view Today’s Focus
- use follow-up actions
- review snapshot and suggested message output

## Intentionally Scoped Out

To keep the build tight and shippable, this project does **not** include:

- auth
- email sync
- calendar sync
- notifications
- team collaboration
- vector search
- background jobs
- external AI APIs

## Future Improvements

- optional real AI generation behind the same snapshot/message UI
- more granular relationship segments and scoring weights
- lightweight reminders
- CSV or contacts import
- personal workspace support

## Portfolio Copy

- [`docs/portfolio-copy.md`](/C:/Users/saksh/Music/Backened/personal-crm/docs/portfolio-copy.md)
