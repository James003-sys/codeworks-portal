# Review of this development checkpoint

## Source and history

- Based on `origin/main` at `65d3bc7` from `James003-sys/codeworks-portal`.
- Branch: `feature/connected-school-portals`.
- The original frontend at the repository root now lives in `frontend/`; the connected backend is added under `backend/`.
- The running extracted ZIP project was not overwritten. This Git-connected checkout is a separate review copy.

## Checks completed

- Fresh `npm ci` succeeded for both applications using their lockfiles.
- Frontend and backend production builds passed.
- The Prisma schema was applied successfully to a newly created disposable database.
- All 586 backend/API checks passed from the portable integration runner. The disposable database was removed afterward; the live database was not used for fixtures.
- Frontend render/preview suites passed: student directories, lesson workspace states, student code-entry/closed states, login links/notices, navigation anchors and the executable public coding example.
- First-admin setup was checked on its own disposable database: password hashing, forced password change and refusal to overwrite an existing admin all passed.
- Missing/short/placeholder JWT secrets are rejected.
- Git whitespace checks passed after normalization.
- Source scan found no configured live database URL, JWT/lesson encryption key, private-key block, GitHub token or AWS access key in the proposed files.
- `.env`, dependencies, generated clients, build outputs, logs, database exports and local PDF guides are excluded.

## Setup improvements made during review

- Removed the predictable JWT signing-secret fallback; startup now requires a configured secret.
- Replaced outdated demo-account and database-password documentation with private configuration instructions.
- Added a local first-admin setup command that refuses to overwrite an existing administrator.
- Added portable integration/render commands instead of committing machine-specific test paths.

## Dependency audit findings

`npm audit --omit=dev` currently reports **10 high and 2 moderate** findings across the two projects, with no critical findings. These are audit results, not a claim that each advisory is exploitable through this application's routes.

- Frontend: React Router / React Router DOM (2 high). The advisory titles concern SSR route-manifest expansion and a vendored deserializer. This application uses a client-rendered SPA, but the audit is not clear.
- Backend: Nest/Express/Multer, Prisma/config/deepmerge-ts/effect dependency chains (8 high), and ExcelJS/uuid (2 moderate).
- The audit reports no compatible automatic fix for several findings. Dependency remediation needs a separate reviewed update; no `npm audit fix --force` or major dependency upgrade was performed here.

Primary advisory references reported by npm:

- https://github.com/advisories/GHSA-2rq8-3rm6-2w8f
- https://github.com/advisories/GHSA-qhgm-jj2j-75wj
- https://github.com/advisories/GHSA-ggr8-5vv4-36mx
- https://github.com/advisories/GHSA-7589-6fvf-x4pw
- https://github.com/advisories/GHSA-q7qp-rjg7-q26m
- https://github.com/advisories/GHSA-w5hq-g745-h8pq

## Remaining limits

Browser visual verification was not automated. The root README lists unfinished product features and deployment requirements, including the lack of versioned database migrations. This commit is a development checkpoint; no production deployment or GitHub push is implied by its validation results.
