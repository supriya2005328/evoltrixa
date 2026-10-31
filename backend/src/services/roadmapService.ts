import { Types } from 'mongoose';
import { CareerRole } from '../models/CareerRole.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { SkillGapAnalysis } from '../models/SkillGapAnalysis.js';
import { Roadmap, IRoadmapPhase, IRoadmapTask } from '../models/Roadmap.js';

export class RoadmapService {
  public static async generateRoadmap(userId: Types.ObjectId | string, targetRoleId: Types.ObjectId | string) {
    const role = await CareerRole.findById(targetRoleId);
    if (!role) throw new Error('Target career role not found');

    const profile = await StudentProfile.findOne({ userId });
    const gapAnalysis = await SkillGapAnalysis.findOne({ studentId: userId, targetRoleId });

    const availableHoursPerDay = Math.max(1, profile?.availableStudyHours || 2);
    const deadline = profile?.careerDeadline || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 90 days default

    const missingSkills = (gapAnalysis?.gaps || []).filter((g) => g.isMissing);
    const intermediateSkills = (gapAnalysis?.gaps || []).filter((g) => !g.isMissing && g.currentProficiency < g.targetProficiency);
    const strongSkills = (gapAnalysis?.gaps || []).filter((g) => g.currentProficiency >= g.targetProficiency);

    let runningDayOffset = 1;

    const computeDueDate = (hours: number): Date => {
      const daysNeeded = Math.max(1, Math.ceil(hours / availableHoursPerDay));
      runningDayOffset += daysNeeded;
      return new Date(Date.now() + runningDayOffset * 24 * 60 * 60 * 1000);
    };

    // Phase 1: Foundations & Missing Prerequisites
    const phase1Tasks: any[] = [];
    missingSkills.slice(0, 4).forEach((skill) => {
      phase1Tasks.push({
        title: `Master ${skill.skillName} Core Syntax and Fundamentals`,
        description: `Complete foundational modules and basic hands-on exercises for ${skill.skillName}.`,
        skillName: skill.skillName,
        category: 'Foundations',
        estimatedHours: 4,
        dueDate: computeDueDate(4),
        isCompleted: false,
        prerequisites: [],
        subtasks: [
          { title: 'Read core documentation and setup environment', completed: false },
          { title: 'Write starter scripts demonstrating key concepts', completed: false },
          { title: 'Complete self-assessment quiz', completed: false },
        ],
      });
    });
    if (phase1Tasks.length === 0) {
      phase1Tasks.push({
        title: `Review Core Architecture Principles for ${role.title}`,
        description: 'Verify fundamentals of design patterns, data flow, and modern standards.',
        skillName: 'Architecture',
        category: 'Foundations',
        estimatedHours: 3,
        dueDate: computeDueDate(3),
        isCompleted: false,
        prerequisites: [],
        subtasks: [
          { title: 'Review system design paradigms', completed: false },
          { title: 'Assess code hygiene and style guidelines', completed: false },
        ],
      });
    }

    // Phase 2: Core Competencies & Deep Dives
    const phase2Tasks: any[] = [];
    const targetDeepDiveSkills = [...missingSkills.slice(4), ...intermediateSkills];
    (targetDeepDiveSkills.length > 0 ? targetDeepDiveSkills.slice(0, 4) : role.requiredSkills.slice(0, 3)).forEach((skill: any) => {
      const sName = skill.skillName || skill.name;
      phase2Tasks.push({
        title: `Advanced Application and Patterns in ${sName}`,
        description: `Deep dive into asynchronous patterns, performance optimization, and clean architecture in ${sName}.`,
        skillName: sName,
        category: 'Core Competency',
        estimatedHours: 6,
        dueDate: computeDueDate(6),
        isCompleted: false,
        prerequisites: phase1Tasks.slice(0, 1).map((t) => t.title),
        subtasks: [
          { title: 'Implement complex state and data pipeline logic', completed: false },
          { title: 'Write unit and integration tests', completed: false },
          { title: 'Optimize for scalability and memory usage', completed: false },
        ],
      });
    });

    // Phase 3: Applied Projects & Portfolio
    const phase3Tasks: any[] = [
      {
        title: `Architect Full-Stack Capstone Project for ${role.title}`,
        description: `Design and implement an end-to-end production application demonstrating required skills: ${role.requiredSkills.slice(0, 3).map((s) => s.skillName).join(', ')}.`,
        skillName: 'Applied Engineering',
        category: 'Project',
        estimatedHours: 12,
        dueDate: computeDueDate(12),
        isCompleted: false,
        prerequisites: phase2Tasks.slice(0, 1).map((t) => t.title),
        subtasks: [
          { title: 'Initialize clean modular repository structure', completed: false },
          { title: 'Implement authenticated RESTful or GraphQL APIs', completed: false },
          { title: 'Build accessible, responsive UI with state management', completed: false },
          { title: 'Deploy live demo and write comprehensive README', completed: false },
        ],
      },
      {
        title: 'Run Project through GitHub & Rubric Evaluator',
        description: 'Submit capstone repository to inspect code quality, documentation, and test coverage.',
        skillName: 'Project Quality',
        category: 'Project',
        estimatedHours: 3,
        dueDate: computeDueDate(3),
        isCompleted: false,
        prerequisites: ['Architect Full-Stack Capstone Project for ' + role.title],
        subtasks: [
          { title: 'Inspect automated rubric suggestions', completed: false },
          { title: 'Refactor flagged issues and improve README clarity', completed: false },
        ],
      },
    ];

    // Phase 4: Placement Readiness & Interview Mastery
    const phase4Tasks: any[] = [
      {
        title: `Tailor Resume for ${role.title} & Run JD Match Analysis`,
        description: 'Customize resume bullet points with quantifiable impact and verify keyword coverage.',
        skillName: 'Resume Engineering',
        category: 'Placement Readiness',
        estimatedHours: 3,
        dueDate: computeDueDate(3),
        isCompleted: false,
        prerequisites: [],
        subtasks: [
          { title: 'Highlight capstone project and technical proficiencies', completed: false },
          { title: 'Run Resume & JD Analyzer against target job description', completed: false },
          { title: 'Export clean PDF version', completed: false },
        ],
      },
      {
        title: `Complete 3 Career Mock Interview Sessions for ${role.title}`,
        description: 'Practice timed technical and behavioral questions with automated scoring and feedback.',
        skillName: 'Mock Interview',
        category: 'Interview Prep',
        estimatedHours: 4,
        dueDate: computeDueDate(4),
        isCompleted: false,
        prerequisites: [],
        subtasks: [
          { title: 'Complete Technical Interview Round 1', completed: false },
          { title: 'Review feedback and study reference answers', completed: false },
          { title: 'Complete Behavioral STAR-method round', completed: false },
        ],
      },
    ];

    const phases: IRoadmapPhase[] = [
      {
        phaseNumber: 1,
        title: 'Foundations & Skill Gaps',
        description: 'Fill core prerequisite skill gaps and establish standard development workflows.',
        milestones: ['Complete foundational tutorials', 'Pass preliminary skill assessments'],
        tasks: phase1Tasks,
      },
      {
        phaseNumber: 2,
        title: 'Core Competency Deep Dive',
        description: 'Elevate proficiencies to industry placement standards.',
        milestones: ['Intermediate problem sets completed', 'Core competencies verified'],
        tasks: phase2Tasks,
      },
      {
        phaseNumber: 3,
        title: 'Applied Portfolio & System Architecture',
        description: 'Construct industry-aligned capstone applications with comprehensive evidence.',
        milestones: ['Production project deployed', 'GitHub evaluation passed'],
        tasks: phase3Tasks,
      },
      {
        phaseNumber: 4,
        title: 'Placement Readiness & Interview Mastery',
        description: 'Refine resume, pass mock interviews, and apply to targeted placements.',
        milestones: ['Resume ATS optimized', 'Mock interview readiness score >= 80%'],
        tasks: phase4Tasks,
      },
    ];

    // Calculate total hours
    let totalEstimatedHours = 0;
    phases.forEach((p) => p.tasks.forEach((t) => (totalEstimatedHours += t.estimatedHours)));

    const roadmap = await Roadmap.findOneAndUpdate(
      { studentId: userId, targetRoleId: role._id },
      {
        studentId: userId,
        targetRoleId: role._id,
        targetRoleTitle: role.title,
        targetDeadline: deadline,
        totalPhases: 4,
        totalEstimatedHours,
        completedHours: 0,
        overallProgress: 0,
        phases,
        isArchived: false,
        source: 'deterministic_engine',
      },
      { upsert: true, new: true }
    );

    return roadmap;
  }

  public static async toggleTaskCompletion(userId: Types.ObjectId | string, taskId: string, isCompleted: boolean) {
    const roadmap = await Roadmap.findOne({ studentId: userId, isArchived: false });
    if (!roadmap) throw new Error('Active roadmap not found');

    let taskFound = false;
    let completedHours = 0;
    let totalHours = 0;
    let totalTasks = 0;
    let completedTasks = 0;

    for (const phase of roadmap.phases) {
      for (const task of phase.tasks) {
        totalHours += task.estimatedHours;
        totalTasks++;

        if (task._id.toString() === taskId) {
          task.isCompleted = isCompleted;
          task.completedAt = isCompleted ? new Date() : undefined;
          if (task.subtasks) {
            task.subtasks.forEach((st) => (st.completed = isCompleted));
          }
          taskFound = true;
        }

        if (task.isCompleted) {
          completedHours += task.estimatedHours;
          completedTasks++;
        }
      }
    }

    if (!taskFound) throw new Error('Roadmap task not found');

    roadmap.completedHours = completedHours;
    roadmap.overallProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    await roadmap.save();

    return roadmap;
  }
}
