# Contributing to Spotted

This is how we work in one repository without breaking each other's work.

## Who owns what

Work only in your own folders. Ask the owner before changing someone else's file, and agree on shared files (`ExplorePage.tsx`, `types/venue.ts`, `api-contract.md`).

| Folder or file | Owner |
|---|---|
| `frontend/`, root `README.md`, `.gitignore`, `CONTRIBUTING.md`, `.github/` | Shahd |
| `design/`, accessibility, mobile and screen polish listed in `H-1`–`H-6` | Shams |
| `backend/`, `docs/er-diagram.md` | Nada |
| `docs/requirements.md`, `docs/tech-decisions.md`, `docs/test-plan-final.md`, `docs/user-test-*.md` | Mai |
| `data/` | Mai collects and checks; Nada imports |
| `docs/api-contract.md` | Shahd and Nada agree before changing any field or shape |

If you need something changed in someone else's folder, message the owner or open a pull request to them.

## Branches

- `main` is stable. **Never commit directly to `main`.**
- Pull `main` every morning.
- Create one branch per task from `main`, named `feature/<task-id>-<short-name>`, for example `feature/s2-explore-filters`, `feature/n1-deploy-backend`, `feature/h1-accessibility`, `feature/m1-real-data`.

## Pull requests

1. Push your branch and open a pull request into `main` (fill in the pull request template).
2. Wait for the automatic GitHub Actions check (`.github/workflows/ci.yml`) to pass.
3. Ask **one teammate** from another area to review it.
4. Merge using **squash**.

## Commit messages

Use `type: short description`, where type is one of:

`feat`, `fix`, `docs`, `design`, `chore`, `test`

Examples: `feat: add place profile page`, `docs: add API contract`.

## Never commit

- `node_modules`
- `.env` files (only `.env.example` is committed)
- real secrets or passwords
- the production database

## Before you push

- **Frontend:** from `frontend/`, run `npm run lint` and `npm run build`. Both must finish without errors.
- **Backend:** run the backend tests (Nada will document the command in `backend/README.md`).

## Wireframes

Figma is fine. Export each screen as **SVG or PNG** into `design/wireframes/` using the file names from the Milestone 1 brief (`01-explore`, `02-filter-panel`, ...), and put the Figma link in `design/README.md`.

## Changing the API

Never change a field name or response shape alone. Open a pull request on `docs/api-contract.md` and tell Shahd, because the frontend types depend on it.
