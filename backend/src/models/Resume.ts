import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IResumeEducation {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  highlights?: string[];
}

export interface IResumeExperience {
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface IResumeProject {
  title: string;
  techStack: string[];
  liveUrl?: string;
  repoUrl?: string;
  bullets: string[];
}

export interface IResumeCertification {
  name: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
}

export type ResumeTemplateId =
  | 'ats_classic'
  | 'tech_compact'
  | 'modern_sidebar'
  | 'campus_fresher'
  | 'executive_minimal'
  | 'classic'
  | 'modern'
  | 'technical';

export interface IResume extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  versionName: string;
  targetJobTitle: string;
  template: ResumeTemplateId;
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
  };
  summary: string;
  education: IResumeEducation[];
  experience: IResumeExperience[];
  projects: IResumeProject[];
  skills: Array<{
    category: string;
    items: string[];
  }>;
  certifications: IResumeCertification[];
  achievements: string[];
  sectionOrder: string[];
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ResumeSchema = new Schema<IResume>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    versionName: {
      type: String,
      required: true,
      default: 'Default Resume',
    },
    targetJobTitle: {
      type: String,
      default: '',
    },
    template: {
      type: String,
      enum: [
        'ats_classic',
        'tech_compact',
        'modern_sidebar',
        'campus_fresher',
        'executive_minimal',
        'classic',
        'modern',
        'technical',
      ],
      default: 'ats_classic',
    },
    personalInfo: {
      fullName: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
      portfolio: { type: String, default: '' },
    },
    summary: {
      type: String,
      default: '',
    },
    education: [
      {
        institution: String,
        degree: String,
        fieldOfStudy: String,
        startDate: String,
        endDate: String,
        gpa: String,
        highlights: [String],
      },
    ],
    experience: [
      {
        company: String,
        role: String,
        location: String,
        startDate: String,
        endDate: String,
        current: { type: Boolean, default: false },
        bullets: [String],
      },
    ],
    projects: [
      {
        title: String,
        techStack: [String],
        liveUrl: String,
        repoUrl: String,
        bullets: [String],
      },
    ],
    skills: [
      {
        category: String,
        items: [String],
      },
    ],
    certifications: [
      {
        name: String,
        issuer: String,
        issueDate: String,
        credentialUrl: String,
      },
    ],
    achievements: {
      type: [String],
      default: [],
    },
    sectionOrder: {
      type: [String],
      default: ['summary', 'education', 'skills', 'projects', 'experience', 'certifications', 'achievements'],
    },
    isPrimary: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Resume = mongoose.model<IResume>('Resume', ResumeSchema);
