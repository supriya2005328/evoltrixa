import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IJob extends Document {
  _id: Types.ObjectId;
  title: string;
  company: string;
  location: string;
  workplaceType: 'Remote' | 'Hybrid' | 'On-site';
  employmentType: 'Full-time' | 'Internship' | 'Part-time';
  experienceLevel: 'Entry' | 'Associate' | 'Mid' | 'Lead';
  description: string;
  requiredSkills: string[];
  salaryRange?: string;
  deadline?: Date;
  source: 'verified_seed' | 'external_api';
  applicationUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    location: {
      type: String,
      required: true,
    },
    workplaceType: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Hybrid',
    },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Internship', 'Part-time'],
      default: 'Full-time',
    },
    experienceLevel: {
      type: String,
      enum: ['Entry', 'Associate', 'Mid', 'Lead'],
      default: 'Entry',
    },
    description: {
      type: String,
      required: true,
    },
    requiredSkills: {
      type: [String],
      required: true,
      index: true,
    },
    salaryRange: {
      type: String,
      default: 'Market competitive',
    },
    deadline: {
      type: Date,
      default: null,
    },
    source: {
      type: String,
      enum: ['verified_seed', 'external_api'],
      default: 'verified_seed',
    },
    applicationUrl: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Job = mongoose.model<IJob>('Job', JobSchema);
