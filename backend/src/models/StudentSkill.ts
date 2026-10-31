import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStudentSkill extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  skillId?: Types.ObjectId;
  skillName: string;
  category: string;
  proficiency: number; // 1 to 5
  verified: boolean;
  evidenceCount: number;
  lastAssessedAt?: Date;
  assessmentScores: number[]; // stored quiz scores (0-100)
  createdAt: Date;
  updatedAt: Date;
}

const StudentSkillSchema = new Schema<IStudentSkill>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skillId: {
      type: Schema.Types.ObjectId,
      ref: 'Skill',
      default: null,
    },
    skillName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: 'technical',
    },
    proficiency: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 1,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    evidenceCount: {
      type: Number,
      default: 0,
    },
    lastAssessedAt: {
      type: Date,
      default: null,
    },
    assessmentScores: {
      type: [Number],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

StudentSkillSchema.index({ studentId: 1, skillName: 1 }, { unique: true });

export const StudentSkill = mongoose.model<IStudentSkill>('StudentSkill', StudentSkillSchema);
