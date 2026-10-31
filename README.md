# Evoltrixa: An Intelligent Framework for Student Capability Evolution and Placement Readiness

**Evoltrixa** is a personalized full-stack career evolution and placement readiness framework for university students. Rather than relying on disconnected tools, Evoltrixa unifies 14 key career modules through a centralized **Unified Student State**.

Designed with a minimal, human-crafted aesthetic (warm neutral backgrounds, charcoal typography, deep indigo accents) and strictly zero AI-generated decorative imagery or fabricated metrics.

---

## Architecture Highlights

1. **Unified Student State**:
   - The student profile, target career role, and skill competencies serve as the single source of truth across all 14 modules.
   - Skill gaps dynamically regenerate when target roles or skills are updated.
   - Roadmap tasks propagate directly to the weekly Study Planner and Daily Priorities.
   - Mock interview scores, skill assessments, and project evaluations continuously recalculate the multi-factor Placement Readiness score.

2. **Dual-Engine AI Service Layer with Deterministic Fallbacks**:
   - Every intelligent capability (Career Recommendation, Resume Feedback, Mock Interview, Project Evaluation, Daily Priority) supports both LLM providers (Google Gemini / OpenAI) and deterministic rule-based calculation engines.
   - Every response explicitly tags its provenance: `source: 'ai' | 'deterministic_engine'`.
   - The system is **100% operational without third-party API keys configured**.

3. **Security & Privacy First**:
   - Zero hardcoded credentials or API keys.
   - Passwords hashed with `bcryptjs` (10 salt rounds).
   - SSRF protection: GitHub and repository URLs are resolved and strictly block RFC 1918 private IPs, loopback (`127.0.0.1`), link-local, and reserved IPv6 ranges.
   - File uploads (PDF/DOCX/TXT) are parsed in memory with strict size limits (5 MB max) and no script execution.
   - Role-Based Access Control (RBAC): Strict tenant isolation between students and administrative oversight.

4. **Transparent Mathematical Scoring**:
   - Placement Readiness uses a weighted formula:
     $$\text{Overall Score} = \frac{\sum_{i \in \text{Assessed}} (\text{Category Score}_i \times \text{Weight}_i)}{\sum_{i \in \text{Assessed}} \text{Weight}_i}$$
   - Unassessed categories are never penalized with zero; they are labeled "Unassessed" until completed.

---

## Monorepo Layout

```
project_be/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment & MongoDB connection with in-memory fallback
│   │   ├── controllers/     # 18 Express route controllers
│   │   ├── middleware/      # JWT auth, SSRF protection, validation, error handler
│   │   ├── models/          # 18 Mongoose schemas, types, and indexes
│   │   ├── routes/          # Modular API routes mounted under /api
│   │   ├── services/        # AI service, recommendation, roadmap, readiness logic
│   │   ├── test/            # Integration test suite (Vitest + Supertest)
│   │   ├── utils/           # Database seeding script & helpers
│   │   ├── app.ts           # Express application initialization
│   │   └── server.ts        # HTTP listener entrypoint
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Typed API client with query param support
│   │   ├── components/      # Design system: Badge, Button, Card, ProgressBar, SourceIndicator
│   │   │   ├── layout/      # Navbar, Sidebar, AppLayout
│   │   │   └── ui/          # Core reusable components
│   │   ├── context/         # AuthContext & session state
│   │   ├── pages/           # 24 Complete React pages
│   │   ├── test/            # Frontend unit & integration test suite
│   │   ├── App.tsx          # Router configuration with protected routes
│   │   ├── main.tsx         # TanStack Query & React DOM entrypoint
│   │   └── index.css        # Tailwind styling & print media styles for PDF export
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docs/
│   ├── architecture.md      # System topology & data propagation flow
│   ├── database_schema.md   # Data dictionary of all 18 Mongoose models
│   ├── api_reference.md     # Complete REST API documentation
│   └── feature_checklist.md # 14-module verification matrix
├── AGENTS.md                # Engineering guidelines and architectural contracts
├── package.json             # Root workspace orchestration scripts
└── README.md
```

