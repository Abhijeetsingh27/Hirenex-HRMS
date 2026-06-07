# Hirenex HRMS

AI-powered Human Resource Management System — recruitment, workforce management, leave workflows, payroll, and Gemini-based AI screening and interviews.

## Tech Stack

| Layer | Stack |
|-------|--------|
| Frontend | React 19, Vite, Tailwind CSS, Zustand, Recharts |
| Backend | Node.js, Express 5, MongoDB (Mongoose) |
| Auth | JWT access token + httpOnly refresh cookie |
| AI | Google Gemini (primary), OpenAI (optional fallback) |
| Email | Nodemailer + Gmail SMTP (optional) |

## Project Structure

```
HRMS/
├── hrms-backend/     # REST API, models, AI, email
├── hrms-frontend/    # React SPA (landing, careers, dashboards)
└── README.md
```

## Quick Start

### 1. Backend

```bash
cd hrms-backend
npm install
cp .env.example .env   # set MONGO_URI, JWT secrets, GEMINI_API_KEY
npm run dev
```

API runs at `http://localhost:5000`

### 2. Frontend

```bash
cd hrms-frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`

### 3. Seed demo data

```bash
cd hrms-backend
npm run seed:demo
```

This creates roles, permissions, jobs, and four test accounts (password for all: `Hirenex@2024`).

### 4. Fix missing employee profiles (if needed)

Staff users (admin, manager, HR, employee) need a linked **Employee** record for leave and payroll. Profiles are auto-created on login/register, but you can backfill existing users:

```bash
cd hrms-backend
npm run sync:employees
```

---

## Roles & feature-based access

There are **four system roles**. Access comes from **features assigned to each role** on the Roles page. If a user has multiple roles, permissions are **merged** (highest level per feature wins).

| Role | Key | Default features |
|------|-----|------------------|
| **Management Admin** | `management_admin` | Users, Roles, Sessions, Settings, Reports |
| **Senior Manager** | `senior_manager` | Team view, Attendance, Performance, Leave approval (step 1) |
| **HR Recruiter** | `hr_recruiter` | Recruitment, AI Screening, Applicants, Leave finalize (step 2) |
| **Employee** | `employee` | Own leave, payslips, attendance, performance |

**Applicant** (`applicant`) is separate — careers portal only, not a staff role.

### Super Admin — test account only (NOT a role)

**Super Admin is not a fifth role.** It is the seeded **test account** used to try the whole application in one login:

| Field | Value |
|-------|--------|
| Email | `admin@hirenex.com` |
| Password | `Hirenex@2024` |
| What it has | All **four roles** assigned on one user |
| Purpose | QA / demo — test every module |
| In Roles page? | **No** — only the four roles appear there |

A user with **only** Management Admin sees **only** that role's features unless you change permissions on the Roles page.

### Who is an employee?

Every **staff** role gets an automatic **Employee** profile (for leave, payroll). **Applicant** is the only role that is not an employee.

---

## Users vs Employees — important difference

| Action | Page | What it creates | When to use |
|--------|------|-----------------|-------------|
| **Add User** | Users (admin only) | Login account + role. **Auto-creates Employee profile** for staff roles. | Platform accounts: admins, HR, managers |
| **Add Employee** | Employees | Full HR record **and** login account in one step | New hires joining the company |
| **Careers signup** | `/careers/login` | Applicant account only | Job seekers |

**Common mistake:** Creating a user and expecting leave to work without an employee link — this is now handled automatically for all staff roles. If you still see the error, run `npm run sync:employees` and sign out/in again.

---

## Demo accounts (5-tab walkthrough)

Password for **all** accounts: `Hirenex@2024`

| Tab | Role | Email | Login URL |
|-----|------|-------|-----------|
| 1 | Management Admin | `mgmt@hirenex.com` | `/login` |
| 2 | Senior Manager | `manager@hirenex.com` | `/login` |
| 3 | HR Recruiter | `hr@hirenex.com` | `/login` |
| 4 | Employee | `employee@hirenex.com` | `/login` |
| 5 | Applicant | `applicant@hirenex.com` | `/careers/login` |

