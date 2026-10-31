import { Types } from 'mongoose';
import { StudyPlan, IStudyPlan, IDailyPlanItem, IStudyTaskItem } from '../models/StudyPlan.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { Roadmap } from '../models/Roadmap.js';
import { SkillGapAnalysis } from '../models/SkillGapAnalysis.js';

export class StudyPlannerService {
  public static async generateWeeklyPlan(userId: Types.ObjectId | string, startDate?: Date) {
    const profile = await StudentProfile.findOne({ userId });
    const availableHoursPerDay = profile?.availableStudyHours || 2;
    const dailyMinutesLimit = availableHoursPerDay * 60;

    const roadmap = await Roadmap.findOne({ studentId: userId, isArchived: false });
    const gapAnalysis = await SkillGapAnalysis.findOne({ studentId: userId });

    const weekStart = startDate ? new Date(startDate) : new Date();
    weekStart.setHours(0, 0, 0, 0);

    // Collect candidate tasks from active roadmap that are not yet completed
    const candidateTasks: Array<{ title: string; category: string; estimatedMinutes: number; priority: 'Urgent' | 'High' | 'Medium'; source: 'roadmap' | 'skill_gap' }> = [];

    if (roadmap) {
      for (const phase of roadmap.phases) {
        for (const t of phase.tasks) {
          if (!t.isCompleted) {
            candidateTasks.push({
              title: t.title,
              category: t.category || 'Roadmap',
              estimatedMinutes: Math.min(120, (t.estimatedHours || 2) * 60),
              priority: phase.phaseNumber === 1 ? 'Urgent' : 'High',
              source: 'roadmap',
            });
          }
        }
      }
    }

    // Also inject critical skill gap tasks if any
    const criticalGaps = (gapAnalysis?.gaps || []).filter((g) => g.severity === 'Critical');
    criticalGaps.slice(0, 3).forEach((gap) => {
      candidateTasks.push({
        title: `Bridge Skill Gap: ${gap.skillName} Practice`,
        category: 'Skill Gap',
        estimatedMinutes: 60,
        priority: 'Urgent',
        source: 'skill_gap',
      });
    });

    if (candidateTasks.length === 0) {
      candidateTasks.push(
        { title: 'Review System Architecture Fundamentals', category: 'Study', estimatedMinutes: 45, priority: 'Medium', source: 'roadmap' },
        { title: 'Practice 2 DSA LeetCode Questions', category: 'DSA', estimatedMinutes: 60, priority: 'High', source: 'roadmap' },
        { title: 'Refine Resume and Portfolio Work Samples', category: 'Career', estimatedMinutes: 45, priority: 'Medium', source: 'roadmap' },
        { title: 'Conduct Mock Interview Drill', category: 'Interview', estimatedMinutes: 45, priority: 'High', source: 'roadmap' }
      );
    }

    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dailyPlans: IDailyPlanItem[] = [];
    let taskPointer = 0;
    let totalWeeklyMinutes = 0;

    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(weekStart.getTime() + i * 24 * 60 * 60 * 1000);
      const isRestDay = i === 6; // Sunday is lighter review / rest day
      const dailyCap = isRestDay ? Math.min(60, dailyMinutesLimit) : dailyMinutesLimit;

      const dayTasks: IStudyTaskItem[] = [];
      let allocatedMinutes = 0;

      while (allocatedMinutes + 30 <= dailyCap && taskPointer < candidateTasks.length) {
        const candidate = candidateTasks[taskPointer];
        const minutesForThisTask = Math.min(candidate.estimatedMinutes, dailyCap - allocatedMinutes);

        if (minutesForThisTask >= 20) {
          dayTasks.push({
            taskId: `task_${i}_${taskPointer}_${Date.now()}`,
            title: candidate.title,
            category: candidate.category,
            estimatedMinutes: minutesForThisTask,
            completed: false,
            priority: candidate.priority,
            sourceModule: candidate.source,
          });
          allocatedMinutes += minutesForThisTask;
        }
        taskPointer++;
      }

      // If Sunday or extra room, add reflection/review
      if (isRestDay && dayTasks.length === 0) {
        dayTasks.push({
          taskId: `task_rest_${i}_${Date.now()}`,
          title: 'Weekly Reflection & Goal Setting',
          category: 'Reflection',
          estimatedMinutes: 30,
          completed: false,
          priority: 'Medium',
          sourceModule: 'custom',
        });
        allocatedMinutes += 30;
      }

      totalWeeklyMinutes += allocatedMinutes;
      dailyPlans.push({
        date: dayDate,
        dayOfWeek: daysOfWeek[dayDate.getDay() === 0 ? 6 : dayDate.getDay() - 1] || 'Day',
        totalAllocatedMinutes: allocatedMinutes,
        tasks: dayTasks,
      });
    }

    const plan = await StudyPlan.findOneAndUpdate(
      { studentId: userId, weekStartDate: weekStart },
      {
        studentId: userId,
        weekStartDate: weekStart,
        availableHoursPerDay,
        dailyPlans,
        totalWeeklyMinutes,
        completedMinutes: 0,
        completionRate: 0,
      },
      { upsert: true, new: true }
    );

    return plan;
  }

  public static async toggleTask(userId: Types.ObjectId | string, planId: string, taskId: string, completed: boolean) {
    const plan = await StudyPlan.findOne({ _id: planId, studentId: userId });
    if (!plan) throw new Error('Study plan not found');

    let totalTasks = 0;
    let completedTasks = 0;
    let completedMins = 0;

    for (const day of plan.dailyPlans) {
      for (const t of day.tasks) {
        totalTasks++;
        if (t.taskId === taskId) {
          t.completed = completed;
          t.completedAt = completed ? new Date() : undefined;
        }
        if (t.completed) {
          completedTasks++;
          completedMins += t.estimatedMinutes;
        }
      }
    }

    plan.completedMinutes = completedMins;
    plan.completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    await plan.save();

    return plan;
  }
}