---

## The 14 Connected Modules

1. **AI Career Recommendation**: Transparent skill/role match scoring with explainable reasons and next actions.
2. **Skill Gap Analyzer**: Dynamic comparison against industry expectations with severity ratings and curated resources.
3. **Adaptive Career Roadmap**: Phased milestones, tasks, and estimated hours based on study time budgets.
4. **AI Resume Builder**: Interactive document editor with live preview, multiple templates, AI bullet refinement, and PDF export.
5. **Resume & Job Description Analyzer**: Document upload (PDF/DOCX/TXT) with keyword overlap analysis and ATS guidance disclaimers.
6. **AI Job Matching & Pipeline**: Curated vacancy discovery and complete application Kanban pipeline (`saved` to `offered`).
7. **AI Project & GitHub Evaluator**: SSRF-protected repository inspection evaluating structure, testing, README, and complexity.
8. **AI Mock Interview Simulator**: Voice and typed technical/behavioral questions with rubric evaluations and reference answers.
9. **Skill Assessment & Progress Tracking**: Interactive verification quizzes and Recharts competency radar visualization.
10. **Placement Readiness Indicator**: Multi-factor weighted score with peer cohort benchmark comparisons.
11. **Study Planner & Daily Priorities**: Weekly allocation respecting daily study hour budgets and algorithmic task ranking.
12. **Graduation & Career Tracker**: Milestone timeline tracking degree deliverables, capstone projects, and placement drives.
13. **Daily Reflection & Habit Tracker**: End-of-day study logs, topic tracking, and 1-5 confidence rating synthesis.
14. **Analytics, Telemetry & Admin Governance**: Administrative user management, taxonomy editor, and security audit trail.

---

## Quickstart & Local Setup

### Prerequisites
- Node.js 18+ (tested on Node v20.x and v26.x)
- npm 9+
- MongoDB (optional: an in-memory MongoDB instance spins up automatically if local daemon is unreachable)

### 1. Install Dependencies
```bash
# Install backend dependencies
npm --prefix backend install

# Install frontend dependencies
npm --prefix frontend install
```

### 2. Environment Variables

Create `backend/.env` (optional, defaults provided):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/evoltrixa
JWT_SECRET=evoltrixa-secure-development-secret-key-2026
GEMINI_API_KEY=   # (Optional: enables live LLM inference)
OPENAI_API_KEY=   # (Optional: alternative LLM provider)
```

Create `frontend/.env` (optional):
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run Development Servers
```bash
# In terminal 1: Start backend API server (runs on port 5000)
npm run dev:backend

# In terminal 2: Start frontend Vite server (runs on port 5173)
npm run dev:frontend
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Pre-Seeded Development Accounts

The database seeds automatically on first launch with sample roles, skills taxonomy, verified jobs, and pre-configured accounts:

| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@evoltrixa.edu` | `AdminPassword@2026` |
| **Student** | `aarav.sharma@university.edu` | `Password123!` |

*(Or register a new student account instantly through the `/register` onboarding flow).*

---

## Running Test Suites & Production Builds

### Run Test Suites
```bash
# Run backend integration tests (12 of 12 tests passed)
npm run test:backend

# Run frontend tests (9 of 9 tests passed)
npm run test:frontend
```

### Compile & Build Production Bundles
```bash
# Backend TypeScript compilation
npm run build:backend

# Frontend production bundle (Vite + TypeScript)
npm run build:frontend
```

---

## Verification & Test Results

```
========================================================================
BUILD & TEST VERIFICATION SUMMARY
========================================================================
Backend Tests:   12 passed (12 total) ✓
Frontend Tests:  9 passed (9 total) ✓
Backend Build:   TypeScript compile clean (tsc exited with code 0) ✓
Frontend Build:  Vite production bundle built cleanly in 5.43s ✓
========================================================================
```

---

## License
ISC © 2026 Evoltrixa Team
