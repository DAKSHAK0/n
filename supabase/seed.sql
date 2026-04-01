truncate table public.person_tags, public.interactions, public.tags, public.people cascade;

insert into public.tags (name)
values
  ('VIP'),
  ('Investor'),
  ('Design Partner'),
  ('Warm Intro'),
  ('Prospect'),
  ('Operator'),
  ('Client'),
  ('Recruiter'),
  ('Agency'),
  ('Partner'),
  ('Founder'),
  ('Candidate')
on conflict do nothing;

insert into public.people (
  full_name,
  company,
  role,
  email,
  phone,
  location,
  linkedin,
  notes,
  created_at
)
values
  (
    'Priya Nair',
    'Vela Health',
    'Founder & CEO',
    'priya@velahealth.example.com',
    '+91-98100-10001',
    'Bengaluru, India',
    'https://linkedin.com/in/priya-nair',
    'Met through an operator dinner hosted by Neha from Meridian. Priya is building workflow software for multi-location clinics and is thinking about pilot design, a founding AE hire, and a seed raise after summer. She responds best to concise, concrete follow-ups.',
    timezone('utc', now()) - interval '26 days'
  ),
  (
    'Marcus Reed',
    'Northstar Ventures',
    'Partner',
    'marcus@northstarvc.example.com',
    '+1-646-555-0142',
    'New York, NY',
    'https://linkedin.com/in/marcus-reed',
    'Introduced by Alyssa. Marcus looks at vertical SaaS and healthcare operations. He prefers a crisp memo over broad catch-up calls and asked to see stronger customer traction before taking another meeting.',
    timezone('utc', now()) - interval '41 days'
  ),
  (
    'Sofia Kim',
    'Threadline Studio',
    'Founder',
    'sofia@threadlinestudio.example.com',
    '+1-310-555-0103',
    'Los Angeles, CA',
    'https://linkedin.com/in/sofia-kim',
    'Runs a product and brand studio focused on B2B SaaS. Potential referral partner for product design work. Very good at sharpening positioning quickly and likes decisive clients with a clear scope.',
    timezone('utc', now()) - interval '24 days'
  ),
  (
    'Daniel Ochoa',
    'LoomStack',
    'Staff Engineer',
    'daniel@loomstack.example.com',
    '+1-512-555-0114',
    'Austin, TX',
    'https://linkedin.com/in/daniel-ochoa',
    'Former teammate and trusted builder. Cares deeply about reliability, developer UX, and clean systems. Open to advising on infrastructure tradeoffs and casually exploring future opportunities.',
    timezone('utc', now()) - interval '18 days'
  ),
  (
    'Amina Yusuf',
    'BrightPath Labs',
    'Client Lead',
    'amina@brightpathlabs.example.com',
    '+971-55-555-0148',
    'Dubai, UAE',
    'https://linkedin.com/in/amina-yusuf',
    'Owns vendor evaluation for growth and ops tooling. Needs better visibility into partner conversations and follow-up discipline across her team. Wants practical proof and implementation clarity, not glossy decks.',
    timezone('utc', now()) - interval '33 days'
  ),
  (
    'Owen Clarke',
    'Harbor Ops',
    'COO',
    'owen@harborops.example.com',
    '+1-416-555-0175',
    'Toronto, Canada',
    'https://linkedin.com/in/owen-clarke',
    'Introduced by an existing customer. Owen is scaling onboarding and vendor handoffs across a distributed ops team. Practical, fast to reply, and immediately skeptical of software that feels bloated.',
    timezone('utc', now()) - interval '29 days'
  ),
  (
    'Chloe Bennett',
    'Atlas Talent',
    'Senior Recruiter',
    'chloe@atlastalent.example.com',
    '+44-20-7555-0162',
    'London, UK',
    'https://linkedin.com/in/chloe-bennett',
    'Focuses on GTM and design hires for seed-stage founders. Likes specific intros, sharp role briefs, and straightforward timing updates. Could be a strong hiring partner for future portfolio companies.',
    timezone('utc', now()) - interval '14 days'
  ),
  (
    'Rohan Gupta',
    'Circuit House',
    'Product Designer',
    'rohan@circuithouse.example.com',
    '+91-99200-14141',
    'Mumbai, India',
    'https://linkedin.com/in/rohan-gupta',
    'Independent product designer with strong B2B SaaS taste. Great for fast critique on onboarding, positioning, and product feel. Particularly sharp on making admin workflows feel calm and premium.',
    timezone('utc', now()) - interval '11 days'
  ),
  (
    'Helena Costa',
    'Folio AI',
    'Founder',
    'helena@folioai.example.com',
    '+351-21-555-0181',
    'Lisbon, Portugal',
    'https://linkedin.com/in/helena-costa',
    'Building an AI workflow product for finance teams. Potential product friend and co-marketing partner. Mentioned that she is expanding customer discovery in the US this quarter and wants intros that are tightly relevant.',
    timezone('utc', now()) - interval '36 days'
  ),
  (
    'Evelyn Harper',
    'Fieldhouse',
    'Head of Partnerships',
    'evelyn@fieldhouse.example.com',
    '+1-312-555-0194',
    'Chicago, IL',
    'https://linkedin.com/in/evelyn-harper',
    'Runs ecosystem and channel relationships for a mid-market software company. Interested in partner enablement and how teams preserve context between conversations without adding operational overhead.',
    timezone('utc', now()) - interval '7 days'
  );

