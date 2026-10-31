# Evoltrixa System Architecture & Technical Specification

## 1. Executive Overview

**Evoltrixa** is an enterprise-grade full-stack framework engineered for student capability evolution and placement readiness. Unlike disjointed point solutions, Evoltrixa unites 14 core career-readiness modules around a **Single Source of Truth: The Unified Student State**.

```mermaid
flowchart TD
    subgraph Client ["Frontend Architecture (React 18 + Vite + Tailwind)"]
        UI[Minimalist UI System]
        Router[React Router 7]
        Query[TanStack React Query Cache]
        AuthCtx[Auth Context & Session Manager]
    end

    subgraph API ["Backend API Gateway (Express + TypeScript)"]
        AuthMid[JWT & RBAC Middleware]
        ValMid[Zod Request Validation]
        SSRF[SSRF Protection Layer]
        ErrMid[Centralized Error Handler]
        Controllers[Module Route Controllers]
    end

    subgraph CoreEngine ["Core Business Logic & AI Layer"]
        UnifiedState[Unified Student State Store]
        DualEngine[AI Service Layer: Gemini / OpenAI]
        DetEngine[Deterministic Rule-Based Calculation Engine]
        ReadinessEngine[Normalized Weighted Placement Calculator]
    end

    subgraph Persistence ["Persistence Layer (MongoDB)"]
        Mongoose[Mongoose Schemas & Indexes]
        LocalMongo[Local MongoDB Daemon]
        MemMongo[In-Memory MongoDB Server Fallback]
    end

    UI --> Router --> Query --> AuthCtx
    Query -->|REST / JSON| API
    API --> AuthMid --> ValMid --> SSRF --> Controllers
    Controllers --> CoreEngine
    DualEngine -->|Provenance: 'ai'| Controllers
    DetEngine -->|Provenance: 'deterministic_engine'| Controllers
    CoreEngine --> Persistence
    LocalMongo -.->|Fallback on error| MemMongo
```

---

## 2. Core Architectural Principles

### 2.1 Unified Student State & Data Propagation
The student profile, target career role, and skill competencies serve as the single source of truth across all 14 modules:
1. **Target Role Selection**: When a student selects or switches a target role, the **Skill Gap Analyzer** dynamically regenerates required vs. current skill competencies.
2. **Skill Gap Propagation**: Identified missing skills and gaps propagate to the **Adaptive Career Roadmap**, automatically generating prioritized learning phases.
3. **Roadmap to Study Planner**: Roadmap milestones and tasks schedule directly into the weekly **Study Planner**, respecting the student's daily available study hours.
4. **Dynamic Placement Readiness**: As a student completes roadmap tasks, submits GitHub projects, completes skill quizzes, or finishes mock interviews, the **Placement Readiness Engine** recalculates their multidimensional readiness score in real time.

```mermaid
flowchart LR
    Profile[Student Profile & Role] -->|Generates| Gaps[Skill Gap Analysis]
    Gaps -->|Schedules| Roadmap[Adaptive Roadmap]
    Roadmap -->|Allocates| Planner[Study Planner & Daily Priorities]
    Quizzes[Skill Quizzes] -->|Feeds| Readiness[Placement Readiness Score]
    Projects[GitHub Projects] -->|Feeds| Readiness
    Interviews[Mock Interviews] -->|Feeds| Readiness
    Resume[Resume Quality] -->|Feeds| Readiness
```

### 2.2 Dual-Engine AI Architecture with Deterministic Fallbacks
Every intelligent capability in Evoltrixa operates under a **Dual-Engine Model**:
- **Primary Inference**: When configured with `GEMINI_API_KEY` or `OPENAI_API_KEY`, the system leverages modern LLMs for natural language explanations, tailored resume bullet phrasing, and context-aware interview coaching.
- **Deterministic Engine**: If third-party API keys are missing, network connectivity fails, or rate limits are reached, the platform seamlessly engages built-in deterministic algorithms (heuristic rubrics, AST/regex keyword matching, TF-IDF term overlap, STAR behavioral structure analyzers).
- **Explicit Provenance**: Every API response and UI card explicitly flags whether its output originated from `'ai'` or `'deterministic_engine'`, ensuring complete transparency for students and placement evaluators.

### 2.3 Transparent Readiness Score Formula
To eliminate fabricated scores and bias, Placement Readiness uses a mathematically sound weighted calculation:

$$\text{Overall Score} = \frac{\sum_{i \in \text{Assessed}} (\text{Category Score}_i \times \text{Weight}_i)}{\sum_{i \in \text{Assessed}} \text{Weight}_i}$$

Where the categories and weights are:
- **Skill Competency**: 30% weight
- **Project Evaluation**: 25% weight
- **Mock Interview Performance**: 20% weight
- **Resume ATS Alignment**: 15% weight
- **Roadmap Consistency & Study Discipline**: 10% weight

**Zero-Penalty Principle**: If a student has not yet taken a mock interview or submitted a project, that category is marked as `"Unassessed"`. Its weight is dynamically excluded from the denominator so students are not penalized with a 0 score for unattempted modules.

---

## 3. Security & Data Protection Architecture

### 3.1 Authentication & Authorization
- **Token Strategy**: Stateless JSON Web Tokens (JWT) stored in HTTP-only cookies and supported via `Authorization: Bearer <token>` headers for API clients.
- **Password Security**: Passwords hashed using `bcryptjs` with 10 salt rounds. Plaintext passwords never touch logs or databases.
- **Role-Based Access Control (RBAC)**: Two explicit roles (`student` and `admin`). Students can only access and mutate their own records; cross-tenant queries enforce `{ studentId: req.user.id }`.
- **Admin Governance**: Administrators have protected access to user telemetry, taxonomy editing, skill creation, and system audit logs.

### 3.2 SSRF (Server-Side Request Forgery) Protection
The Project and GitHub Evaluator inspects student repository URLs. To prevent SSRF attacks against internal network resources:
- Protocols must strictly be `http:` or `https:`.
- Hostnames are resolved to IPv4/IPv6 addresses and verified against private, loopback, link-local, and reserved ranges:
  - `127.0.0.0/8` (Loopback)
  - `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` (RFC 1918 Private)
  - `169.254.0.0/16` (Link-local)
  - `::1`, `fc00::/7`, `fe80::/10` (IPv6 Private/Link-local)
- Requests to blocked destinations are terminated before socket connection with `400 Bad Request`.

### 3.3 Safe Document Parsing & File Uploads
- Resumes uploaded in PDF, DOCX, and TXT formats are processed entirely in memory via `multer.memoryStorage()`.
- Maximum file size is strictly enforced (5 MB).
- Macro execution and embedded script execution are disabled; documents are converted to clean text streams before analysis.

---

## 4. UI/UX Design System Specification

### 4.1 Aesthetic Foundation
- **Background**: Soft warm neutral (`#fcfbf9`), avoiding harsh cold whites or eye-straining dark neon palettes.
- **Card Styling**: Clean white surfaces (`#ffffff`), subtle 1px border (`#e7e5e4` / `stone-200`), minimal drop shadows (`shadow-xs`), modest 6px to 8px border radii.
- **Typography**: Inter / system sans-serif hierarchy, charcoal text (`#1c1917` / `stone-900` for headings, `#44403c` / `stone-700` for body, `#78716c` / `stone-500` for metadata).
- **Accent Color**: Deep Indigo (`#4f46e5` / `indigo-600`), reserved for primary actions, focused tabs, and verified status badges.
- **Human-Crafted Standard**: Strictly no fake user avatars, glowing AI brains, neon glassmorphism, or non-functional placeholder buttons.
