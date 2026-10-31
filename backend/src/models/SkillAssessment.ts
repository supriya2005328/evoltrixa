import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IAssessmentAnswer {
  question: string;
  options: string[];
  studentChoice: number;
  correctChoice: number;
  isCorrect: boolean;
  explanation: string;
}

export interface ISkillAssessment extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  skillName: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  score: number; // 0 - 100
  passed: boolean; // >= 70
  totalQuestions: number;
  correctAnswersCount: number;
  answers: IAssessmentAnswer[];
  completedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SkillAssessmentSchema = new Schema<ISkillAssessment>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skillName: {
      type: String,
      required: true,
      index: true,
    },
    category: {
      type: String,
      default: 'technical',
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    passed: {
      type: Boolean,
      default: false,
    },
    totalQuestions: {
      type: Number,
      default: 5,
    },
    correctAnswersCount: {
      type: Number,
      default: 0,
    },
    answers: [
      {
        question: { type: String, required: true },
        options: { type: [String], required: true },
        studentChoice: { type: Number, required: true },
        correctChoice: { type: Number, required: true },
        isCorrect: { type: Boolean, required: true },
        explanation: { type: String, default: '' },
      },
    ],
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const SkillAssessment = mongoose.model<ISkillAssessment>('SkillAssessment', SkillAssessmentSchema);
