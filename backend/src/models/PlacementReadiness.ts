import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IReadinessCategory {
  score: number; // 0 - 100
  weight: number; // percentage (e.g. 25)
  isAssessed: boolean;
  evidenceCount: number;
  details: string;
}

export interface IPlacementReadiness extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  overallScore: number | null; // null if no categories are assessed yet
  readinessLevel: 'Not Ready' | 'Developing' | 'Competitive' | 'Placement Ready' | 'Unassessed';
  categories: {
    technicalSkills: IReadinessCategory;
    problemSolvingDSA: IReadinessCategory;
    projectQuality: IReadinessCategory;
    resumeQuality: IReadinessCategory;
    aptitudeCommunication: IReadinessCategory;
    interviewPerformance: IReadinessCategory;
  };
  assessedCategoriesCount: number;
  totalCategoriesCount: number;
  evidenceSummary: string[];
  keyMissingAreas: string[];
  recommendedActions: string[];
  formulaDescription: string;
  lastCalculatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema(
  {
    score: { type: Number, default: 0 },
    weight: { type: Number, required: true },
    isAssessed: { type: Boolean, default: false },
    evidenceCount: { type: Number, default: 0 },
    details: { type: String, default: 'Not yet assessed' },
  },
  { _id: false }
);

const PlacementReadinessSchema = new Schema<IPlacementReadiness>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    overallScore: {
      type: Number,
      default: null,
    },
    readinessLevel: {
      type: String,
      enum: ['Not Ready', 'Developing', 'Competitive', 'Placement Ready', 'Unassessed'],
      default: 'Unassessed',
    },
    categories: {
      technicalSkills: {
        type: CategorySchema,
        default: () => ({ score: 0, weight: 25, isAssessed: false, evidenceCount: 0, details: 'Assess technical skills via quizzes or roadmap milestones' }),
      },
      problemSolvingDSA: {
        type: CategorySchema,
        default: () => ({ score: 0, weight: 15, isAssessed: false, evidenceCount: 0, details: 'Complete DSA assessments or problem tasks' }),
      },
      projectQuality: {
        type: CategorySchema,
        default: () => ({ score: 0, weight: 20, isAssessed: false, evidenceCount: 0, details: 'Evaluate projects using the Project & GitHub Evaluator' }),
      },
      resumeQuality: {
        type: CategorySchema,
        default: () => ({ score: 0, weight: 15, isAssessed: false, evidenceCount: 0, details: 'Build and analyze resume against target job description' }),
      },
      aptitudeCommunication: {
        type: CategorySchema,
        default: () => ({ score: 0, weight: 10, isAssessed: false, evidenceCount: 0, details: 'Complete behavioral or aptitude preparation' }),
      },
      interviewPerformance: {
        type: CategorySchema,
        default: () => ({ score: 0, weight: 15, isAssessed: false, evidenceCount: 0, details: 'Complete a mock interview session' }),
      },
    },
    assessedCategoriesCount: {
      type: Number,
      default: 0,
    },
    totalCategoriesCount: {
      type: Number,
      default: 6,
    },
    evidenceSummary: {
      type: [String],
      default: [],
    },
    keyMissingAreas: {
      type: [String],
      default: [],
    },
    recommendedActions: {
      type: [String],
      default: [],
    },
    formulaDescription: {
      type: String,
      default: 'Weighted sum of assessed categories normalized by the total active assessed weight. Unassessed categories are explicitly preserved without penalizing as zero.',
    },
    lastCalculatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const PlacementReadiness = mongoose.model<IPlacementReadiness>('PlacementReadiness', PlacementReadinessSchema);
