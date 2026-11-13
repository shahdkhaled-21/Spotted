# Contributing to Spotted

This is how the five of us work in one repository without breaking each other's work.

## Who owns what

Work only in your own folders. This avoids merge conflicts.

| Folder or file | Owner |
|---|---|
| `frontend/`, root `README.md`, `.gitignore`, `CONTRIBUTING.md` | Shahd |
| `docs/requirements.md`, `docs/tech-decisions.md`, `docs/data-collection-template.md` | Mai |
| `design/wireframes/` for Explore, filter panel, place profile | Shams |
| `design/wireframes/` for compare, login, saved, crowd form, states, and the sitemap in `design/README.md` | Nesma |
| `backend/`, `docs/er-diagram.md` | Nada |
| `docs/api-contract.md` | Shahd creates it. Nada may propose changes through a pull request |

If you need something changed in someone else's folder, message the owner or open a pull request to them.

## Branches

- `main` is stable. **Never commit directly to `main`.**
- Create a branch for each piece of work, named `area/short-name`, for example `docs/requirements`, `design/explore`, `design/compare`, `backend/schema`, `frontend/setup`.

## Pull requests

1. Push your branch and open a pull request into `main`.
2. Ask **one teammate** to review it.
3. Merge using **squash**.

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
