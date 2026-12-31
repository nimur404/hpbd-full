# HelpConnect Frontend

HelpConnect is a community assistance website for finding help and connecting with volunteers, blood donors, organizations, and service providers. This folder contains the Next.js frontend.

## Tech stack

- Next.js 16 using the App Router
- React 19
- Redux Toolkit and RTK Query for client state and API requests
- Redux Persist for auth state in browser local storage
- Zod for form validation
- Tailwind CSS 4

## Requirements

Install a supported Node.js LTS release and npm. Install the project dependencies from this directory:

```bash
npm install
```

## Configuration

The app reads environment variables in `config/config.js`. Create a `.env` file in this directory and provide the values needed by the app:

```dotenv
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:8000
Backend_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Replace the backend URLs with the address of the running HelpConnect API. `NEXT_PUBLIC_API_URL` is required by the config module. `Backend_URL` is also required there. `NEXT_PUBLIC_APP_URL` defaults to `http://localhost:3000` when omitted.

The checked-in `.env.example` currently contains only `NODE_ENV`; it does not include all required settings. Also, RTK Query's base URL is currently set to a fixed origin in `redux/baseApi/forImageUrl.js`. Update that value to match your backend when using a different API host.

Never commit real credentials or private environment values.

## Run locally

Start the development server from this directory:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For a production build and local production server:

```bash
npm run build
npm start
```

Run the configured ESLint check with:

```bash
npm run lint
```

## Website routes

Public pages are defined under `app/(site)`. The route group name is not part of the URL.

| URL | Page |
| --- | --- |
| `/` | Home page with emergency alert, hero, and help services |
| `/about` | About HelpConnect |
| `/help` | Browse help and service providers |
| `/help/[id]` | Help listing details |
| `/blood` | Find blood donors |
| `/volunteers` | Find volunteers |
| `/organizations` | Organizations |
| `/how-it-works` | How the service works |
| `/faq` | Frequently asked questions |
| `/contact` | Contact page |
| `/privacy` | Privacy information |

Authentication pages live under `app/auth`:

| URL | Page |
| --- | --- |
| `/auth/login` | Sign in |
| `/auth/register` | Create an account |
| `/auth/verify` | Verification flow |
| `/auth/organization` | Organization setup |
| `/auth/volunteer` | Volunteer setup |

The middleware currently protects `/dashboard/:path*` by checking for a `session` cookie and redirects unauthenticated visitors to `/login`. The authentication screens listed above use the `/auth/...` paths.

## Project structure

```text
app/                    App Router layouts, route pages, loading and not-found UI
  (site)/               Public site routes
  auth/                 Authentication and onboarding routes
components/             Shared UI grouped by feature
config/                 App configuration and route constants
lib/                    Server-side session cookie helpers
pages/                  Feature-level page components used by App Router routes
public/                 Static assets
redux/                  Store, provider, API base, and feature API/state slices
utils/                  Shared utility functions
validation/             Zod form schemas
```

The root layout loads global styles, Redux providers, fonts, and toast notifications. The public site layout adds the shared header, footer, and emergency chat widget. Most feature UI is organized under `components/` and assembled by page components in `pages/`.

## Data and state

RTK Query is configured in `redux/baseApi/baseApi.js`. Feature API modules inject endpoints into that shared API, including authentication, user, and settings operations. The base query adds a Bearer token from the Redux auth state when one is available.

The Redux store is provided to the app by `redux/Providers.jsx`. The auth slice persists its `token` and `user` fields in browser local storage. Server session cookie helpers are in `lib/session.js`; middleware checks the cookie for dashboard routes.

Form schemas for sign-in, registration, and password flows are in `validation/`.

## Notes

- `config/routes.js` contains route constants that may not cover every route in the App Router.
- The project includes an `app/(site)/help/[id]` dynamic route for individual help listing details.
- Backend endpoints and response shapes are owned by the backend service; run that service separately for API-backed flows.

