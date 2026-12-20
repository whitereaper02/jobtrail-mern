# JobTrail — Job Application & Interview Pipeline Tracker

**Live Demo:** https://jobtrail-mern.vercel.app  
**GitHub Repository:** https://github.com/whitereaper02/jobtrail-mern

JobTrail is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** application designed to solve a practical, everyday problem: job seekers losing track of active applications, follow-up deadlines, interview stages, and preparation notes across scattered spreadsheets.

JobTrail provides a structured application pipeline with both **Grid** and **Kanban Board** views, real-time search and multi-facet filtering, an aggregated analytics summary, and a per-application **Activity Timeline** stored in MongoDB.

---

## Features & Core Workflows

### 1. Pipeline Overview & Analytics
- Real-time KPI summary powered by a MongoDB `$facet` aggregation pipeline (`GET /api/applications/stats`):
  - **Total Applications** & **Active Pipeline** count
  - **Interviews & Offers** count
  - **Interview Conversion Rate** (% reaching Interview or Offer)
  - **Overdue Follow-ups** count (open applications past their follow-up date)
- Interactive stage pills to filter by pipeline stage (`Saved`, `Applied`, `Screening`, `Interview`, `Offer`, `Rejected`).

### 2. Full Application Lifecycle (CRUD + Validation)
- Create, edit, and delete job applications with structured metadata: company, role, location, work mode (`Remote`, `Hybrid`, `Onsite`), priority (`Low`, `Medium`, `High`), source, compensation range, posting URL, applied date, follow-up date, and notes.
- Client-side validation paired with server-side validation and centralized error handling (e.g., required fields, HTTP/HTTPS URL checks, `salaryMin <= salaryMax`, malformed ObjectId detection).

### 3. Quick Stage Transitions & Activity Timeline
- Switch an application's stage directly from any card (`PATCH /api/applications/:id/status`), automatically logging a `StatusChange` event in the application's MongoDB `timeline` subdocument array.
- Open the slide-over **Detail Drawer** to inspect full role details and log interview rounds, follow-ups, or notes (`POST /api/applications/:id/timeline`).

### 4. Search, Filtering & Dual Views
- Search across company, role, and location with regex-escaped case-insensitive matching.
- Filter by status, priority, work mode, or **Overdue only**, and sort by recently updated, follow-up date, company name, or oldest first.
- Toggle seamlessly between **Grid View** and **Kanban Board View**.

---

## Technologies Used

- **Database:** MongoDB + Mongoose ODM (`^8.9.5`)
- **Backend:** Node.js, Express.js (`^4.21.2`), Helmet, CORS, Morgan, dotenv
- **Frontend:** React (`^18.3.1`), Vite (`^6.0.11`), Lucide React icons
- **Testing:** Node.js built-in test runner (`node --test`), Supertest, `mongodb-memory-server`, Vitest, React Testing Library

---

## Application Architecture

JobTrail follows a clean separation of concerns across `server/` and `client/`:

```text
jobtrail-mern/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── api/                    # Fetch wrapper & typed API error class
│   │   ├── components/             # Modular UI components (Stats, Toolbar, Board, Card, Modal, Drawer)
│   │   ├── constants/              # Shared status, priority, work mode, and color maps
│   │   ├── tests/                  # Vitest + React Testing Library tests
│   │   ├── App.jsx                 # Top-level state orchestration
│   │   ├── main.jsx
│   │   └── styles.css
│   └── vite.config.js              # Dev proxy (/api -> http://localhost:5000)
├── server/                         # Express + Mongoose backend
│   ├── src/
│   │   ├── config/db.js            # MongoDB connection & readyState helper
│   │   ├── constants/              # Domain enums shared by models & services
│   │   ├── controllers/            # HTTP request/response handlers
│   │   ├── middleware/             # 404, centralized error handler, ObjectId validator
│   │   ├── models/Application.js   # Mongoose schema, indexes & timeline subdocument schema
│   │   ├── routes/                 # /api/health and /api/applications routes
│   │   ├── scripts/seed.js         # Sample dataset seeder
│   │   ├── services/               # Business logic, querying & MongoDB aggregation
│   │   ├── utils/                  # ApiError, asyncHandler, payload validators
│   │   ├── app.js                  # Express app factory (testable without binding port)
│   │   └── server.js               # Server bootstrap & graceful shutdown
│   └── tests/applications.test.js  # API + MongoDB integration tests
└── package.json                    # Root convenience scripts
```

