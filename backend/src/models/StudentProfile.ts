import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IStudentProfile extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  fullName: string;
  avatarUrl?: string;
  headline?: string;
  phone?: string;
  location?: string;
  college: string;
  degree: string;
  branch: string;
  graduationYear: number;
  cgpa?: number;
  tenthPercentage?: number;
  twelfthPercentage?: number;
  activeBacklogs?: number;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  targetRoleId?: Types.ObjectId;
  targetRoleTitle?: string;
  careerInterests: string[];
  preferredWorkLocation: string[];
  preferredEmploymentType?: string;
  availableStudyHours: number; // hours per day
  careerDeadline?: Date;
  bio?: string;
  internshipsText?: string;
  certificationsText?: string;
  achievementsText?: string;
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
    avatarUrl: {
      type: String,
      default: '',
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
      default: '',
      trim: true,
    },
    degree: {
      type: String,
      default: '',
      trim: true,
    },
    branch: {
      type: String,
      default: '',
      trim: true,
    },
    graduationYear: {
      type: Number,
      index: true,
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
    },
    tenthPercentage: {
      type: Number,
      min: 0,
      max: 100,
    },
    twelfthPercentage: {
      type: Number,
      min: 0,
      max: 100,
    },
    activeBacklogs: {
      type: Number,
      min: 0,
      default: 0,
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: '',
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: '',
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
    preferredEmploymentType: {
      type: String,
      default: 'Full-Time & Internships',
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
    internshipsText: {
      type: String,
      default: '',
    },
    certificationsText: {
      type: String,
      default: '',
    },
    achievementsText: {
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
