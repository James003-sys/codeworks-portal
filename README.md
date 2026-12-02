# Codeworks portal

School coding education management with a React/TypeScript frontend and a NestJS/PostgreSQL backend.

## Repository layout

- `frontend/`: public website, unified login and role workspaces.
- `backend/`: authenticated APIs, Prisma schema and integration checks.
- `docs/`: setup, validation and current limitations.

The original repository kept the frontend at the root. Run frontend commands from `frontend/` now.

## Current features

- Platform admin, school admin, tutor and student workspaces with server-side permissions.
- School/tutor management and individual or CSV/XLSX student onboarding with preview and confirmation.
- Scheduling, actual lesson start/finish tracking, report revision and approval.
- Lesson access codes, per-student failed-attempt lockouts and tutor-selected lesson activities. Joining does not mark attendance.
- Immutable project attempts, responsible-tutor reviews, quizzes and student performance from saved records.
- Student coding drafts, notifications and account settings.
- Public website with an isolated coding example and a downloadable enquiry draft.

## Local setup

Use Node.js 22.12+ and PostgreSQL. Install dependencies with the committed lockfiles:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Edit the ignored `backend/.env` with your own PostgreSQL connection and a random JWT secret. Generate a secret locally with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep secrets private. `JWT_SECRET` is mandatory and must contain at least 32 characters. An independent `LESSON_CODE_SECRET` is optional; otherwise lesson-code encryption uses `JWT_SECRET`. Keep that key stable while lessons are running.

Create the PostgreSQL database referenced by `DATABASE_URL`, then:

```powershell
npm run db:generate
npm run db:push
npm run build
npm run start:prod
```

The API runs on port **3001** under `/api`. In a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`. The Vite development server proxies `/api` to the backend. `npm run build` creates the frontend production bundle; production hosting must route `/api` to the backend and support client-side routes.

## First platform administrator

There are no built-in credentials or demo accounts. On a new database, privately set `INITIAL_ADMIN_NAME`, `INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_PASSWORD` in `backend/.env`, then run:

```powershell
cd backend
npm run admin:create
```

Use a password of at least 10 characters and at most 72 UTF-8 bytes. The script refuses to run when a platform administrator already exists, hashes the password and requires a password change at first sign-in. Remove `INITIAL_ADMIN_PASSWORD` from `.env` afterward. Do not run the script to modify an existing installation.

## Database changes

The Prisma schema is the source of truth. This development project currently uses `db push`; it does not contain a versioned migration history. Back up an existing database and review the schema difference before applying it. Do not use reset or data-loss flags. Establish reviewed migrations before production deployment.

Session fields preserve old lesson history. Lessons created through the API require start and finish confirmation. Existing unreported upcoming lessons from an older installation can be reviewed for session tracking when upgrading; the ZIP installation's one-time data adjustment is not automatically applied to other databases.

## Verification

See [testing](docs/testing.md). Both applications must build independently. Integration checks require a separate disposable database, generate temporary accounts and clean up their fixtures. Never point them at a live database.

## Current limitations

- Parent workspace and Faculty Ratings remain unfinished.
- Public contact details are placeholders; enquiry drafts download locally and are not sent.
- Python and robotics are advertised programs; the browser sandbox executes HTML/CSS/JavaScript only.
- Password recovery is administrator-assisted; no email reset service is implemented.
- Reminders and live lesson views poll while the portal is open; there is no video classroom or background push service.
- A shared lesson code controls access but does not prove physical attendance. Tutors confirm attendance and administrators approve reports.
- Some retired prototype components remain in the source tree; operational routes are defined in `frontend/src/routes/index.tsx`.

Local environment files, database contents, generated clients, dependencies, build outputs and local PDF guides are not part of this repository.
