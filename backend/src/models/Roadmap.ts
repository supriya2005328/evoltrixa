import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IRoadmapSubtask {
  _id?: Types.ObjectId;
  title: string;
  completed: boolean;
}

export interface IRoadmapTask {
  _id: Types.ObjectId;
  title: string;
  description: string;
  skillName: string;
  category: string;
  estimatedHours: number;
  dueDate: Date;
  isCompleted: boolean;
  completedAt?: Date;
  prerequisites: string[];
  subtasks: IRoadmapSubtask[];
}

export interface IRoadmapPhase {
  phaseNumber: number;
  title: string;
  description: string;
  milestones: string[];
  tasks: IRoadmapTask[];
}

export interface IRoadmap extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  targetRoleId: Types.ObjectId;
  targetRoleTitle: string;
  targetDeadline: Date;
  totalPhases: number;
  totalEstimatedHours: number;
  completedHours: number;
  overallProgress: number; // 0 - 100
  phases: IRoadmapPhase[];
  isArchived: boolean;
  source: 'ai' | 'deterministic_engine';
  createdAt: Date;
  updatedAt: Date;
}

const RoadmapSchema = new Schema<IRoadmap>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetRoleId: {
      type: Schema.Types.ObjectId,
      ref: 'CareerRole',
      required: true,
    },
    targetRoleTitle: {
      type: String,
      required: true,
    },
    targetDeadline: {
      type: Date,
      required: true,
    },
    totalPhases: {
      type: Number,
      default: 4,
    },
    totalEstimatedHours: {
      type: Number,
      default: 0,
    },
    completedHours: {
      type: Number,
      default: 0,
    },
    overallProgress: {
      type: Number,
      default: 0,
    },
    phases: [
      {
        phaseNumber: Number,
        title: String,
        description: String,
        milestones: [String],
        tasks: [
          {
            title: { type: String, required: true },
            description: { type: String, default: '' },
            skillName: { type: String, default: '' },
            category: { type: String, default: 'technical' },
            estimatedHours: { type: Number, default: 2 },
            dueDate: { type: Date, required: true },
            isCompleted: { type: Boolean, default: false },
            completedAt: { type: Date, default: null },
            prerequisites: { type: [String], default: [] },
            subtasks: [
              {
                title: String,
                completed: { type: Boolean, default: false },
              },
            ],
          },
        ],
      },
    ],
    isArchived: {
      type: Boolean,
      default: false,
    },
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

export const Roadmap = mongoose.model<IRoadmap>('Roadmap', RoadmapSchema);
