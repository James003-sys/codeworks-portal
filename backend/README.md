# Backend

NestJS API with Prisma/PostgreSQL. Follow the [root setup guide](../README.md) for environment configuration, schema setup and first-admin creation.

- `npm ci`: install the locked dependency versions.
- `npm run db:generate`: generate the Prisma client.
- `npm run db:push`: apply the development schema to the configured database; review changes and back up existing data first.
- `npm run dev`: development API on port 3001 with `.env` loaded.
- `npm run build`: compile the API.
- `npm run start:prod`: run the compiled API with `.env` loaded.
- `npm run admin:create`: create the first administrator only, from private environment values.
- `npm run test:integration`: isolated checks; requires `TEST_DATABASE_URL`.

No demo data or default credentials are seeded. Do not commit `.env`, database dumps or generated password exports. Account access is checked against the current database role, school and session version.
