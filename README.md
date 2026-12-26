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
(another port, staging or production), add that exact origin to the backend's setting. The
refresh and sign-out calls are also refused (403 `ACCESS_DENIED`) from any other origin; the
website then logs a console error naming `CORS_ALLOWED_ORIGINS`.

Sign in with a staff (ADMIN) account. The backend creates the first one at startup from its
environment variables (see the backend README).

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
| `VITE_ALLOW_INSECURE_BACKEND_URLS` | off | `true` lets a credit union's server address and password reset website start with `http://` (register and edit forms), for testing against a local server. Matches the backend's `ALLOW_INSECURE_BACKEND_URLS`, which must be on too. Never set it for production |

## How sign-in works

Company backend Part F (24 Dec): the refresh token is an HttpOnly cookie, so page scripts can't read it.

1. The login form checks the fields, then calls `POST /api/v1/auth/login` with `{ email, password }`
   and `credentials: 'include'`. The body holds only `{ accessToken, accessTokenExpiresInSeconds }`;
   the backend sets the `bynex_refresh_token` cookie.
2. The access token is kept in memory only (`AuthProvider`). Nothing is written to `sessionStorage`
   or `localStorage`.
3. When the page loads, it calls `POST /api/v1/auth/refresh` once, with no body and
   `credentials: 'include'`. A `401 INVALID_REFRESH_TOKEN` simply means signed out.
4. A token within 30 seconds of expiry is renewed before a call; a call refused with 401 renews once
   and retries. All renewals in a tab share one refresh (`shareInFlight`), because the backend swaps
   the cookie on every refresh.
5. Sign out calls `POST /api/v1/auth/logout` (204) first, then drops the token. If that call fails,
   the user stays signed in and is told, so a reload can't quietly sign them back in.

The browser never checks token signatures (it can't hold the secret). The backend enforces the
`ADMIN` authority on every admin call.

Errors branch on the backend's `code` (its ErrorCode enum, listed in `src/api/ErrorCode.ts`), for
example `INVALID_CREDENTIALS`, `ACCOUNT_NOT_ACTIVE`, `EMAIL_ALREADY_REGISTERED`,
`JOB_ALREADY_PROVISIONED`, `DEVICE_ALREADY_RELEASED`; no response means the server can't be reached.

**Hosting.** With the website and backend on different domains the backend sets the cookie with
`SameSite=None; Secure; Partitioned`. Safari can still block it until both share a parent domain.

**Vercel.** `vercel.json` rewrites every path to `index.html`, so reloading or opening a deep link
such as `/credit-unions/<id>` loads the app and React Router shows the page instead of a 404. Files
that exist (the built JS, CSS and images) are still served first, as Vercel checks them before rewrites.

## Project layout

```
src/
  api/          HTTP client, error types and server-time parsing shared by every API call
  auth/         Sign-in, the in-memory session, token reading, AuthProvider and useAuth
  assets/       Brand logo (colour and white versions)
  components/   UI pieces (login, cards, registration steps, details, handover sheet)
  console/      The signed-in layout (top bar) and its notice strip
  creditUnions/ Credit union types, API calls, status, search and registration rules
  devices/      Device types, API calls and display helpers
  provisioning/ Server setups: provisioning jobs, setting up a server, its errors
  setupCodes/   What the handover sheet shows, passed in navigation state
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
- Font: Plus Jakarta Sans, self-hosted through `@fontsource-variable`.
- Page designs chosen by Ben on 22 Dec 2026 (canvas "Staff console page designs"): Login C
  (brand panel with the headline; its example list removed 24 Dec), Credit unions C (royal top bar and cards), Setups A
  (a Server setups page), Registration C (steps down the side), After Register A (saved, then
  choose), Setup code C (a handover sheet to print), Details C (facts strip, devices first, More
  menu), Deactivated C (a bar across the page), Edit A (dialog), Release C (pop-up by the button).
- New pages are designed only after a preview has been chosen.

## Pages

| Path | Page |
|---|---|
| `/login` | Staff sign-in |
| `/credit-unions` | Cards: status, administrator, its server, registered date; search; counts by status |
| `/credit-unions/register` | Three steps (credit union, administrator, review); saving creates a provisioning job, then "Set up server now" or "Do it later" |
| `/server-setups` | Credit unions waiting for their server: last try and the server's message, Set up server / Try again |
| `/setup-code` | The handover sheet after a server setup or a new code: print, copy, "I've saved it" before Done. The code travels in navigation state only |
| `/credit-unions/:id` | Facts strip, devices (search, release pop-up), Edit dialog, More menu (new setup code, deactivate), deactivated bar with Activate |

Admin calls use `authorizedRequest` from `useAuth()`: it adds the Bearer token, renews a token about
to expire, retries once after a 401 and signs the user out if renewal fails. The admin API is Part D of the
Company Backend session log (Cash Client project): `/api/v1/credit-unions`, `/api/v1/provisioning-jobs`
and `/api/v1/devices`. Backend times are UTC without a zone; `parseServerTime` reads them as UTC.

"Its server" shows the backend's `backendStatus`: whether the credit union's own server got the last
status command (Up to date) or not (Missed the last change). It is not a live up-or-down check.
While it missed one, an amber strip under the top bar offers "Tell its server again" (Ben's choice C,
24 Dec): it sends the same status again, with the stored reason for a deactivation.

Each credit union also has a **password reset website** (company backend PR #2): required on the
register form's first step and in the Edit dialog, sent as `passwordResetUrl`, shown on the details
page. Same rule as the server address (`https://`, no query or fragment), because the desktop app opens
it with `?staffId=` for "Forgot password?". Credit unions registered before have none until edited.

## Code rules

- **One top-level type per file**: one component, class, interface or type per file, never declared
  inside another. Component props live in their own `XxxProps.ts` file.
- File names must not differ only by letter case (Windows and macOS treat them as the same file).
- AmaliTech coding standards: descriptive names, small single-purpose functions, named constants,
  braces always, comments only for the why, errors never ignored.
- Components use CSS Modules (`Xxx.module.css`). Colours and type sizes come from the tokens in
  `src/styles/global.css`.