insert into public.person_tags (person_id, tag_id)
select p.id, t.id
from public.people p
cross join public.tags t
where p.full_name = 'Priya Nair'
  and t.name in ('Founder', 'Prospect', 'VIP');

insert into public.person_tags (person_id, tag_id)
select p.id, t.id
from public.people p
cross join public.tags t
where p.full_name = 'Marcus Reed'
  and t.name in ('Investor', 'Warm Intro', 'VIP');

insert into public.person_tags (person_id, tag_id)
select p.id, t.id
from public.people p
cross join public.tags t
where p.full_name = 'Sofia Kim'
  and t.name in ('Agency', 'Partner', 'Design Partner');

insert into public.person_tags (person_id, tag_id)
select p.id, t.id
from public.people p
cross join public.tags t
where p.full_name = 'Daniel Ochoa'
  and t.name in ('Warm Intro', 'Candidate');

insert into public.person_tags (person_id, tag_id)
select p.id, t.id
from public.people p
cross join public.tags t
where p.full_name = 'Amina Yusuf'
  and t.name in ('Client', 'Prospect', 'VIP');

insert into public.person_tags (person_id, tag_id)
select p.id, t.id
from public.people p
cross join public.tags t
where p.full_name = 'Owen Clarke'
  and t.name in ('Operator', 'Warm Intro');

insert into public.person_tags (person_id, tag_id)
select p.id, t.id
from public.people p
cross join public.tags t
where p.full_name = 'Chloe Bennett'
  and t.name in ('Recruiter', 'Partner');

insert into public.person_tags (person_id, tag_id)
select p.id, t.id
from public.people p
cross join public.tags t
where p.full_name = 'Rohan Gupta'
  and t.name in ('Design Partner', 'Warm Intro');

insert into public.person_tags (person_id, tag_id)
select p.id, t.id
from public.people p
cross join public.tags t
where p.full_name = 'Helena Costa'
  and t.name in ('Founder', 'Partner', 'Prospect');

insert into public.person_tags (person_id, tag_id)
select p.id, t.id
from public.people p
cross join public.tags t
where p.full_name = 'Evelyn Harper'
  and t.name in ('Partner', 'Client');

insert into public.interactions (
  person_id,
  interaction_type,
  content,
  interaction_date,
  next_follow_up_date
)
select
  id,
  'meeting',
  'Met after an operator dinner and walked through how Vela Health is trying to standardize clinic workflows across locations. Priya said their biggest challenge is turning pilot enthusiasm into measurable operational wins.',
  timezone('utc', now()) - interval '22 days',
  null
from public.people
where full_name = 'Priya Nair';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'email',
  'Sent Priya a short note on pilot onboarding metrics and offered an intro to a founding AE candidate. She replied positively and said practical examples are more useful than a long product deck.',
  timezone('utc', now()) - interval '9 days',
  null