### Request Flow

```mermaid
flowchart LR
  UI["React UI (Vite)"] -->|"HTTP /api/*"| Router["Express Router"]
  Router -->|"validateObjectId"| Controller["Application Controller"]
  Controller -->|"asyncHandler"| Service["Application Service"]
  Service -->|"Mongoose ODM"| DB[("MongoDB")]
  Controller -.->|"next(err)"| Err["Centralized Error Handler"]
```

### API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service and MongoDB connection health check |
| `GET` | `/api/applications` | List applications with `q`, `status`, `priority`, `workMode`, `overdue`, `sort`, `page`, `limit` |
| `GET` | `/api/applications/stats` | Aggregated pipeline metrics and breakdowns |
| `GET` | `/api/applications/:id` | Retrieve a single application by ID |
| `POST` | `/api/applications` | Create a new application with validation |
| `PUT` | `/api/applications/:id` | Update application fields (logs timeline event if stage changes) |
| `PATCH` | `/api/applications/:id/status` | Quick stage transition with automatic timeline entry |
| `POST` | `/api/applications/:id/timeline` | Append a `Note`, `Interview`, `FollowUp`, or `StatusChange` event |
| `DELETE` | `/api/applications/:id` | Delete an application |

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** v18+ (tested on v24.21.0) and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** connection string

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/whitereaper02/jobtrail-mern.git
cd jobtrail-mern
npm run install:all
```

### 2. Configure Environment Variables

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/jobtrail
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
# Optional: set to true to run locally with an auto-seeded in-memory MongoDB instance
USE_IN_MEMORY_DB=false
```

