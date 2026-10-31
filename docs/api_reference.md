# Evoltrixa REST API Reference

## Base URL
All API requests are prefixed with `/api` (or configured via `PORT` environment variable, default `http://localhost:5000/api`).

## Authentication & Headers
- **Cookies**: HTTP-only `token` cookie is automatically set on `/auth/login` and `/auth/register`.
- **Bearer Token**: Alternatively pass `Authorization: Bearer <token>` in the request header.
- **Content-Type**: `application/json` (or `multipart/form-data` for file uploads).

---

## 1. Authentication & Profile (`/auth`, `/students`)

### `POST /auth/register`
Create a new student account and initialize their student profile.
- **Body**:
  ```json
  {
    "fullName": "Aarav Sharma",
    "email": "aarav.sharma@university.edu",
    "password": "Password123!",
    "college": "National Institute of Technology",
    "degree": "B.Tech",
    "branch": "Computer Science and Engineering",
    "graduationYear": 2026
  }
  ```
- **Response `201 Created`**: Returns `{ user, token }`.

### `POST /auth/login`
Authenticate a student or administrator.
- **Body**: `{ "email": "...", "password": "..." }`
- **Response `200 OK`**: Returns `{ user, token }`.

### `GET /auth/me`
Get the current authenticated user and their profile summary.
- **Response `200 OK`**: `{ user, profile }`

### `POST /auth/logout`
Clear the session cookie and invalidate client state.
- **Response `200 OK`**: `{ "message": "Logged out successfully" }`

### `GET /students/profile`
Get full student profile with academic history, target role, and study parameters.
- **Response `200 OK`**: `{ profile }`

### `PUT /students/profile`
Update student profile parameters (e.g. target role, available study hours, location).
- **Body**:
  ```json
  {
    "targetRole": "Full Stack Engineer",
    "availableStudyHours": 4,
    "preferredLocation": "Bengaluru / Remote",
    "bio": "Aspiring engineer focused on scalable systems."
  }
  ```

---

## 2. Career Recommendation (`/careers`)

### `GET /careers/roles`
Retrieve all canonical career roles in the platform taxonomy.
- **Response `200 OK`**: Array of career roles with required skills and salary benchmarks.

### `GET /careers/recommendations`
Generate explainable career role recommendations based on the student's profile and competencies.
- **Query Params**: `?forceRefresh=true` (optional)
- **Response `200 OK`**:
  ```json
  {
    "recommendations": [
      {
        "roleTitle": "Full Stack Engineer",
        "matchScore": 88,
        "matchReasons": ["Strong foundation in React & TypeScript", "Completed Node.js backend project"],
        "strengths": ["REST API Architecture", "Frontend Component Design"],
        "missingSkills": ["Docker & CI/CD", "Redis Caching"],
        "recommendedNextActions": ["Complete Docker Containerization module"]
      }
    ],
    "source": "deterministic_engine"
  }
  ```

---

## 3. Skill Gap Analyzer (`/skill-gaps`)

### `GET /skill-gaps`
Compare student skills against requirements of the currently selected target role.
- **Response `200 OK`**:
  ```json
  {
    "targetRole": "Full Stack Engineer",
    "overallReadiness": 72,
    "gaps": [
      {
        "skillName": "Docker",
        "currentProficiency": "missing",
        "targetProficiency": "intermediate",
        "gapSeverity": "critical",
        "recommendedAction": "Learn multi-stage Docker builds and docker-compose.",
        "suggestedResources": [...]
      }
    ]
  }
  ```

---

## 4. Adaptive Career Roadmap (`/roadmaps`)

### `GET /roadmaps/current`
Get or generate the student's personalized phased learning roadmap.
- **Response `200 OK`**: Returns phases, tasks, subtasks, estimated hours, and overall progress.

### `PATCH /roadmaps/tasks/:taskId/toggle`
Toggle completion state of a specific roadmap task. Triggers automatic recalculation of roadmap progress and placement readiness.
- **Response `200 OK`**: Updated roadmap object with recalculated progress.

---

## 5. Resume Builder & Analyzer (`/resumes`)

### `GET /resumes`
Retrieve all saved resume versions for the student.

### `POST /resumes`
Create or update an interactive structured resume.
- **Body**: Includes `title`, `template`, `personalInfo`, `education`, `skills`, `projects`, `experience`.

