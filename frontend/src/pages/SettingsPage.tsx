import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import {
  Settings,
  Shield,
  Key,
  Database,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();

  const [health, setHealth] = useState<any>(null);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    api.get('/health').then((res) => setHealth(res)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="pb-2 border-b border-stone-200/60">
        <h1 className="text-xl font-bold text-stone-900 tracking-tight">System & Account Settings</h1>
        <p className="text-xs text-stone-500 mt-1">
          Review connected integrations, operational credentials, and platform security.
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Account Details Card */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <Shield className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-stone-900">Account Credentials & Role</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-stone-400 block mb-0.5">Primary Email:</span>
            <span className="font-semibold text-stone-800">{user?.email}</span>
          </div>

          <div>
            <span className="text-stone-400 block mb-0.5">Authorization Role:</span>
            <Badge variant="primary" size="sm" className="capitalize">{user?.role || 'student'}</Badge>
          </div>

          <div>
            <span className="text-stone-400 block mb-0.5">User Identifier:</span>
            <span className="font-mono text-[11px] text-stone-600">{user?.id}</span>
          </div>

          <div>
            <span className="text-stone-400 block mb-0.5">Authentication Strategy:</span>
            <span className="text-stone-700">HMAC-SHA256 JWT (HTTP-Only Secure Cookie)</span>
          </div>
        </div>
      </Card>

      {/* System Integration Status */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <Database className="w-4 h-4 text-indigo-600" />
          <h3 className="text-sm font-bold text-stone-900">Service Infrastructure & Connectivity</h3>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded bg-stone-50 border border-stone-200/60">
            <div>
              <span className="font-semibold text-stone-900 block">Database Connectivity</span>
              <span className="text-[11px] text-stone-500 font-mono">
                {health?.database?.uri || 'mongodb://localhost:27017/evoltrixa'}
              </span>
            </div>
            <Badge variant={health?.database?.connected ? 'success' : 'warning'} size="sm">
              <CheckCircle2 className="w-3 h-3" />
              {health?.database?.connected ? (health.database.isInMemory ? 'In-Memory DB Active' : 'Connected') : 'Checking'}
            </Badge>
          </div>

          <div className="flex items-center justify-between p-3 rounded bg-stone-50 border border-stone-200/60">
            <div>
              <span className="font-semibold text-stone-900 block">AI Inference Service</span>
              <span className="text-[11px] text-stone-500">
                Rule-Based Engine + Provider Support (Google Gemini / OpenAI)
              </span>
            </div>
            <Badge variant="neutral" size="sm">
              <Sparkles className="w-3 h-3 text-stone-500" />
              Deterministic + AI Enabled
            </Badge>
          </div>

          <div className="flex items-center justify-between p-3 rounded bg-stone-50 border border-stone-200/60">
            <div>
              <span className="font-semibold text-stone-900 block">SSRF & Repository Protection</span>
              <span className="text-[11px] text-stone-500">
                RFC 1918 Private IP & Localhost Interceptors Active
              </span>
            </div>
            <Badge variant="success" size="sm">
              Enforced
            </Badge>
          </div>
        </div>
      </Card>

      {/* Privacy Notice */}
      <Card className="p-5 bg-stone-50 border-stone-200/80 text-xs text-stone-600 space-y-2">
        <strong className="text-stone-900 font-semibold block">Privacy & Ownership Notice:</strong>
        <p className="leading-relaxed">
          Student reflections, private resumes, and quiz assessments are strictly isolated per student account. No student can query another student's record. Passwords are salted and hashed using bcrypt (10 rounds).
        </p>
      </Card>
    </div>
  );
};
