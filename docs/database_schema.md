# Evoltrixa Database Schema & Data Dictionary

## 1. Overview
Evoltrixa uses MongoDB with Mongoose ODM for type-safe persistence, schema validation, and indexing. All collections adhere to strict referential integrity through ObjectId references and composite compound indexes.

```mermaid
erDiagram
    USER ||--o{ STUDENT_PROFILE : "has profile"
    USER ||--o{ AUDIT_LOG : "triggers"
    STUDENT_PROFILE ||--o{ STUDENT_SKILL : "acquires"
    STUDENT_PROFILE ||--o{ CAREER_RECOMMENDATION : "receives"
    STUDENT_PROFILE ||--o{ SKILL_GAP_ANALYSIS : "analyzes"
    STUDENT_PROFILE ||--o{ ROADMAP : "follows"
    STUDENT_PROFILE ||--o{ RESUME : "builds"
    STUDENT_PROFILE ||--o{ JOB_APPLICATION : "tracks"
    STUDENT_PROFILE ||--o{ PROJECT : "creates"
    STUDENT_PROFILE ||--o{ INTERVIEW_SESSION : "conducts"
    STUDENT_PROFILE ||--o{ SKILL_ASSESSMENT : "attempts"
    STUDENT_PROFILE ||--o{ PLACEMENT_READINESS : "evaluates"
    STUDENT_PROFILE ||--o{ STUDY_PLAN : "plans"
    STUDENT_PROFILE ||--o{ GRADUATION_MILESTONE : "achieves"
    STUDENT_PROFILE ||--o{ DAILY_REFLECTION : "logs"
    STUDENT_PROFILE ||--o{ DAILY_PRIORITY : "prioritizes"
    CAREER_ROLE ||--o{ SKILL : "requires"
    JOB ||--o{ JOB_APPLICATION : "receives"
```

---

## 2. Model Specifications

### 2.1 User (`users`)
Stores authentication credentials, account roles, and security verification states.

| Field | Type | Validation / Constraints | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto-generated PK | Unique identifier |
| `email` | String | Required, Unique, Lowercase, Trimmed, Valid Email | Student / Admin email |
| `password` | String | Required, Min length 6, Hashed (bcrypt) | Hashed password |
| `role` | String | Enum: `['student', 'admin']`, Default: `'student'` | Access role |
| `isEmailVerified` | Boolean | Default: `false` | Email verification flag |
| `lastLogin` | Date | Optional | Last timestamp of authentication |
| `createdAt` | Date | Auto-timestamp | Account creation timestamp |
| `updatedAt` | Date | Auto-timestamp | Last update timestamp |

**Indexes**:
- `{ email: 1 }` (Unique)

---

### 2.2 StudentProfile (`student_profiles`)
The primary entity of the **Unified Student State**. Stores academic history, target role, study parameters, and career deadlines.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `userId` | ObjectId | Ref: `User`, Required, Unique | Associated user account |
| `fullName` | String | Required, Trimmed | Student full name |
| `college` | String | Required, Trimmed | Institution / University name |
| `degree` | String | Required, Trimmed | Degree program (e.g. B.Tech, MCA) |
| `branch` | String | Required, Trimmed | Branch / Major (e.g. Computer Science) |
| `graduationYear` | Number | Required, Min: 2020, Max: 2035 | Expected graduation year |
| `targetRole` | String | Required, Default: `'Full Stack Engineer'` | Current target career role |
| `targetRoleId` | ObjectId | Ref: `CareerRole`, Optional | Link to canonical career role |
| `preferredLocation` | String | Default: `'Remote / Flexible'` | Work location preference |
| `availableStudyHours`| Number | Required, Min: 1, Max: 16, Default: 4 | Daily hours dedicated to learning |
| `careerDeadlines` | Date | Optional | Target placement deadline date |
| `onboardingCompleted`| Boolean | Default: `false` | Onboarding completion flag |
| `bio` | String | Optional, Max: 500 chars | Short professional summary |

**Indexes**:
- `{ userId: 1 }` (Unique)
- `{ targetRole: 1 }`

---

### 2.3 Skill & StudentSkill (`skills`, `student_skills`)
Canonical taxonomy of industry competencies and student proficiency trackings.

**Skill Schema**:
- `name`: String (Unique, Indexed)
- `category`: Enum: `['frontend', 'backend', 'database', 'devops', 'mobile', 'ai_ml', 'core_cs', 'soft_skills']`
- `description`: String
- `learningResources`: Array of `{ title, url, type: ['article', 'video', 'course', 'documentation'], durationHours }`

**StudentSkill Schema**:
- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `skillId`: ObjectId (Ref: `Skill`, Indexed)
- `skillName`: String
- `proficiency`: Enum: `['beginner', 'intermediate', 'advanced', 'expert']` (Mapped to 1-4 numeric scale)
- `verifiedByAssessment`: Boolean (Default: `false`)
- `assessmentScore`: Number (0-100)
- `lastAssessedAt`: Date

**Compound Indexes**:
- `{ studentId: 1, skillId: 1 }` (Unique)

---

### 2.4 CareerRole (`career_roles`)
Canonical career pathways with baseline requirement profiles.

