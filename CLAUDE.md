# Item catalog

Catalog of categories and items. Backend: Django 5.2 LTS + Django REST Framework (Python 3.14, uv,
SQLite). Frontend: Angular 22 standalone components with signals (Node 26, npm, Vitest).

## Commands
- Install: `cd backend; uv sync` and `cd frontend; npm.cmd ci`
- Run backend: `cd backend; uv run python manage.py migrate; uv run python manage.py runserver` (port 8000; needs `.env` from `.env.example` or `DJANGO_DEBUG=true`)
- Run frontend: `cd frontend; npm.cmd start` (port 4200; `ng serve` does not open a browser unless `--open` is passed)
- Test: `cd backend; uv run pytest` and `cd frontend; npm.cmd test`
- Lint / format: `uv run ruff check . ; uv run ruff format .` (backend), `npm.cmd run lint ; npm.cmd run format` (frontend)
- Build: `cd frontend; npm.cmd run build`

## Architecture
- `backend/item_catalog/`: `Category` and `Item` (FK, cascade delete) models; DRF generic views in
  `views.py`; routes in `urls.py` (`categories/`, `category/<id>/`, `items/`, `item/<id>/`,
  `config/`, all with `.json` suffixes). `ItemSerializer` adds read-only `category_name`.
- `backend/backend/settings.py`: every deployment value comes from env vars (loaded from the root
  `.env` by python-dotenv). `DJANGO_SECRET_KEY` is required unless `DJANGO_DEBUG` is on.
  `backend/test_settings.py` is the pytest settings module.
- `frontend/src/app/`: `CategoryService` / `ItemService` call the API (`api.ts` holds `API_URL`
  and the `request()` helper). `AuthService` loads `/config.json` at startup
  (`provideAppInitializer`); if `googleClientId` is empty the `authGuard` lets everyone in,
  otherwise `LoginComponent` renders the Google Identity Services button (`google-sign-in.ts`)
  and the ID token is kept in sessionStorage. The API does not verify tokens.
- Pages: `CategoriesComponent` (home, embeds `ItemsComponent`), `ItemFormComponent`
  (`/item` and `/item/:id`), `LoginComponent`.

## Conventions
- Python: ruff (lint + format, line length 88). Tests in `item_catalog/tests/` with pytest-django.
- TypeScript: Prettier (single quotes, width 100) + angular-eslint; component selector prefix
  `my-`; component state in signals; specs next to sources (`*.spec.ts`).
- Keep the 2016 look: Bootstrap 3 classes and the existing component CSS.

## Rules
- Never commit `.env`, `db.sqlite3`, `node_modules/`, `.venv/` or build output.
- Google Sign-In must stay optional (empty `GOOGLE_CLIENT_ID` = no login).
- Model changes need a migration (CI runs `makemigrations --check`).
- Public repo: no secrets, client IDs or personal data in code.
- Commit on the default branch and push.
