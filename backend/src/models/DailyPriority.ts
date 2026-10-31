import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IPriorityItem {
  id: string;
  title: string;
  reason: string;
  category: string;
  estimatedMinutes: number;
  priorityLevel: 'Urgent' | 'High' | 'Medium';
  completed: boolean;
  deferred: boolean;
  sourceModule: 'roadmap' | 'skill_gap' | 'deadline' | 'interview_prep';
}

export interface IDailyPriority extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  date: Date;
  priorities: IPriorityItem[];
  source: 'ai' | 'deterministic_engine';
  createdAt: Date;
  updatedAt: Date;
}

const DailyPrioritySchema = new Schema<IDailyPriority>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    priorities: [
      {
        id: { type: String, required: true },
        title: { type: String, required: true },
        reason: { type: String, required: true },
        category: { type: String, default: 'General' },
        estimatedMinutes: { type: Number, default: 30 },
        priorityLevel: { type: String, enum: ['Urgent', 'High', 'Medium'], default: 'High' },
        completed: { type: Boolean, default: false },
        deferred: { type: Boolean, default: false },
        sourceModule: { type: String, default: 'roadmap' },
      },
    ],
    source: {
      type: String,
      enum: ['ai', 'deterministic_engine'],
      default: 'deterministic_engine',
    },
  },
  {
    timestamps: true,
  }
);

DailyPrioritySchema.index({ studentId: 1, date: 1 }, { unique: true });

export const DailyPriority = mongoose.model<IDailyPriority>('DailyPriority', DailyPrioritySchema);
