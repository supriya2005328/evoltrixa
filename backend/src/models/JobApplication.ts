import mongoose, { Schema, Document, Types } from 'mongoose';

export type ApplicationStatus = 'saved' | 'planned' | 'applied' | 'assessment' | 'interview' | 'offered' | 'rejected';

export interface IJobApplication extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  jobId: Types.ObjectId;
  company: string;
  roleTitle: string;
  location: string;
  status: ApplicationStatus;
  matchScore: number;
  appliedDate?: Date;
  nextDeadline?: Date;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const JobApplicationSchema = new Schema<IJobApplication>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    roleTitle: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['saved', 'planned', 'applied', 'assessment', 'interview', 'offered', 'rejected'],
      default: 'saved',
      index: true,
    },
    matchScore: {
      type: Number,
      default: 0,
    },
    appliedDate: {
      type: Date,
      default: null,
    },
    nextDeadline: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

JobApplicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });

export const JobApplication = mongoose.model<IJobApplication>('JobApplication', JobApplicationSchema);
