import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStudentProfile extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  fullName: string;
  headline?: string;
  phone?: string;
  location?: string;
  college: string;
  degree: string;
  branch: string;
  graduationYear: number;
  cgpa?: number;
  targetRoleId?: Types.ObjectId;
  targetRoleTitle?: string;
  careerInterests: string[];
  preferredWorkLocation: string[];
  availableStudyHours: number; // hours per day
  careerDeadline?: Date;
  bio?: string;
  onboardingCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StudentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    headline: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    college: {
      type: String,
      required: true,
      trim: true,
    },
    degree: {
      type: String,
      required: true,
      trim: true,
    },
    branch: {
      type: String,
      required: true,
      trim: true,
    },
    graduationYear: {
      type: Number,
      required: true,
      index: true,
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
    },
    targetRoleId: {
      type: Schema.Types.ObjectId,
      ref: 'CareerRole',
      default: null,
    },
    targetRoleTitle: {
      type: String,
      default: '',
    },
    careerInterests: {
      type: [String],
      default: [],
    },
    preferredWorkLocation: {
      type: [String],
      default: [],
    },
    availableStudyHours: {
      type: Number,
      default: 2,
      min: 0.5,
      max: 16,
    },
    careerDeadline: {
      type: Date,
      default: null,
    },
    bio: {
      type: String,
      default: '',
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const StudentProfile = mongoose.model<IStudentProfile>('StudentProfile', StudentProfileSchema);
