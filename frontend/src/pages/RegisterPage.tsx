import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { AlertCircle, CheckCircle2, Mail, KeyRound, ShieldCheck } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    otp: '',
  });
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, sendOtp } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSendOtp = async () => {
    setError('');
    setOtpMessage('');
    setDevOtpHint('');

    if (!formData.email.trim()) {
      setError('Please enter your real email address first.');
      return;
    }

    setSendingOtp(true);
    try {
      const res = await sendOtp(formData.email.trim(), 'register');
      setOtpSent(true);
      setResendTimer(45);
      setOtpMessage(res.message);
      if (res.devOtpPreview) {
        setDevOtpHint(res.devOtpPreview);
      }
    } catch (err: any) {
      setError(err.message || 'Could not send verification OTP. Please check your email address.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!otpSent) {
      setError('Please verify your email address by requesting and entering the 6-digit OTP first.');
      return;
    }

    if (formData.otp.trim().length !== 6) {
      setError('Please enter the 6-digit verification OTP sent to your email.');
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        otp: formData.otp.trim(),
      });
      navigate('/onboarding');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please verify your OTP and inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[320px] bg-gradient-to-tr from-indigo-200/30 to-teal-200/20 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center animate-fade-up">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-4 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-teal-500 flex items-center justify-center text-white font-bold text-base shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200">
            E
          </div>
          <span className="text-2xl font-extrabold text-slate-900 tracking-tight">Evoltrixa</span>
        </Link>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">Create your student profile</h2>
        <p className="mt-1.5 text-xs text-slate-500">
          Step 1: Verify your real email with OTP &rarr; Step 2: Fill your full profile. Already registered?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500 underline underline-offset-2">
            Sign in here
          </Link>
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg px-4">
        <Card className="p-6 sm:p-8 bg-white border-slate-200/80 shadow-xl shadow-slate-200/40 rounded-2xl">
          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {otpMessage && !error && (
            <div className="mb-5 p-3.5 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-800 space-y-1.5">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-600" />
                <span className="font-medium">{otpMessage}</span>
              </div>
              {devOtpHint && (
                <div className="ml-6 px-2.5 py-1.5 rounded-lg bg-white border border-teal-200 font-mono text-xs text-slate-800 flex items-center justify-between">
                  <span>Local Dev OTP Code: <strong className="text-indigo-700 text-sm tracking-widest">{devOtpHint}</strong></span>
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, otp: devOtpHint }))}
                    className="text-[11px] font-sans font-semibold text-indigo-600 hover:underline"
                  >
                    Auto-fill
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="e.g. Priya Sharma"
                className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-lg shadow-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Verified Email Address <span className="text-[11px] font-normal text-slate-400">(Disposable/fake domains blocked)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={(e) => {
                    handleChange(e);
                    if (otpSent) setOtpSent(false);
                  }}
                  placeholder="name@university.edu"
                  className="flex-1 text-xs px-3.5 py-2.5 border border-slate-300 rounded-lg shadow-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-slate-400"
                />
                <Button
                  type="button"
                  variant={otpSent ? 'outline' : 'primary'}
                  size="sm"
                  loading={sendingOtp}
                  disabled={resendTimer > 0}
                  onClick={handleSendOtp}
                  icon={<Mail className="w-3.5 h-3.5" />}
                  className="shrink-0"
                >
                  {resendTimer > 0 ? `Resend (${resendTimer}s)` : otpSent ? 'Resend OTP' : 'Send OTP'}
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                6-Digit Verification OTP
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  name="otp"
                  value={formData.otp}
                  onChange={handleChange}
                  placeholder="Enter 6-digit OTP (click Send OTP first)"
                  className="w-full text-xs pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-lg shadow-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all font-mono tracking-widest placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Create Password</label>
              <input
                type="password"
                required
                minLength={6}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 6 characters"
                className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-lg shadow-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-slate-400"
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-[11px] text-slate-600">
              <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                After OTP verification, you will fill your complete academic profile, photo, and career preferences yourself.
              </span>
            </div>

            <Button
              type="submit"
              variant="gradient"
              loading={loading}
              className="w-full mt-2 py-2.5 font-semibold shadow-md shadow-indigo-500/20 card-shine"
            >
              Complete Account Registration
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};
