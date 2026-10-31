import mongoose, { Schema, Document, Types } from 'mongoose';

export type SkillCategory = 'technical' | 'dsa' | 'soft_skills' | 'system_design' | 'tools_devops';

export interface ISkill extends Document {
  _id: Types.ObjectId;
  name: string;
  category: SkillCategory;
  description: string;
  learningResources: Array<{
    title: string;
    url: string;
    type: string;
    estimatedHours: number;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const SkillSchema = new Schema<ISkill>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['technical', 'dsa', 'soft_skills', 'system_design', 'tools_devops'],
      required: true,
      index: true,
    },
    description: {
      type: String,
      default: '',
    },
    learningResources: [
      {
        title: { type: String, required: true },
        url: { type: String, required: true },
        type: { type: String, default: 'Article' },
        estimatedHours: { type: Number, default: 2 },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const Skill = mongoose.model<ISkill>('Skill', SkillSchema);
