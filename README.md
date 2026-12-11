English | [简体中文](./README.zh-CN.md)

# Heliang Gao (Tony) — Portfolio

My personal portfolio site, built with [Next.js](https://nextjs.org) (App
Router) and TypeScript. English and Chinese, light and dark mode.

## What's on the site

| Route | What it shows |
| --- | --- |
| `/` | Home: short intro, what I do, featured projects |
| `/about-me` | Bio, education, experience, skills, resume (PDF) |
| `/projects`, `/projects/[slug]` | Project list and detail pages |
| `/blogs`, `/blogs/[slug]` | Blog list (loaded from the API in the browser) and post pages |
| `/schedule` | My Schedule: open time slots visitors can book (name, email, topic) |
| `/questions` | My Questions: a private list where visitors jot down questions they want to ask me (saved in your browser) |
| `/admin` | Admin hub linking to the five admin pages below |
| `/admin/blogs` | Write and publish a new blog post, edit or delete existing ones |
| `/admin/schedule` | Manage time slots shown on My Schedule, and see who booked each slot |
| `/admin/bookings` | Every booking with visitor details; canceling a booking frees the slot |
| `/admin/projects` | Manage projects (English required, Chinese optional) |
| `/admin/contacts` | Read, update, and delete messages from the contact form |
| `/contact-me-server-form` | Contact form submitted via a Server Action |
| `/contact-me` | Same contact form, submitted with `fetch` to the API |

Features: a language switch (English / 中文, stored in a cookie), a dark mode
toggle, friendly not-found pages for unknown projects and blog posts, and two
ways to submit the contact form — Server Action vs. API — as a comparison.
The My Questions list lives entirely in your browser: questions are saved to
localStorage, so they survive a refresh but are never sent to a server. All
API validation messages follow the language switch. Note that the admin pages
**and the admin APIs** (like `GET /api/bookings`) have no login — anyone who
knows the URL can read or edit the content. This setup is meant for local
demos only, not for a public deployment.

## Tech stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS
- Server Actions and Route Handlers
- PostgreSQL with Prisma for schedule slots, visitors, and bookings; JSON files for the rest
- Docker Compose: one command starts the database and the app

## API routes

| Method | Route | Success | What it does |
| --- | --- | --- | --- |
| `GET` | `/api/blogs` | 200 | Returns all blog posts |
| `POST` | `/api/blogs` | 201 | Creates a post (`title`, `content`); the slug is generated from the title |
| `GET` | `/api/blogs/[slug]` | 200 | Returns one post |
| `PUT` | `/api/blogs/[slug]` | 200 | Updates a post |
| `DELETE` | `/api/blogs/[slug]` | 200 | Deletes a post |
| `GET` | `/api/schedule` | 200 | Returns all time slots |
| `POST` | `/api/schedule` | 201 | Creates a time slot (`date`, `startTime`, `endTime`, `title`) |
| `GET` | `/api/schedule/[id]` | 200 | Returns one time slot |
| `PUT` | `/api/schedule/[id]` | 200 | Updates a time slot |
| `DELETE` | `/api/schedule/[id]` | 200 | Deletes a time slot (409 if it has a booking) |
| `GET` | `/api/schedule/availability` | 200 | Returns the ids of booked slots only — no visitor data |
| `GET` | `/api/bookings` | 200 | Returns all bookings with visitor and slot |
| `POST` | `/api/bookings` | 201 | Books a slot (`slotId`, `name`, `email`, `topic`); visitors are matched by email |
| `GET` | `/api/projects` | 200 | Returns all projects |
| `POST` | `/api/projects` | 201 | Creates a project; English is required, Chinese is optional |
| `GET` | `/api/projects/[slug]` | 200 | Returns one project |
| `PUT` | `/api/projects/[slug]` | 200 | Updates a project; fields left out keep their current value |
| `DELETE` | `/api/projects/[slug]` | 200 | Deletes a project |
| `GET` | `/api/contacts` | 200 | Returns all contact messages |
| `POST` | `/api/contacts` | 201 | Validates and saves a contact message |
| `GET` | `/api/contacts/[id]` | 200 | Returns one contact message |
| `PUT` | `/api/contacts/[id]` | 200 | Updates a contact message |
| `DELETE` | `/api/contacts/[id]` | 200 | Deletes a contact message |
| `GET` | `/api/bookings/[id]` | 200 | Returns one booking with visitor and slot |
| `DELETE` | `/api/bookings/[id]` | 200 | Cancels a booking and frees the slot |

Invalid requests get a `400` with field-level error messages in the visitor's
language; unknown ids or slugs get a `404`; booking a slot that is already
taken or in the past gets a `400`/`409` with a clear message.

## Project structure

