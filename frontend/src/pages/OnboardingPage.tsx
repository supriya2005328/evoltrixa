import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Button } from '../components/ui/Button.js';
import { Badge } from '../components/ui/Badge.js';
import { Check, Sparkles, Clock, Calendar, AlertCircle } from 'lucide-react';

export const OnboardingPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [roles, setRoles] = useState<any[]>([]);
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [studyHours, setStudyHours] = useState(2);
  const [selectedSkills, setSelectedSkills] = useState<Array<{ name: string; proficiency: number }>>([
    { name: 'JavaScript', proficiency: 3 },
    { name: 'React', proficiency: 3 },
    { name: 'HTML & CSS', proficiency: 4 },
  ]);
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
        if (res.roles.length > 0) setSelectedRole(res.roles[0]);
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
      setError('Please select a target career role.');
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
    <div className="min-h-screen bg-[#fcfbf9] py-12 px-4 sm:px-6 max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <Badge variant="primary" size="sm" className="mb-2">Setup Step</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
          Personalize Your Evolution Blueprint
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 max-w-lg mx-auto mt-1">
          Select your target role and initial skills to generate your adaptive skill gap matrix and study roadmap.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* Step 1: Target Career Role */}
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">1</span>
            <h3 className="text-sm font-semibold text-stone-900">Select Primary Career Target</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {roles.map((role) => {
              const isSelected = selectedRole?._id === role._id;
              return (
                <div
                  key={role._id}
                  onClick={() => setSelectedRole(role)}
                  className={`p-3.5 rounded-lg border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
                      : 'border-stone-200 hover:border-stone-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-xs text-stone-900">{role.title}</span>
                    <Badge variant={role.marketDemand === 'Very High' ? 'success' : 'default'} size="sm">
                      {role.marketDemand}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-stone-500 line-clamp-2 leading-relaxed">{role.description}</p>
                  <div className="mt-2 text-[10px] text-stone-400 font-medium">
                    Typical: {role.averageSalaryRange}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Step 2: Available Study Hours */}
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">2</span>
            <h3 className="text-sm font-semibold text-stone-900">Declare Available Daily Study Hours</h3>
          </div>
          <p className="text-xs text-stone-500 mb-3">
            Roadmap and daily planner schedules will strictly respect your declared daily time constraint without overload.
          </p>
          <div className="grid grid-cols-4 gap-3 max-w-md">
            {[1, 2, 3, 4].map((hours) => (
              <button
                key={hours}
                type="button"
                onClick={() => setStudyHours(hours)}
                className={`py-2 px-3 text-xs font-semibold rounded-md border text-center transition-all ${
                  studyHours === hours
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                {hours} hr{hours > 1 ? 's' : ''}/day
              </button>
            ))}
          </div>
        </Card>

        {/* Step 3: Initial Baseline Skills */}
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">3</span>
            <h3 className="text-sm font-semibold text-stone-900">Select Initial Competencies (Optional)</h3>
          </div>
          <p className="text-xs text-stone-500 mb-3">
            Click skills you already have familiarity with. You can update or take verification quizzes anytime.
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            {commonSkills.map((name) => {
              const active = selectedSkills.some((s) => s.name === name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => toggleSkill(name)}
                  className={`px-2.5 py-1 text-xs rounded-md border transition-all ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-medium'
                      : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>

          {selectedSkills.length > 0 && (
            <div className="border-t border-stone-100 pt-3 space-y-2">
              <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider block">
                Proficiency Level (1: Beginner to 5: Expert)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {selectedSkills.map((skill) => (
                  <div key={skill.name} className="flex items-center justify-between p-2 bg-stone-50 rounded border border-stone-200/60">
                    <span className="font-medium text-stone-800">{skill.name}</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => updateSkillProficiency(skill.name, lvl)}
                          className={`w-5 h-5 text-[10px] font-bold rounded ${
                            skill.proficiency >= lvl ? 'bg-indigo-600 text-white' : 'bg-stone-200 text-stone-600'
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
          <Button size="lg" loading={loading} onClick={handleComplete}>
            Generate My Career Roadmap
          </Button>
        </div>
      </div>
    </div>
  );
};
