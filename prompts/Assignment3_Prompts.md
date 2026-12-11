# Assignment 3 — Complete Prompt Record

A verbatim record of the prompts sent to the Viber Coding Agent for
Assignment 3 (PostgreSQL + Prisma + Docker Compose). This file's prompts are
quoted exactly as written, including typos and missing spaces (only line
breaks from pasting are normalized). Each prompt is followed by a short note
on what it decided and why.

---

### 1. Context, scope, and checking Docker

> Desktop/ISBA2438_Fall2026_AIAssistedSoftwareDevelopment/assignment2/portfolio
>
> We'll keep working inside this folder and continue with the upgrade forAssignment 3: adding a PostgreSQL database with Prisma, and running everything with Docker Compose.
>
> Make sure all operations stay strictly within this folder, and don't read anything from outside it.
>
> Before changing anything, can you check whether Docker is running, and start it if it isn't?

No code changes. Set the ground rules (stay in `portfolio/`, no reads outside
it) and had the agent check Docker first. Docker (colima) was not running, so
the agent started it — this had to happen before any database work.

### 2. The plan and the assignment-wide rules

> Thanks! Here's the plan. My Schedule moves into the database, and visitorswill be able to book one of my time slots. Blogs, projects and contacts stay in JSON files, to keep the change small.
>
> For the whole assignment: keep all current pages working, don't run any git commands, and English only for new text for now. Don't change anything yet.
>
> About the old grocery-store container: leave it alone, it belongs to another project. Our database should just use a different host port.

Decided the scope of the whole assignment: only My Schedule moves to
PostgreSQL, the JSON files stay (small change), all pages keep working, no
git commands, English-only new text. Kept the grocery-store container
untouched and pushed our database to a different host port.

### 3. Answers: booking rules and visitor details (agent's questions)

The agent asked how booking should work and what visitor details to collect.
The two typed answers:

> Whole slot claimed: one booking takes the entire slot. Name and email are required, plus a short topic, so each booking belongs to a visitor and I know who I'm meeting.

> Yes, name and email, both required. Keep visitors as their own records matched by email, so the same person booking twice is still one visitor.

Decided the data model before any code: a booking claims the whole slot,
visitors are separate records matched by unique email, and a booking stores
name, email, and a short topic. This is what shaped the three Prisma models.

### 4. Booking through the API; start with the database only

> Looks good, with two changes. Booking should go through an API: the pagesends it to POST /api/bookings with fetch, not a server action, because every user action should go through the API. And the seed should create its own examples for all three tables, with example.com emails, instead of loading data/schedule.json.
>
> Let's go one step at a time. Start with just the database: the compose file with Postgres on port 5433, the named volume and the health check. Don't add Prisma yet.

Decided the architecture (bookings go through `POST /api/bookings` with
`fetch`, never a Server Action) and that the seed writes its own
`example.com` examples. Stepped the work: first just `compose.yaml` —
Postgres on 5433, named volume, healthcheck — with no Prisma yet.

### 5. Env file and localhost-only port

> Looks good. A few small things: please add a .env.example with theDATABASE_URL for this database, and make sure .gitignore still ignores .env but lets .env.example be committed. Also bind the database port to 127.0.0.1 only, so other machines on my network can't reach it.

Decided the configuration hygiene: `.env.example` as the committable template
(`.env` stays ignored) and the port bound to `127.0.0.1` so the database is
not reachable from other machines on the network.

### 6. Add Prisma, look before migrating

> Now let's add Prisma as the ORM, with the three models we agreed on:ScheduleSlot, Visitor and Booking. A slot can only be booked once, so a visitor can't take a time someone else already has. Don't create the migration yet, I'd like to look at the schema first.

Decided the ORM (Prisma 6) and the three-model schema, with the
once-only rule as a unique constraint on the booking's slot. Migration was
held back so the schema could be reviewed first.

### 7. Booked slots refuse deletion; create the migration

> The schema looks good, except one thing. Right now deleting a slot alsodeletes its booking. I'd rather a slot that already has a booking can't be deleted at all, so a visitor's booking never disappears silently. Then create the first migration.

Decided the delete rule: the slot-to-booking relation became `onDelete:
Restrict` (the database refuses instead of silently dropping a booking), and
the first migration was created.

### 8. Seed with its own examples, idempotently

> Before switching the schedule over, let's add a seed command that fillsall three tables with a few examples: some time slots, two visitors and a booking for each, plus a few free slots left to book. Use example.com emails only. Running it twice shouldn't create duplicates.

Decided the seed's content and contract: examples for all three tables,
`example.com` emails only, and idempotent re-runs (upserts keyed on unique
email and slot).

### 9. Seed dates must move with the calendar

