import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IResumeAnalysis extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  fileName: string;
  targetJobTitle: string;
  targetJobDescription: string;
  overallMatchScore: number; // 0 - 100
  keywordOverlapPercent: number;
  skillCoveragePercent: number;
  matchedSkills: string[];
  missingKeywords: string[];
  projectAlignmentAnalysis: string;
  educationAlignment: string;
  formattingFeedback: string[];
  actionableSuggestions: string[];
  disclaimer: string;
  source: 'ai' | 'deterministic_engine';
  createdAt: Date;
  updatedAt: Date;
}

const ResumeAnalysisSchema = new Schema<IResumeAnalysis>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      default: 'Uploaded_Resume.pdf',
    },
    targetJobTitle: {
      type: String,
      required: true,
    },
    targetJobDescription: {
      type: String,
      required: true,
    },
    overallMatchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    keywordOverlapPercent: {
      type: Number,
      default: 0,
    },
    skillCoveragePercent: {
      type: Number,
      default: 0,
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    missingKeywords: {
      type: [String],
      default: [],
    },
    projectAlignmentAnalysis: {
      type: String,
      default: '',
    },
    educationAlignment: {
      type: String,
      default: '',
    },
    formattingFeedback: {
      type: [String],
      default: [],
    },
    actionableSuggestions: {
      type: [String],
      default: [],
    },
    disclaimer: {
      type: String,
      default: 'This score is an automated estimation for placement readiness guidance. It is not an official recruiter ATS guarantee.',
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

export const ResumeAnalysis = mongoose.model<IResumeAnalysis>('ResumeAnalysis', ResumeAnalysisSchema);
