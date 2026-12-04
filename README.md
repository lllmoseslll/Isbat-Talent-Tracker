# Isbat Talent Tracker

A career guidance web app for students. A student takes assessments, gets AI-ranked career matches, and a human counselor reviews the choices before a career plan is produced. Counselors and admins have their own dashboards.

**Demo:** no hosted version. Run it locally ([Running the app](#running-the-app)) and sign in with a seeded login from [Demo accounts](#demo-accounts).

Designed and built by [Moses Peter](https://mosespeter.com).

## Key features

- **Student workflow:** register, onboarding wizard, three assessments (interest, aptitude, personality), AI career recommendations, select 1 to 3 careers, counselor review, generated career plan.
- **AI recommendations:** Google Gemini scores each career on a 5-part, 100-point rubric and returns match reasons, skill gaps, courses and a learning path. Without a `GEMINI_API_KEY` it falls back to a rule-based version of the same rubric. See [How AI is implemented](#how-ai-is-implemented).
- **Counselor review queue:** approve, modify or expand a student's choices with written feedback. Students can rate their counselor.
- **Admin dashboard:** platform KPIs and charts, user management (create, edit, reset password, suspend, delete), student-to-counselor assignment.
- **Counselor advice posts** that students can read and rate; light and dark themes.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, React Query, Zustand, Recharts |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL with Prisma ORM |
| AI | Google Gemini 1.5 Flash (`@google/generative-ai`) |
| Auth | JWT (access and refresh tokens), bcrypt |
| Email | Nodemailer (SMTP) |
| Deployment (as documented) | Frontend on Vercel, backend on Render or Railway, database on Supabase or Railway |

## Tests

No automated tests or CI are set up in this repo. The backend has `npm run lint` (ESLint) and the frontend has `npm run lint` (`next lint`).

## Contents

1. [Prerequisites](#prerequisites)
2. [Clone and install](#clone--install)
3. [Environment variables](#environment-variables)
4. [Database setup](#database-setup)
5. [Running the app](#running-the-app)
6. [Demo accounts](#demo-accounts)
7. [User journeys](#user-journeys)
8. [How AI is implemented](#how-ai-is-implemented)
9. [Project structure](#project-structure)

---

## Prerequisites

Make sure the following are installed before you begin:

- **Node.js** v18+ — [nodejs.org](https://nodejs.org)
- **PostgreSQL** v14+ — [postgresql.org](https://www.postgresql.org) (or use a cloud provider like [Supabase](https://supabase.com) or [Railway](https://railway.app))
- **npm** v9+ (comes with Node.js)
- A **Google Gemini API key** (free tier available) — [aistudio.google.com](https://aistudio.google.com)
- An **SMTP email account** (e.g. Gmail app password) — optional for local development

---

## Clone & Install

```bash
# 1. Clone the repository
git clone https://github.com/lllmoseslll/Isbat-Talent-Tracker.git
cd Isbat-Talent-Tracker

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

---

## Environment Variables

### Backend (`backend/.env`)

Copy the example file and fill in your values:

```bash
cd backend
cp .env.example .env
```

```env
# Server
NODE_ENV=development
PORT=5000

# PostgreSQL — replace with your connection string
DATABASE_URL=postgresql://postgres:password@localhost:5432/talentDB?schema=public

# JWT — use any strong random strings (min 32 chars)
JWT_ACCESS_SECRET=your_access_token_secret_min_32_chars_here
JWT_REFRESH_SECRET=your_refresh_token_secret_min_32_chars_here
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Google Gemini AI — get free key at https://aistudio.google.com
GEMINI_API_KEY=AIza...

# Email (optional for local dev — AI welcome emails still send)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
EMAIL_FROM=noreply@isbattalenttracker.com

# Frontend URL (CORS)
CLIENT_URL=http://localhost:3000
```

> **Note:** If `GEMINI_API_KEY` is not set, the system falls back to a rule-based scoring algorithm. All other features work normally.

### Frontend (`frontend/.env.local`)

Copy the example file (it contains the line below):

```bash
cd frontend
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

---

## Database Setup

```bash
cd backend

# 1. Run the single consolidated migration (creates all tables)
npx prisma migrate deploy

# 2. Generate the Prisma client
npx prisma generate

# 3. Seed the database with demo data
npm run db:seed
```

The seed creates **29 users** (2 admins, 6 counselors, 21 students), 8 career paths, 3 assessments, 17 advice posts, 15 counselor reviews, 15 career plans, and 69 advice ratings — everything needed to explore the platform immediately.

To reset and re-seed at any time:

```bash
npm run db:seed   # deletes all data and re-seeds from scratch
```

To open the Prisma visual database browser:

```bash
npm run db:studio
```

---

## Running the App

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# API running at http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# App running at http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Demo Accounts

All seeded accounts use predictable passwords for easy testing. Use the quick-login buttons on the sign-in screen or enter credentials manually.

### Admins

| Name | Email | Password |
|---|---|---|
| System Admin | `admin@talenttracker.com` | `Admin@1234` |
| Dr. Moses Ibrahim | `dr.ibrahim@isbat.ac.ug` | `Admin@1234` |

### Counselors

| Name | Email | Password |
|---|---|---|
| Sarah Okonkwo *(demo)* | `counselor@talenttracker.com` | `Counsel@1234` |
| James Mwangi | `james.mwangi@isbat.ac.ug` | `Counsel@1234` |
| Dr. Amina Sow | `amina.sow@isbat.ac.ug` | `Counsel@1234` |
| Richard Boateng | `richard.boateng@isbat.ac.ug` | `Counsel@1234` |
| Dr. Priya Patel | `priya.patel@isbat.ac.ug` | `Counsel@1234` |
| Florence Nakamura | `florence.nakamura@isbat.ac.ug` | `Counsel@1234` |

### Students

| Name | Email | Password | Status |
|---|---|---|---|
| Demo Student *(demo)* | `student@talenttracker.com` | `Student@1234` | Onboarded |
| Amara Diallo | `amara.diallo@isbat.ac.ug` | `Student@1234` | Review approved ⭐5 |
| Kwame Asante | `kwame.asante@isbat.ac.ug` | `Student@1234` | Review approved ⭐4 |
| Fatima Al-Hassan | `fatima.alhassan@isbat.ac.ug` | `Student@1234` | Review modified ⭐4 |
| Chidera Okonkwo | `chidera.okonkwo@isbat.ac.ug` | `Student@1234` | Pending review |
| Aisha Mensah | `aisha.mensah@isbat.ac.ug` | `Student@1234` | Review approved ⭐5 |
| Taiwo Adeyemi | `taiwo.adeyemi@isbat.ac.ug` | `Student@1234` | Review approved ⭐3 |
| Zainab Kamara | `zainab.kamara@isbat.ac.ug` | `Student@1234` | Review expanded ⭐4 |
| Kofi Boateng | `kofi.boateng@isbat.ac.ug` | `Student@1234` | Pending review |
| Blessing Nwosu | `blessing.nwosu@isbat.ac.ug` | `Student@1234` | Review approved ⭐5 |
| Ibrahim Traoré | `ibrahim.traore@isbat.ac.ug` | `Student@1234` | Review approved ⭐5 |
| Adaeze Obi | `adaeze.obi@isbat.ac.ug` | `Student@1234` | Review modified ⭐3 |
| Oluwaseun Bello | `oluwaseun.bello@isbat.ac.ug` | `Student@1234` | Pending review |
| Miriam Nkosi | `miriam.nkosi@isbat.ac.ug` | `Student@1234` | Review modified ⭐3 |
| Abdullahi Yusuf | `abdullahi.yusuf@isbat.ac.ug` | `Student@1234` | Review approved ⭐4 |
| Grace Mensah | `grace.mensah@isbat.ac.ug` | `Student@1234` | Review modified ⭐2 |
| Emmanuel Osei | `emmanuel.osei@isbat.ac.ug` | `Student@1234` | Pending review |
| Nadia Mahmoud | `nadia.mahmoud@isbat.ac.ug` | `Student@1234` | Review approved ⭐5 |
| Samuel Addo | `samuel.addo@isbat.ac.ug` | `Student@1234` | Review approved ⭐5 |
| Precious Igwe | `precious.igwe@isbat.ac.ug` | `Student@1234` | Review expanded ⭐5 |
| Hamza Diallo | `hamza.diallo@isbat.ac.ug` | `Student@1234` | Pending review |

---

## User Journeys

The platform has three distinct roles. Each follows a different path through the system.

---

### Student Journey

A student's path through the platform is a structured **7-step workflow** from registration to receiving a personalised career plan.

```
Register → Onboard → Take Assessments → Get AI Recommendations
    → Select Careers → Counselor Review → Receive Career Plan
```

#### Step 1 — Register & Onboard
The student creates an account and completes the onboarding wizard:
- Personal details (name, date of birth, nationality)
- Academic information (institution, grade level, GPA)
- Interests, career goals, and preferred career fields
- Existing skills and certifications
- A short personal bio

Once submitted, a personalised AI welcome email is sent via Gemini.

#### Step 2 — Take Assessments
Three assessments are available in the platform:

| Assessment | Purpose | Duration |
|---|---|---|
| **Interest Inventory** | Identifies which domains (technology, creative, social, etc.) the student enjoys most | ~8 min |
| **Aptitude Test** | Measures logical, numerical, and verbal reasoning ability | ~15 min |
| **Personality & Skills Profile** | Maps work-style traits (analytical, leadership, creative, etc.) | ~10 min |

Each assessment produces a category score breakdown (e.g. `Technology: 88%`, `Analytical: 81%`) which feeds directly into the AI engine.

#### Step 3 — AI Career Analysis
After assessments, the student requests career recommendations. The Gemini AI engine:
- Reads all three assessment category scores
- Reads the student's profile (interests, goals, skills, bio)
- Scores every career in the database against a 5-dimension rubric (see [AI section](#how-ai-is-implemented))
- Returns up to 8 ranked career matches with compatibility scores, match reasons, skill gaps, and learning paths

The student can view their recommendation history and regenerate recommendations as their profile evolves.

#### Step 4 — Browse & Select Careers
The student reviews their ranked career matches. For each match they can see:
- A compatibility score (0–100) with cited reasons referencing their actual assessment percentages
- Identified skill gaps and suggested courses to close them
- A concrete 3-step learning path
- Estimated time to reach the career
- Salary range and job outlook from the Career Explorer

The student selects 1–3 careers they want to pursue and submits a note to their assigned counselor.

#### Step 5 — Counselor Review
The selection is placed in the assigned counselor's review queue. The counselor reviews the student's full profile alongside the selected careers.

#### Step 6 — Receive Expert Feedback
The counselor responds with one of three outcomes:
- **Approved** — endorses the selection with personalised written feedback
- **Modified** — adjusts the career choices with an explanation and revised list
- **Expanded** — adds additional related careers the student may not have considered, with expert reasoning

After receiving the review, the student can rate their counselor (1–5 stars) and leave optional feedback.

#### Step 7 — Career Plan
Once the counselor completes the review, the system automatically generates a structured career plan containing:
- Target careers (primary and secondary)
- Short-term goals (0–12 months)
- Long-term goals (1–5 years)
- Step-by-step action items with timeframes
- Curated resources and certifications
- Overall timeline to first professional role

The student can also read career advice posts published by their counselor and other counselors, and rate them.

**Dashboard pages available to students:**
- `/dashboard` — Journey progress tracker + quick links
- `/dashboard/profile` — My Journey (profile editor)
- `/dashboard/assessments` — Assessment library and results
- `/dashboard/recommendations` — Path Finder (AI matches + history)
- `/dashboard/career-plan` — Career plan + counselor feedback
- `/dashboard/careers` — Career Explorer
- `/dashboard/advice` — Counselor advice posts

---

### Counselor Journey

A counselor's role is to validate and enrich the AI's career suggestions with real-world professional knowledge.

#### What a Counselor Sees on Login
- A **Review Queue** split into two tabs: **Pending** (awaiting review) and **Reviewed** (completed)
- Live stats: how many students are pending and how many have been reviewed
- A **Career Advice** tab where they can publish, edit, and delete advice posts for students

#### Reviewing a Student
When a counselor opens a pending submission they see a **three-column review interface**:
1. **Left column** — The student's full profile: bio, interests, skills, certifications, academic records, assessment scores
2. **Centre column** — The student's selected careers with compatibility scores and the AI's match reasoning
3. **Right column** — The review form: feedback text, review outcome (Approve / Modify / Expand), optional modified career list, optional expanded advice

The counselor writes personalised feedback and submits. The platform automatically:
- Marks the review as complete
- Assigns the student to that counselor (if not already assigned)
- Generates a structured career plan from the counselor's feedback
- Notifies the student

#### Publishing Advice Posts
Counselors can write general advice posts visible to all students on the platform. Posts are categorised (tech, healthcare, business, creative, education, engineering, general, career) and include optional contact details. Students can rate posts with 1–5 stars.

**Dashboard pages available to counselors:**
- `/dashboard` — Overview (pending count, reviewed count, quick links)
- `/dashboard/counselor` — Review Queue (full list) + Career Advice tab
- `/dashboard/careers` — Career Explorer
- `/dashboard/advice` — Published advice posts (read view)

---

### Admin Journey

Admins have platform-wide visibility and management capabilities.

#### Platform Dashboard
The admin dashboard shows a live overview of the entire platform:
- **6 KPI cards** — Total students, onboarded students, counselors, reviews, active plans, pending reviews
- **Student Pipeline** — Progress bar chart showing onboarding rate, plan rate, and review completion rate
- **Student Funnel** — Radial chart mapping student volume at each stage of the 7-step workflow
- **Key Numbers** — Average counselor rating, pending reviews, total career selections
- **Counselor Activity** — Grouped bar chart showing reviews given and students assigned per counselor
- **Counselor Performance** — Bar chart comparing average rating (×20), advice posts, and reviews per counselor
- **Student Pulse** — Horizontal bar chart of the most popular career paths students are choosing
- **Counselor Network** — Horizontal bar chart of the most frequently endorsed career paths by counselors
- **Recent Students** — Compact scrollable table of latest registrations

#### User Management
At `/dashboard/admin/users`, admins can:
- View all users with role and status filters
- Create new user accounts (student, counselor, or admin)
- Edit user details
- Reset passwords
- Suspend or reactivate accounts
- Delete accounts

#### Student Directory
At `/dashboard/students`, admins see all students on the platform with their counselor assignment and can reassign students between counselors.

**Dashboard pages available to admins:**
- `/dashboard/admin` — Platform Pulse (analytics dashboard)
- `/dashboard/admin/users` — User management
- `/dashboard/students` — Platform Activity (all students)
- `/dashboard/careers` — Career Explorer
- `/dashboard/advice` — Counselor advice posts
- `/dashboard/counselor` — Review queue (admin can review as well)

---

## How AI is Implemented

The AI system in Isbat Talent Tracker uses **Google Gemini 1.5 Flash** for three distinct tasks.

### 1. Career Recommendation Engine

**File:** `backend/src/services/ai.service.ts` → `generateAIRecommendations()`

This is the core of the platform. When a student requests career recommendations, the system:

**Input preparation:**
1. Loads the student's full profile (interests, goals, skills, bio, academic records)
2. Loads all three completed assessment results with category percentage scores
3. Loads every active career in the database with required skills, personality traits, aptitude areas, and tags

**AI scoring:**
The Gemini model receives a structured prompt that instructs it to score every career against a **5-dimension rubric** totalling 100 points:

| Dimension | Max Points | Method |
|---|---|---|
| Career Aspiration Alignment | 20 pts | Direct match between stated goals/fields and career title/industry |
| Interest Inventory Alignment | 25 pts | `(matching interest category % / 100) × 25` |
| Aptitude Test Alignment | 25 pts | `(average matching aptitude % / 100) × 25` |
| Personality Fit | 20 pts | `(average matching personality % / 100) × 20` |
| Skills Match | 10 pts | `(matched skills / total required skills) × 10` |

The model returns a JSON response with:
- All careers ranked by `compatibilityScore`
- `matchReasons` citing specific percentages from the student's data (e.g. *"Your Technology interest score of 88% and stated goal 'Become a Software Engineer' give this a high aspiration + interest alignment"*)
- `skillGaps` — skills the student needs to develop
- `suggestedCourses` — specific certifications or courses
- `learningPath` — 3 concrete steps
- `overallInsights` — 2–3 narrative insights about the student's profile
- `strengthAreas` and `developmentAreas`

**Guardrails:**
- Temperature is set to `0.2` to keep scores consistent and data-grounded
- The prompt enforces a **spread rule** — all careers near 50–60 is invalid; the model must produce meaningful differentiation
- Sequential array indices (not database IDs) are used in the prompt to avoid Gemini fabricating non-existent career IDs
- If Gemini returns an empty response, malformed JSON, or fails entirely, the system **falls back to a rule-based scoring algorithm** that implements the same 5-dimension rubric in JavaScript — no crash, no blank page

**Output:** Saved to the `Recommendation` table with a `profileSnapshot` (frozen copy of the student's state at generation time) and `careerMatches` JSON array. Version history is preserved so students can compare multiple recommendation runs.

---

### 2. Assessment Result Interpretation

**File:** `backend/src/services/ai.service.ts` → `generateAssessmentInterpretation()`

After each assessment is submitted, Gemini writes **3 personalised insights** referencing the student's actual scores:

```
"Your Analytical score of 94% places you in the top percentile for logical problem-solving,
suggesting careers that involve data, systems, or research will be highly rewarding for you."
```

These appear on the recommendations page alongside each category score.

---

### 3. Personalised Welcome Email

**File:** `backend/src/services/ai.service.ts` → `generateWelcomeMessage()`

When any user registers, Gemini writes a short, **role-specific welcome message** (2–3 sentences) that:
- Addresses the user by first name
- Is specific to their role (student / counselor / admin)
- Avoids corporate clichés (the prompt explicitly bans phrases like "exciting journey", "unlock your potential", "embark on")
- Uses temperature `0.9` for natural variation between signups

This message is sent via email (Nodemailer/SMTP) immediately after account creation.

---

### Fallback Behaviour (No API Key)

If `GEMINI_API_KEY` is not configured:
- Career recommendations use the rule-based scoring fallback (same 5-dimension algorithm, pure JavaScript)
- Assessment interpretations use a simple template: `"You show strong {category} tendencies ({percentage}%)"`
- Welcome emails use static role-specific fallback strings

The platform is fully functional without a Gemini key — AI simply produces less conversational output.

---

## Project Structure

```
Isbat-Talent-Tracker/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma         # Database schema (all models)
│   │   ├── seed.ts               # Full demo data seed (run with npm run db:seed)
│   │   └── migrations/
│   │       └── 20260530000000_init/
│   │           └── migration.sql # Single consolidated migration
│   └── src/
│       ├── config/               # Database, env validation
│       ├── controllers/          # Request handlers (auth, student, career, workflow, admin)
│       ├── middleware/           # Auth, error handling, validation
│       ├── routes/               # Express route definitions
│       ├── services/
│       │   ├── ai.service.ts     # Gemini AI integration + fallback engine
│       │   ├── recommendation.service.ts   # Orchestrates AI + DB persistence
│       │   └── email.service.ts  # Nodemailer welcome emails
│       ├── utils/                # JWT, logger, ApiError
│       └── server.ts             # Express app entry point
│
└── frontend/
    └── src/
        ├── app/
        │   ├── page.tsx           # Landing page (full-screen hero)
        │   ├── auth/              # Login, register, forgot-password
        │   ├── dashboard/         # All dashboard pages by role
        │   └── onboarding/        # Student onboarding wizard
        ├── components/
        │   ├── layout/Sidebar.tsx # Role-based navigation sidebar
        │   └── ui/ThemeToggle.tsx # Dark / light mode toggle
        ├── hooks/                 # useAuth, useStudentProfile, useToast
        ├── lib/
        │   ├── axios.ts           # API client with JWT auto-attach + refresh
        │   └── icons.ts           # Central icon registry (react-icons/ri)
        ├── stores/                # Zustand: auth, toast, ui state
        └── types/index.ts         # Shared TypeScript interfaces
```

---

## Colour System

The design uses two distinct palettes that switch via the theme toggle in the navbar and sidebar.

| Mode | Background | Primary | Accent |
|---|---|---|---|
| **Light** (Sage Ivory) | `#F8F7F3` warm ivory | `#158E65` rich emerald | `#EF8C12` warm amber |
| **Dark** (Midnight Gold) | `#090D1A` midnight navy | `#F5AA22` bright gold | `#29C28B` bright emerald |

---

*Built with Next.js 14, Express, PostgreSQL, Prisma, and Google Gemini AI.*
