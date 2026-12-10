# CPSC-491 Cross-Media Recommendation

A cross-media recommendation and social application. The development
stack includes a React frontend, a Node/Express application API, a FastAPI
Friend Recommendation service, a FastAPI AI Recommendation service,
and PostgreSQL.

The application supports both local PostgreSQL development and a shared
PostgreSQL database hosted on Supabase for group integration testing.

## Requirements

- Node.js and npm
- Python 3
- PostgreSQL 14+ (only needed for the local database option)

## First-time setup

### 1. Install dependencies

From the repository root:

```sh
npm install --prefix frontend
npm install --prefix backend
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
```

On Windows, use `backend\.venv\Scripts\python.exe` instead of
`backend/.venv/bin/python`.

### 2. Configure the database and the shared JWT secret

Choose **one** of the two database options below. Both go in
`backend/.env`, which stays local. Never commit credentials.

#### Option A: Shared Supabase database (team default)

Ask the database owner for the shared connection string and the
application's `JWT_SECRET`, then add them to `backend/.env`:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/postgres
JWT_SECRET=the-shared-application-secret
```

- `DATABASE_URL` takes precedence over the `PG*` variables in
  `backend/db.js`, so you can leave any `PG*` values in place.
- Supabase is only the hosted PostgreSQL database. Express and the
  application's own JWT authentication are unchanged, and the React app
  never talks to Supabase directly.
- Restart the backend after changing `.env`, then log in again so you
  receive a token signed with the shared secret.
- Migrations and seed data are applied once by the database owner. Do not
  re-run them against the shared database.
- Forum posts need at least one row in the `media` table. If the catalog
  is empty, ask the database owner to load media before testing
  discussions.
- If the connection fails with a certificate error such as
  `self-signed certificate in certificate chain`, try appending
  `?sslmode=no-verify` to `DATABASE_URL`.

#### Option B: Local PostgreSQL (alternative)

Create a local database named `cross_media_recommendation`, then add your
local PostgreSQL connection settings and a `JWT_SECRET` of at least 32
characters to `backend/.env`. Leave `DATABASE_URL` unset. For example:

```dotenv
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=your-local-postgres-password
PGDATABASE=cross_media_recommendation
JWT_SECRET=replace-with-a-long-random-secret
```

#### JWT secret

The Express API, Friend Recommendation API, and AI Recommendation API
must use the **same** `JWT_SECRET` within each development environment
to issue and verify authentication tokens.

The AI Recommendation API requires `JWT_SECRET` to be loaded into its
runtime environment before startup.

### 3. Create the database schema and reference tags

This step applies to **Option B (local PostgreSQL) only**. With
PostgreSQL running and your local `psql` connection configured:

```sh
createdb cross_media_recommendation
for f in database/migrations/*.sql; do
  psql -d cross_media_recommendation -f "$f"
done
psql -d cross_media_recommendation -f database/seed/seed_initial_tags.sql
```

If the database already exists, do not recreate it. See
[database/README.md](./database/README.md) for migration and seed details.

For **Option A (shared Supabase)**, the schema already exists. Skip this
step.

## Run the full application

Start PostgreSQL (local option only), then start each application service
in its own terminal from the repository root:

**Terminal 1 — Node/Express application API** (authentication, friends, media,
activities, and other application endpoints):

```sh
npm run dev --prefix backend
```

Runs at `http://localhost:3001`.

**Terminal 2 — Friend Recommendation API**:

```sh
cd backend
.venv/bin/python -m uvicorn app.friend_recommendation.http_app:app --reload
```

Runs at `http://localhost:8000`; its API documentation is at
`http://localhost:8000/docs`.

**Terminal 3 — AI Recommendation API**:

```sh
cd backend/ai-backend
.venv/bin/python -m uvicorn app.main:app --reload --port 8001
```

On Windows PowerShell:

```powershell
cd backend/ai-backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8001
```

Complete the AI backend dependency and environment setup described below
before starting this service.

Runs at `http://localhost:8001`; its API documentation is at
`http://localhost:8001/docs`.

**Terminal 4 — React frontend**:

```sh
npm run dev --prefix frontend
```

Open the Vite URL printed in the terminal (normally
`http://localhost:5173`). Stop each service with `Ctrl+C`.

The Media Discussion Forum only needs Terminal 1 (Express API) and
Terminal 4 (React frontend). It does not use either Python service.

### Default application ports

| Service | Port |
| --- | --- |
| React frontend | 5173 |
| Node/Express API | 3001 |
| Friend Recommendation API | 8000 |
| AI Recommendation API | 8001 |

The Friend Recommendation API and AI Recommendation API use separate
ports so both services can run simultaneously.

The frontend uses these default API URLs. To override them, create a
local `frontend/.env.local` file:

```dotenv
VITE_API_URL=http://localhost:3001
VITE_RECOMMENDATION_API_URL=http://localhost:8000
VITE_AI_API_URL=http://localhost:8001
```

Restart Vite after changing frontend environment variables.
Do not commit local environment configuration files.

### Media Discussion Forum

1. Log in, then choose **Media Forums** on the dashboard (or **Forum** in
   the header). This opens the media catalog.
2. Select a title, then choose **Open Discussion**. The discussion URL uses
   the selected item's ID (`/media-forum/<id>`).
3. Create posts and replies. Content is saved in the `forum_posts` and
   `forum_replies` tables and is still there after a refresh.

The forum API (`/api/forums/...`) requires a valid login token for every
request. Users can edit or delete only their own posts; Express and the
database service enforce this regardless of what the frontend shows.
Requesting discussions for a media item that does not exist returns a
404 error.

Known limitations:

- Guests cannot view discussions. Every forum route requires login.
- Replies load when **View Replies** is selected, not automatically.
- The forum header shows the media item number, not its title.
- The forum needs at least one media item in the catalog.
- The Activity Feed frontend client (`activityFeedApi.js`) still reads its
  token from `localStorage` only, so it does not work with a session-only
  login. The forum was fixed; the feed has not been.

### Quick Friend Suggestions preview

`npm run dev:friends` starts the frontend and Friend Recommendation API
together. It does **not** start PostgreSQL or the Node/Express API, so it is
suitable for the unauthenticated sample preview, not the complete
login/friend-request flow. Install the dependencies above first.

For authenticated Friend Suggestions, PostgreSQL must be running, the Node API
must be started, and the database needs active users with interactions on media
that have approved tags. The no-login suggestions preview uses sample profiles
and does not require the database.

The prepared live-demo seed at
`database/seed/seed_friend_recommendation_demo.sql` is for the existing local
demo accounts and catalog only; it expects active user 1 (`demo users`), user 4
(`test 2`), and the listed media and tags to exist. It does not create accounts
or catalog items. See [database/README.md](./database/README.md).

## Standalone AI Recommendation prototype

`backend/ai-backend` is a separate FastAPI application configured to use
port 8001. The Friend Recommendation API remains on port 8000.

Both recommendation services can run simultaneously using their
respective ports.

For first-time AI backend setup:

```sh
cd backend/ai-backend
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn app.main:app --reload --port 8001
```

Its API documentation is available at `http://localhost:8001/docs`.

The frontend connects to this service on port 8001 by default.
The `VITE_AI_API_URL` environment variable can override this URL
when needed.

Before starting the AI backend, configure `JWT_SECRET` and `DATABASE_URL`
in its runtime environment to enable authenticated, database-backed
recommendations.

See [backend/ai-backend/README.md](./backend/ai-backend/README.md)
for its endpoints, data modes, and tests.

## Run tests

```sh
# Frontend
npm run test:run --prefix frontend

# Node/Express backend
node --test backend/tests/*.test.js

# Friend Recommendation Python backend
cd backend
.venv/bin/python -m pytest tests -q
```

For the standalone AI Recommendation tests, install that component's
requirements as above, then run `.venv/bin/python -m pytest tests -q` from
`backend/ai-backend`.

The forum frontend and backend tests mock the database, so they are safe
to run with either database option. Any test that needs a real database
must use a local or CI database, never the shared Supabase instance.

## More documentation

- [Frontend setup and testing](./frontend/README.md)
- [Database schema, migrations, and seed data](./database/README.md)
- [Standalone AI Recommendation backend](./backend/ai-backend/README.md)