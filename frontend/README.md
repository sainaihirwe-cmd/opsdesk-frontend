# OpsDesk Frontend

OpsDesk is a responsive React frontend for an internal IT support ticketing system. It includes employee, support staff, and administrator experiences with authentication, ticket management, user management, dashboard analytics, and profile screens.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- An OpsDesk backend accessible through HTTP

Confirm the installed tools in PowerShell:

```powershell
node --version
npm --version
```

## Install

Open PowerShell in this directory:

```powershell
cd "C:\Users\2FINE TECH LTD\Desktop\opsDesk\frontend"
npm install
```

## Configure the backend

Create a local environment file:

```powershell
Copy-Item .env.example .env
```

Update `.env` if your backend does not run on port 8080:

```env
VITE_API_URL=http://localhost:8080
```

For a deployed backend, set the variable to the deployed backend URL:

```env
VITE_API_URL=https://YOUR-BACKEND-URL
```

Do not commit `.env` or real credentials.

## Start the application

With the backend running, start the frontend:

```powershell
npm run dev
```

Open the URL printed by Vite, normally:

- http://localhost:5173
- http://127.0.0.1:5173

The frontend cannot display live tickets or authentication data unless the backend is running and its CORS configuration allows this frontend origin.

## Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the Vitest test suite |
| `npm run lint` | Run Oxlint |

Run a production build with:

```powershell
npm run build
```

Preview that build with:

```powershell
npm run preview
```

## Authentication

### Demo mode

Demo mode is enabled by default, so you can explore the frontend before a backend is available.

Use these accounts on `/login`:

| Role | Email | Password |
|---|---|---|
| Employee | `employee@opsdesk.demo` | `Demo123!` |
| Support staff | `support@opsdesk.demo` | `Demo123!` |
| Administrator | `admin@opsdesk.demo` | `Demo123!` |

The login page also provides buttons that fill these demo credentials. Demo users and ticket changes are stored locally in the browser. Demo dashboards label sample records and suppress live statistics; no demo figures are presented as system metrics.

To connect the real backend, set:

```env
VITE_API_URL=https://YOUR-BACKEND-URL
VITE_DEMO_MODE=false
```

Restart the Vite development server after changing environment variables.

The application uses the backend-provided JWT:

- Login: `POST /api/auth/login`
- Registration: `POST /api/auth/register`
- Restore session: `GET /api/auth/me`

Registration always submits the `employee` role. Public registration cannot create administrator or support staff accounts.

The token is stored in browser `localStorage` and sent as:

```text
Authorization: Bearer <token>
```

### Role-based dashboards

The role used for routing comes from the authenticated backend user returned by login or `GET /api/auth/me`. If login does not include a supported role, the frontend checks `/api/auth/me`; an unknown or missing role is not authenticated into a dashboard.

- Employees are routed to `/employee/dashboard`.
- Support staff are routed to `/support/dashboard`.
- Administrators are routed to `/admin/dashboard`.

Direct navigation to another role's dashboard is blocked in the frontend. This is only a usability guard; the backend must enforce permissions for every API request. Employee dashboard ticket data must be scoped by the backend to the authenticated employee. Support and admin metrics use backend ticket and summary responses. Missing summary fields are left unavailable rather than replaced with invented numbers.

The real backend account login flows cannot be verified until an OpsDesk backend is available. The automated tests mock backend login responses for all three roles and verify dashboard route access.

## Main pages

- `/login` - Sign in
- `/register` - Employee registration
- `/dashboard` - Role-specific dashboard
- `/employee/dashboard` - Employee-only dashboard
- `/support/dashboard` - Support staff-only dashboard
- `/admin/dashboard` - Administrator-only dashboard
- `/tickets` - Employee ticket list
- `/tickets/all` - Support staff and administrator ticket list
- `/tickets/new` - Create ticket
- `/tickets/:id` - Ticket details
- `/users` - User management
- `/reports` - Dashboard analytics
- `/profile` - Authenticated user profile

## Backend API

The frontend expects these endpoints:

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
POST   /api/tickets
GET    /api/tickets
GET    /api/tickets/:id
PATCH  /api/tickets/:id
PATCH  /api/tickets/:id/assign
DELETE /api/tickets/:id
GET    /api/users
PATCH  /api/users/:id/role
GET    /api/dashboard/summary
```

The frontend also supports ticket filters using `status`, `priority`, and `department` query parameters.

Ticket management uses the existing routes only: field edits and status changes use `PATCH /api/tickets/:id`, assignment uses `PATCH /api/tickets/:id/assign`, and deletion uses `DELETE /api/tickets/:id`. Field edit payloads contain `title`, `description`, `department`, and `priority`. The frontend reports API rejections and does not treat a failed operation as successful.

## Backend availability

No OpsDesk backend implementation was present in the supplied workspace, so the frontend is configured for the API contract above but cannot be verified against real backend responses. Do not treat the frontend as evidence that a backend endpoint or permission rule exists. The backend remains the authority for authentication and role permissions.

In particular, confirm that the backend permits authorized support/admin users to update the four edit fields on `PATCH /api/tickets/:id`, and enforces the requested delete, assignment, and employee ownership rules. The frontend hides unauthorized actions but cannot replace those server-side checks.

## Deployment

The included `vercel.json` provides SPA routing fallback behavior for React Router.

In the Vercel project settings:

1. Set the framework preset to Vite.
2. Set the environment variable `VITE_API_URL` to the deployed backend URL.
3. Deploy from this `frontend` directory.
4. Ensure the backend CORS configuration allows the deployed Vercel origin.

Example Vercel build settings:

```text
Build command: npm run build
Output directory: dist
Install command: npm install
```