```
app/                        pages, layouts, and not-found screens (routes)
  api/                      Route Handlers: contacts, blogs, schedule, bookings, projects
  admin/                    admin hub + editors for blogs, schedule, bookings, projects, contacts
  blogs/[slug]/             blog post pages + friendly not-found
components/                 reusable UI (NavBar, cards, forms, toggles)
lib/                        content/i18n, validation, Server Actions, storage
prisma/                     schema, migrations, and the seed script
prompts/                    AI prompt logs and code critiques
public/                     static files (Resume.pdf, profile.jpg)
data/                       JSON storage for blogs, projects, contacts (see below)
```

## Data storage

Schedule slots, visitors, and bookings live in a PostgreSQL database (via
[Prisma](https://www.prisma.io)); blogs, projects, and contact messages stay
in JSON files under `data/`, read and written by the server only:

| Data | Storage | In the repo? |
| --- | --- | --- |
| Schedule time slots | PostgreSQL table `schedule_slots` | No |
| Visitors and bookings | PostgreSQL tables `visitors`, `bookings` | No |
| Blog posts | `data/blogs.json` | Yes, versioned with the code |
| Projects | `data/projects.json` | Yes, versioned with the code |
| Contact messages | `data/contact-submissions.json` | No, git-ignored |

Contact messages are **not** in the repository because they hold personal
information (names, emails, messages). The file is created on the server the
first time someone submits the contact form. My Questions (`/questions`) are
stored in the browser's localStorage only — they never reach the server.

## Database models

Three tables, defined in `prisma/schema.prisma` and managed with migrations:

- **ScheduleSlot** — one bookable time: `date` (`YYYY-MM-DD`), `startTime`,
  `endTime` (`HH:MM`), and a `title`.
- **Visitor** — someone who has booked: a `name` and a unique `email`, so the
  same person booking twice stays one record.
- **Booking** — links exactly one Visitor to one ScheduleSlot, with a `topic`.
  `slotId` is unique at the database level, so a slot can only be booked once
  (a second booking gets a `409`). Deleting a booked slot is refused (`409`)
  so a booking never disappears silently; canceling a booking deletes the
  booking row and frees the slot.

## Environment variables

Copy `.env.example` to `.env` (not needed when running in Docker — compose
sets the variable for the container). `.env` is git-ignored;
`.env.example` is the committable template.

| Variable | Example value | What it's for |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://portfolio:portfolio@localhost:5433/portfolio` | PostgreSQL connection string used by Prisma and the app |

The example value is fine for local use only: user `portfolio`, password
`portfolio`, database `portfolio`. The URLs to know:

- Site: http://localhost:3000
- Database from the host: `localhost:5433` (the port is bound to `127.0.0.1`, so other machines on your network can't reach it)
- Database from inside the Docker network: `db:5432`

## Running it with Docker

One command starts PostgreSQL and the app (migrations run before the server
starts, and the app waits for the database to be healthy):

```bash
docker compose up -d
```

Then load the example data — schedule slots, two visitors with bookings, and
free slots to book — with one command (runs inside the app container, so no
`npm install` or `.env` is needed on the host):

```bash
docker compose exec app npx prisma db seed
```

Open http://localhost:3000. The seed is idempotent: running it again never
creates duplicates, and it keeps its example slots in the next few days so
they stay bookable. Both the database and the `data/` folder live in named
volumes, so your data survives rebuilds.

`docker compose down` stops and removes both containers but keeps the named
volumes — your data comes back on the next `up`. Use `docker compose down -v`
to delete the volumes too, which wipes the database and the JSON data for a
truly fresh start.

## Running it without Docker

Start just the database with the compose file (published on 127.0.0.1:5433),
then:

```bash
docker compose up -d db
npm install
cp .env.example .env
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Open http://localhost:3000. For a production build:

```bash
npm run build
npm start
```

## Trying a booking

1. Open [/schedule](http://localhost:3000/schedule) and click **Book** on a
   slot without a "Booked" badge.
2. First try an invalid case: submit with something like `nope` as the email.
   The API answers `400` and the form shows "Email must be a valid email
   address." next to the field — nothing is saved.
3. Now fill in your name, a valid email, and a topic, and confirm. The slot
   flips to "Booked" and a confirmation with your name, email, the slot time,
   and the topic appears — read back from the database via
   `GET /api/bookings/[id]`, not from the form.
4. Verify on the server with
   `curl http://localhost:3000/api/bookings` — the booking shows up with its
   visitor and slot. It is also listed on `/admin/bookings`, where
   **Cancel booking** frees the slot again.

## About this project

This site started as a course project for **ISBA 2438 (AI-Assisted Software
Development)** at Santa Clara University and is now my personal portfolio. It
was built with the **Viber coding agent** — the prompt-by-prompt history and
code critiques are in the [`prompts/`](./prompts/) folder.

## License

[MIT](./LICENSE) © 2026 Heliang Gao