> The seed dates are fixed in December 2026. If someone runs it later, everyslot will already be in the past, and they won't be able to book anything. Please make the dates relative to the day the seed runs, like the next few days, still without creating duplicates when it's run again.

Decided the seed computes dates relative to the run day (today + 1 to +5)
while keeping fixed ids, so re-runs shift the same rows forward — no
duplicates and no stale past slots.

### 10. Switch My Schedule to Prisma

> That works. Now switch My Schedule from the JSON file to Prisma. The API and the admin page should work the same way as before, with the same date and time checks.

Decided the swap would be invisible: the store kept its exact exported API,
validation stayed untouched, and `data/schedule.json` became unused (deleted
in the next prompt).

### 11. Booked-slot deletes and bad ids; drop the JSON file

> Nice. Yes, please delete data/schedule.json, since the schedule lives inthe database now. Two cases to check: deleting a slot that already has a booking, and an id that isn't a valid UUID, like /api/schedule/abc. Neither should give a 500. The booked slot should get a clear 409 message, and a bad id should be a 404.

Decided two error contracts for the schedule API: deleting a slot that has a
booking returns a clear `409` (the database's `Restrict` rule is the enforcer),
and an id that isn't a valid UUID returns `404` instead of a `500`. Also
removed `data/schedule.json`, since the schedule now lives only in PostgreSQL.

### 12. Show the API's error, not "server unreachable"

> The API part works. But on /admin/schedule, deleting a booked slot shows"the server seems unreachable", which isn't true. The page should show the message the API sends back, and keep the unreachable text only for when the request really fails.

Decided the UI error contract: the admin page shows the message the API sent
(e.g. the 409 booking conflict) and only claims the server is unreachable
when the request itself fails.

### 13. The booking API, transactional

> That all works. Next, let's add the booking API. POST /api/bookings takes a slot, a name, an email and a topic. It should find or create the visitor by email and create the booking through Prisma, both together, so we never end up with half a booking. Return the booking with its visitor and slot. No page yet.

Decided the booking endpoint's shape and atomicity: visitor upsert and
booking creation run in one Prisma transaction, the response includes the
booking with its visitor and slot, and there is no UI yet.

### 14. Reject past slots and oversized input

> Nice work. I tested it with curl and almost every bad case is rejected correctly. Two still get through: booking a slot that's already in the past returns 201, and a 5,000-character topic gets saved too. Please reject both with a 400, and put sensible length limits on name, email and topic.

Decided the validation gaps: past (or already started) slots get a `400`,
and name, email, and topic got length limits (80/254/200) enforced in the
API.

### 15. Keep migrations simple; read and list bookings

> Both fixed, thanks. Let's skip the VarChar change, since the API already enforces the limits and I'd rather keep the migrations simple. Next, add GET /api/bookings/[id] to read one booking with its visitor and slot, and GET /api/bookings to list them all for the admin page.

Decided to keep the schema as-is (API-level length limits instead of
VarChar columns) and added the two read endpoints the admin page would
need.

### 16. The visitor booking UI, with rewording

> Both endpoints work. Now the visitor side. On /schedule, show each slot as either "Booked" or with a "Book" button, without showing who booked it. The button opens a small form for name, email and topic that sends it to /api/bookings with fetch, and shows the API's errors next to the fields.
>
> The page text still calls these "busy" slots. They're now open times people can book, so please update the wording on /schedule and /admin/schedule.

Decided the visitor UX: a "Booked" badge or a "Book" button per slot, an
inline form posting with `fetch` and showing field-level API errors, plus an
availability endpoint that exposes only booked slot ids so visitor identities
never reach the public page. Also fixed the stale "busy slots" wording.

### 17. Confirmation from the database

> That works. One more thing: after a booking succeeds, read it back from GET /api/bookings/[id] and show a confirmation with the name, email, slot time and topic. I want the confirmation to come from the database, not from what was typed in the form.

Decided the confirmation's source of truth: the `201` response's id is used
to fetch the booking from `GET /api/bookings/[id]`, so what is displayed is
what the database stored (e.g. the normalized email).

### 18. The admin side

> The booking flow works, I tested it in the browser, including two windows booking the same slot. Now the admin side. Add /admin/bookings that lists every booking with the visitor's name and email, the slot and the topic. Let me cancel a booking, which frees the slot again. Link it from /admin.
>
> On /admin/schedule, I also want to see who booked each slot. Only the admin pages should show visitor names and emails, not the public schedule.
>
> Small thing on /schedule: the "Book" link looks like plain text. Please make it look like a button.

Decided the admin experience: a `/admin/bookings` page listing bookings with
a cancel action (new `DELETE /api/bookings/[id]` that frees the slot), a
"Booked by" line on `/admin/schedule` fed by `/api/bookings` (public schedule
stays visitor-free), and a real button style for "Book".

### 19. Run the whole app in Docker

> Everything on the admin side works in the browser, including cancelling a booking. Now let's run the whole app in Docker too. Add the app to Docker Compose, so one command starts both. Migrations should run before the app starts, and the app should wait until the database is healthy. The dev server is still using port 3000, so please stop it first.

Decided the containerization: a `Dockerfile` (build once, then
`prisma migrate deploy && npm run start` as the entrypoint) and an `app`
service wired to `db` with a health-condition dependency — one command starts
both, migrations always precede the server.

### 20. JSON data on a volume; one-command seeding

> That works, nice. Two things for a fresh setup. Blogs, projects and contacts are still JSON files in data/, so please keep those on a volume too, so they aren't lost when the container is rebuilt. And after a fresh docker compose up, how should someone load the example data? I'd like that to be one command we can put in the README.

Decided persistence and onboarding: a named volume for `/app/data` so the
JSON files survive rebuilds, and `docker compose exec app npx prisma db seed`
documented as the one seed command (host version still documented in the
non-Docker steps).

### 21. Seed inside the container, not on the host

> The volume works, thanks. One problem with the seed step: running npx prisma db seed on the host needs npm install and a .env first, which someone who only ran docker compose up won't have. I tried docker compose exec app npx prisma db seed and it works inside the container. Please make that the seed command in the Docker section of the README, and keep the host version under the non-Docker steps.

Decided the seed command's placement in the README: container-based
(`docker compose exec app …`) for the Docker path — no host `npm install` or
`.env` needed — and the host-side `npx prisma db seed` stays with the
non-Docker steps.

### 22. Restart test: does the data survive?

> Everything works in Docker, including a booking for Project advice and a new blog post called "Docker test". Let's check that data survives a restart: please run docker compose down, without -v, then docker compose up -d again. Don't run the seed. Then tell me whether that booking and that blog post are still there.

No code changes. A persistence check: `docker compose down` without `-v`
removes the containers but keeps the named volumes, then `up -d` brings them
back. The seed was deliberately not run, so anything still there had to come
from the volumes. Both the booking and the blog post survived.

### 23. Finishing the README

> The restart test worked: both the booking and the blog post survived. Now let's finish the README. It's in good shape, but a few things are missing for someone starting from a fresh clone:
>
> - an environment variables section with DATABASE_URL, a safe example value, and the local URLs (the site, and the database on port 5433)
> - in the non-Docker steps, start just the database with docker compose up -d db instead of "start a PostgreSQL server"
> - what docker compose down does compared with down -v
> - a short walkthrough of booking a slot, including one invalid case and how to check that it worked
> - a small section on the three models and how they relate
>
> Also mention that the admin APIs, like GET /api/bookings, have no login either, so this setup is only meant for local demos.

Decided the README's final shape: environment variables with safe local
example values, `docker compose up -d db` for the database-only path,
`down` vs `down -v`, a booking walkthrough with an invalid case, the
three-model overview, and an explicit no-login warning covering the admin
APIs ("local demos only").

### 24. Chinese README

> The README looks complete now. Please add a Chinese version as README.zh-CN.md with the same content and structure, and put a language switch line at the top of both files, like "English | 简体中文", linking to each other. Keep the commands, file names and URLs exactly as they are, and only translate the text.

Decided the documentation language: a mirrored `README.zh-CN.md` with a
mutual language-switch line at the top of both files, translating only the
prose while keeping commands, file names, URLs, and literal UI strings
untouched.

### 25. This prompt record

> Both READMEs look right. Last thing: please write prompts/Assignment3_Prompts.md with every prompt I sent you for Assignment 3, in order and quoted exactly as I wrote them, including the two answers I typed when you asked about booking rules and visitor details. After each one, add a short line on what it decided and why. Don't change any code.

No code changes. Created this file — the verbatim, in-order record of every
Assignment 3 prompt, including the typed answers to the agent's booking-rule
questions, each with a note on what it decided.

### 26. Remove the fixed container names

> One more fix before I submit. The compose file gives the containers fixed names, portfolio-db and portfolio-app. If my teacher runs several students' projects on one computer and another one already used one of those names, mine won't start, even if the other one is stopped. Please remove the fixed container names and let Docker Compose name them, and make sure nothing else depends on those names.

Decided to drop `container_name` from both services in `compose.yaml`.
Docker Compose now names the containers from the project folder and the
service (for example `portfolio-db-1`), so another project that happens to
use the same name can't stop this one from starting. Nothing else depended
on the fixed names: the README and the app use the service names `db` and
`app`.
