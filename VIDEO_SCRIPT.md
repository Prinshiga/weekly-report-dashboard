# Video Demo Script (aim for 4–6 minutes)

Record your screen with narration. Suggested tool: OBS Studio, Loom, or QuickTime
screen recording, then upload the file to Google Drive and set sharing to
"Anyone with the link can view."

## 1. Intro (20s)
"Hi, I'm [name]. This is my submission for the Weekly Report Generator & Team
Dashboard assignment — built with Next.js, Express, and MongoDB."

## 2. Quick architecture recap (30s)
Show the README or presentation slide 3. "Frontend talks to a REST API,
which is protected with JWT auth and role-based access control, backed by
MongoDB."

## 3. Team Member walkthrough (90s)
- Log in as `alice@demo.com`
- Show `/reports`: create a new weekly report, fill each field, save as draft,
  then submit it
- Show the report history table with status badges
- Edit an existing report

## 4. Manager walkthrough (2 min)
- Log out, log in as `manager@demo.com`
- Show `/dashboard`:
  - Summary cards (reports submitted, compliance rate, open blockers)
  - Trend chart, submission-status chart, workload pie chart
  - Recent activity feed
  - Team member status table
  - Filter the reports table by member / project / date range
- Show `/projects`: create, edit, delete a project

## 5. Role enforcement (20s)
Briefly show that visiting `/dashboard` as a Team Member redirects away —
proving RBAC isn't just hidden nav links.

## 6. Closing (15s)
"That covers the core requirements. Future work includes the AI chat
assistant described in the presentation. Thanks for watching."

---

**Tips:**
- Do a silent dry run first so you know the click path.
- Keep each screen visible for at least 2–3 seconds before narrating over it.
- If something breaks live, cut and re-record that segment — don't apologize
  on camera, just redo the take.
