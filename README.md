# Weekly Report Generator & Team Dashboard

A full-stack app for submitting structured weekly work reports (Team Member role)
and reviewing them across the team through a manager dashboard (Manager role).

**Stack:** Next.js (frontend) · Node.js / Express (backend) · MongoDB (database)

---

## 1. Prerequisites

- Node.js 18+ and npm
- MongoDB running locally, or a free MongoDB Atlas cluster
- Git

## 2. Installing dependencies

```bash
# from the project root
cd backend && npm install
cd ../frontend && npm install
```

## 3. Running the database

**Option A — local MongoDB**

```bash
mongod --dbpath /path/to/your/data/folder
```

MongoDB will listen on `mongodb://127.0.0.1:27017` by default, which matches
the default `.env` value below.

**Option B — MongoDB Atlas (no local install)**

1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Get your connection string (looks like `mongodb+srv://user:pass@cluster.mongodb.net/weekly_reports`)
3. Use that string as `MONGO_URI` in `backend/.env`

## 4. Running the backend

```bash
cd backend
cp .env.example .env
# edit .env if your Mongo URI / JWT secret should differ from the defaults
npm run seed   # optional: creates demo manager + member accounts and sample reports
npm run dev    # starts the API on http://localhost:5000
```

Demo accounts created by `npm run seed`:

| Role    | Email            | Password    |
|---------|-------------------|-------------|
| Manager | manager@demo.com  | password123 |
| Member  | alice@demo.com    | password123 |
| Member  | ben@demo.com      | password123 |

## 5. Running the frontend

```bash
cd frontend
cp .env.local.example .env.local
# edit .env.local if your backend isn't on http://localhost:5000
npm run dev    # starts the app on http://localhost:3000
```

Open http://localhost:3000, log in with one of the seed accounts above (or
register a new account — you can choose "Team Member" or "Manager / Admin"
at signup), and you're in.

## 6. Project structure

```
backend/
  src/
    config/       # database connection
    controllers/  # request handlers (auth, reports, projects, dashboard)
    middleware/   # JWT auth + role-based access guards
    models/       # Mongoose schemas: User, Project, Report
    routes/       # Express route definitions
    seed.js       # demo data seeder
    server.js     # app entry point
frontend/
  components/     # Navbar, ReportForm, charts, activity feed, route guard
  context/         # AuthContext (login/register/logout, current user)
  lib/             # API client, date helpers
  pages/
    login.js, register.js
    reports/       # personal weekly report page (Team Member)
    dashboard/     # team dashboard (Manager)
    projects/      # project/category management (Manager)
```

## 7. How roles work

- Every account has a `role` of `member` or `manager`, chosen at registration.
- The backend enforces role checks on every sensitive endpoint (see
  `middleware/auth.js` → `requireRole`), not just the frontend — so even a
  member who guesses a manager API URL is blocked with a 403.
- The frontend additionally hides manager-only nav links and redirects
  members away from `/dashboard` and `/projects`.

## 8. Notes on submission status ("submitted / pending / late")

A team member's status for a given week is computed on the backend
(`reportController.js` → `computeMemberStatus`):
- **Submitted** — at least one report for that week has `status: "submitted"`.
- **Pending** — no submission yet, and the grace period (2 days after
  the week ends) hasn't passed.
- **Late** — no submission, and the grace period has passed (or the
  existing submission came in after the grace period).

## 9. AI Chat Assistant

Not implemented in this submission (optional/bonus per the assignment).
The codebase is structured so it could be added as a new
`backend/src/routes/chatRoutes.js` calling an LLM provider, plus a chat
widget component on the dashboard — see the presentation notes for the
proposed approach.
