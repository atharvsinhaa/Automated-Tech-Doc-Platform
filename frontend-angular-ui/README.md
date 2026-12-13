# Frontend (Angular 21)

Dashboard for the Automated Technical Documentation Platform: submit a repository (zip upload, GitHub URL or pasted code), follow job progress, download the generated HLD / LLD / commented code, and browse the audit log.

```bash
npm ci
npm start                              # dev server on http://localhost:4200, API at http://localhost:8000
npx ng test --watch=false              # unit tests (Vitest)
npx ng build --configuration production
```

- `src/environments/environment.ts` sets the API URL for development.
- In Docker the app is served by nginx (`nginx.conf`), which proxies `/api/` to the backend, so the production build uses relative URLs.
