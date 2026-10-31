import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISkillGapItem {
  skillName: string;
  category: string;
  currentProficiency: number;
  targetProficiency: number;
  isMissing: boolean;
  severity: 'Critical' | 'Moderate' | 'Low';
  recommendedTasks: string[];
  learningResources: Array<{
    title: string;
    url: string;
    type: string;
    estimatedHours: number;
  }>;
}

export interface ISkillGapAnalysis extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  targetRoleId: Types.ObjectId;
  targetRoleTitle: string;
  overallGapScore: number; // 0 - 100 (100 = full match, 0 = severe gap)
  readySkillsCount: number;
  gapSkillsCount: number;
  gaps: ISkillGapItem[];
  createdAt: Date;
  updatedAt: Date;
}

const SkillGapAnalysisSchema = new Schema<ISkillGapAnalysis>(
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
    overallGapScore: {
      type: Number,
      required: true,
      default: 0,
    },
    readySkillsCount: {
      type: Number,
      default: 0,
    },
    gapSkillsCount: {
      type: Number,
      default: 0,
    },
    gaps: [
      {
        skillName: { type: String, required: true },
        category: { type: String, default: 'technical' },
        currentProficiency: { type: Number, default: 0 },
        targetProficiency: { type: Number, required: true },
        isMissing: { type: Boolean, default: false },
        severity: {
          type: String,
          enum: ['Critical', 'Moderate', 'Low'],
          default: 'Moderate',
        },
        recommendedTasks: { type: [String], default: [] },
        learningResources: [
          {
            title: String,
            url: String,
            type: { type: String, default: 'Article' },
            estimatedHours: { type: Number, default: 2 },
          },
        ],
      },
    ],
  },
  {
    timestamps: true,
  }
);

SkillGapAnalysisSchema.index({ studentId: 1, targetRoleId: 1 }, { unique: true });

export const SkillGapAnalysis = mongoose.model<ISkillGapAnalysis>('SkillGapAnalysis', SkillGapAnalysisSchema);
