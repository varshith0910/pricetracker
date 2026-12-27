# Price Tracker

A React/Vite and FastAPI application for tracking Amazon.in prices, storing price history, and sending email alerts. PostgreSQL is the intended database.

## Project structure

```text
app/
  main.py                 FastAPI application and lifecycle
  api/
    dependencies.py       Shared route dependencies
    routes/
      auth.py             Google login, logout and profile endpoints
      products.py         Product and tracking endpoints
  core/config.py          Environment settings
  database/
    database.py           SQLAlchemy engine and sessions
    models.py             ORM models
  schemas/products.py     Request models
  scraper/amazon.py       Amazon extraction
  services/
    google_auth.py        Google OAuth client
    email_service.py      SMTP notifications
    price_checker.py      Price checks, history and alerts
    products.py           Product tracking creation
  scheduler/scheduler.py  Six-hour background job
frontend/
  src/
    components/           Shared UI and application shell
    pages/                Route pages
    context/              Authentication and toast providers
    services/             API client and requests
    utils/                Formatting helpers
    assets/               Images
scripts/
  migrate_sqlite_to_postgres.py
tests/                    Offline backend tests
```

## Setup

Install Python 3.10 or newer, Node.js compatible with the Vite version in `frontend/package.json`, and PostgreSQL. Create a PostgreSQL database for the application.

From the repository root on Windows, create a virtual environment if needed and install dependencies.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Only copy the environment template when creating a new configuration. Keep an existing `.env` intact.

Configure these variables in `.env`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL URL, such as `postgresql+psycopg://USER:PASSWORD@localhost:5432/price_tracker` |
| `SESSION_SECRET` | Session signing secret |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth web client credentials |
| `GOOGLE_REDIRECT_URI` | Registered callback, such as `http://localhost:8000/auth/google/callback` |
| `FRONTEND_URL` | Frontend origin, defaults to `http://localhost:5173` |
| `SESSION_HTTPS_ONLY` | Set to `true` when serving sessions over HTTPS |
| `EMAIL_ADDRESS`, `EMAIL_PASSWORD` | SMTP sender credentials |
| `SMTP_HOST`, `SMTP_PORT` | SMTP server, defaults to Gmail on port 465 |

The backend retains the existing SQLite fallback if `DATABASE_URL` is absent. Set the PostgreSQL URL explicitly for normal operation.

## Run locally

From the repository root, start the backend.

```powershell
uvicorn app.main:app --reload
```

In another terminal, start the frontend.

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The Vite development proxy forwards API requests to port 8000. API documentation is at `http://localhost:8000/docs`.

The frontend uses `VITE_API_URL` when set, otherwise it uses the current origin. Configure routing to the backend when deploying the frontend.

## Database migration

The existing migration script copies SQLite data to an empty PostgreSQL database. Back up the SQLite database and stop the application before running it. Configure the PostgreSQL target in `DATABASE_URL` or `POSTGRES_DATABASE_URL`.

```powershell
python scripts/migrate_sqlite_to_postgres.py
```

Keep the source backup until the migrated data has been verified. Application startup initializes tables and retains the existing legacy SQLite migration behavior.

## Validation

Run offline backend tests from the repository root.

```powershell
python -m unittest discover -s tests -v
Set-Location frontend
npm run build
```

The scheduler runs every six hours in each application process. Use a single backend process when running the built-in scheduler to avoid duplicate jobs across workers.

## API overview

Google login begins at `GET /auth/google` and returns through `GET /auth/google/callback` to the frontend dashboard. `POST /auth/logout` ends the session and `GET /me` returns the current user.

Product operations use `/products` and `/trackings`. Product routes support adding, listing, checking, viewing history, updating target prices, and removing tracking. See the API documentation for the full endpoint list.

## Price checks

Each check scrapes the product, records a price history entry, and evaluates alerts for its tracking records. Amazon page changes or network failures can prevent extraction. Email delivery requires working SMTP configuration.