- `title`: String (Unique, e.g., 'Full Stack Engineer', 'Backend Specialist', 'DevOps & Cloud Engineer')
- `slug`: String (Unique slug for routing)
- `description`: String
- `department`: String (e.g. 'Software Engineering', 'Infrastructure', 'Data & AI')
- `requiredSkills`: Array of `{ skillName, minimumProficiency: ['beginner', 'intermediate', 'advanced', 'expert'], isCore: boolean }`
- `experienceLevel`: Enum: `['entry_level', 'internship', 'associate']`
- `typicalInterviewTopics`: Array of Strings
- `salaryRangeEstimate`: `{ currency: 'INR', min: 600000, max: 1400000 }`

---

### 2.5 CareerRecommendation (`career_recommendations`)
Stores generated recommendations with explainable scores and provenance.

- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `recommendations`: Array of:
  - `roleId`: ObjectId (Ref: `CareerRole`)
  - `roleTitle`: String
  - `matchScore`: Number (0-100)
  - `matchReasons`: Array of Strings
  - `strengths`: Array of Strings
  - `missingSkills`: Array of Strings
  - `recommendedNextActions`: Array of Strings
- `source`: Enum: `['ai', 'deterministic_engine']`
- `model`: Optional String (e.g., 'Gemini 1.5 Pro' or 'Rule-Based Taxonomy Engine')

---

### 2.6 SkillGapAnalysis (`skill_gap_analyses`)
Compares student competencies against a target role's expectations.

- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `targetRole`: String
- `overallReadiness`: Number (0-100)
- `gaps`: Array of:
  - `skillName`: String
  - `currentProficiency`: String ('missing', 'beginner', 'intermediate', 'advanced', 'expert')
  - `targetProficiency`: String
  - `gapSeverity`: Enum: `['none', 'low', 'medium', 'high', 'critical']`
  - `recommendedAction`: String
  - `suggestedResources`: Array of `{ title, url, type }`

---

### 2.7 Roadmap (`roadmaps`)
Personalized multi-phase learning roadmap with estimated hours and completion tracking.

- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `targetRole`: String
- `estimatedCompletionWeeks`: Number
- `totalEstimatedHours`: Number
- `completedHours`: Number
- `overallProgress`: Number (0-100)
- `phases`: Array of:
  - `phaseNumber`: Number
  - `title`: String
  - `description`: String
  - `estimatedHours`: Number
  - `milestones`: Array of `{ title, completed: boolean }`
  - `tasks`: Array of:
    - `taskId`: String (UUID)
    - `title`: String
    - `description`: String
    - `skillName`: String
    - `estimatedHours`: Number
    - `dueDate`: Date
    - `completed`: Boolean
    - `completedAt`: Date
    - `prerequisites`: Array of Strings

---

### 2.8 Resume & ResumeAnalysis (`resumes`, `resume_analyses`)
Versioned interactive resume builder and ATS compatibility analyzer.

**Resume Schema**:
- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `title`: String (e.g., 'Software Engineer - Campus Placement')
- `template`: Enum: `['classic_clean', 'technical_compact', 'minimal_slate']`
- `personalInfo`: `{ fullName, email, phone, location, linkedinUrl, githubUrl, portfolioUrl }`
- `summary`: String
- `education`: Array of `{ institution, degree, fieldOfStudy, startYear, endYear, gpa }`
- `skills`: Array of `{ category, items: [String] }`
- `experience`: Array of `{ company, role, location, startDate, endDate, current, bullets: [String] }`
- `projects`: Array of `{ title, description, technologies: [String], liveUrl, repoUrl, bullets: [String] }`
- `certifications`: Array of `{ name, issuer, issueDate, credentialUrl }`
- `isDefault`: Boolean

**ResumeAnalysis Schema**:
- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `jobTitle`: String
- `jobDescription`: String
- `matchPercentage`: Number (0-100)
- `matchedKeywords`: Array of Strings
- `missingKeywords`: Array of Strings
- `strengths`: Array of Strings
- `improvements`: Array of Strings
- `formattingSuggestions`: Array of Strings
- `source`: Enum: `['ai', 'deterministic_engine']`
- `disclaimer`: String (Strict ATS guidance disclaimer)

---

### 2.9 Job & JobApplication (`jobs`, `job_applications`)
Verified vacancy discovery and application Kanban pipeline tracker.

**Job Schema**:
- `title`: String (Required, Indexed)
- `company`: String (Required, Indexed)
- `location`: String
- `type`: Enum: `['Full-Time', 'Internship', 'Contract', 'Co-op']`
- `experience`: Enum: `['Fresher (0 years)', '0-1 years', '1-2 years']`
- `requiredSkills`: Array of Strings
- `description`: String
- `applyUrl`: String
- `deadline`: Date
- `source`: Enum: `['verified_campus', 'direct_employer', 'development_sample']`

**JobApplication Schema**:
- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `jobId`: ObjectId (Ref: `Job`, Indexed)
- `company`: String
- `role`: String
- `status`: Enum: `['saved', 'planned', 'applied', 'assessment', 'interview', 'rejected', 'offered']`
- `appliedDate`: Date
- `nextDeadline`: Date
- `notes`: String
- `interviewDate`: Date