from public.people
where full_name = 'Priya Nair';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'call',
  'Quick check-in. Priya said they are narrowing their design partner list and would like a concise weekly update on what is working in similar clinic pilot setups.',
  timezone('utc', now()) - interval '2 days',
  timezone('utc', now()) + interval '5 days'
from public.people
where full_name = 'Priya Nair';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'coffee',
  'Marcus shared how Northstar evaluates early workflow software. He is most interested in proof that the buyer feels real pain and that implementation is not too heavy for a lean ops team.',
  timezone('utc', now()) - interval '31 days',
  null
from public.people
where full_name = 'Marcus Reed';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'email',
  'Sent Marcus a concise memo with three traction points and a sharper buyer narrative. He said to circle back once there is clearer evidence of recurring usage from two or three customers.',
  timezone('utc', now()) - interval '16 days',
  null
from public.people
where full_name = 'Marcus Reed';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'note',
  'Added a reminder that Marcus prefers crisp updates with hard signals. Best future angle is traction, customer pull, and why the workflow matters operationally.',
  timezone('utc', now()) - interval '4 days',
  timezone('utc', now()) + interval '10 days'
from public.people
where full_name = 'Marcus Reed';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'call',
  'Intro call with Sofia about possible collaboration. She described the kinds of B2B teams she likes working with: clear founder conviction, fast feedback loops, and scope that leads to shipped product.',
  timezone('utc', now()) - interval '21 days',
  null
from public.people
where full_name = 'Sofia Kim';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'email',
  'Shared a short brief for a possible onboarding polish project. Sofia replied with a few immediate messaging suggestions and said she could help tighten the product story if the scope stays focused.',
  timezone('utc', now()) - interval '13 days',
  null
from public.people
where full_name = 'Sofia Kim';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'meeting',
  'Walked through the current CRM dashboard and profile flow. Sofia suggested making relationship signals and AI output feel more clearly separated from timeline history.',
  timezone('utc', now()) - interval '6 days',
  timezone('utc', now()) - interval '2 days'
from public.people
where full_name = 'Sofia Kim';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'coffee',
  'Caught up with Daniel about infrastructure tradeoffs in small product teams. He cares most about reliability, simple architecture, and not adding operational burden too early.',
  timezone('utc', now()) - interval '16 days',
  null
from public.people
where full_name = 'Daniel Ochoa';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'note',
  'Saved Daniel''s feedback that the CRM should avoid pretending to have memory it does not actually store. He liked the product direction but was wary of overclaiming AI behavior.',
  timezone('utc', now()) - interval '8 days',
  null
from public.people
where full_name = 'Daniel Ochoa';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'email',
  'Sent Daniel a short build update and asked if he would review the deployment pass once the demo is polished.',
  timezone('utc', now()) - interval '1 day',
  timezone('utc', now()) + interval '12 days'
from public.people
where full_name = 'Daniel Ochoa';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'call',
  'Discovery call with Amina about how BrightPath evaluates vendors. She said they lose context when multiple stakeholders touch a relationship and nobody owns the next step.',
  timezone('utc', now()) - interval '28 days',
  null
from public.people
where full_name = 'Amina Yusuf';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'email',
  'Sent Amina a lightweight proposal and example profile screen. She said the team needs proof that follow-up discipline actually improves handoffs and client conversations.',
  timezone('utc', now()) - interval '20 days',
  null
from public.people
where full_name = 'Amina Yusuf';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'meeting',
  'Working session with Amina and one ops manager. They liked the dashboard attention queue and asked for a follow-up with clearer rollout steps.',
  timezone('utc', now()) - interval '15 days',
  timezone('utc', now()) - interval '3 days'
from public.people
where full_name = 'Amina Yusuf';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'meeting',
  'Intro with Owen on how Harbor Ops handles onboarding and vendor coordination today. He immediately pushed for fewer clicks, faster note capture, and clearer ownership around next steps.',
  timezone('utc', now()) - interval '25 days',
  null
