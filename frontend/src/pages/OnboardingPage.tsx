import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Button } from '../components/ui/Button.js';
import { Badge } from '../components/ui/Badge.js';
import { AvatarUpload } from '../components/ui/AvatarUpload.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import {
  Sparkles,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  User,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Plus,
} from 'lucide-react';

export const OnboardingPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Personal & Photo
  const [avatarUrl, setAvatarUrl] = useState('');
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [headline, setHeadline] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');

  // Academic & Links (all blank by default)
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [branch, setBranch] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [tenthPercentage, setTenthPercentage] = useState('');
  const [twelfthPercentage, setTwelfthPercentage] = useState('');
  const [activeBacklogs, setActiveBacklogs] = useState('0');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  // Career, Skills & Experience (all blank/unselected by default)
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [studyHours, setStudyHours] = useState<number>(2);
  const [preferredWorkLocation, setPreferredWorkLocation] = useState<string[]>([]);
  const [preferredEmploymentType, setPreferredEmploymentType] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<Array<{ name: string; proficiency: number }>>([]);
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [internshipsText, setInternshipsText] = useState('');
  const [certificationsText, setCertificationsText] = useState('');
  const [achievementsText, setAchievementsText] = useState('');

  const commonSkills = [
    'JavaScript',
    'TypeScript',
    'React',
    'Node.js',
    'Express',
    'MongoDB',
    'PostgreSQL',
    'Python',
    'Java',
    'C++',
    'Data Structures & Algorithms',
    'Docker',
    'Git & GitHub',
    'Tailwind CSS',
  ];

  const locationOptions = ['Bengaluru', 'Hyderabad', 'Pune', 'Delhi NCR', 'Mumbai', 'Chennai', 'Remote'];

  useEffect(() => {
    api.get('/careers').then((res) => {
      if (res.roles) {
        setRoles(res.roles);
      }
    });
  }, []);

  useEffect(() => {
    if (user?.fullName && !fullName) {
      setFullName(user.fullName);
    }
  }, [user]);

  const toggleLocation = (loc: string) => {
    setPreferredWorkLocation((prev) =>
      prev.includes(loc) ? prev.filter((item) => item !== loc) : [...prev, loc]
    );
  };

  const toggleSkill = (skillName: string) => {
    const existing = selectedSkills.find((s) => s.name === skillName);
    if (existing) {
      setSelectedSkills(selectedSkills.filter((s) => s.name !== skillName));
    } else {
      setSelectedSkills([...selectedSkills, { name: skillName, proficiency: 3 }]);
    }
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkillInput.trim();
    if (!trimmed) return;
    if (!selectedSkills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedSkills([...selectedSkills, { name: trimmed, proficiency: 3 }]);
    }
    setCustomSkillInput('');
  };

  const updateSkillProficiency = (skillName: string, level: number) => {
    setSelectedSkills(
      selectedSkills.map((s) => (s.name === skillName ? { ...s, proficiency: level } : s))
    );
  };

  const handleNextStep = () => {
    setError('');
    if (step === 1) {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (step === 2) {
      if (!college.trim() || !degree.trim() || !branch.trim() || !graduationYear) {
        setError('Please fill your college, degree, branch/major, and graduation year.');
        return;
      }
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleComplete = async () => {
    if (!selectedRole) {
      setError('Please select a target career role so we can build your personalized steps.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await api.post('/profile/onboarding', {
        fullName: fullName.trim(),
        avatarUrl,
        headline: headline.trim(),
        phone: phone.trim(),
        location: location.trim(),
        bio: bio.trim(),
        college: college.trim(),
        degree: degree.trim(),
        branch: branch.trim(),
        graduationYear: Number(graduationYear),
        cgpa: cgpa ? Number(cgpa) : undefined,
        tenthPercentage: tenthPercentage ? Number(tenthPercentage) : undefined,
        twelfthPercentage: twelfthPercentage ? Number(twelfthPercentage) : undefined,
        activeBacklogs: activeBacklogs ? Number(activeBacklogs) : 0,
        linkedinUrl: linkedinUrl.trim(),
        githubUrl: githubUrl.trim(),
        portfolioUrl: portfolioUrl.trim(),
        preferredWorkLocation,
        preferredEmploymentType: preferredEmploymentType || 'Full-Time & Internships',
        internshipsText: internshipsText.trim(),
        certificationsText: certificationsText.trim(),
        achievementsText: achievementsText.trim(),
        targetRoleId: selectedRole._id,
        availableStudyHours: studyHours,
        initialSkills: selectedSkills,
        careerDeadline: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
      });
      await refreshUser();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Could not save your profile. Please review your fields.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] gradient-mesh py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-up">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            Step 01 of 7 &bull; Student Profile Setup
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Fill Your Real Student Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto mt-1.5">
            Enter your own authentic details below. Every downstream step (Career Gaps, Roadmap, Resume, and Job Matches) works strictly from the information you provide.
          </p>
        </div>

        {/* Visual Step Progress Indicator */}
        <div className="mb-6 bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs">
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { id: 1, title: '1. Photo & Personal', icon: User },
              { id: 2, title: '2. Academics & Links', icon: GraduationCap },
              { id: 3, title: '3. Role, Skills & Exp.', icon: Briefcase },
            ].map((item) => {
              const Icon = item.icon;
              const isCurrent = step === item.id;
              const isDone = step > item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id < step) setStep(item.id as 1 | 2 | 3);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                    isCurrent
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-900 shadow-xs'
                      : isDone
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800 cursor-pointer'
                      : 'bg-slate-50 border-slate-200/70 text-slate-400 cursor-default'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? 'bg-indigo-600 text-white'
                        : isDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-[11px] font-bold truncate">{item.title}</span>
                </button>
              );
            })}
          </div>
          <ProgressBar value={(step / 3) * 100} showPercent={false} color="teal" />
        </div>

        {error && (
          <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Sub-Step 1: Photo & Personal Info */}
        {step === 1 && (
          <Card className="p-6 sm:p-8 space-y-6 animate-scale-in">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900">Personal Identity &amp; Profile Photo</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Start by uploading your profile photo and filling your basic contact details.
              </p>
            </div>

            <AvatarUpload value={avatarUrl} fullName={fullName} onChange={setAvatarUrl} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Profile Headline</label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Final Year CSE Student | Web Developer"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Current City / State</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Pune, Maharashtra"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-700 mb-1.5">Short Bio / Career Goal</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write 2-3 lines about what you are studying and what kind of tech role you want..."
                className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 leading-relaxed"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="gradient" size="lg" onClick={handleNextStep} icon={<ArrowRight className="w-4 h-4" />}>
                Next: Academics &amp; Links
              </Button>
            </div>
          </Card>
        )}

        {/* Sub-Step 2: Academic Details & Coding Links */}
        {step === 2 && (
          <Card className="p-6 sm:p-8 space-y-6 animate-scale-in">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900">Academic Background &amp; Coding Profiles</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Used to check campus placement eligibility (CGPA, 10th/12th marks, graduation batch) and populate your resume.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1.5">College / University Name *</label>
                <input
                  type="text"
                  required
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="Enter your college or university full name"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Degree Program *</label>
                <select
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                >
                  <option value="">Select Degree...</option>
                  <option value="B.Tech">B.Tech / B.E.</option>
                  <option value="M.Tech">M.Tech / M.E.</option>
                  <option value="BCA">BCA</option>
                  <option value="MCA">MCA</option>
                  <option value="B.Sc">B.Sc (CS / IT)</option>
                  <option value="M.Sc">M.Sc (CS / IT)</option>
                  <option value="Diploma">Diploma / Other</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Major / Branch *</label>
                <input
                  type="text"
                  required
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="e.g. Computer Science / Information Technology"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Graduation Year *</label>
                <select
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                >
                  <option value="">Select Passing Year...</option>
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2028">2028</option>
                  <option value="2029">2029</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Current CGPA (out of 10)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  placeholder="e.g. 8.2"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">10th %</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={tenthPercentage}
                    onChange={(e) => setTenthPercentage(e.target.value)}
                    placeholder="e.g. 88.5"
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">12th / Diploma %</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={twelfthPercentage}
                    onChange={(e) => setTwelfthPercentage(e.target.value)}
                    placeholder="e.g. 84.0"
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1.5">Active Backlogs</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={activeBacklogs}
                    onChange={(e) => setActiveBacklogs(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">GitHub Profile URL</label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/yourusername"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">LinkedIn Profile URL</label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/yourusername"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1.5">Portfolio Website (Optional)</label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://yourportfolio.dev"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button variant="outline" size="md" onClick={() => setStep(1)} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button variant="gradient" size="lg" onClick={handleNextStep} icon={<ArrowRight className="w-4 h-4" />}>
                Next: Career Role &amp; Skills
              </Button>
            </div>
          </Card>
        )}

        {/* Sub-Step 3: Career Target, Skills, Preferences & Experience */}
        {step === 3 && (
          <div className="space-y-6 animate-scale-in">
            {/* Target Career Role */}
            <Card className="p-6">
              <h3 className="text-sm font-bold text-slate-900 mb-1">Choose Your Target Career Role *</h3>
              <p className="text-xs text-slate-500 mb-4">
                Your Skill Gap Matrix, Roadmap, and Job Recommendations will automatically align to this choice.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {roles.map((role) => {
                  const isSelected = selectedRole?._id === role._id;
                  return (
                    <div
                      key={role._id}
                      onClick={() => setSelectedRole(role)}
                      className={`p-4 rounded-xl border text-left cursor-pointer transition-all hover:-translate-y-0.5 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20 shadow-sm'
                          : 'border-slate-200 hover:border-indigo-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-xs text-slate-900">{role.title}</span>
                        <Badge variant={role.marketDemand === 'Very High' ? 'success' : 'default'} size="sm">
                          {role.marketDemand}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{role.description}</p>
                      <div className="mt-2 text-[10px] font-mono text-indigo-600 font-semibold">
                        Range: {role.averageSalaryRange}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Study Hours & Work Preferences */}
            <Card className="p-6 space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">Daily Study Hours &amp; Job Preferences</h3>
                <p className="text-xs text-slate-500 mb-3">
                  We pace your weekly study plan strictly within these hours.
                </p>
                <div className="grid grid-cols-4 gap-3 max-w-md">
                  {[1, 2, 3, 4].map((hours) => (
                    <button
                      key={hours}
                      type="button"
                      onClick={() => setStudyHours(hours)}
                      className={`py-2 px-3 text-xs font-bold rounded-lg border transition-all ${
                        studyHours === hours
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                      }`}
                    >
                      {hours} hr{hours > 1 ? 's' : ''}/day
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-2">Preferred Work Cities</label>
                  <div className="flex flex-wrap gap-1.5">
                    {locationOptions.map((loc) => {
                      const active = preferredWorkLocation.includes(loc);
                      return (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => toggleLocation(loc)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all ${
                            active
                              ? 'bg-teal-50 text-teal-800 border-teal-400'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {loc} {active && '✓'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-2">Opportunity Type</label>
                  <select
                    value={preferredEmploymentType}
                    onChange={(e) => setPreferredEmploymentType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white outline-none"
                  >
                    <option value="">Select Opportunity Preference...</option>
                    <option value="Full-Time & Internships">Both Full-Time &amp; Internships</option>
                    <option value="Full-Time">Full-Time Roles Only</option>
                    <option value="Internship">Internships Only</option>
                  </select>
                </div>
              </div>
            </Card>

            {/* Skills & Past Experience */}
            <Card className="p-6 space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">Your Existing Skills (Select Only What You Know)</h3>
                <p className="text-xs text-slate-500 mb-3">
                  Nothing is pre-selected. Tap any skill you know or add your own custom skill.
                </p>

                <div className="flex flex-wrap gap-2 mb-3">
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

                <div className="flex gap-2 max-w-sm">
                  <input
                    type="text"
                    value={customSkillInput}
                    onChange={(e) => setCustomSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomSkill();
                      }
                    }}
                    placeholder="Add another skill (e.g. Next.js, AWS)"
                    className="flex-1 text-xs px-3 py-2 border border-slate-300 rounded-lg outline-none"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={handleAddCustomSkill} icon={<Plus className="w-3.5 h-3.5" />}>
                    Add
                  </Button>
                </div>

                {selectedSkills.length > 0 && (
                  <div className="border-t border-slate-100 pt-4 mt-4 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                      Rate Your Proficiency (1: Beginner &bull; 5: Expert)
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Internships (Optional)</label>
                  <textarea
                    rows={2}
                    value={internshipsText}
                    onChange={(e) => setInternshipsText(e.target.value)}
                    placeholder="Company, role, duration..."
                    className="w-full p-2.5 border border-slate-300 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Certifications (Optional)</label>
                  <textarea
                    rows={2}
                    value={certificationsText}
                    onChange={(e) => setCertificationsText(e.target.value)}
                    placeholder="AWS, NPTEL, Coursera..."
                    className="w-full p-2.5 border border-slate-300 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Achievements (Optional)</label>
                  <textarea
                    rows={2}
                    value={achievementsText}
                    onChange={(e) => setAchievementsText(e.target.value)}
                    placeholder="Hackathons, coding ranks..."
                    className="w-full p-2.5 border border-slate-300 rounded-lg outline-none"
                  />
                </div>
              </div>
            </Card>

            <div className="flex items-center justify-between pt-2">
              <Button variant="outline" size="md" onClick={() => setStep(2)} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button
                variant="gradient"
                size="lg"
                loading={loading}
                onClick={handleComplete}
                icon={<ArrowRight className="w-4 h-4 ml-1" />}
                className="card-shine shadow-md"
              >
                Save Profile &amp; Launch Workspace
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
