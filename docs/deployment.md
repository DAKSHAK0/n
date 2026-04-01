# Netlify Deployment Checklist

## Build assumptions

- Framework: Next.js App Router
- Build command: `npm run build`
- Node version: `22` recommended for local consistency, with app support declared in `package.json`
- No external AI service or background worker is required

## Required production environment variables

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NODE_VERSION=22` recommended on Netlify

## Netlify steps

1. Push the repository to GitHub.
2. In Netlify, choose `Add new site` and import the GitHub repository.
3. Let Netlify detect the framework as Next.js.
4. Confirm the build command is `npm run build`.
5. Add the production environment variables in the Netlify UI before the first deploy.
6. Deploy the site.
7. After the site is live, verify:
   - dashboard loads
   - people directory loads
   - profile pages load
   - relationship snapshot renders
   - suggested next message renders
   - follow-up actions work

## Supabase production setup

1. Create a Supabase project.
2. Run `supabase/schema.sql`.
3. Run `supabase/seed.sql` if you want demo content in production.
4. Copy the project URL and keys from Project Settings.
5. Use:
   - project URL for `NEXT_PUBLIC_SUPABASE_URL`
   - anon/public key for `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service role key for `SUPABASE_SERVICE_ROLE_KEY`

## Likely deployment issues to avoid

- Missing `SUPABASE_SERVICE_ROLE_KEY` will break server-side data access.
- If the schema is not applied in Supabase, the app will fail at runtime even if the build succeeds.
- Make sure the `follow_up_completed_at` column from the latest schema is present before demoing Day 5 follow-up actions.
- Service-role secrets should be added in the Netlify UI, not committed to the repo.
