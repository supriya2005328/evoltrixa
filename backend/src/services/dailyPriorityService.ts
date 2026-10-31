import { Types } from 'mongoose';
import { DailyPriority, IPriorityItem } from '../models/DailyPriority.js';
import { Roadmap } from '../models/Roadmap.js';
import { SkillGapAnalysis } from '../models/SkillGapAnalysis.js';
import { GraduationMilestone } from '../models/GraduationMilestone.js';

export class DailyPriorityService {
  public static async getTodayPriorities(userId: Types.ObjectId | string, forceRegenerate = false) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await DailyPriority.findOne({ studentId: userId, date: today });
    if (existing && !forceRegenerate) {
      return existing;
    }

    const [roadmap, gapAnalysis, milestones] = await Promise.all([
      Roadmap.findOne({ studentId: userId, isArchived: false }),
      SkillGapAnalysis.findOne({ studentId: userId }),
      GraduationMilestone.find({ studentId: userId, status: { $in: ['upcoming', 'overdue'] } }),
    ]);

    const priorities: IPriorityItem[] = [];

    // 1. Check for overdue or imminent milestones
    const urgentMilestone = milestones.find((m) => {
      const diffDays = (new Date(m.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      return diffDays <= 7;
    });

    if (urgentMilestone) {
      priorities.push({
        id: `milestone_${urgentMilestone._id}`,
        title: `Milestone Due Soon: ${urgentMilestone.title}`,
        reason: `Target deadline is within 7 days (${new Date(urgentMilestone.dueDate).toLocaleDateString()}).`,
        category: urgentMilestone.category,
        estimatedMinutes: 45,
        priorityLevel: 'Urgent',
        completed: false,
        deferred: false,
        sourceModule: 'deadline',
      });
    }

    // 2. Critical Skill Gap
    const criticalGap = (gapAnalysis?.gaps || []).find((g) => g.severity === 'Critical');
    if (criticalGap) {
      priorities.push({
        id: `gap_${criticalGap.skillName.toLowerCase().replace(/\s+/g, '_')}`,
        title: `Resolve Critical Gap: ${criticalGap.skillName}`,
        reason: `Required proficiency is Level ${criticalGap.targetProficiency}, but currently at Level ${criticalGap.currentProficiency}.`,
        category: 'Skill Gap',
        estimatedMinutes: 60,
        priorityLevel: 'Urgent',
        completed: false,
        deferred: false,
        sourceModule: 'skill_gap',
      });
    }

    // 3. Roadmap Next Incomplete Task
    if (roadmap) {
      let foundRoadmapTask = false;
      for (const phase of roadmap.phases) {
        for (const task of phase.tasks) {
          if (!task.isCompleted && !foundRoadmapTask) {
            priorities.push({
              id: `roadmap_${task._id}`,
              title: task.title,
              reason: `Next sequential milestone in Phase ${phase.phaseNumber} (${phase.title}).`,
              category: task.category || 'Roadmap',
              estimatedMinutes: Math.min(90, task.estimatedHours * 60),
              priorityLevel: 'High',
              completed: false,
              deferred: false,
              sourceModule: 'roadmap',
            });
            foundRoadmapTask = true;
          }
        }
      }
    }

    // 4. Default standard interview drill if priorities list < 3
    if (priorities.length < 3) {
      priorities.push({
        id: `mock_interview_drill_${Date.now()}`,
        title: 'Complete 1 Mock Interview Technical Drill',
        reason: 'Consistent daily interview practice strengthens articulation and placement readiness.',
        category: 'Mock Interview',
        estimatedMinutes: 30,
        priorityLevel: 'Medium',
        completed: false,
        deferred: false,
        sourceModule: 'interview_prep',
      });
    }

    const doc = await DailyPriority.findOneAndUpdate(
      { studentId: userId, date: today },
      {
        studentId: userId,
        date: today,
        priorities,
        source: 'deterministic_engine',
      },
      { upsert: true, new: true }
    );

    return doc;
  }

  public static async updatePriorityItem(
    userId: Types.ObjectId | string,
    priorityId: string,
    updates: { completed?: boolean; deferred?: boolean }
  ) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const doc = await DailyPriority.findOne({ studentId: userId, date: today });
    if (!doc) throw new Error("Today's priority list not found");

    const item = doc.priorities.find((p) => p.id === priorityId);
    if (!item) throw new Error('Priority item not found');

    if (updates.completed !== undefined) item.completed = updates.completed;
    if (updates.deferred !== undefined) item.deferred = updates.deferred;

    await doc.save();
    return doc;
  }
}
