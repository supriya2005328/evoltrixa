import mongoose, { Schema, Document, Types } from 'mongoose';

export type MilestoneCategory =
  | 'academic'
  | 'capstone_project'
  | 'internship'
  | 'certification'
  | 'placement_prep'
  | 'resume_complete';

export type MilestoneStatus = 'upcoming' | 'completed' | 'overdue' | 'blocked';

export interface IGraduationMilestone extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  title: string;
  category: MilestoneCategory;
  dueDate: Date;
  status: MilestoneStatus;
  description: string;
  isCustom: boolean;
  completedAt?: Date;
  blockerReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const GraduationMilestoneSchema = new Schema<IGraduationMilestone>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['academic', 'capstone_project', 'internship', 'certification', 'placement_prep', 'resume_complete'],
      required: true,
      index: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['upcoming', 'completed', 'overdue', 'blocked'],
      default: 'upcoming',
      index: true,
    },
    description: {
      type: String,
      default: '',
    },
    isCustom: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    blockerReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export const GraduationMilestone = mongoose.model<IGraduationMilestone>('GraduationMilestone', GraduationMilestoneSchema);
