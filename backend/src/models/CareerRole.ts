import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IRoleSkillRequirement {
  skillName: string;
  minProficiency: number; // 1 to 5
  isCore: boolean;
  weight: number; // 1 to 10
}

export interface ICareerRole extends Document {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  category: string;
  description: string;
  averageSalaryRange: string;
  marketDemand: 'High' | 'Very High' | 'Moderate';
  requiredSkills: IRoleSkillRequirement[];
  recommendedQualifications: string[];
  typicalTasks: string[];
  createdAt: Date;
  updatedAt: Date;
}

const CareerRoleSchema = new Schema<ICareerRole>(
  {
    title: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    averageSalaryRange: {
      type: String,
      required: true,
    },
    marketDemand: {
      type: String,
      enum: ['High', 'Very High', 'Moderate'],
      default: 'High',
    },
    requiredSkills: [
      {
        skillName: { type: String, required: true },
        minProficiency: { type: Number, required: true, min: 1, max: 5 },
        isCore: { type: Boolean, default: true },
        weight: { type: Number, default: 5, min: 1, max: 10 },
      },
    ],
    recommendedQualifications: {
      type: [String],
      default: [],
    },
    typicalTasks: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const CareerRole = mongoose.model<ICareerRole>('CareerRole', CareerRoleSchema);