from public.people
where full_name = 'Owen Clarke';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'email',
  'Shared a short walkthrough after the meeting. Owen said he liked the tone of the product but would only revisit once the interface feels truly lightweight for operators.',
  timezone('utc', now()) - interval '18 days',
  null
from public.people
where full_name = 'Owen Clarke';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'note',
  'Saved reminder that Owen values practical follow-up and concrete screenshots over abstract product language.',
  timezone('utc', now()) - interval '16 days',
  null
from public.people
where full_name = 'Owen Clarke';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'coffee',
  'Met Chloe to talk about hiring patterns across early-stage SaaS teams. She said founders often underestimate how much candidate context gets lost between recruiter and hiring manager.',
  timezone('utc', now()) - interval '12 days',
  null
from public.people
where full_name = 'Chloe Bennett';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'email',
  'Sent Chloe a short note on the kinds of founders who might benefit from better relationship context and asked if she wanted to compare notes on hiring workflows.',
  timezone('utc', now()) - interval '7 days',
  null
from public.people
where full_name = 'Chloe Bennett';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'note',
  'Chloe said she likes brief, specific follow-ups and would be happy to make a few selective intros once the product story is tighter.',
  timezone('utc', now()) - interval '3 days',
  timezone('utc', now()) + interval '4 days'
from public.people
where full_name = 'Chloe Bennett';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'meeting',
  'Rohan reviewed the profile page and pushed for calmer hierarchy between contact context, AI output, and raw timeline history. He wants the product to feel premium without becoming decorative.',
  timezone('utc', now()) - interval '10 days',
  null
from public.people
where full_name = 'Rohan Gupta';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'call',
  'Follow-up design review. Rohan suggested more consistent spacing, cleaner tags, and stronger empty states so the demo feels resilient even when a record is sparse.',
  timezone('utc', now()) - interval '5 days',
  null
from public.people
where full_name = 'Rohan Gupta';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'email',
  'Sent updated UI screenshots. Rohan replied that the current direction feels much more like a real SaaS admin product and less like a generic CRUD screen.',
  timezone('utc', now()) - interval '1 day',
  timezone('utc', now()) + interval '6 days'
from public.people
where full_name = 'Rohan Gupta';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'meeting',
  'Initial founder conversation with Helena about workflow intelligence for finance teams. She was interested in the idea of preserving relationship context without forcing heavy CRM habits.',
  timezone('utc', now()) - interval '32 days',
  null
from public.people
where full_name = 'Helena Costa';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'note',
  'Saved Helena''s priorities: tight relevance, useful summaries, and intros that match her current US discovery work. She is allergic to generic networking follow-ups.',
  timezone('utc', now()) - interval '20 days',
  null
from public.people
where full_name = 'Helena Costa';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'email',
  'Sent Helena a short idea for a co-marketing conversation around operator memory and AI summaries. She said to revisit once the product polish pass is done.',
  timezone('utc', now()) - interval '19 days',
  timezone('utc', now()) - interval '5 days'
from public.people
where full_name = 'Helena Costa';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'call',
  'Intro call with Evelyn about how Fieldhouse handles partner enablement today. She said the hardest part is keeping relationship context fresh between ecosystem, sales, and product conversations.',
  timezone('utc', now()) - interval '6 days',
  null
from public.people
where full_name = 'Evelyn Harper';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'note',
  'Documented that Evelyn cares about clear relationship ownership and a lightweight way to brief teammates before partner meetings.',
  timezone('utc', now()) - interval '4 days',
  null
from public.people
where full_name = 'Evelyn Harper';

insert into public.interactions (person_id, interaction_type, content, interaction_date, next_follow_up_date)
select
  id,
  'meeting',
  'Walked Evelyn through the dashboard attention queue and profile AI cards. She liked the framing and asked for a follow-up once the project is publicly deployable.',
  timezone('utc', now()) - interval '1 day',
  timezone('utc', now()) + interval '8 days'
from public.people
where full_name = 'Evelyn Harper';

update public.interactions
set follow_up_completed_at = timezone('utc', now()) - interval '1 day'
where person_id = (
  select id from public.people where full_name = 'Sofia Kim'
)
  and interaction_type = 'meeting'
  and next_follow_up_date is not null;
