import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IRubricScore {
  readmeQuality: number; // 0 - 20
  architectureStructure: number; // 0 - 20
  techStackRelevance: number; // 0 - 20
  testingEvidence: number; // 0 - 15
  documentationClarity: number; // 0 - 15
  complexityScore: number; // 0 - 10
}

export interface IProjectEvaluation extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  projectId?: Types.ObjectId;
  projectTitle: string;
  repoUrl: string;
  overallScore: number; // 0 - 100
  rubric: IRubricScore;
  evidence: {
    hasReadme: boolean;
    hasTests: boolean;
    hasLicense: boolean;
    hasCiCd: boolean;
    detectedTech: string[];
    commitCountEstimate?: number;
  };
  strengths: string[];
  limitations: string[];
  suggestedImprovements: string[];
  recommendedTasks: string[];
  source: 'ai' | 'deterministic_engine';
  evaluatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectEvaluationSchema = new Schema<IProjectEvaluation>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    projectTitle: {
      type: String,
      required: true,
    },
    repoUrl: {
      type: String,
      default: '',
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    rubric: {
      readmeQuality: { type: Number, default: 0 },
      architectureStructure: { type: Number, default: 0 },
      techStackRelevance: { type: Number, default: 0 },
      testingEvidence: { type: Number, default: 0 },
      documentationClarity: { type: Number, default: 0 },
      complexityScore: { type: Number, default: 0 },
    },
    evidence: {
      hasReadme: { type: Boolean, default: false },
      hasTests: { type: Boolean, default: false },
      hasLicense: { type: Boolean, default: false },
      hasCiCd: { type: Boolean, default: false },
      detectedTech: { type: [String], default: [] },
      commitCountEstimate: { type: Number, default: 0 },
    },
    strengths: { type: [String], default: [] },
    limitations: { type: [String], default: [] },
    suggestedImprovements: { type: [String], default: [] },
    recommendedTasks: { type: [String], default: [] },
    source: {
      type: String,
      enum: ['ai', 'deterministic_engine'],
      default: 'deterministic_engine',
    },
    evaluatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const ProjectEvaluation = mongoose.model<IProjectEvaluation>('ProjectEvaluation', ProjectEvaluationSchema);
