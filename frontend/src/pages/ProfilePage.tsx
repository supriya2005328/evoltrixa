import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { AvatarUpload } from '../components/ui/AvatarUpload.js';
import { StepGuideBanner } from '../components/ui/StepGuideBanner.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  User,
  GraduationCap,
  CheckCircle2,
  Save,
  Briefcase,
  Award,
  Link as LinkIcon,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [roles, setRoles] = useState<any[]>([]);

  const [profileData, setProfileData] = useState<any>({
    fullName: '',
    avatarUrl: '',
    headline: '',
    phone: '',
    location: '',
    college: '',
    degree: '',
    branch: '',
    graduationYear: '',
    cgpa: '',
    tenthPercentage: '',
    twelfthPercentage: '',
    activeBacklogs: 0,
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    availableStudyHours: 2,
    targetRoleId: '',
    preferredEmploymentType: '',
    preferredWorkLocation: [] as string[],
    bio: '',
    internshipsText: '',
    certificationsText: '',
    achievementsText: '',
  });

  const locationOptions = ['Bengaluru', 'Hyderabad', 'Pune', 'Delhi NCR', 'Mumbai', 'Chennai', 'Remote'];

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const [profRes, rolesRes] = await Promise.all([api.get('/profile'), api.get('/careers')]);

      if (profRes.profile) {
        setProfileData({
          ...profRes.profile,
          graduationYear: profRes.profile.graduationYear || '',
          availableStudyHours: profRes.profile.availableStudyHours || 2,
          preferredWorkLocation: profRes.profile.preferredWorkLocation || [],
        });
      }
      setRoles(rolesRes.roles || []);
    } catch (err) {
      console.error('Failed to load profile', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const numFields = ['graduationYear', 'availableStudyHours', 'cgpa', 'tenthPercentage', 'twelfthPercentage', 'activeBacklogs'];
    setProfileData((prev: any) => ({
      ...prev,
      [name]: numFields.includes(name) ? (value === '' ? '' : Number(value)) : value,
    }));
  };

  const toggleWorkLocation = (loc: string) => {
    setProfileData((prev: any) => {
      const curr = prev.preferredWorkLocation || [];
      return {
        ...prev,
        preferredWorkLocation: curr.includes(loc) ? curr.filter((x: string) => x !== loc) : [...curr, loc],
      };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      await api.put('/profile', profileData);
      await refreshUser();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err) {
      console.error('Failed to save profile', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading student profile details..." />;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <StepGuideBanner
        stepNumber={1}
        title="Academic Profile & Study Budget"
        guidance="Keep your photo, academic marks, links, and study hours accurate — Steps 02 through 07 synchronize from this profile."
        nextStepLabel="Step 02: Career & Skill Gaps"
        nextStepHref="/careers"
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/70">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Student Academic &amp; Career Profile</h1>
            <Badge variant="primary" size="sm">Step 01 · Single Source of Truth</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Updating your target role or study hours automatically refreshes your Skill Gaps and Roadmap.
          </p>
        </div>

        {savedSuccess && (
          <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Profile Saved &amp; Synchronized!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Photo & Personal Details Card */}
        <Card className="p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <User className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Profile Photo &amp; Personal Details</h3>
          </div>

          <AvatarUpload
            value={profileData.avatarUrl}
            fullName={profileData.fullName}
            onChange={(url) => setProfileData((prev: any) => ({ ...prev, avatarUrl: url }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                name="fullName"
                value={profileData.fullName || ''}
                onChange={handleChange}
                placeholder="e.g. Priya Sharma"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Professional Headline</label>
              <input
                type="text"
                name="headline"
                value={profileData.headline || ''}
                onChange={handleChange}
                placeholder="e.g. Aspiring Full-Stack Software Engineer"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={profileData.phone || ''}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Current Location</label>
              <input
                type="text"
                name="location"
                value={profileData.location || ''}
                onChange={handleChange}
                placeholder="e.g. Bengaluru, India"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-slate-700 mb-1">Bio &amp; Career Objective</label>
            <textarea
              rows={3}
              name="bio"
              value={profileData.bio || ''}
              onChange={handleChange}
              placeholder="Describe your technical background and placement goals..."
              className="w-full p-2.5 border border-slate-300 rounded-lg outline-none focus:border-indigo-600 leading-relaxed"
            />
          </div>
        </Card>

        {/* Academic Details Card */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Academic &amp; Placement Eligibility Records</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">College / University Name</label>
              <input
                type="text"
                required
                name="college"
                value={profileData.college || ''}
                onChange={handleChange}
                placeholder="e.g. Indian Institute of Information Technology"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Degree</label>
              <input
                type="text"
                required
                name="degree"
                value={profileData.degree || ''}
                onChange={handleChange}
                placeholder="e.g. B.Tech / BCA / MCA"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Major / Branch</label>
              <input
                type="text"
                required
                name="branch"
                value={profileData.branch || ''}
                onChange={handleChange}
                placeholder="e.g. Computer Science / IT"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-indigo-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Graduation Year</label>
                <select
                  name="graduationYear"
                  value={profileData.graduationYear || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white outline-none"
                >
                  <option value="">Select Year...</option>
                  <option value={2024}>2024</option>
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                  <option value={2028}>2028</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Current CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  name="cgpa"
                  value={profileData.cgpa ?? ''}
                  onChange={handleChange}
                  placeholder="e.g. 8.5"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:col-span-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">10th Percentage</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  name="tenthPercentage"
                  value={profileData.tenthPercentage ?? ''}
                  onChange={handleChange}
                  placeholder="e.g. 89.2"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">12th / Diploma %</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  name="twelfthPercentage"
                  value={profileData.twelfthPercentage ?? ''}
                  onChange={handleChange}
                  placeholder="e.g. 85.4"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Active Backlogs</label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  name="activeBacklogs"
                  value={profileData.activeBacklogs ?? 0}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Coding & Portfolio Links */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <LinkIcon className="w-4 h-4 text-teal-600" />
            <h3 className="text-sm font-bold text-slate-900">Developer Links &amp; Social Profiles</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">GitHub URL</label>
              <input
                type="url"
                name="githubUrl"
                value={profileData.githubUrl || ''}
                onChange={handleChange}
                placeholder="https://github.com/..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">LinkedIn URL</label>
              <input
                type="url"
                name="linkedinUrl"
                value={profileData.linkedinUrl || ''}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Portfolio URL</label>
              <input
                type="url"
                name="portfolioUrl"
                value={profileData.portfolioUrl || ''}
                onChange={handleChange}
                placeholder="https://yoursite.dev"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
              />
            </div>
          </div>
        </Card>

        {/* Career Preferences & Study Budget */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <Briefcase className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Career Direction, Study Hours &amp; Locations</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Primary Target Career Role</label>
              <select
                name="targetRoleId"
                value={profileData.targetRoleId || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white outline-none font-medium"
              >
                <option value="">Select Target Role...</option>
                {roles.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Available Daily Study Hours</label>
              <select
                name="availableStudyHours"
                value={profileData.availableStudyHours}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white outline-none font-medium"
              >
                <option value={1}>1 hour / day</option>
                <option value={2}>2 hours / day (Recommended)</option>
                <option value={3}>3 hours / day</option>
                <option value={4}>4 hours / day</option>
                <option value={6}>6 hours / day (Intensive)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Opportunity Type</label>
              <select
                name="preferredEmploymentType"
                value={profileData.preferredEmploymentType || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white outline-none font-medium"
              >
                <option value="Full-Time & Internships">Both Full-Time &amp; Internships</option>
                <option value="Full-Time">Full-Time Roles Only</option>
                <option value="Internship">Internships Only</option>
              </select>
            </div>
          </div>

          <div className="text-xs pt-2">
            <label className="block font-semibold text-slate-700 mb-2">Preferred Work Locations</label>
            <div className="flex flex-wrap gap-1.5">
              {locationOptions.map((loc) => {
                const active = (profileData.preferredWorkLocation || []).includes(loc);
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => toggleWorkLocation(loc)}
                    className={`px-3 py-1 rounded-lg border font-medium transition-all ${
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
        </Card>

        {/* Internships, Certifications & Achievements */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <Award className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">Internships, Certifications &amp; Achievements</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Internships</label>
              <textarea
                rows={3}
                name="internshipsText"
                value={profileData.internshipsText || ''}
                onChange={handleChange}
                placeholder="Company, role, duration..."
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Certifications</label>
              <textarea
                rows={3}
                name="certificationsText"
                value={profileData.certificationsText || ''}
                onChange={handleChange}
                placeholder="Verified certificates..."
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Achievements</label>
              <textarea
                rows={3}
                name="achievementsText"
                value={profileData.achievementsText || ''}
                onChange={handleChange}
                placeholder="Hackathons, awards, coding ranks..."
                className="w-full p-2.5 border border-slate-300 rounded-lg outline-none"
              />
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="gradient" size="lg" loading={saving} icon={<Save className="w-4 h-4" />}>
            Save &amp; Synchronize Profile
          </Button>
        </div>
      </form>
    </div>
  );
};
