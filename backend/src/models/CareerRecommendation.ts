import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICareerRecommendationItem {
  roleId: Types.ObjectId;
  roleTitle: string;
  category: string;
  matchScore: number; // 0 - 100
  scoreBreakdown: {
    skillOverlap: number;
    educationAlignment: number;
    projectAlignment: number;
  };
  reasons: string[];
  existingStrengths: string[];
  missingSkills: string[];
  requiredQualifications: string[];
  nextActions: string[];
}

export interface ICareerRecommendation extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  recommendations: ICareerRecommendationItem[];
  source: 'ai' | 'deterministic_engine';
  calculatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CareerRecommendationSchema = new Schema<ICareerRecommendation>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    recommendations: [
      {
        roleId: { type: Schema.Types.ObjectId, ref: 'CareerRole', required: true },
        roleTitle: { type: String, required: true },
        category: { type: String, default: 'Engineering' },
        matchScore: { type: Number, required: true },
        scoreBreakdown: {
          skillOverlap: { type: Number, default: 0 },
          educationAlignment: { type: Number, default: 0 },
          projectAlignment: { type: Number, default: 0 },
        },
        reasons: { type: [String], default: [] },
        existingStrengths: { type: [String], default: [] },
        missingSkills: { type: [String], default: [] },
        requiredQualifications: { type: [String], default: [] },
        nextActions: { type: [String], default: [] },
      },
    ],
    source: {
      type: String,
      enum: ['ai', 'deterministic_engine'],
      default: 'deterministic_engine',
    },
    calculatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const CareerRecommendation = mongoose.model<ICareerRecommendation>('CareerRecommendation', CareerRecommendationSchema);
