import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { AlertCircle, CheckCircle2, KeyRound, Lock, Mail } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [authMode, setAuthMode] = useState<'password' | 'otp'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, sendOtp, loginWithOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const handleSendLoginOtp = async () => {
    setError('');
    setInfoMessage('');
    setDevOtpHint('');

    if (!email.trim()) {
      setError('Please enter your registered email address first.');
      return;
    }

    setSendingOtp(true);
    try {
      const res = await sendOtp(email.trim(), 'login');
      setOtpSent(true);
      setResendTimer(45);
      setInfoMessage(res.message);
      if (res.devOtpPreview) {
        setDevOtpHint(res.devOtpPreview);
      }
    } catch (err: any) {
      setError(err.message || 'Could not send login OTP.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (authMode === 'password') {
        await login(email.trim(), password);
      } else {
        if (!otpSent || otp.trim().length !== 6) {
          setError('Please request and enter the 6-digit login OTP.');
          setLoading(false);
          return;
        }
        await loginWithOtp(email.trim(), otp.trim());
      }
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setAuthMode('password');
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-gradient-to-tr from-indigo-200/30 to-teal-200/20 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center animate-fade-up">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-4 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-teal-500 flex items-center justify-center text-white font-bold text-base shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200">
            E
          </div>
          <span className="text-2xl font-extrabold text-slate-900 tracking-tight">Evoltrixa</span>
        </Link>
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Sign in to your account</h2>
        <p className="mt-1.5 text-xs text-slate-500">
          Or{' '}
          <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-500 underline underline-offset-2">
            create a new student profile
          </Link>
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <Card className="p-6 sm:p-8 bg-white border-slate-200/80 shadow-xl shadow-slate-200/40 rounded-2xl">
          {/* Password vs Email OTP Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mb-5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setAuthMode('password');
                setError('');
              }}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                authMode === 'password' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              Password
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('otp');
                setError('');
              }}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                authMode === 'otp' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              Email OTP
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {infoMessage && !error && (
            <div className="mb-5 p-3.5 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-800 space-y-1.5">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-600" />
                <span className="font-medium">{infoMessage}</span>
              </div>
              {devOtpHint && (
                <div className="ml-6 px-2.5 py-1.5 rounded-lg bg-white border border-teal-200 font-mono text-xs text-slate-800 flex items-center justify-between">
                  <span>Dev OTP: <strong className="text-indigo-700 tracking-widest">{devOtpHint}</strong></span>
                  <button
                    type="button"
                    onClick={() => setOtp(devOtpHint)}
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
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Verified Email Address</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="flex-1 text-xs px-3.5 py-2.5 border border-slate-300 rounded-lg shadow-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-slate-400"
                />
                {authMode === 'otp' && (
                  <Button
                    type="button"
                    size="sm"
                    variant={otpSent ? 'outline' : 'primary'}
                    loading={sendingOtp}
                    disabled={resendTimer > 0}
                    onClick={handleSendLoginOtp}
                    icon={<Mail className="w-3.5 h-3.5" />}
                  >
                    {resendTimer > 0 ? `${resendTimer}s` : otpSent ? 'Resend' : 'Send OTP'}
                  </Button>
                )}
              </div>
            </div>

            {authMode === 'password' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-lg shadow-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all placeholder:text-slate-400"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">6-Digit Login OTP</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-lg shadow-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all font-mono tracking-widest placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400"
                />
              </div>
            )}

            <Button
              type="submit"
              variant="gradient"
              loading={loading}
              className="w-full mt-3 py-2.5 font-semibold shadow-md shadow-indigo-500/20 card-shine"
            >
              {authMode === 'password' ? 'Sign In' : 'Verify OTP & Sign In'}
            </Button>
          </form>

          {/* Admin Quick Access */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2.5 text-center">
              Administrator Demo Access
            </span>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@evoltrixa.edu', 'AdminPassword@2026')}
              className="w-full p-2.5 border border-slate-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50/40 text-left transition-all group flex items-center justify-between"
            >
              <div>
                <span className="font-bold block text-[11px] text-indigo-700 group-hover:text-indigo-800">
                  Administrator Console
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  admin@evoltrixa.edu
                </span>
              </div>
              <span className="text-[10px] font-semibold text-indigo-600">Fill &rarr;</span>
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};