**Bonus QA account:** `admin@hirenex.com` has all 4 staff roles on one login (not a fifth role).

After seeding, the homepage **Live Demo** section lists these same accounts. Run:

```bash
cd hrms-backend
npm run seed:demo
```

---

## Full demo script (show the whole application)

Open **5 browser tabs** as below. Keep all tabs visible side-by-side for the best demo.

### Before you start

1. Backend: `npm run dev` (port 5000)
2. Frontend: `npm run dev` (port 5173)
3. Run `npm run seed:demo` once
4. Set `GEMINI_API_KEY` in backend `.env` for AI screening/interview (optional but recommended)

| Tab | Account | Open this first |
|-----|---------|-----------------|
| 1 | `mgmt@hirenex.com` | Dashboard → Users, Roles, Sessions |
| 2 | `manager@hirenex.com` | Dashboard → Team Approvals |
| 3 | `hr@hirenex.com` | Dashboard → Recruitment |
| 4 | `employee@hirenex.com` | Dashboard → My Leave |
| 5 | `applicant@hirenex.com` | Applicant dashboard / Careers |

---

### Scenario A — Access control (Tab 1: Management Admin)

**Goal:** Show platform admin controls only.

1. Sign in as `mgmt@hirenex.com`
2. **Users** — list staff, add user, reset password, revoke session
3. **Roles** — open a role → show feature permissions (read/write/admin per module)
4. **Features** — read-only list of modules (explains what each role can access)
5. **Sessions** — active logins across accounts
6. **Reports** — export CSV (headcount, payroll, etc.)
7. Point out: this account does **not** see Recruitment or Employee self-service menus (single role only)

---

### Scenario B — Leave approval chain (Tabs 4 → 2 → 3)

**Goal:** Show real HR workflow across three roles.

| Step | Tab | Who | Action |
|------|-----|-----|--------|
| 1 | 4 | Employee | **My Leave** → Apply leave (dates, reason) → status **Pending** |
| 2 | 2 | Manager | **Team Approvals** → Approve → status **Manager Approved** |
| 3 | 3 | HR | **Leaves** → HR Approve → status **Approved** |
| 4 | 4 | Employee | Refresh **My Leave** → see **Approved** |

Narration: *"Employee applies → Manager step 1 → HR step 2 — enforced by role permissions."*

---

### Scenario C — Recruitment & AI (Tabs 5 → 3 → 5)

**Goal:** Careers portal → HR pipeline → applicant visibility.

| Step | Tab | Who | Action |
|------|-----|-----|--------|
| 1 | 5 | Applicant | Sign in → **My Applications** (seeded application for Senior Software Engineer) |
| 2 | 5 | Applicant | **Browse Jobs** → apply to another role (optional live apply) |
| 3 | 3 | HR | **Recruitment** → **Registered Applicants** tab → see `applicant@hirenex.com` |
| 4 | 3 | HR | **Candidates** → select applicant → **AI Screen** (or **AI Screen All**) |
| 5 | 3 | HR | **Release Results** → applicant can see score |
| 6 | 5 | Applicant | **Track Application** (`/application-status`) with application ref from seed console |
| 7 | 3 | HR | **AI Interview** → Start session → enter answers → Submit & Evaluate |

Narration: *"Public careers → AI ranks candidates → HR releases results → AI interview updates pipeline."*

---

### Scenario D — Manager workforce view (Tab 2)

**Goal:** Manager sees team, not HR admin tools.

1. **Dashboard** — team stats
2. **Attendance** — view team records
3. **Performance** — reviews (read)
4. **Team Approvals** — pending leave queue
5. Show sidebar: no Users, Roles, Recruitment, or Payroll admin

---

### Scenario E — Employee self-service (Tab 4)

**Goal:** Employee sees only own data.

1. **My Leave** — apply / history
2. **My Payslips** — payslip list
3. **My Attendance** — own check-ins
4. Show sidebar: no admin or HR modules

---

### Scenario F — Bonus full-app QA (optional)

Sign in as `admin@hirenex.com` in a 6th tab to show **all modules in one login** (testing only — Super Admin is not a DB role).

