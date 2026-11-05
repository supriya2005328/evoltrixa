import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  User,
  GraduationCap,
  Clock,
  MapPin,
  CheckCircle2,
  Save,
  Briefcase,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [roles, setRoles] = useState<any[]>([]);

  const [profileData, setProfileData] = useState({
    fullName: '',
    headline: '',
    phone: '',
    location: '',
    college: '',
    degree: '',
    branch: '',
    graduationYear: '' as any,
    cgpa: '' as any,
    availableStudyHours: '' as any,
    targetRoleId: '',
    bio: '',
    careerInterests: [] as string[],
    preferredWorkLocation: [] as string[],
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const [profRes, rolesRes] = await Promise.all([
        api.get('/profile'),
        api.get('/careers'),
      ]);

      if (profRes.profile) {
        setProfileData({
          ...profRes.profile,
          graduationYear: profRes.profile.graduationYear || '',
          availableStudyHours: profRes.profile.availableStudyHours || '',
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
    setProfileData((prev) => ({
      ...prev,
      [name]: name === 'graduationYear' || name === 'availableStudyHours' || name === 'cgpa' ? Number(value) : value,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      await api.put('/profile', profileData);
      await refreshUser();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">Student Academic & Career Profile</h1>
            <Badge variant="primary" size="sm">Single Source of Truth</Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Updating your profile dynamically refreshes skill gaps, roadmaps, and placement recommendations.
          </p>
        </div>

        {savedSuccess && (
          <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Profile Updated & Synchronized!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Details Card */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
            <User className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-stone-900">Personal & Contact Details</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                name="fullName"
                value={profileData.fullName || ''}
                onChange={handleChange}
                placeholder="e.g. Priya Sharma"
                className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Professional Headline</label>
              <input
                type="text"
                name="headline"
                value={profileData.headline || ''}
                onChange={handleChange}
                placeholder="e.g. Aspiring Full-Stack Software Engineer"
                className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={profileData.phone || ''}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Current Location</label>
              <input
                type="text"
                name="location"
                value={profileData.location || ''}
                onChange={handleChange}
                placeholder="e.g. Bengaluru, India"
                className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-semibold text-stone-700 mb-1">Bio & Professional Summary</label>
            <textarea
              rows={3}
              name="bio"
              value={profileData.bio || ''}
              onChange={handleChange}
              placeholder="Describe your technical background and placement goals..."
              className="w-full p-2.5 border border-stone-300 rounded outline-none leading-relaxed"
            />
          </div>
        </Card>

        {/* Academic Details Card */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-stone-900">Education & Institutional Records</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">College / University Name</label>
              <input
                type="text"
                required
                name="college"
                value={profileData.college || ''}
                onChange={handleChange}
                placeholder="e.g. Indian Institute of Information Technology"
                className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Degree</label>
              <input
                type="text"
                required
                name="degree"
                value={profileData.degree || ''}
                onChange={handleChange}
                placeholder="e.g. B.Tech / B.E. / BCA"
                className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Major / Branch</label>
              <input
                type="text"
                required
                name="branch"
                value={profileData.branch || ''}
                onChange={handleChange}
                placeholder="e.g. Computer Science / IT"
                className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Graduation Year</label>
                <select
                  name="graduationYear"
                  value={profileData.graduationYear}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-stone-300 rounded bg-white outline-none"
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                  <option value={2028}>2028</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">CGPA / Percentage</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  name="cgpa"
                  value={profileData.cgpa || ''}
                  onChange={handleChange}
                  placeholder="e.g. 8.5"
                  className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Career Preferences & Available Study Hours */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
            <Briefcase className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-stone-900">Career Direction & Constraints</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Primary Target Career Role</label>
              <select
                name="targetRoleId"
                value={profileData.targetRoleId || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-stone-300 rounded bg-white outline-none font-medium"
              >
                <option value="">Select Target Role...</option>
                {roles.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.title} ({r.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Available Daily Study Hours</label>
              <select
                name="availableStudyHours"
                value={profileData.availableStudyHours}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-stone-300 rounded bg-white outline-none font-medium"
              >
                <option value={1}>1 hour / day</option>
                <option value={2}>2 hours / day (Recommended)</option>
                <option value={3}>3 hours / day</option>
                <option value={4}>4 hours / day</option>
                <option value={6}>6 hours / day (Intensive)</option>
              </select>
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={saving} icon={<Save className="w-4 h-4" />}>
            Save & Synchronize State
          </Button>
        </div>
      </form>
    </div>
  );
};
