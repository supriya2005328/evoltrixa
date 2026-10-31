import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IDailyReflection extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  date: Date;
  whatStudied: string;
  whatCompleted: string;
  difficulties: string;
  lessonsLearned: string;
  confidenceRating: number; // 1 to 5
  goalsProgress: string;
  plansForTomorrow: string;
  createdAt: Date;
  updatedAt: Date;
}

const DailyReflectionSchema = new Schema<IDailyReflection>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    whatStudied: {
      type: String,
      required: true,
      trim: true,
    },
    whatCompleted: {
      type: String,
      default: '',
    },
    difficulties: {
      type: String,
      default: '',
    },
    lessonsLearned: {
      type: String,
      default: '',
    },
    confidenceRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 3,
    },
    goalsProgress: {
      type: String,
      default: '',
    },
    plansForTomorrow: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Unique index per student per day
DailyReflectionSchema.index({ studentId: 1, date: 1 }, { unique: true });

export const DailyReflection = mongoose.model<IDailyReflection>('DailyReflection', DailyReflectionSchema);