---

### 2.10 Project & ProjectEvaluation (`projects`, `project_evaluations`)
GitHub repository inspections and manual project submissions evaluated against standardized rubrics.

- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `title`: String
- `repositoryUrl`: String (Strictly SSRF-validated)
- `liveUrl`: String
- `techStack`: Array of Strings
- `evaluation`:
  - `overallScore`: Number (0-100)
  - `readmeScore`: Number (0-100)
  - `structureScore`: Number (0-100)
  - `testingScore`: Number (0-100)
  - `complexityScore`: Number (0-100)
  - `rubricBreakdown`: Array of `{ criterion, score, maxScore, evidence, suggestion }`
  - `detectedLanguages`: Array of Strings
  - `hasTests`: Boolean
  - `hasDocumentation`: Boolean
  - `source`: Enum: `['ai', 'deterministic_engine']`

---

### 2.11 InterviewSession (`interview_sessions`)
Simulated technical and behavioral interviews with typed or speech answers and AI/deterministic feedback.

- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `targetRole`: String
- `type`: Enum: `['technical', 'behavioral', 'mixed']`
- `difficulty`: Enum: `['entry', 'intermediate', 'advanced']`
- `status`: Enum: `['in_progress', 'completed', 'abandoned']`
- `currentQuestionIndex`: Number
- `overallScore`: Number (0-100)
- `feedbackSummary`: String
- `questions`: Array of:
  - `questionText`: String
  - `category`: String
  - `expectedKeyConcepts`: Array of Strings
  - `studentAnswer`: String
  - `relevanceScore`: Number (0-100)
  - `correctnessScore`: Number (0-100)
  - `completenessScore`: Number (0-100)
  - `feedback`: String
  - `idealAnswer`: String
- `source`: Enum: `['ai', 'deterministic_engine']`

---

### 2.12 PlacementReadiness (`placement_readiness`)
Dynamic multi-factor readiness indicator combining assessments, code rubrics, interview scores, and consistency.

- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed, Unique)
- `overallScore`: Number (0-100)
- `band`: Enum: `['Placement Ready', 'Advancing Steadily', 'Building Foundations', 'Needs Improvement']`
- `factors`:
  - `skillCompetency`: `{ score: Number, weight: 0.30, isAssessed: Boolean, details: String }`
  - `projectQuality`: `{ score: Number, weight: 0.25, isAssessed: Boolean, details: String }`
  - `mockInterview`: `{ score: Number, weight: 0.20, isAssessed: Boolean, details: String }`
  - `resumeQuality`: `{ score: Number, weight: 0.15, isAssessed: Boolean, details: String }`
  - `roadmapConsistency`: `{ score: Number, weight: 0.10, isAssessed: Boolean, details: String }`
- `lastCalculatedAt`: Date
- `benchmarkComparison`: `{ cohortAverage: Number, percentile: Number }`
- `actionablePriorities`: Array of Strings

---

### 2.13 StudyPlan & DailyPriority (`study_plans`, `daily_priorities`)
Weekly calendar schedules and algorithmic daily prioritization.

**StudyPlan**:
- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `weekStartDate`: Date
- `dailyAllocationHours`: Number (Enforces student profile cap)
- `schedule`: Array of `{ dayOfWeek, hours, taskTitle, moduleType, completed: boolean }`

**DailyPriority**:
- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `date`: String (YYYY-MM-DD, Indexed)
- `priorities`: Array of:
  - `title`: String
  - `reason`: String (e.g. 'Upcoming deadline in 3 days', 'Critical skill gap in Node.js')
  - `estimatedMinutes`: Number
  - `module`: String
  - `priorityLevel`: Enum: `['urgent', 'high', 'medium']`
  - `isCompleted`: Boolean
- `source`: Enum: `['ai', 'deterministic_engine']`

---

### 2.14 DailyReflection & GraduationMilestone (`daily_reflections`, `graduation_milestones`)
Daily learning diary, confidence indicators, and academic degree milestones.

**DailyReflection**:
- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `date`: Date
- `studyHoursLogged`: Number
- `topicsLearned`: Array of Strings
- `confidenceRating`: Number (1 to 5)
- `challenges`: String
- `tomorrowGoal`: String

**GraduationMilestone**:
- `studentId`: ObjectId (Ref: `StudentProfile`, Indexed)
- `title`: String
- `category`: Enum: `['academic', 'internship', 'capstone', 'placement_drive', 'certification']`
- `targetDate`: Date
- `isCompleted`: Boolean
- `completedAt`: Date
- `deliverableProof`: String

---

### 2.15 AuditLog (`audit_logs`)
System compliance and administrative security audit trail.

- `userId`: ObjectId (Ref: `User`, Indexed)
- `userEmail`: String
- `action`: String (e.g. 'USER_LOGIN', 'PROFILE_UPDATE', 'SKILL_ASSESSMENT_COMPLETED')
- `resource`: String
- `ipAddress`: String
- `status`: Enum: `['success', 'failure']`
- `timestamp`: Date (Indexed)
