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

> **[ACTION REQUIRED BEFORE SUBMISSION]:** Install and use the [Code0 VS Code Extension (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0) inside VS Code while reviewing, extending, debugging, or testing this repository, then replace the template entries below with the 3–5 specific activities you performed.

### Documented Code0 Activities (Template)

1. **Activity 1 — Application Understanding & Architecture Review**
   - *How Code0 helped:* `<Describe how you used Code0 to inspect routes, services, or React state flow>`
   - *What I independently verified:* `<Describe what files/endpoints/behavior you checked manually>`
   - *Final outcome:* `<Resulting insight or improvement>`

2. **Activity 2 — Component or Feature Enhancement**
   - *How Code0 helped:* `<Describe a React component or feature you built/modified with Code0>`
   - *What I independently verified:* `<Describe UI testing, edge cases, or prop/state checks you ran>`
   - *Final outcome:* `<Final working feature>`

3. **Activity 3 — API / Database Integration & Validation**
   - *How Code0 helped:* `<Describe how Code0 assisted with Mongoose schema, aggregation, or validation>`
   - *What I independently verified:* `<Describe API payloads, status codes, and DB state you verified>`
   - *Final outcome:* `<Final working endpoint/query>`

4. **Activity 4 — Debugging, Refactoring, or Testing**
   - *How Code0 helped:* `<Describe a bug fix, refactor, or test case written with Code0>`
   - *What I independently verified:* `<Describe test commands run and outputs observed>`
   - *Final outcome:* `<Verified passing checks>`
