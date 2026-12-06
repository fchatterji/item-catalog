# Item catalog

A catalog of categories and items: a Django REST Framework API with an Angular single-page frontend.

## Status

Done (revived in 2026). Originally a 2016 Udacity Full Stack Nanodegree project; now runs on
Python 3.14 / Django 5.2 LTS / DRF 3.18 and Angular 22 on Node 26, locally with SQLite.

## Quick start

Backend (PowerShell, from the repo root):

```powershell
Copy-Item .env.example .env          # DJANGO_DEBUG=true is enough for local use
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py runserver    # http://localhost:8000
```

Frontend (second terminal):

```powershell
cd frontend
npm.cmd ci
npm.cmd start                        # http://localhost:4200 (no browser is opened)
```

## Usage

- Open http://localhost:4200. The left column lists categories: add one with the input below the
  list, click one to show only its items (click again to show all), `x` deletes it and its items.
- The right column lists items. Click an item to edit it, `+` to create one, `x` to delete it.
- Google Sign-In is optional. Leave `GOOGLE_CLIENT_ID` empty to skip the login page; set it to an
  OAuth web client ID (with `http://localhost:4200` as an authorized origin) to require sign-in.
  Sign-in only gates the UI; the API itself is not authenticated.
- API endpoints (add `.json` for JSON, or browse them in DRF's HTML view):
  `GET/POST /categories/`, `GET/PUT/DELETE /category/<id>/`, `GET/POST /items/`,
  `GET/PUT/DELETE /item/<id>/`, `GET /config/` (frontend settings).

## Project structure

```
backend/                 Django project (uv: pyproject.toml, uv.lock, .python-version)
  backend/settings.py    settings, all configurable via env vars / .env
  item_catalog/          models, serializers, views, urls, migrations
  item_catalog/tests/    pytest-django API and settings tests
frontend/                Angular 22 app (package.json, package-lock.json, .nvmrc)
  src/app/               standalone components, services, auth guard, *.spec.ts tests
  src/styles.css         global styles (Bootstrap 3.4.1 is bundled via angular.json)
.env.example             backend environment variables
.github/workflows/ci.yml lint, test and build for both halves
```

## Development

```powershell
# backend/
uv run pytest                                   # API, validation, CORS and settings tests
uv run ruff check . ; uv run ruff format --check .
# frontend/
npm.cmd test                                    # Vitest: services, auth, guard, components
npm.cmd run lint ; npm.cmd run format:check     # ESLint (angular-eslint) + Prettier
npm.cmd run build                               # production build to dist/
```

CI runs all of the above on every push and pull request.

## Notes

- What was broken in 2016's code: Python 2.7 / Django 1.10 / the abandoned
  `django-cors-middleware`; Angular 2.0.0-rc.5 with SystemJS, `typings` and TypeScript 1.8, which
  no longer install or compile; Google's `gapi.auth2` sign-in library, which has been retired; a
  missing migration; a hard-coded `SECRET_KEY` and Google client ID; a committed SQLite database
  and `.pyc` files.
- The frontend was ported to a current Angular release rather than patched, keeping the same
  pages, templates, CSS and Bootstrap 3 look. Bootstrap 3 is end-of-life; only its CSS is used.
- The API base URL is `http://localhost:8000` (`frontend/src/app/api.ts`); CORS origins come
  from `CORS_ALLOWED_ORIGINS`.
- `backend/db.sqlite3` is created by `migrate` and gitignored.