### `POST /resumes/analyze`
Evaluate ATS keyword alignment and content structure against a provided job description.
- **Upload**: `multipart/form-data` with `file` (PDF, DOCX, TXT) OR JSON body with `{ resumeText, jobDescription }`.
- **Response `200 OK`**:
  ```json
  {
    "matchPercentage": 78,
    "matchedKeywords": ["React", "TypeScript", "Node.js", "Express"],
    "missingKeywords": ["GraphQL", "Kubernetes", "AWS Lambda"],
    "strengths": ["Clear quantifiable achievements in project section"],
    "improvements": ["Add metrics for database performance optimization"],
    "source": "deterministic_engine",
    "disclaimer": "This score is an estimate based on keyword frequency and structural heuristics. It is not an official ATS guarantee."
  }
  ```

---

## 6. Job Discovery & Application Pipeline (`/jobs`)

### `GET /jobs`
List available verified openings with filtering options.
- **Query Params**: `?search=react&type=Full-Time&location=Remote`
- **Response `200 OK`**: Array of job opportunities with match explanations.

### `GET /jobs/applications`
Get student's application Kanban pipeline across statuses: `saved`, `planned`, `applied`, `assessment`, `interview`, `offered`, `rejected`.

### `POST /jobs/applications`
Track a new job application.
- **Body**: `{ "jobId": "...", "status": "applied", "appliedDate": "2026-10-30" }`

### `PATCH /jobs/applications/:id/status`
Update status of an active job application.

---

## 7. Project & GitHub Evaluator (`/projects`)

### `POST /projects/evaluate`
Submit a public GitHub repository URL or manual project description for rubric evaluation.
- **Body**:
  ```json
  {
    "repositoryUrl": "https://github.com/example/fullstack-app",
    "title": "E-Commerce Microservices",
    "techStack": ["Node.js", "React", "MongoDB"]
  }
  ```
- **Validation**: Strict SSRF verification blocks local/private IP ranges.
- **Response `200 OK`**: Transparent breakdown of README clarity, structure, testing evidence, and complexity.

---

## 8. Mock Interview Simulator (`/interviews`)

### `POST /interviews/start`
Initialize a new interview session.
- **Body**: `{ "targetRole": "Full Stack Engineer", "type": "technical", "difficulty": "intermediate" }`

### `POST /interviews/:sessionId/answer`
Submit a typed or voice-transcribed answer to the current question.
- **Body**: `{ "answer": "..." }`
- **Response `200 OK`**: Evaluates relevance, correctness, and completeness; provides feedback, ideal answer, and advances to the next question.

---

## 9. Skill Assessment & Radar Progress (`/skills`)

### `GET /skills/my-skills`
Retrieve all student skills with verified status and numerical scores for Recharts radar visualization.

### `POST /skills/verify`
Take a deterministic verification quiz for a specific skill to level up verified proficiency.
- **Body**: `{ "skillName": "TypeScript", "answers": [...] }`

---

## 10. Placement Readiness Indicator (`/readiness`)

### `GET /readiness`
Retrieve the student's multi-factor placement readiness score, category factor breakdown, and benchmark percentiles.
- **Response `200 OK`**:
  ```json
  {
    "overallScore": 76,
    "band": "Placement Ready",
    "factors": {
      "skillCompetency": { "score": 82, "weight": 0.30, "isAssessed": true },
      "projectQuality": { "score": 75, "weight": 0.25, "isAssessed": true },
      "mockInterview": { "score": 70, "weight": 0.20, "isAssessed": true },
      "resumeQuality": { "score": 78, "weight": 0.15, "isAssessed": true },
      "roadmapConsistency": { "score": 85, "weight": 0.10, "isAssessed": true }
    },
    "benchmarkComparison": { "cohortAverage": 64, "percentile": 82 }
  }
  ```

---

## 11. Study Planner & Daily Priorities (`/study-planner`, `/daily-priorities`)

### `GET /study-planner/current`
Get weekly day-by-day study schedule enforcing the daily study hour budget.

### `GET /daily-priorities/today`
Retrieve algorithmically prioritized tasks for today with explainable urgency reasons.
- **Query Params**: `?refresh=true` (force recalculation)

### `PATCH /daily-priorities/:id/complete`
Mark a daily priority task as completed.

---

## 12. Graduation Tracker & Daily Reflections (`/graduation`, `/reflections`)

### `GET /graduation/milestones`
Get degree and placement timeline milestones.

### `POST /reflections`
Submit a daily learning log with hours spent, topics learned, confidence rating (1-5), and next-day goals.

---

## 13. Administration & Telemetry (`/admin`)
*Requires `role: 'admin'`*

### `GET /admin/telemetry`
Platform metrics: total registered students, active roadmaps, completed assessments, and average placement readiness.

### `GET /admin/users`
Directory of all registered accounts with role mutation and profile inspection.

### `GET /admin/audit-logs`
Security compliance and system mutation audit logs.
