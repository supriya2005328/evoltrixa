import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStudyTaskItem {
  taskId: string;
  title: string;
  category: string;
  estimatedMinutes: number;
  completed: boolean;
  completedAt?: Date;
  priority: 'Urgent' | 'High' | 'Medium';
  sourceModule: 'roadmap' | 'skill_gap' | 'custom' | 'interview_prep';
}

export interface IDailyPlanItem {
  date: Date;
  dayOfWeek: string;
  totalAllocatedMinutes: number;
  tasks: IStudyTaskItem[];
}

export interface IStudyPlan extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  weekStartDate: Date;
  availableHoursPerDay: number;
  dailyPlans: IDailyPlanItem[];
  totalWeeklyMinutes: number;
  completedMinutes: number;
  completionRate: number; // 0 - 100
  createdAt: Date;
  updatedAt: Date;
}

const StudyPlanSchema = new Schema<IStudyPlan>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    weekStartDate: {
      type: Date,
      required: true,
    },
    availableHoursPerDay: {
      type: Number,
      required: true,
      default: 2,
    },
    dailyPlans: [
      {
        date: { type: Date, required: true },
        dayOfWeek: { type: String, required: true },
        totalAllocatedMinutes: { type: Number, default: 0 },
        tasks: [
          {
            taskId: { type: String, required: true },
            title: { type: String, required: true },
            category: { type: String, default: 'General' },
            estimatedMinutes: { type: Number, default: 30 },
            completed: { type: Boolean, default: false },
            completedAt: { type: Date, default: null },
            priority: { type: String, enum: ['Urgent', 'High', 'Medium'], default: 'Medium' },
            sourceModule: { type: String, default: 'roadmap' },
          },
        ],
      },
    ],
    totalWeeklyMinutes: {
      type: Number,
      default: 0,
    },
    completedMinutes: {
      type: Number,
      default: 0,
    },
    completionRate: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const StudyPlan = mongoose.model<IStudyPlan>('StudyPlan', StudyPlanSchema);
