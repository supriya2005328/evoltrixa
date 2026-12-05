import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/client.js';

export interface UserProfile {
  fullName: string;
  avatarUrl?: string;
  headline?: string;
  college: string;
  degree: string;
  branch: string;
  graduationYear?: number;
  targetRoleId?: string;
  targetRoleTitle?: string;
  careerInterests?: string[];
  preferredWorkLocation?: string[];
  preferredEmploymentType?: string;
  availableStudyHours: number;
  careerDeadline?: string;
  bio?: string;
  phone?: string;
  location?: string;
  cgpa?: number;
  tenthPercentage?: number;
  twelfthPercentage?: number;
  activeBacklogs?: number;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  internshipsText?: string;
  certificationsText?: string;
  achievementsText?: string;
  onboardingCompleted: boolean;
}

export interface User {
  id: string;
  email: string;
  role: 'student' | 'admin';
  fullName?: string;
  isVerified?: boolean;
  onboardingCompleted?: boolean;
  profile?: UserProfile;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  sendOtp: (email: string, purpose: 'register' | 'login') => Promise<{ message: string; devOtpPreview?: string }>;
  login: (email: string, password: string) => Promise<void>;
  loginWithOtp: (email: string, otp: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setTargetRole: (roleId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    const token = localStorage.getItem('evoltrixa_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      if (res.success && res.user) {
        setUser({
          ...res.user,
          fullName: res.user.profile?.fullName || res.user.fullName,
          onboardingCompleted: res.user.profile?.onboardingCompleted ?? false,
        });
      } else {
        setUser(null);
        localStorage.removeItem('evoltrixa_token');
      }
    } catch (err) {
      setUser(null);
      localStorage.removeItem('evoltrixa_token');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const sendOtp = async (email: string, purpose: 'register' | 'login') => {
    const res = await api.post('/auth/send-otp', { email, purpose });
    return { message: res.message, devOtpPreview: res.devOtpPreview };
  };

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.token) {
      localStorage.setItem('evoltrixa_token', res.token);
      await refreshUser();
    }
  };

  const loginWithOtp = async (email: string, otp: string) => {
    const res = await api.post('/auth/login-otp/verify', { email, otp });
    if (res.token) {
      localStorage.setItem('evoltrixa_token', res.token);
      await refreshUser();
    }
  };

  const register = async (data: any) => {
    const res = await api.post('/auth/register', data);
    if (res.token) {
      localStorage.setItem('evoltrixa_token', res.token);
      await refreshUser();
    }
  };

  const logout = () => {
    localStorage.removeItem('evoltrixa_token');
    setUser(null);
  };

  const setTargetRole = async (roleId: string) => {
    await api.post('/profile/target-role', { roleId });
    await refreshUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sendOtp,
        login,
        loginWithOtp,
        register,
        logout,
        refreshUser,
        setTargetRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
