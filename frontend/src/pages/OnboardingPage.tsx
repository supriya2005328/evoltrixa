import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Button } from '../components/ui/Button.js';
import { Badge } from '../components/ui/Badge.js';
import { Check, Sparkles, Clock, Calendar, AlertCircle, ArrowRight } from 'lucide-react';

export const OnboardingPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [roles, setRoles] = useState<any[]>([]);
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [studyHours, setStudyHours] = useState(2);
  const [selectedSkills, setSelectedSkills] = useState<Array<{ name: string; proficiency: number }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const commonSkills = [
    'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express',
    'MongoDB', 'PostgreSQL', 'Python', 'Data Structures & Algorithms',
    'Docker', 'Git & GitHub', 'Tailwind CSS'
  ];

  useEffect(() => {
    api.get('/careers').then((res) => {
      if (res.roles) {
        setRoles(res.roles);
      }
    });
  }, []);

  const toggleSkill = (skillName: string) => {
    const existing = selectedSkills.find((s) => s.name === skillName);
    if (existing) {
      setSelectedSkills(selectedSkills.filter((s) => s.name !== skillName));
    } else {
      setSelectedSkills([...selectedSkills, { name: skillName, proficiency: 3 }]);
    }
  };

  const updateSkillProficiency = (skillName: string, level: number) => {
    setSelectedSkills(
      selectedSkills.map((s) => (s.name === skillName ? { ...s, proficiency: level } : s))
    );
  };

  const handleComplete = async () => {
    if (!selectedRole) {
      setError('Please select a target career role to continue.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await api.post('/profile/onboarding', {
        targetRoleId: selectedRole._id,
        availableStudyHours: studyHours,
        initialSkills: selectedSkills,
        careerDeadline: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
      });
      await refreshUser();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Onboarding failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] py-12 px-4 sm:px-6 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80 mb-3">
          <Sparkles className="w-3 h-3 text-indigo-600" />
          Initial Profile Setup
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Personalize Your Career Blueprint
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto mt-1.5">
          Choose your target role and any existing skills to generate your adaptive skill gap matrix and study roadmap.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* Step 1: Target Career Role */}
        <Card className="border-slate-200/80 p-6">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">1</span>
            <h3 className="text-sm font-bold text-slate-900">Select Primary Career Target</h3>
          </div>
          <p className="text-xs text-slate-500 mb-4 ml-8">
            Select the role you are preparing for during upcoming placement drives.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {roles.map((role) => {
              const isSelected = selectedRole?._id === role._id;
              return (
                <div
                  key={role._id}
                  onClick={() => setSelectedRole(role)}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-xs text-slate-900">{role.title}</span>
                    <Badge variant={role.marketDemand === 'Very High' ? 'success' : 'default'} size="sm">
                      {role.marketDemand}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{role.description}</p>
                  <div className="mt-2.5 text-[10px] text-indigo-600 font-medium">
                    Typical CTC: {role.averageSalaryRange}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Step 2: Available Study Hours */}
        <Card className="border-slate-200/80 p-6">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">2</span>
            <h3 className="text-sm font-bold text-slate-900">Declare Available Daily Study Hours</h3>
          </div>
          <p className="text-xs text-slate-500 mb-4 ml-8">
            Roadmap and daily planner schedules will strictly respect your declared daily time budget without burnout.
          </p>
          <div className="grid grid-cols-4 gap-3 max-w-md ml-8">
            {[1, 2, 3, 4].map((hours) => (
              <button
                key={hours}
                type="button"
                onClick={() => setStudyHours(hours)}
                className={`py-2 px-3 text-xs font-bold rounded-lg border text-center transition-all ${
                  studyHours === hours
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {hours} hr{hours > 1 ? 's' : ''}/day
              </button>
            ))}
          </div>
        </Card>

        {/* Step 3: Initial Baseline Skills */}
        <Card className="border-slate-200/80 p-6">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">3</span>
            <h3 className="text-sm font-bold text-slate-900">Select Existing Skills (Optional)</h3>
          </div>
          <p className="text-xs text-slate-500 mb-4 ml-8">
            Click only the skills you already know. Leave empty if starting fresh from scratch!
          </p>

          <div className="flex flex-wrap gap-2 mb-4 ml-8">
            {commonSkills.map((name) => {
              const active = selectedSkills.some((s) => s.name === name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggleSkill(name)}
                  className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {name} {active && '✓'}
                </button>
              );
            })}
          </div>

          {selectedSkills.length > 0 && (
            <div className="border-t border-slate-100 pt-4 ml-8 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                Proficiency Level (1: Beginner to 5: Expert)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {selectedSkills.map((skill) => (
                  <div key={skill.name} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200/80">
                    <span className="font-semibold text-slate-800">{skill.name}</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => updateSkillProficiency(skill.name, lvl)}
                          className={`w-6 h-6 text-[10px] font-bold rounded-md transition-colors ${
                            skill.proficiency >= lvl ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        <div className="flex justify-end pt-2">
          <Button
            variant="gradient"
            size="lg"
            loading={loading}
            onClick={handleComplete}
            icon={<ArrowRight className="w-4 h-4 ml-1" />}
          >
            Generate My Career Roadmap
          </Button>
        </div>
      </div>
    </div>
  );
};
