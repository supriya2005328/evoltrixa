import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { env } from '../config/env.js';
import { AuthRequest } from '../middleware/auth.js';
import { AuditLog } from '../models/AuditLog.js';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  fullName: z.string().min(2, 'Full name is required'),
  college: z.string().min(2, 'College name is required'),
  degree: z.string().min(2, 'Degree is required'),
  branch: z.string().min(2, 'Branch or field of study is required'),
  graduationYear: z.number().int().min(2020).max(2035),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

function signToken(userId: string, role: string): string {
  return jwt.sign({ userId, role }, env.JWT_SECRET, { expiresIn: '7d' });
}

export class AuthController {
  public static async register(req: Request, res: Response): Promise<void> {
    const { email, password, fullName, college, degree, branch, graduationYear } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'An account with this email address already exists.' });
      return;
    }

    const user = await User.create({
      email,
      password,
      role: 'student',
      isVerified: true,
    });

    await StudentProfile.create({
      userId: user._id,
      fullName,
      college,
      degree,
      branch,
      graduationYear,
      onboardingCompleted: false,
    });

    const token = signToken(user._id.toString(), user.role);

    res.cookie('token', token, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    await AuditLog.create({
      userId: user._id,
      action: 'USER_REGISTERED',
      resource: 'User',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        fullName,
      },
    });
  }

  public static async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const token = signToken(user._id.toString(), user.role);

    res.cookie('token', token, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const profile = await StudentProfile.findOne({ userId: user._id });

    await AuditLog.create({
      userId: user._id,
      action: 'USER_LOGIN',
      resource: 'User',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        fullName: profile?.fullName || 'Student',
        onboardingCompleted: profile?.onboardingCompleted ?? false,
      },
    });
  }

  public static async logout(req: Request, res: Response): Promise<void> {
    res.clearCookie('token');
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  }

  public static async me(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const profile = await StudentProfile.findOne({ userId: req.user._id });

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        email: req.user.email,
        role: req.user.role,
        profile,
      },
    });
  }
}
