import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  FileText,
  Printer,
  Sparkles,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

export const ResumeBuilderPage: React.FC = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [improvingBullet, setImprovingBullet] = useState<string | null>(null);
  const [resume, setResume] = useState<any>(null);
  const [activeTemplate, setActiveTemplate] = useState<'classic' | 'modern' | 'technical'>('modern');
  const [savedNotice, setSavedNotice] = useState(false);

  const fetchOrCreateResume = async () => {
    try {
      setLoading(true);
      const res = await api.get('/resumes');
      if (res.resumes && res.resumes.length > 0) {
        setResume(res.resumes[0]);
        setActiveTemplate(res.resumes[0].template || 'modern');
      } else {
        const createRes = await api.post('/resumes', {
          versionName: 'Campus Placement Resume',
          template: 'modern',
        });
        setResume(createRes.resume);
      }
    } catch (err) {
      console.error('Failed to load resume', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrCreateResume();
  }, []);

  const handleSave = async () => {
    if (!resume) return;
    setSaving(true);
    try {
      const res = await api.put(`/resumes/${resume._id}`, {
        ...resume,
        template: activeTemplate,
      });
      setResume(res.resume);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      console.error('Failed to save resume', err);
    } finally {
      setSaving(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleImproveBullet = async (text: string, path: string) => {
    setImprovingBullet(path);
    try {
      const res = await api.post('/resumes/improve-bullet', {
        bulletText: text,
        roleContext: resume.targetJobTitle,
      });
      if (res.improved) {
        // Update bullet at path
        const [section, index, bulletIdx] = path.split('.');
        const copy = { ...resume };
        copy[section][Number(index)].bullets[Number(bulletIdx)] = res.improved;
        setResume(copy);
      }
    } catch (err) {
      console.error('Bullet improvement error', err);
    } finally {
      setImprovingBullet(null);
    }
  };

  const addProject = () => {
    setResume({
      ...resume,
      projects: [
        ...resume.projects,
        {
          title: 'New Capstone Project',
          techStack: ['React', 'TypeScript', 'Node.js'],
          bullets: ['Engineered responsive web client with real-time state synchronization.'],
        },
      ],
    });
  };

  const removeProject = (index: number) => {
    setResume({
      ...resume,
      projects: resume.projects.filter((_: any, i: number) => i !== index),
    });
  };

  if (loading) {
    return <LoadingSpinner message="Initializing document editor..." />;
  }

  return (
    <div className="space-y-6">
      {/* Top Action Toolbar (Hidden when printing) */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">AI Resume Builder</h1>
            <Badge variant="primary" size="sm">{activeTemplate} template</Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Edit sections, refine bullet wording, and export clean ATS-compliant PDF resumes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
            </span>
          )}
          <Button variant="outline" size="sm" onClick={handleSave} loading={saving} icon={<Save className="w-3.5 h-3.5" />}>
            Save Changes
          </Button>
          <Button size="sm" onClick={handlePrintPdf} icon={<Printer className="w-3.5 h-3.5" />}>
            Export PDF
          </Button>
        </div>
      </div>

      {/* Editor & Preview Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Controls (Hidden when printing) */}
        <div className="no-print lg:col-span-5 space-y-5">
          <Card className="p-4">
            <span className="text-xs font-semibold text-stone-700 block mb-2">Select Template Style</span>
            <div className="grid grid-cols-3 gap-2">
              {(['classic', 'modern', 'technical'] as const).map((tmpl) => (
                <button
                  key={tmpl}
                  type="button"
                  onClick={() => setActiveTemplate(tmpl)}
                  className={`py-1.5 text-xs font-medium rounded capitalize border text-center transition-colors ${
                    activeTemplate === tmpl
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                      : 'border-stone-200 hover:bg-stone-50 text-stone-600'
                  }`}
                >
                  {tmpl}
                </button>
              ))}
            </div>
          </Card>

          {/* Section: Personal Information */}
          <Card className="p-4 space-y-3">
            <span className="text-xs font-bold text-stone-900 block border-b border-stone-100 pb-1.5">
              Personal Information
            </span>
            <div>
              <label className="text-[11px] font-semibold text-stone-500 block mb-1">Full Name</label>
              <input
                type="text"
                value={resume.personalInfo?.fullName || ''}
                onChange={(e) =>
                  setResume({ ...resume, personalInfo: { ...resume.personalInfo, fullName: e.target.value } })
                }
                className="w-full text-xs px-2.5 py-1.5 border border-stone-300 rounded outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-stone-500 block mb-1">Email</label>
                <input
                  type="email"
                  value={resume.personalInfo?.email || ''}
                  onChange={(e) =>
                    setResume({ ...resume, personalInfo: { ...resume.personalInfo, email: e.target.value } })
                  }
                  className="w-full text-xs px-2.5 py-1.5 border border-stone-300 rounded outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-stone-500 block mb-1">Phone</label>
                <input
                  type="text"
                  value={resume.personalInfo?.phone || ''}
                  onChange={(e) =>
                    setResume({ ...resume, personalInfo: { ...resume.personalInfo, phone: e.target.value } })
                  }
                  className="w-full text-xs px-2.5 py-1.5 border border-stone-300 rounded outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-stone-500 block mb-1">Location</label>
              <input
                type="text"
                value={resume.personalInfo?.location || ''}
                onChange={(e) =>
                  setResume({ ...resume, personalInfo: { ...resume.personalInfo, location: e.target.value } })
                }
                className="w-full text-xs px-2.5 py-1.5 border border-stone-300 rounded outline-none"
              />
            </div>
          </Card>

          {/* Section: Professional Summary */}
          <Card className="p-4 space-y-2">
            <span className="text-xs font-bold text-stone-900 block border-b border-stone-100 pb-1.5">
              Professional Summary
            </span>
            <textarea
              rows={3}
              value={resume.summary || ''}
              onChange={(e) => setResume({ ...resume, summary: e.target.value })}
              className="w-full text-xs p-2.5 border border-stone-300 rounded outline-none leading-relaxed"
            />
          </Card>

          {/* Section: Projects Editor */}
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-stone-100 pb-1.5">
              <span className="text-xs font-bold text-stone-900">Projects Section</span>
              <Button variant="ghost" size="sm" onClick={addProject} icon={<Plus className="w-3 h-3" />}>
                Add Project
              </Button>
            </div>

            {resume.projects?.map((proj: any, idx: number) => (
              <div key={idx} className="p-3 bg-stone-50 rounded border border-stone-200/80 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <input
                    type="text"
                    value={proj.title}
                    onChange={(e) => {
                      const copy = [...resume.projects];
                      copy[idx].title = e.target.value;
                      setResume({ ...resume, projects: copy });
                    }}
                    className="font-semibold text-stone-900 bg-white border border-stone-300 px-2 py-1 rounded w-3/4 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeProject(idx)}
                    className="text-stone-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <label className="text-[10px] text-stone-400 uppercase font-semibold block mb-0.5">Tech Stack (comma separated)</label>
                  <input
                    type="text"
                    value={Array.isArray(proj.techStack) ? proj.techStack.join(', ') : ''}
                    onChange={(e) => {
                      const copy = [...resume.projects];
                      copy[idx].techStack = e.target.value.split(',').map((s) => s.trim());
                      setResume({ ...resume, projects: copy });
                    }}
                    className="w-full text-[11px] px-2 py-1 bg-white border border-stone-300 rounded outline-none"
                  />
                </div>

                {proj.bullets?.map((b: string, bIdx: number) => (
                  <div key={bIdx} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-stone-400">Bullet #{bIdx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleImproveBullet(b, `projects.${idx}.${bIdx}`)}
                        disabled={improvingBullet === `projects.${idx}.${bIdx}`}
                        className="text-[10px] text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-semibold"
                      >
                        <Sparkles className="w-3 h-3" />
                        {improvingBullet === `projects.${idx}.${bIdx}` ? 'Improving...' : 'AI Refine'}
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={b}
                      onChange={(e) => {
                        const copy = [...resume.projects];
                        copy[idx].bullets[bIdx] = e.target.value;
                        setResume({ ...resume, projects: copy });
                      }}
                      className="w-full text-xs p-2 bg-white border border-stone-300 rounded outline-none leading-relaxed"
                    />
                  </div>
                ))}
              </div>
            ))}
          </Card>
        </div>

        {/* Right Column: Live Document Preview (Prints as clean A4 document) */}
        <div className="lg:col-span-7">
          <div className="resume-paper bg-white rounded-lg shadow-sm border border-stone-200/90 p-8 sm:p-10 text-stone-800 space-y-6 font-sans">
            {/* Resume Header */}
            <div className={`border-b ${activeTemplate === 'technical' ? 'border-stone-800 pb-4' : 'border-stone-200 pb-5 text-center'}`}>
              <h1 className="text-2xl font-bold text-stone-900 tracking-tight uppercase">
                {resume.personalInfo?.fullName || 'Full Name'}
              </h1>
              <p className="text-xs text-indigo-700 font-semibold mt-0.5">
                {resume.targetJobTitle || 'Software Engineer'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-stone-500 mt-2">
                {resume.personalInfo?.email && <span>{resume.personalInfo.email}</span>}
                {resume.personalInfo?.phone && <span>• {resume.personalInfo.phone}</span>}
                {resume.personalInfo?.location && <span>• {resume.personalInfo.location}</span>}
              </div>
            </div>

            {/* Summary */}
            {resume.summary && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 border-b border-stone-200 pb-1 mb-2">
                  Professional Summary
                </h3>
                <p className="text-xs text-stone-700 leading-relaxed">{resume.summary}</p>
              </div>
            )}

            {/* Education */}
            {resume.education?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 border-b border-stone-200 pb-1 mb-2">
                  Education
                </h3>
                <div className="space-y-2">
                  {resume.education.map((edu: any, idx: number) => (
                    <div key={idx} className="text-xs">
                      <div className="flex justify-between items-start font-semibold text-stone-900">
                        <span>{edu.institution}</span>
                        <span className="text-stone-500 font-normal">
                          {edu.startDate} – {edu.endDate}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-stone-700">
                        <span>
                          {edu.degree} in {edu.fieldOfStudy}
                        </span>
                        {edu.gpa && <span className="text-stone-600 font-medium">{edu.gpa}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Technical Skills */}
            {resume.skills?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 border-b border-stone-200 pb-1 mb-2">
                  Technical Proficiencies
                </h3>
                <div className="space-y-1 text-xs">
                  {resume.skills.map((grp: any, idx: number) => (
                    <div key={idx} className="flex gap-2">
                      <strong className="text-stone-900 min-w-[130px]">{grp.category}:</strong>
                      <span className="text-stone-700">{grp.items?.join(', ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {resume.projects?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 border-b border-stone-200 pb-1 mb-2">
                  Engineering Projects
                </h3>
                <div className="space-y-3.5">
                  {resume.projects.map((proj: any, idx: number) => (
                    <div key={idx} className="text-xs space-y-1">
                      <div className="flex justify-between items-baseline">
                        <span className="font-bold text-stone-900">{proj.title}</span>
                        <span className="text-[11px] text-stone-500 font-medium">
                          {Array.isArray(proj.techStack) ? proj.techStack.join(' • ') : ''}
                        </span>
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-stone-700 leading-relaxed">
                        {proj.bullets?.map((b: string, bIdx: number) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