---

### Quick troubleshooting during demo

| Issue | Fix |
|-------|-----|
| Wrong menu items | Use the correct tab account; sign out and back in |
| No employee profile | `npm run sync:employees` then re-login |
| AI buttons disabled | Set `GEMINI_API_KEY`; screen candidates first |
| Applicant has no applications | Re-run `npm run seed:demo` |

---

## Features

### Workforce
- Employee directory (departments, designations, managers)
- Attendance check-in/out
- Leave management (multi-step approval)
- Payroll processing and payslips
- Performance reviews

### Recruitment
- Job postings and pipeline stages
- Public careers site (`/careers`) and apply with PDF resume
- AI resume screening (Gemini)
- Application tracking (`/application-status`)
- Email notifications on stage change (SMTP optional)

### AI Interview
- Route: **AI Interview** in sidebar (`/dashboard/admin/ai-interview`)
- Requires candidates in stage **AI Screened** or **Shortlisted**
- Flow: Start → generate questions → enter answers → Submit & Evaluate
- Updates candidate stage to **Interviewed** with AI score and recommendation

**AI Interview checklist:**
1. Sign in as `hr@hirenex.com` or `admin@hirenex.com`
2. Recruitment → screen candidates (AI Screen All / per candidate)
3. Open **AI Interview** → Start on a screened candidate
4. Ensure `GEMINI_API_KEY` is set in backend `.env` for best results

### Access control
- **Feature-based** permissions (read / write / admin per module)
- Edit role → feature mapping on **Roles** page (Features page is read-only reference)
- User management, password reset, session revoke
- Features list is read-only; edit permissions on **Roles** page
- After role changes, users must **sign out and sign in**

### Reports
- CSV exports: headcount, payroll, attendance, performance, attrition, recruitment

---

## Environment variables

### Backend (`hrms-backend/.env`)

```env
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
CLIENT_URL=http://localhost:5173

# AI (Gemini recommended)
GEMINI_API_KEY=your-key
GEMINI_MODEL=gemini-2.0-flash

# Email (optional — logs to console if unset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=google-app-password-16-chars
SMTP_FROM=Hirenex HR <your@gmail.com>
```

**Gmail SMTP:** Use a [Google App Password](https://myaccount.google.com/apppasswords), not your normal Gmail password.

---

## Design system

Professional **navy & white** theme (aligned with login page):

| Token | Hex | Usage |
|-------|-----|--------|
| Navy | `#1B263B` | Sidebar, header, primary buttons |
| Slate | `#415A77` | Secondary text, accents |
| Accent | `#778DA9` | Icons, borders |
| Light | `#E0E1DD` | Landing page backgrounds |
| White | `#FFFFFF` | Dashboard main content area |

Fonts: **Playfair Display** (headings), **Inter** (body)

---

## API overview

| Area | Base path |
|------|-----------|
| Auth | `/api/auth` |
| Users | `/api/users` |
| Employees | `/api/employees` |
| Leaves | `/api/leaves` |
| Recruitment | `/api/candidates`, `/api/jobs` |
| Interviews | `/api/interviews` |
| AI | `/api/ai` |
| Reports | `/api/reports` |

---

## NPM scripts

### Backend

| Script | Description |
|--------|-------------|
| `npm run dev` | Start API with nodemon |
| `npm run seed:demo` | Reset demo users + employee profiles |
| `npm run sync:employees` | Backfill Employee records for staff users |

### Frontend

| Script | Description |
|--------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build |

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| No employee profile linked | Run `npm run sync:employees`, sign out/in. Staff users auto-link on login. |
| AI Interview empty list | Screen candidates in Recruitment first. |
| AI Interview submit fails | Use HR or admin account with recruitment permission. Re-login after seed. |
| Gmail 535 BadCredentials | Use Google App Password in `SMTP_PASS`. |
| Permission denied after role edit | Sign out and sign back in. |
| Duplicate employee ID | Run latest code; ID generator checks User + Employee collections. |

---

## License

Internal / educational project — Hirenex Technologies.
