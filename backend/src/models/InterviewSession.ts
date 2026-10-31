import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IInterviewAnswerScore {
  relevance: number; // 0 - 10
  correctness: number; // 0 - 10
  completeness: number; // 0 - 10
  clarity: number; // 0 - 10
  overall: number; // 0 - 100
}

export interface IInterviewQuestionItem {
  _id?: Types.ObjectId;
  questionText: string;
  category: string;
  idealAnswerKeyPoints: string[];
  studentAnswer?: string;
  answeredAt?: Date;
  score?: IInterviewAnswerScore;
  feedback?: string;
  referenceAnswer?: string;
}

export interface IInterviewSession extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  targetRole: string;
  interviewType: 'technical' | 'behavioral';
  difficulty: 'entry' | 'mid' | 'senior';
  status: 'in_progress' | 'completed';
  totalQuestions: number;
  currentQuestionIndex: number;
  overallScore: number; // 0 - 100
  feedbackSummary: string;
  strengths: string[];
  improvements: string[];
  questions: IInterviewQuestionItem[];
  source: 'ai' | 'deterministic_engine';
  createdAt: Date;
  updatedAt: Date;
}

const InterviewSessionSchema = new Schema<IInterviewSession>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetRole: {
      type: String,
      required: true,
    },
    interviewType: {
      type: String,
      enum: ['technical', 'behavioral'],
      default: 'technical',
    },
    difficulty: {
      type: String,
      enum: ['entry', 'mid', 'senior'],
      default: 'entry',
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
    },
    totalQuestions: {
      type: Number,
      default: 5,
    },
    currentQuestionIndex: {
      type: Number,
      default: 0,
    },
    overallScore: {
      type: Number,
      default: 0,
    },
    feedbackSummary: {
      type: String,
      default: '',
    },
    strengths: {
      type: [String],
      default: [],
    },
    improvements: {
      type: [String],
      default: [],
    },
    questions: [
      {
        questionText: { type: String, required: true },
        category: { type: String, default: 'General' },
        idealAnswerKeyPoints: { type: [String], default: [] },
        studentAnswer: { type: String, default: '' },
        answeredAt: { type: Date, default: null },
        score: {
          relevance: { type: Number, default: 0 },
          correctness: { type: Number, default: 0 },
          completeness: { type: Number, default: 0 },
          clarity: { type: Number, default: 0 },
          overall: { type: Number, default: 0 },
        },
        feedback: { type: String, default: '' },
        referenceAnswer: { type: String, default: '' },
      },
    ],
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

export const InterviewSession = mongoose.model<IInterviewSession>('InterviewSession', InterviewSessionSchema);
