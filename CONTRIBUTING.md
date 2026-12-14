# Contributing

This repository is the team's working copy of the Automated Technical Documentation Platform for our final-year capstone project.

## First-time setup

```bash
git clone https://github.com/atharvsinhaa/Automated-Tech-Doc-Platform.git
cd Automated-Tech-Doc-Platform

# Backend
cd ai-doc-system
python3 -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
pytest                                               # should pass before you change anything

# Frontend (new terminal)
cd frontend-angular-ui
npm ci
npm start
```

Or run everything with `docker compose up --build` (see the README).

## Workflow

1. Pull the latest `main`: `git checkout main && git pull`
2. Create a branch per task: `git checkout -b feature/<short-name>` (or `fix/...`, `docs/...`)
3. Make small, focused commits with clear messages, e.g. `Add Go endpoint detection`
4. Run the checks locally:
   - `cd ai-doc-system && pytest`
   - `cd frontend-angular-ui && npx ng test --watch=false && npx ng build`
5. Push your branch and open a Pull Request into `main`. Ask at least one teammate to review it.
6. Merge only when the CI checks on the Pull Request are green.

## Rules

- Never commit secrets: `.env` is git-ignored, so put new settings in `.env.example` with a safe default.
- Don't commit generated files (`outputs/`, `node_modules/`, `dist/`, `.angular/`).
- Add or update a test in `ai-doc-system/tests/` when you change pipeline behaviour.
- Keep the README up to date when you add a feature, setting or endpoint.
