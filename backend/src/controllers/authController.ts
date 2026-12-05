import { Request, Response } from 'express';
import crypto from 'crypto';
import dns from 'dns/promises';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { OtpVerification } from '../models/OtpVerification.js';
import { env } from '../config/env.js';
import { AuthRequest } from '../middleware/auth.js';
import { AuditLog } from '../models/AuditLog.js';

const BLOCKED_DISPOSABLE_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'test.org',
  'fake.com',
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'yopmail.com',
  'guerrillamail.com',
  'sharklasers.com',
  'trashmail.com',
  'throwawaymail.com',
]);

async function verifyDeliverableEmail(email: string): Promise<{ valid: boolean; reason?: string }> {
  const parts = email.toLowerCase().trim().split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, reason: 'Invalid email address format.' };
  }

  const domain = parts[1];
  if (!domain.includes('.') || domain.endsWith('.invalid') || domain.endsWith('.local')) {
    return { valid: false, reason: 'Please enter a valid email domain.' };
  }

  if (BLOCKED_DISPOSABLE_DOMAINS.has(domain)) {
    return { valid: false, reason: 'Temporary or placeholder email domains are not permitted. Please use your real email address.' };
  }

  if (env.NODE_ENV === 'test') {
    return { valid: true };
  }

  try {
    const mxPromise = dns.resolveMx(domain);
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('DNS_TIMEOUT')), 2500)
    );
    const records = await Promise.race([mxPromise, timeoutPromise]);
    if (!records || records.length === 0) {
      return { valid: false, reason: `The email domain "${domain}" cannot receive emails. Please check your email address.` };
    }
    return { valid: true };
  } catch (err: any) {
    // Reject explicitly non-existent domains; allow transient DNS timeouts if offline
    if (err?.code === 'ENOTFOUND' || err?.code === 'ENODATA' || err?.code === 'ESERVFAIL') {
      return {
        valid: false,
        reason: `The email domain "${domain}" does not exist or has no mail server. Please enter a correct email address.`,
      };
    }
    return { valid: true };
  }
}

export const sendOtpSchema = z.object({
  email: z.string().email('Please provide a valid email address'),
  purpose: z.enum(['register', 'login']).default('register'),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  fullName: z.string().min(2, 'Full name is required'),
  otp: z.string().length(6, 'Enter the 6-digit verification OTP').optional(),
  college: z.string().optional().default(''),
  degree: z.string().optional().default(''),
  branch: z.string().optional().default(''),
  graduationYear: z.number().int().min(2020).max(2035).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const verifyLoginOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'Enter the 6-digit verification OTP'),
});

function signToken(userId: string, role: string): string {
  return jwt.sign({ userId, role }, env.JWT_SECRET, { expiresIn: '7d' });
}

export class AuthController {
  public static async sendOtp(req: Request, res: Response): Promise<void> {
    const email = String(req.body.email).toLowerCase().trim();
    const purpose: 'register' | 'login' = req.body.purpose === 'login' ? 'login' : 'register';

    const emailCheck = await verifyDeliverableEmail(email);
    if (!emailCheck.valid) {
      res.status(400).json({ success: false, message: emailCheck.reason });
      return;
    }

    const existingUser = await User.findOne({ email });
    if (purpose === 'register' && existingUser) {
      res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please sign in instead.',
      });
      return;
    }

    if (purpose === 'login' && !existingUser) {
      res.status(404).json({
        success: false,
        message: 'No registered student account found for this email address.',
      });
      return;
    }

    const otpCode = String(crypto.randomInt(100000, 1000000));
    const otpHash = await bcrypt.hash(otpCode, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await OtpVerification.deleteMany({ email, purpose });
    await OtpVerification.create({
      email,
      otpHash,
      purpose,
      expiresAt,
      attempts: 0,
    });

    console.log(`[Auth OTP] (${purpose.toUpperCase()}) Verification code for ${email}: ${otpCode}`);

    res.status(200).json({
      success: true,
      message: `A 6-digit verification OTP has been generated for ${email}. It expires in 10 minutes.`,
      expiresInSeconds: 600,
      ...(env.NODE_ENV !== 'production' ? { devOtpPreview: otpCode } : {}),
    });
  }

  public static async register(req: Request, res: Response): Promise<void> {
    const { email: rawEmail, password, fullName, otp, college, degree, branch, graduationYear } = req.body;
    const email = String(rawEmail).toLowerCase().trim();

    const emailCheck = await verifyDeliverableEmail(email);
    if (!emailCheck.valid) {
      res.status(400).json({ success: false, message: emailCheck.reason });
      return;
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'An account with this email address already exists.' });
      return;
    }

    // Require valid OTP for registration outside automated unit tests (or whenever OTP is supplied)
    if (env.NODE_ENV !== 'test' || otp) {
      if (!otp) {
        res.status(400).json({
          success: false,
          message: 'Email OTP verification is required before completing sign up.',
        });
        return;
      }

      const otpRecord = await OtpVerification.findOne({ email, purpose: 'register' }).sort({ createdAt: -1 });
      if (!otpRecord || otpRecord.expiresAt < new Date()) {
        res.status(400).json({
          success: false,
          message: 'OTP has expired or was not requested. Please request a fresh OTP.',
        });
        return;
      }

      if (otpRecord.attempts >= 5) {
        res.status(429).json({
          success: false,
          message: 'Too many invalid OTP attempts. Please request a new OTP.',
        });
        return;
      }

      const isMatch = await bcrypt.compare(String(otp), otpRecord.otpHash);
      if (!isMatch) {
        otpRecord.attempts += 1;
        await otpRecord.save();
        res.status(400).json({
          success: false,
          message: 'Incorrect 6-digit OTP. Please check your verification code and try again.',
        });
        return;
      }

      await OtpVerification.deleteMany({ email, purpose: 'register' });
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
      college: college || '',
      degree: degree || '',
      branch: branch || '',
      graduationYear: graduationYear || undefined,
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
      message: 'Email verified and registration successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        fullName,
        isVerified: true,
      },
    });
  }

  public static async login(req: Request, res: Response): Promise<void> {
    const email = String(req.body.email).toLowerCase().trim();
    const { password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    if (!user.isVerified) {
      res.status(403).json({
        success: false,
        message: 'Your email address is not verified yet. Please verify via Email OTP.',
      });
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

  public static async verifyLoginOtp(req: Request, res: Response): Promise<void> {
    const email = String(req.body.email).toLowerCase().trim();
    const otp = String(req.body.otp).trim();

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({ success: false, message: 'No account found for this email address.' });
      return;
    }

    const otpRecord = await OtpVerification.findOne({ email, purpose: 'login' }).sort({ createdAt: -1 });
    if (!otpRecord || otpRecord.expiresAt < new Date()) {
      res.status(400).json({
        success: false,
        message: 'Login OTP expired or not found. Please request a new OTP.',
      });
      return;
    }

    if (otpRecord.attempts >= 5) {
      res.status(429).json({ success: false, message: 'Too many invalid attempts. Request a new OTP.' });
      return;
    }

    const isMatch = await bcrypt.compare(otp, otpRecord.otpHash);
    if (!isMatch) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      res.status(400).json({ success: false, message: 'Incorrect 6-digit OTP. Please try again.' });
      return;
    }

    await OtpVerification.deleteMany({ email, purpose: 'login' });

    if (!user.isVerified) {
      user.isVerified = true;
      await user.save();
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
      action: 'USER_LOGIN_OTP',
      resource: 'User',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.status(200).json({
      success: true,
      message: 'OTP verified. Login successful.',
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
        isVerified: req.user.isVerified,
        profile,
      },
    });
  }
}
