# Testing

## Build checks

Run `npm ci` and `npm run build` in both `backend/` and `frontend/`. Run `npm run test:render` in `frontend/` for the portable component/preview suites.

## Backend integration checks

The committed suites cover onboarding/imports, school isolation, project attempts and reviews, quizzes, notifications, account/history safeguards, dashboards, lesson sessions and lesson access codes.

1. Create a separate disposable PostgreSQL database.
2. Apply `backend/prisma/schema.prisma` to that database. Set `DATABASE_URL` temporarily to the disposable connection for `npm run db:push`; do not change the live database.
3. Build the backend.
4. Set `TEST_DATABASE_URL` to the disposable connection and run `npm run test:integration` from `backend/`.

The runner refuses to start without `TEST_DATABASE_URL`, checks that port 3002 is free, starts its own API with an ephemeral JWT key and runs suites sequentially. Temporary fixtures are removed, and baseline account records are compared after each suite. Failed tests can leave fixtures if the database becomes unavailable: discard only the dedicated test database after investigating.

Test accounts and passwords are generated at runtime. No production account credentials are included.

## Manual UI checks

- Sign in with each real role and confirm the correct workspace opens; check unauthorized routes are rejected.
- Open Students with both no records and saved records. Add/edit/import through the permitted role and confirm modal behaviour.
- Verify compact tables, filters, action menus and narrow-screen navigation.
- Create a future lesson as platform admin. At its start time, start it as the assigned tutor and confirm actual start time and status.
- Show the lesson code. Join from an enrolled student account; wrong school/grade must be rejected. Five wrong codes must lock that student temporarily.
- Regenerate the code: an unjoined student must use the new code; existing joined students remain connected.
- Select class projects/published quizzes and confirm joined students see only the chosen lesson activities. General assignments remain available through their normal pages.
- Finish after scheduled end: new joins and lesson access close; joined history remains. Submit the report and verify attendance remains hidden until approval.
- Request a revision and resubmit; confirm recorded session times remain intact.
- Test website section navigation, reduced-motion behaviour, coding preview and enquiry draft download. Contact details are still placeholders.

## Validation recorded before this commit

The original local project passed 586 backend/API checks and 17 component render cases during lesson-code implementation. Browser visual verification was not automated. Fresh-checkout validation is recorded in `docs/review.md`.
