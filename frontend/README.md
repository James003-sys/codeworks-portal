# Frontend

React/TypeScript with Vite and Tailwind. Operational routes cover platform admin, school admin, tutor and student workspaces.

```powershell
npm ci
npm run dev
```

Development address: `http://127.0.0.1:5173`. `/api` is proxied to `http://localhost:3001` by `vite.config.ts`.

```powershell
npm run build
```

The output is `dist/`. Configure API routing and SPA fallback when deploying. Login uses the backend account's role; role selection does not grant permissions. Access tokens are scoped to the browser tab in session storage.

See the [root guide](../README.md) for backend/database setup and known limitations.
