# Bynex Labs staff console (brand website frontend)

The web front end for the Bynex Labs company backend
([`Benney-Walker/BrandSite`](https://github.com/Benney-Walker/BrandSite)). For now it is the
**staff console**: Bynex Labs staff sign in here to manage credit unions. A public site may come later.

Stack: React 19, TypeScript, Vite, React Router, Vitest + Testing Library, oxlint.

## Run it

Requirements: Node 22 or newer, and the backend running locally (default `http://localhost:8080`).

```bash
npm install
cp .env.example .env.local   # optional: only needed if the backend isn't on localhost:8080
npm run dev                  # http://localhost:5173
```

The backend only accepts browser calls from origins in its `CORS_ALLOWED_ORIGINS` setting.
Its default is `http://localhost:5173`, which matches `npm run dev`. For any other address
(another port, staging or production), add that origin to the backend's setting.

Sign in with a staff (ADMIN) account. The backend creates the first one at startup from its
environment variables (see the backend README). Client accounts are refused.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-checks, then builds to `dist/` |
| `npm run preview` | Serves the built `dist/` locally |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | oxlint |
| `npm test` | Runs the tests once (`npm run test:watch` to keep watching) |

## Configuration

| Variable | Default | Meaning |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8080` | The backend's base URL, without a trailing slash. Read at **build** time, so each environment needs its own build |

## How sign-in works

1. The login form checks the fields, then calls `POST /api/v1/auth/login` with `{ email, password }`.
2. The backend answers with an access token (15 min) and a refresh token (7 days).
3. The website reads the access token's `roles` claim. Without `ROLE_ADMIN` it refuses the
   account and stores nothing, because client accounts use the same login endpoint.
4. The session is kept in `sessionStorage`, so it ends when the tab is closed.
5. After a page reload, an expired access token is swapped for a new one via
   `POST /api/v1/auth/refresh`. If that fails, the user signs in again.

The browser never checks token signatures (it can't hold the secret). Role checks here only
decide what to show. The backend enforces access on every `/api/v1/admin` call.

Errors are shown by HTTP status: 401 wrong email or password, 403 account turned off,
5xx server problem, no response means the server can't be reached.

## Project layout

```
src/
  api/          HTTP client and error types shared by every API call
  auth/         Sign-in, session storage, token reading, AuthProvider and useAuth
  assets/       Brand logo (colour and white versions)
  components/   UI pieces (login form, brand logo, network illustration, table, registration steps)
  console/      The signed-in layout (sidebar)
  creditUnions/ Credit union types, API calls, status, search and registration rules
  devices/      Device types, API calls and display helpers
  config/       Build-time configuration
  pages/        One component per route
  routes/       Route paths and the staff-only route guard
  styles/       Global design tokens and base styles
  test/         Test setup and helpers
```

## Design

- Palette **Bright brand**, built from the logo's blues: royal `#0840F3` for buttons and links,
  azure `#008FF8` only in the brand gradient and decoration (white text on it fails contrast),
  background `#F5F8FF`, text `#0B1B3F`, muted `#5A6785`, borders `#D9E1F2`. All tokens live in
  `src/styles/global.css`.
- Login uses layout C ("Network illustration"): the form on the left, and on the right the
  Bynex hub linked to credit unions. Below 900 px only the form is shown.
- Font: Plus Jakarta Sans, self-hosted through `@fontsource-variable`.
- Console uses layout A ("Sidebar and table"); registration uses form style 1 ("Step by step");
  credit union details use layout B ("Tabs") with action style 1 ("Dialogs", native `<dialog>`);
  activate/deactivate uses option A ("Header button and banner").
- New pages are designed only after a preview has been chosen.

## Pages

| Path | Page |
|---|---|
| `/login` | Staff sign-in |
| `/credit-unions` | Credit unions table: search, contact, status, registered date |
| `/credit-unions/register` | Four-step registration (credit union, administrator, main branch, review), then the one-time setup code |
| `/credit-unions/:id` | Details with tabs (`?tab=devices`, `?tab=setup-code`): overview, devices (release), setup code (rotate); Edit and Deactivate/Activate dialogs; deactivated banner; "server not updated" warning with Retry |
| `/credit-unions/:id/administrator` | Three-step administrator setup for older credit unions without one |

Admin calls use `authorizedRequest` from `useAuth()`: it adds the Bearer token, renews an expired
token, retries once after a 401 and signs the user out if renewal fails. The admin API contract is
documented in the backend repo (and in the project's `claude/backend.md`).

## Code rules

- **One top-level type per file**: one component, class, interface or type per file, never declared
  inside another. Component props live in their own `XxxProps.ts` file.
- File names must not differ only by letter case (Windows and macOS treat them as the same file).
- AmaliTech coding standards: descriptive names, small single-purpose functions, named constants,
  braces always, comments only for the why, errors never ignored.
- Components use CSS Modules (`Xxx.module.css`). Colours and type sizes come from the tokens in
  `src/styles/global.css`.
