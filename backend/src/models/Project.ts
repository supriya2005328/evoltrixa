import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IProject extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  title: string;
  description: string;
  repoUrl?: string;
  demoUrl?: string;
  technologies: string[];
  keyFeatures: string[];
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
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
    description: {
      type: String,
      required: true,
    },
    repoUrl: {
      type: String,
      default: '',
    },
    demoUrl: {
      type: String,
      default: '',
    },
    technologies: {
      type: [String],
      required: true,
    },
    keyFeatures: {
      type: [String],
      default: [],
    },
    role: {
      type: String,
      default: 'Developer',
    },
  },
  {
    timestamps: true,
  }
);

export const Project = mongoose.model<IProject>('Project', ProjectSchema);