*(On Windows systems where Application Control blocks Rollup's native binary, `client/package.json` uses the official `@rollup/wasm-node` package so Vite runs without native `.node` addons.)*

Optional: create `client/.env` from `client/.env.example` if your API runs on a non-default URL (Vite automatically proxies `/api` to `http://localhost:5000` in development).

### 3. (Optional) Seed Sample Data

```bash
npm run seed --prefix server
```

---

## Instructions to Run the Application

Open two terminals from the project root:

**Terminal 1 — Start the Backend API:**
```bash
npm run dev:server
```
The API will be available at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

**Terminal 2 — Start the React Frontend:**
```bash
npm run dev:client
```
Open `http://localhost:5173` in your browser.

### Running Tests & Production Build

- **Backend API & MongoDB Integration Tests** (uses `mongodb-memory-server` so no external MongoDB instance is needed to run tests):
  ```bash
  npm run test:server
  ```
- **Frontend Unit/Component Tests:**
  ```bash
  npm run test:client
  ```
- **Frontend Production Build:**
  ```bash
  npm run build
  ```

---

## Known Limitations

- **Single-user workspace (no authentication):** JobTrail does not currently include user registration/login or multi-tenant isolation; all applications live in a shared MongoDB collection.
- **No external calendar/email reminders:** Overdue follow-ups are highlighted dynamically in the UI and filterable, but email/calendar push notifications are not implemented.
- **Offset-based pagination cap:** `GET /api/applications` caps `limit` at `100` items per request; very large datasets would benefit from cursor-based pagination or server-side Board column pagination.
- **Client unit tests mock `fetch`:** Frontend Vitest tests verify UI rendering, modal validation, and drawer interactions with mocked API responses, while full MongoDB persistence and HTTP contracts are verified separately by the backend integration suite.

---

## Screenshots / Demonstration

### Hero Showcase, Spotlight Widget & KPI Summary
![JobTrail Hero Dashboard](screenshots/hero-dashboard.png)

### Filter Toolbar & Application Pipeline Grid
![JobTrail Applications Grid](screenshots/applications-grid.png)

---

## AI Development Experience (Code0 VS Code Extension)

I used the [Code0 (CodeZero) VS Code Extension (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0) inside VS Code (connected via OpenRouter) to audit the full-stack architecture, backend validation/aggregation logic, React accessibility and UX, automated test coverage, and serverless deployment configuration. Code0 ran in review/ask-first mode—I declined an unsolicited extra file creation (`ARCHITECTURE_SUMMARY.md`) and independently verified every finding against the actual source files.

### Documented Code0 Activities

1. **Activity 1 — Full-Stack Architecture & CRUD Request Flow Tracing**
   - *How Code0 helped:* Explored the repository layout across `client/` and `server/` and traced the end-to-end flow for creating (`POST /api/applications`), updating (`PUT /api/applications/:id`), and transitioning (`PATCH /api/applications/:id/status`) applications from `client/src/api/applicationsApi.js` through Express routes, controllers, services, and Mongoose models to MongoDB.
   - *What I independently verified:* Declined CodeZero's draft write to `ARCHITECTURE_SUMMARY.md` to keep the repo uncluttered, and checked two minor inaccuracies in its summary against the source code: `applicationsApi.js` exists only under `client/src/api/` (not `server/src/api/`), and `status` enum validation lives in `server/src/models/Application.js` and `server/src/services/applicationService.js` rather than the controller.
   - *Final outcome:* Confirmed the layered architecture (Router → Controller → Service → Model) and embedded `timeline` audit trail design match the implementation and README diagram.

2. **Activity 2 — Backend Validation, Overdue Filtering & Stats Aggregation Audit**
   - *How Code0 helped:* Reviewed `server/src/utils/validators.js` and `server/src/services/applicationService.js` for edge cases in salary range validation, overdue follow-up filtering, and the `$facet` pipeline behind `GET /api/applications/stats`.
   - *What I independently verified:* Cross-checked the exact logic in `validators.js` (lines 41–75) and `applicationService.js`. Confirmed `Number(true)` / `Number(false)` coerce to `1` / `0` instead of being rejected, `salaryMin`/`salaryMax` have no upper bound, `query.overdue === 'true'` is case-sensitive, and unknown enum values would be counted in `total` while omitted from `byStatus`/`byWorkMode`. Also confirmed empty-collection handling, division-by-zero protection on `interviewRate`, and null/closed-stage exclusions for overdue follow-ups work correctly.
   - *Final outcome:* Captured concrete hardening items (strict boolean rejection, optional max salary cap, case-insensitive `overdue` parsing, and an `"other"` bucket for legacy enum values) for future iterations.

3. **Activity 3 — React Accessibility & UX Review**
   - *How Code0 helped:* Inspected `client/src/components/ApplicationFormModal.jsx` and `client/src/components/HeroShowcase.jsx` and produced prioritized accessibility and UX recommendations.
   - *What I independently verified:* Reviewed both components and confirmed the existing baselines (`htmlFor`/`id` label associations, `noValidate` with custom inline validation, `role="button"` + keyboard `Enter`/`Space` handling on spotlight cards, and `formatMonthDay` null fallback) alongside real gaps (no `aria-pressed` on nav-pill filter toggles, no `role="alert"` on inline error spans, no `inputMode="numeric"` or `autocomplete` attributes, and no autofocus/focus-trap on modal open).
   - *Final outcome:* Prioritized low-effort accessibility improvements (`aria-pressed`, `role="alert"`, `inputMode`, `autocomplete`, and initial modal focus) separate from larger enhancements like URL-synced filters and focus trapping.

4. **Activity 4 — Test Coverage Gap Analysis & Serverless Deployment Review**
   - *How Code0 helped:* Audited `server/tests/applications.test.js`, `server/src/vercel.js`, and `server/src/routes/healthRoutes.js` to identify untested API workflows and serverless MongoDB connection edge cases.
   - *What I independently verified:* Confirmed genuine test gaps in `applications.test.js` (`PUT /api/applications/:id`, `GET /api/applications/:id`, `POST /api/applications/:id/timeline` validation errors, `DELETE` on a nonexistent ID, empty-collection stats, and pagination clamping). Also corrected two nuances against the real files: `ensureDatabaseConnection()` in `server/src/config/db.js` already checks `mongoose.connection.readyState === 1` before reusing a connection, and `server/src/routes/healthRoutes.js` explicitly calls `ensureDatabaseConnection()` when running on Vercel with `MONGODB_URI` configured.
   - *Final outcome:* Validated that the live Vercel deployment (`https://jobtrail-mern.vercel.app/api/health`) reports `database: "connected"` while logging clear next steps (adding `PUT`/edge-case tests, retry/backoff with distinct error codes, and explicit `maxPoolSize`) for production hardening.
