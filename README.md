# Sweet Scoop

[![CI](https://github.com/EricTHallett/sweet-scoop/actions/workflows/ci.yml/badge.svg)](https://github.com/EricTHallett/sweet-scoop/actions/workflows/ci.yml)

A full-stack ice cream storefront: React + TypeScript frontend, Flask REST API, JWT authentication, automated tests, Docker, and CI.

This is a rebuild of a course project (UCalgary ENSF 381, Assignment 4). The original was plain JavaScript with several security flaws. This version converts the frontend to TypeScript, replaces the insecure identity handling with real JWT authentication, and adds tests, containers and a CI pipeline.

![Demo: log in, add flavours to the cart, place an order, view order history](docs/demo.gif)

## What it does

- Sign up and log in (validated, with clear error messages)
- Browse flavours and add them to a per-user cart
- Change quantities, remove items, and place an order
- View your order history
- Cart and orders are stored server-side, so they survive refreshes and restarts

| Home | Flavours |
|---|---|
| ![Home page](docs/home.jpeg) | ![Flavours page](docs/flavors.jpeg) |

| Order history | Login error |
|---|---|
| ![Order history](docs/order-history.jpeg) | ![Login error message](docs/login-error.jpeg) |

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, React Router, TypeScript (strict), Vite |
| Backend | Python, Flask, Flask-JWT-Extended, bcrypt, flask-cors |
| Tests | pytest (backend), Vitest + React Testing Library (frontend) |
| DevOps | Docker, docker-compose (nginx + gunicorn), GitHub Actions |

## Run it with Docker

Requires Docker Desktop. From the repository root:

```bash
cd refactor
cp .env.example .env      # then set JWT_SECRET_KEY to a long random value
docker compose up --build
```

Open http://localhost:5173 and log in with the demo account:

- Username: `demo`
- Password: `Demo1234!`

User data is kept in a named Docker volume, so it persists across restarts.

## Run it without Docker

Backend (http://127.0.0.1:5000):

```bash
cd refactor/backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # set JWT_SECRET_KEY
python app.py
```

Frontend (http://localhost:5173):

```bash
cd refactor/frontend
npm install
cp .env.example .env
npm run dev
```

## Tests

```bash
# Backend: 20 tests
cd refactor/backend
pip install -r requirements-dev.txt
pytest

# Frontend: 6 tests, plus lint and a type-checked build
cd refactor/frontend
npm run lint
npm test
npm run build
```

![Test results](docs/tests.png)

CI runs the same checks on every pull request and on pushes to `main`, then builds the Docker images:

![CI pipeline: backend, frontend and docker jobs passing](docs/ci.png)

## API

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/flavors` | No | List flavours |
| GET | `/reviews` | No | List reviews |
| POST | `/signup` | No | Create an account (validated) |
| POST | `/login` | No | Returns a JWT access token |
| GET | `/cart` | Yes | Get the current user's cart |
| POST | `/cart` | Yes | Add an item |
| PUT | `/cart` | Yes | Update an item's quantity |
| DELETE | `/cart` | Yes | Remove an item |
| GET | `/orders` | Yes | Get the current user's orders |
| POST | `/orders` | Yes | Place an order from the cart |

Protected routes expect an `Authorization: Bearer <token>` header. Tokens expire after one hour. Errors use a consistent `{ "success": false, "message": ... }` shape.

## Security: what changed from the original

Fixing the original's security problems was the main goal of the rebuild.

| Problem in the original | Fix |
|---|---|
| The client sent its own `userId` with every cart and order request, so any user could read or change anyone else's data | The user is taken from the signed JWT on the server. A `userId` in the request is ignored, and the tests cover this |
| A public `/users` route returned every user's data, including password hashes | The route is deleted and now returns 404 |
| No session or token | Login issues a signed, expiring JWT. The frontend attaches it to requests and logs out on a 401 |
| Secrets and live user data could end up in the repo | `JWT_SECRET_KEY` is read from the environment and the app refuses to start without it. Live user data is git-ignored, and the app creates its user file from a seed file |

Before (original `/users`, password hash blurred) and after:

| Before | After |
|---|---|
| ![Original /users route exposing user data](docs/users-before.png) | ![/users now returns 404](docs/users-current-404.png) |

Every protected request carries the token:

![Authorization header on a /cart request](docs/auth-header.png)

## Project layout

```
original/   The original course submission (backend + src), kept unchanged for comparison
refactor/
  backend/    Flask API, tests, Dockerfile
  frontend/   React + TypeScript app, tests, Dockerfile, nginx config
  docker-compose.yml
.github/workflows/ci.yml
```

## Known limitations

- Data is stored in a JSON file, which is fine for a demo but not for concurrent use. A real deployment would use a database.
- The JWT is kept in `localStorage`, which is simple but exposed to XSS. HttpOnly cookies would be safer.
- There are no refresh tokens, rate limiting or email verification.
- Payment is simulated. Placing an order only records it.
- CORS allows a single origin (`http://localhost:5173`).
- Frontend test coverage is thin (6 tests). The backend has broader coverage.

## What's next

- Replace the JSON file with SQLite or PostgreSQL
- Move the token to an HttpOnly cookie, or add refresh tokens
- Add more frontend component tests and an end-to-end test

## Credits

The original Sweet Scoop application was built for UCalgary ENSF 381 (Assignment 4) by Eric Hallett and Henrique Sacht Aguiar. This refactor was done by Eric Hallett.
