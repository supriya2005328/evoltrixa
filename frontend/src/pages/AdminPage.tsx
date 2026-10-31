import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  ShieldCheck,
  Users,
  Award,
  Database,
  Plus,
  Trash2,
  Activity,
  Layers,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

export const AdminPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'metrics' | 'users' | 'roles' | 'skills' | 'audit'>('metrics');
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Career role creator form
  const [roleForm, setRoleForm] = useState({
    title: '',
    category: 'Software Engineering',
    description: '',
    averageSalaryRange: '₹8,00,000 - ₹16,00,000 PA',
    marketDemand: 'High',
  });

  // Skill creator form
  const [skillForm, setSkillForm] = useState({
    name: '',
    category: 'technical',
    description: '',
  });

  const [formMsg, setFormMsg] = useState('');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [mRes, uRes, aRes] = await Promise.all([
        api.get('/admin/metrics'),
        api.get('/admin/users'),
        api.get('/admin/audit-logs'),
      ]);
      setMetrics(mRes.metrics);
      setUsers(uRes.users || []);
      setAuditLogs(aRes.logs || []);
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg('');
    try {
      await api.post('/admin/careers', roleForm);
      setFormMsg('Career role created successfully.');
      setRoleForm({
        title: '',
        category: 'Software Engineering',
        description: '',
        averageSalaryRange: '₹8,00,000 - ₹16,00,000 PA',
        marketDemand: 'High',
      });
      await fetchAdminData();
    } catch (err: any) {
      setFormMsg(err.message || 'Failed to create role');
    }
  };

  const handleCreateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg('');
    try {
      await api.post('/admin/skills', skillForm);
      setFormMsg('Skill created successfully.');
      setSkillForm({ name: '', category: 'technical', description: '' });
      await fetchAdminData();
    } catch (err: any) {
      setFormMsg(err.message || 'Failed to create skill');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading system metrics and operational records..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">Institutional Administration Console</h1>
            <Badge variant="primary" size="sm">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> Admin Access
            </Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            System health, active student cohorts, career taxonomies, and privacy compliance logs.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchAdminData} icon={<RefreshCw className="w-3.5 h-3.5" />}>
          Refresh Telemetry
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
        {[
          { key: 'metrics', label: 'Telemetry & Health' },
          { key: 'users', label: 'User Directory' },
          { key: 'roles', label: 'Create Career Role' },
          { key: 'skills', label: 'Create Taxonomy Skill' },
          { key: 'audit', label: 'Audit Trail' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key as any);
              setFormMsg('');
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === tab.key
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {formMsg && (
        <div className="p-3 bg-indigo-50 border border-indigo-200 rounded text-xs text-indigo-900">
          {formMsg}
        </div>
      )}

      {/* Tab 1: Operational Metrics */}
      {activeTab === 'metrics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">Total Users</span>
              <div className="text-2xl font-bold text-stone-900">{metrics?.totalUsers || 0}</div>
              <span className="text-[11px] text-stone-500">{metrics?.totalStudents || 0} Students • {metrics?.totalAdmins || 0} Admins</span>
            </Card>

            <Card className="p-4">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">Active Roadmaps</span>
              <div className="text-2xl font-bold text-stone-900">{metrics?.activeRoadmaps || 0}</div>
              <span className="text-[11px] text-stone-500">Generating student task flow</span>
            </Card>

            <Card className="p-4">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">Assessments Cleared</span>
              <div className="text-2xl font-bold text-stone-900">{metrics?.completedAssessments || 0}</div>
              <span className="text-[11px] text-stone-500">Verified quiz scores logged</span>
            </Card>

            <Card className="p-4">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">Average Readiness</span>
              <div className="text-2xl font-bold text-stone-900">
                {metrics?.averageReadinessScore !== null ? `${metrics?.averageReadinessScore}%` : 'N/A'}
              </div>
              <span className="text-[11px] text-stone-500">Cohort placement benchmark</span>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-5 space-y-3">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Database Infrastructure</h3>
              <div className="text-xs space-y-2 text-stone-700">
                <div className="flex justify-between p-2 rounded bg-stone-50 border border-stone-200/60">
                  <span>Connection Status:</span>
                  <Badge variant="success" size="sm">Connected (ReadyState: {metrics?.database?.readyState})</Badge>
                </div>
                <div className="flex justify-between p-2 rounded bg-stone-50 border border-stone-200/60">
                  <span>Instance Mode:</span>
                  <span className="font-semibold">{metrics?.database?.isInMemory ? 'In-Memory Fallback' : 'Local / External Daemon'}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-stone-50 border border-stone-200/60">
                  <span>Active URI:</span>
                  <span className="font-mono text-[11px]">{metrics?.database?.uri}</span>
                </div>
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">AI Integration Telemetry</h3>
              <div className="text-xs space-y-2 text-stone-700">
                <div className="flex justify-between p-2 rounded bg-stone-50 border border-stone-200/60">
                  <span>Inference Provider:</span>
                  <span className="font-semibold">{metrics?.aiService?.provider}</span>
                </div>
                <div className="flex justify-between p-2 rounded bg-stone-50 border border-stone-200/60">
                  <span>API Key Configured:</span>
                  <Badge variant={metrics?.aiService?.isConfigured ? 'success' : 'neutral'} size="sm">
                    {metrics?.aiService?.isConfigured ? 'Active' : 'Deterministic Fallback Active'}
                  </Badge>
                </div>
                <div className="flex justify-between p-2 rounded bg-stone-50 border border-stone-200/60">
                  <span>Server Uptime:</span>
                  <span className="font-semibold">{metrics?.uptimeSeconds} seconds</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: User Directory */}
      {activeTab === 'users' && (
        <Card className="p-5">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-3">
            Registered Platform Accounts ({users.length})
          </span>

          <div className="divide-y divide-stone-100 text-xs">
            {users.map((u) => (
              <div key={u._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-stone-900">{u.profile?.fullName || 'User'}</strong>
                    <Badge variant={u.role === 'admin' ? 'primary' : 'neutral'} size="sm">{u.role}</Badge>
                  </div>
                  <span className="text-stone-500 text-[11px]">{u.email}</span>
                </div>

                <div className="text-[11px] text-stone-500 sm:text-right">
                  <span>{u.profile?.college || 'Institution Unspecified'}</span>
                  {u.profile?.targetRoleTitle && (
                    <span className="block text-indigo-700 font-medium">Target: {u.profile.targetRoleTitle}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tab 3: Create Career Role */}
      {activeTab === 'roles' && (
        <Card className="p-6 max-w-2xl">
          <h3 className="text-sm font-bold text-stone-900 mb-3">Add Standard Career Role Taxonomy</h3>
          <form onSubmit={handleCreateRole} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Role Title</label>
              <input
                type="text"
                required
                value={roleForm.title}
                onChange={(e) => setRoleForm({ ...roleForm, title: e.target.value })}
                placeholder="e.g. Distributed Cloud Architect"
                className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Category</label>
                <select
                  value={roleForm.category}
                  onChange={(e) => setRoleForm({ ...roleForm, category: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 rounded bg-white outline-none"
                >
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Frontend Engineering">Frontend Engineering</option>
                  <option value="Backend Engineering">Backend Engineering</option>
                  <option value="Data Science & AI">Data Science & AI</option>
                  <option value="Infrastructure & Operations">Infrastructure & Operations</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Market Demand</label>
                <select
                  value={roleForm.marketDemand}
                  onChange={(e) => setRoleForm({ ...roleForm, marketDemand: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 rounded bg-white outline-none"
                >
                  <option value="Very High">Very High</option>
                  <option value="High">High</option>
                  <option value="Moderate">Moderate</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Average Salary Range</label>
              <input
                type="text"
                value={roleForm.averageSalaryRange}
                onChange={(e) => setRoleForm({ ...roleForm, averageSalaryRange: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Role Description</label>
              <textarea
                rows={3}
                required
                value={roleForm.description}
                onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                className="w-full p-2.5 border border-stone-300 rounded outline-none"
              />
            </div>

            <Button type="submit" size="sm">Create Career Role</Button>
          </form>
        </Card>
      )}

      {/* Tab 4: Create Skill */}
      {activeTab === 'skills' && (
        <Card className="p-6 max-w-xl">
          <h3 className="text-sm font-bold text-stone-900 mb-3">Add Core Skill to Taxonomy</h3>
          <form onSubmit={handleCreateSkill} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Skill Name</label>
              <input
                type="text"
                required
                value={skillForm.name}
                onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                placeholder="e.g. Next.js"
                className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Category</label>
              <select
                value={skillForm.category}
                onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded bg-white outline-none"
              >
                <option value="technical">Technical</option>
                <option value="dsa">Data Structures & Algorithms</option>
                <option value="system_design">System Design</option>
                <option value="tools_devops">Tools & DevOps</option>
                <option value="soft_skills">Soft Skills</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={skillForm.description}
                onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
                className="w-full p-2.5 border border-stone-300 rounded outline-none"
              />
            </div>

            <Button type="submit" size="sm">Create Skill</Button>
          </form>
        </Card>
      )}

      {/* Tab 5: Audit Trail */}
      {activeTab === 'audit' && (
        <Card className="p-5">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-3">
            Security & Authentication Audit Trail ({auditLogs.length})
          </span>

          <div className="divide-y divide-stone-100 text-xs">
            {auditLogs.map((log) => (
              <div key={log._id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-stone-800">{log.action}</span>
                  <span className="text-stone-400 text-[11px] ml-2">Resource: {log.resource}</span>
                </div>
                <span className="text-[11px] text-stone-400 font-mono">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
