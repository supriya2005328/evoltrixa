# Evoltrixa — Agent & Developer Engineering Guide

## Project Overview
**Evoltrixa** is an intelligent full-stack career evolution and placement readiness framework for students. It unifies 14 key career modules through a centralized shared data model.

## Monorepo Layout
- `backend/`: Node.js, Express, TypeScript, Mongoose ODM, Zod validation, JWT authentication.
- `frontend/`: React, Vite, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Recharts, Lucide React.
- `docs/`: System architecture, database schemas, API references, deployment guide, and feature verification checklists.

## Core Architectural Rules
1. **Unified Student State**:
   - The student profile, target career role, and skill competencies serve as the single source of truth across all modules.
   - Skill gaps dynamically regenerate when target roles or skills are updated.
   - Roadmap tasks propagate to the Study Planner and Daily Priorities.
   - Mock interview scores, skill assessments, and project evaluations feed the Placement Readiness score.
2. **AI Service Layer with Deterministic Fallbacks**:
   - Every AI-powered module (Career Recommendation, Resume Feedback, Mock Interview, Project Evaluation, Daily Priority) supports both LLM providers (Google Gemini / OpenAI) and deterministic rule-based calculation engines.
   - Every response explicitly tags its provenance: `source: 'ai' | 'deterministic_engine'`.
   - The system is 100% operational even without third-party API keys configured.
3. **Security & Privacy First**:
   - Zero hardcoded credentials.
   - Passwords hashed with bcrypt (salt rounds: 10).
   - SSRF protection: GitHub/repository URL inputs are validated and strictly block private/local IP ranges.
   - Student reflections and private resume documents are inaccessible to other students.
   - File uploads are validated by mime-type and size.
4. **Design Philosophy**:
   - Human-crafted, minimal, clean aesthetic.
   - Warm neutral backgrounds, charcoal text, deep indigo accent.
   - Strictly no fake avatars, neon glassmorphism, or non-functional placeholder buttons.

## Environment Variables
- `backend/.env`:
  - `PORT=5000`
  - `MONGODB_URI=mongodb://localhost:27017/evoltrixa` (falls back automatically to in-memory MongoDB if local daemon is unreachable)
  - `JWT_SECRET=...`
  - `GEMINI_API_KEY=` (optional, enables live LLM inference)
  - `OPENAI_API_KEY=` (optional)
  - `GITHUB_TOKEN=` (optional for higher rate limits)
- `frontend/.env`:
  - `VITE_API_URL=http://localhost:5000/api`

## Running Locally
```bash
# Install root dependencies
npm install

# Run backend development server
npm run dev:backend

# Run frontend development server
npm run dev:frontend

# Run test suites
npm run test:backend
npm run test:frontend
```
