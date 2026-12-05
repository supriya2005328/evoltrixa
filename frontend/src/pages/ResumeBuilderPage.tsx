import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { StepGuideBanner } from '../components/ui/StepGuideBanner.js';
import {
  RESUME_TEMPLATE_OPTIONS,
  ResumeData,
  ResumeDocumentPreview,
  ResumeTemplateId,
  normalizeTemplateId,
} from '../components/resume/ResumeTemplates.js';
import {
  Download,
  Sparkles,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  User,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Award,
  Minimize2,
  AlertTriangle,
  FilePlus2,
} from 'lucide-react';

type EditorTab = 'personal' | 'education' | 'experience' | 'projects' | 'skills';

const TemplateWireframe: React.FC<{ id: ResumeTemplateId; active: boolean }> = ({ id, active }) => {
  const bar = active ? 'bg-indigo-600' : 'bg-stone-400';
  const line = active ? 'bg-indigo-200' : 'bg-stone-200';

  if (id === 'modern_sidebar') {
    return (
      <div className="w-10 h-12 rounded border border-stone-300 bg-white overflow-hidden grid grid-cols-12 shrink-0">
        <div className={`col-span-4 ${active ? 'bg-slate-800' : 'bg-slate-600'} p-1 space-y-1`}>
          <div className="h-1.5 w-full bg-white/80 rounded-xs" />
          <div className="h-1 w-4/5 bg-white/40 rounded-xs" />
          <div className="h-1 w-full bg-white/40 rounded-xs mt-2" />
        </div>
        <div className="col-span-8 p-1 space-y-1">
          <div className={`h-1 w-3/4 ${bar} rounded-xs`} />
          <div className={`h-1 w-full ${line} rounded-xs`} />
          <div className={`h-1 w-5/6 ${line} rounded-xs`} />
        </div>
      </div>
    );
  }

  if (id === 'campus_fresher') {
    return (
      <div className="w-10 h-12 rounded border border-stone-300 bg-white p-1 space-y-1 shrink-0">
        <div className={`h-2 w-full border-l-2 border-blue-900 ${line} rounded-xs`} />
        <div className="grid grid-cols-3 gap-0.5 border border-stone-200 p-0.5">
          <div className={`h-1 ${bar}`} />
          <div className={`h-1 ${bar}`} />
          <div className={`h-1 ${bar}`} />
          <div className={`h-1 ${line}`} />
          <div className={`h-1 ${line}`} />
          <div className={`h-1 ${line}`} />
        </div>
        <div className={`h-1 w-full ${line} rounded-xs`} />
      </div>
    );
  }

  if (id === 'tech_compact') {
    return (
      <div className="w-10 h-12 rounded border border-stone-300 bg-white p-1 space-y-0.5 shrink-0">
        <div className={`h-1.5 w-3/5 mx-auto ${bar} rounded-xs`} />
        <div className={`h-0.5 w-4/5 mx-auto ${line}`} />
        <div className="border-b border-stone-400 my-0.5" />
        <div className={`h-1 w-full ${line}`} />
        <div className={`h-1 w-11/12 ${line}`} />
        <div className={`h-1 w-full ${line}`} />
        <div className={`h-1 w-5/6 ${line}`} />
      </div>
    );
  }

  if (id === 'executive_minimal') {
    return (
      <div className="w-10 h-12 rounded border border-stone-300 bg-white p-1 space-y-1 shrink-0">
        <div className="flex justify-between items-center border-b border-stone-200 pb-0.5">
          <div className={`h-1.5 w-4 ${bar} rounded-xs`} />
          <div className={`h-1 w-3 ${line} rounded-xs`} />
        </div>
        <div className={`h-1.5 w-full border-l-2 border-indigo-600 pl-0.5 ${line}`} />
        <div className="grid grid-cols-2 gap-1 pt-0.5">
          <div className={`h-3 ${line} rounded-xs`} />
          <div className={`h-3 ${line} rounded-xs`} />
        </div>
      </div>
    );
  }

  // ats_classic
  return (
    <div className="w-10 h-12 rounded border border-stone-300 bg-white p-1 space-y-1 shrink-0">
      <div className={`h-1.5 w-3/4 mx-auto ${bar}`} />
      <div className="border-b border-black" />
      <div className={`h-1 w-1/2 ${bar}`} />
      <div className={`h-1 w-full ${line}`} />
      <div className={`h-1 w-5/6 ${line}`} />
      <div className={`h-1 w-full ${line}`} />
    </div>
  );
};

export const ResumeBuilderPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingVersion, setCreatingVersion] = useState(false);
  const [improvingBullet, setImprovingBullet] = useState<string | null>(null);
  const [resumesList, setResumesList] = useState<ResumeData[]>([]);
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [activeTemplate, setActiveTemplate] = useState<ResumeTemplateId>('ats_classic');
  const [activeTab, setActiveTab] = useState<EditorTab>('personal');
  const [compactMode, setCompactMode] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchOrCreateResume = async () => {
    try {
      setLoading(true);
      const res = await api.get('/resumes');
      if (res.resumes && res.resumes.length > 0) {
        setResumesList(res.resumes);
        setResume(res.resumes[0]);
        setActiveTemplate(normalizeTemplateId(res.resumes[0].template));
      } else {
        const createRes = await api.post('/resumes', {
          versionName: 'Software Engineering Resume',
          template: 'ats_classic',
        });
        setResumesList([createRes.resume]);
        setResume(createRes.resume);
        setActiveTemplate(normalizeTemplateId(createRes.resume.template));
      }
    } catch (err) {
      console.error('Failed to load resume', err);
      setErrorMsg('Could not load resume workspace. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrCreateResume();
  }, []);

  const handleSelectVersion = (id: string) => {
    const found = resumesList.find((r) => r._id === id);
    if (found) {
      setResume(found);
      setActiveTemplate(normalizeTemplateId(found.template));
    }
  };

  const handleCreateNewVersion = async () => {
    setCreatingVersion(true);
    setErrorMsg(null);
    try {
      const nextNum = resumesList.length + 1;
      const res = await api.post('/resumes', {
        versionName: `Resume Version ${nextNum}`,
        template: activeTemplate,
      });
      setResumesList((prev) => [res.resume, ...prev]);
      setResume(res.resume);
      setActiveTemplate(normalizeTemplateId(res.resume.template));
    } catch (err) {
      console.error('Failed to create resume version', err);
      setErrorMsg('Failed to create new resume version.');
    } finally {
      setCreatingVersion(false);
    }
  };

  const handleSave = async () => {
    if (!resume?._id) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const payload = { ...resume, template: activeTemplate };
      const res = await api.put(`/resumes/${resume._id}`, payload);
      setResume(res.resume);
      setResumesList((prev) => prev.map((r) => (r._id === res.resume._id ? res.resume : r)));
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      console.error('Failed to save resume', err);
      setErrorMsg('Failed to save changes. Please verify required fields.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = () => {
    const originalTitle = document.title;
    const candidateName = (resume?.personalInfo?.fullName || 'Candidate')
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_');
    const roleTag = (resume?.targetJobTitle || 'Resume')
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_');
    // Clean filename without any platform or website branding
    document.title = `${candidateName}_${roleTag}`;
    window.print();
    setTimeout(() => {
      document.title = originalTitle;
    }, 800);
  };

  const handleImproveBullet = async (
    text: string,
    section: 'projects' | 'experience',
    itemIdx: number,
    bulletIdx: number
  ) => {
    if (!resume || !text.trim()) return;
    const key = `${section}.${itemIdx}.${bulletIdx}`;
    setImprovingBullet(key);
    try {
      const res = await api.post('/resumes/improve-bullet', {
        bulletText: text,
        roleContext: resume.targetJobTitle || 'Software Engineer',
      });
      if (res.improved) {
        if (section === 'projects') {
          const nextProjects = resume.projects.map((p, idx) =>
            idx === itemIdx
              ? { ...p, bullets: p.bullets.map((b, i) => (i === bulletIdx ? res.improved : b)) }
              : p
          );
          setResume({ ...resume, projects: nextProjects });
        } else {
          const nextExp = resume.experience.map((e, idx) =>
            idx === itemIdx
              ? { ...e, bullets: e.bullets.map((b, i) => (i === bulletIdx ? res.improved : b)) }
              : e
          );
          setResume({ ...resume, experience: nextExp });
        }
      }
    } catch (err) {
      console.error('Bullet improvement error', err);
    } finally {
      setImprovingBullet(null);
    }
  };

  // Live 1-page A4 density estimate so students keep a clean single-page resume
  const pageDensity = useMemo(() => {
    if (!resume) return { score: 0, status: 'optimal' as const };
    const summaryChars = resume.summary?.length || 0;
    const expBullets = resume.experience?.reduce((acc, e) => acc + (e.bullets?.length || 0) + 1, 0) || 0;
    const projBullets = resume.projects?.reduce((acc, p) => acc + (p.bullets?.length || 0) + 1, 0) || 0;
    const eduRows = resume.education?.length || 0;
    const skillGroups = resume.skills?.length || 0;
    const certAch = (resume.certifications?.length || 0) + (resume.achievements?.length || 0);
    const units = Math.round(summaryChars / 90) + expBullets * 1.4 + projBullets * 1.4 + eduRows * 1.6 + skillGroups + certAch * 0.9;

    if (units > 34) return { score: units, status: 'overflow_risk' as const };
    if (units > 25) return { score: units, status: 'dense' as const };
    return { score: units, status: 'optimal' as const };
  }, [resume]);

  if (loading || !resume) {
    return <LoadingSpinner message="Initializing interview resume workspace..." />;
  }

  const updatePersonal = (field: keyof ResumeData['personalInfo'], value: string) => {
    setResume({
      ...resume,
      personalInfo: { ...resume.personalInfo, [field]: value },
    });
  };

  const editorTabs: Array<{ id: EditorTab; label: string; icon: React.ReactNode }> = [
    { id: 'personal', label: 'Contact & Summary', icon: <User className="w-3.5 h-3.5" /> },
    { id: 'education', label: 'Education', icon: <GraduationCap className="w-3.5 h-3.5" /> },
    { id: 'experience', label: 'Experience', icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: 'projects', label: 'Projects', icon: <FolderGit2 className="w-3.5 h-3.5" /> },
    { id: 'skills', label: 'Skills & Certs', icon: <Award className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-5 print:space-y-0">
      <div className="no-print">
        <StepGuideBanner
          stepNumber={5}
          title="Interview Resume Builder (1-Page PDF)"
          guidance="Pick an industry-standard layout, tailor real projects & skills for today's interviews, and download a clean 1-page A4 PDF."
          prevStepLabel="Step 04: GitHub Eval"
          prevStepHref="/projects"
          nextStepLabel="Step 06: Job Matching"
          nextStepHref="/jobs"
        />
      </div>

      {/* Top Action Toolbar (Hidden in PDF) */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-stone-200/70">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-bold text-stone-900 tracking-tight">Resume Studio</h1>
          {resumesList.length > 0 && (
            <select
              value={resume._id || ''}
              onChange={(e) => handleSelectVersion(e.target.value)}
              className="px-2.5 py-1 text-xs font-medium bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              aria-label="Select resume version"
            >
              {resumesList.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.versionName || 'Untitled Version'}
                </option>
              ))}
            </select>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCreateNewVersion}
            loading={creatingVersion}
            icon={<FilePlus2 className="w-3.5 h-3.5" />}
          >
            New Version
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Live 1-page fit indicator */}
          {pageDensity.status === 'overflow_risk' ? (
            <Badge variant="warning" size="sm">
              <AlertTriangle className="w-3 h-3 mr-1 inline" />
              Dense — enable Compact Fit to stay 1 page
            </Badge>
          ) : (
            <Badge variant="success" size="sm">
              1-Page A4 Ready
            </Badge>
          )}

          <button
            type="button"
            onClick={() => setCompactMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              compactMode
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
            }`}
            title="Tighten line spacing and margins so longer resumes fit cleanly on 1 A4 page"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            Compact 1-Page
          </button>

          {savedNotice && (
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}

          <Button variant="outline" size="sm" onClick={handleSave} loading={saving} icon={<Save className="w-3.5 h-3.5" />}>
            Save
          </Button>
          <Button size="sm" onClick={handleDownloadPdf} icon={<Download className="w-3.5 h-3.5" />}>
            Download 1-Page PDF
          </Button>
        </div>
      </div>

      {errorMsg && (
        <div className="no-print text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
          {errorMsg}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:block">
        {/* Left Column: Format Switcher + Section Editor (Hidden in PDF) */}
        <div className="no-print lg:col-span-5 space-y-4">
          {/* 5 Distinct Industry Formats */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                Choose Resume Format (5 Styles)
              </span>
              <span className="text-[11px] text-stone-500">Zero watermark</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {RESUME_TEMPLATE_OPTIONS.map((tmpl) => {
                const isSelected = activeTemplate === tmpl.id;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => setActiveTemplate(tmpl.id)}
                    className={`flex items-center gap-3 p-2.5 rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-400 ring-1 ring-indigo-400/40'
                        : 'bg-white border-stone-200 hover:border-stone-300 hover:bg-stone-50/70'
                    }`}
                  >
                    <TemplateWireframe id={tmpl.id} active={isSelected} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-xs font-bold truncate ${isSelected ? 'text-indigo-900' : 'text-stone-800'}`}>
                          {tmpl.name}
                        </p>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-stone-100 text-stone-600 shrink-0">
                          {tmpl.bestFor}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 mt-0.5 truncate">{tmpl.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Section Editor Tabs */}
          <Card className="p-0 overflow-hidden">
            <div className="flex overflow-x-auto border-b border-stone-200 bg-stone-50/80 px-2 pt-2 gap-1">
              {editorTabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-lg border-b-2 whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-white text-indigo-700 border-indigo-600'
                        : 'text-stone-600 border-transparent hover:text-stone-900'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="p-4 space-y-4">
              {/* TAB 1: PERSONAL, LINKS & SUMMARY */}
              {activeTab === 'personal' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-medium text-stone-600">Resume Version Name</label>
                      <input
                        type="text"
                        value={resume.versionName || ''}
                        onChange={(e) => setResume({ ...resume, versionName: e.target.value })}
                        placeholder="e.g. SDE Internship Resume"
                        className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-stone-600">Target Role / Headline</label>
                      <input
                        type="text"
                        value={resume.targetJobTitle || ''}
                        onChange={(e) => setResume({ ...resume, targetJobTitle: e.target.value })}
                        placeholder="e.g. Software Development Engineer"
                        className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-medium text-stone-600">Full Name</label>
                      <input
                        type="text"
                        value={resume.personalInfo?.fullName || ''}
                        onChange={(e) => updatePersonal('fullName', e.target.value)}
                        placeholder="Your Full Name"
                        className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-stone-600">Email Address</label>
                      <input
                        type="email"
                        value={resume.personalInfo?.email || ''}
                        onChange={(e) => updatePersonal('email', e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-stone-600">Phone Number</label>
                      <input
                        type="text"
                        value={resume.personalInfo?.phone || ''}
                        onChange={(e) => updatePersonal('phone', e.target.value)}
                        placeholder="+91 98XXXXXXXX"
                        className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-stone-600">Location (City, State)</label>
                      <input
                        type="text"
                        value={resume.personalInfo?.location || ''}
                        onChange={(e) => updatePersonal('location', e.target.value)}
                        placeholder="Bengaluru, India"
                        className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-stone-600">LinkedIn URL</label>
                      <input
                        type="text"
                        value={resume.personalInfo?.linkedin || ''}
                        onChange={(e) => updatePersonal('linkedin', e.target.value)}
                        placeholder="linkedin.com/in/yourhandle"
                        className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-stone-600">GitHub URL</label>
                      <input
                        type="text"
                        value={resume.personalInfo?.github || ''}
                        onChange={(e) => updatePersonal('github', e.target.value)}
                        placeholder="github.com/yourhandle"
                        className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-stone-600">Portfolio / Coding Profile URL (LeetCode, etc.)</label>
                    <input
                      type="text"
                      value={resume.personalInfo?.portfolio || ''}
                      onChange={(e) => updatePersonal('portfolio', e.target.value)}
                      placeholder="portfolio.dev or leetcode.com/u/handle"
                      className="mt-1 w-full px-2.5 py-1.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-stone-600">Professional Summary (2-3 crisp lines)</label>
                    <textarea
                      rows={3}
                      value={resume.summary || ''}
                      onChange={(e) => setResume({ ...resume, summary: e.target.value })}
                      placeholder="Summarize your core engineering strengths, key projects, and target interview role..."
                      className="mt-1 w-full p-2.5 text-xs bg-white border border-stone-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20 leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: EDUCATION */}
              {activeTab === 'education' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-700">Academic Qualifications</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setResume({
                          ...resume,
                          education: [
                            ...(resume.education || []),
                            {
                              institution: '',
                              degree: 'B.Tech / B.E.',
                              fieldOfStudy: '',
                              startDate: '',
                              endDate: '',
                              gpa: '',
                            },
                          ],
                        })
                      }
                      icon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Add Education
                    </Button>
                  </div>

                  {resume.education?.length === 0 && (
                    <p className="text-xs text-stone-500 bg-stone-50 p-3 rounded border border-dashed border-stone-200">
                      No education rows yet. Add your College Degree, Class XII, or Class X details.
                    </p>
                  )}

                  {resume.education?.map((edu, idx) => (
                    <div key={idx} className="p-3 bg-stone-50 border border-stone-200 rounded-lg space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={edu.institution}
                          placeholder="Institution / University / School Name"
                          onChange={(e) => {
                            const next = [...resume.education];
                            next[idx] = { ...edu, institution: e.target.value };
                            setResume({ ...resume, education: next });
                          }}
                          className="flex-1 text-xs font-semibold bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setResume({ ...resume, education: resume.education.filter((_, i) => i !== idx) })
                          }
                          className="text-stone-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={edu.degree}
                          placeholder="Degree (e.g. B.Tech / Class XII)"
                          onChange={(e) => {
                            const next = [...resume.education];
                            next[idx] = { ...edu, degree: e.target.value };
                            setResume({ ...resume, education: next });
                          }}
                          className="text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <input
                          type="text"
                          value={edu.fieldOfStudy}
                          placeholder="Branch / Stream (e.g. CSE)"
                          onChange={(e) => {
                            const next = [...resume.education];
                            next[idx] = { ...edu, fieldOfStudy: e.target.value };
                            setResume({ ...resume, education: next });
                          }}
                          className="text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <input
                          type="text"
                          value={edu.startDate}
                          placeholder="Start Year (e.g. 2022)"
                          onChange={(e) => {
                            const next = [...resume.education];
                            next[idx] = { ...edu, startDate: e.target.value };
                            setResume({ ...resume, education: next });
                          }}
                          className="text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <input
                          type="text"
                          value={edu.endDate}
                          placeholder="End Year (e.g. 2026)"
                          onChange={(e) => {
                            const next = [...resume.education];
                            next[idx] = { ...edu, endDate: e.target.value };
                            setResume({ ...resume, education: next });
                          }}
                          className="text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                      </div>
                      <input
                        type="text"
                        value={edu.gpa || ''}
                        placeholder="Score / CGPA (e.g. 8.7 / 10 CGPA or 92.4%)"
                        onChange={(e) => {
                          const next = [...resume.education];
                          next[idx] = { ...edu, gpa: e.target.value };
                          setResume({ ...resume, education: next });
                        }}
                        className="w-full text-xs bg-white border border-stone-200 rounded px-2 py-1"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: EXPERIENCE / INTERNSHIPS */}
              {activeTab === 'experience' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-700">Internships & Work Experience</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setResume({
                          ...resume,
                          experience: [
                            ...(resume.experience || []),
                            {
                              company: '',
                              role: 'Software Engineering Intern',
                              location: 'Remote',
                              startDate: 'May 2025',
                              endDate: 'Jul 2025',
                              current: false,
                              bullets: ['Built REST API endpoints and improved query performance.'],
                            },
                          ],
                        })
                      }
                      icon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Add Internship
                    </Button>
                  </div>

                  {resume.experience?.length === 0 && (
                    <p className="text-xs text-stone-500 bg-stone-50 p-3 rounded border border-dashed border-stone-200">
                      No internships added yet. Click &quot;Add Internship&quot; if you have internship or freelance experience.
                    </p>
                  )}

                  {resume.experience?.map((exp, idx) => (
                    <div key={idx} className="p-3 bg-stone-50 border border-stone-200 rounded-lg space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={exp.role}
                          placeholder="Role / Title (e.g. Backend Intern)"
                          onChange={(e) => {
                            const next = [...resume.experience];
                            next[idx] = { ...exp, role: e.target.value };
                            setResume({ ...resume, experience: next });
                          }}
                          className="flex-1 text-xs font-semibold bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setResume({ ...resume, experience: resume.experience.filter((_, i) => i !== idx) })
                          }
                          className="text-stone-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={exp.company}
                          placeholder="Company Name"
                          onChange={(e) => {
                            const next = [...resume.experience];
                            next[idx] = { ...exp, company: e.target.value };
                            setResume({ ...resume, experience: next });
                          }}
                          className="text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <input
                          type="text"
                          value={exp.location}
                          placeholder="Location / Remote"
                          onChange={(e) => {
                            const next = [...resume.experience];
                            next[idx] = { ...exp, location: e.target.value };
                            setResume({ ...resume, experience: next });
                          }}
                          className="text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <input
                          type="text"
                          value={exp.startDate}
                          placeholder="Start (e.g. May 2025)"
                          onChange={(e) => {
                            const next = [...resume.experience];
                            next[idx] = { ...exp, startDate: e.target.value };
                            setResume({ ...resume, experience: next });
                          }}
                          className="text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <input
                          type="text"
                          value={exp.endDate}
                          placeholder="End (e.g. Aug 2025)"
                          disabled={exp.current}
                          onChange={(e) => {
                            const next = [...resume.experience];
                            next[idx] = { ...exp, endDate: e.target.value };
                            setResume({ ...resume, experience: next });
                          }}
                          className="text-xs bg-white border border-stone-200 rounded px-2 py-1 disabled:opacity-50"
                        />
                      </div>

                      <label className="inline-flex items-center gap-1.5 text-[11px] text-stone-600">
                        <input
                          type="checkbox"
                          checked={!!exp.current}
                          onChange={(e) => {
                            const next = [...resume.experience];
                            next[idx] = { ...exp, current: e.target.checked };
                            setResume({ ...resume, experience: next });
                          }}
                        />
                        Currently working here
                      </label>

                      <div className="space-y-1.5 pt-1">
                        {exp.bullets?.map((b, bIdx) => (
                          <div key={bIdx} className="space-y-1">
                            <div className="flex gap-1.5">
                              <textarea
                                rows={2}
                                value={b}
                                onChange={(e) => {
                                  const next = [...resume.experience];
                                  const bullets = [...next[idx].bullets];
                                  bullets[bIdx] = e.target.value;
                                  next[idx] = { ...exp, bullets };
                                  setResume({ ...resume, experience: next });
                                }}
                                className="flex-1 p-1.5 text-[11px] bg-white border border-stone-200 rounded focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...resume.experience];
                                  next[idx] = {
                                    ...exp,
                                    bullets: exp.bullets.filter((_, i) => i !== bIdx),
                                  };
                                  setResume({ ...resume, experience: next });
                                }}
                                className="text-stone-400 hover:text-rose-600 p-1 self-start"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleImproveBullet(b, 'experience', idx, bIdx)}
                              disabled={improvingBullet === `experience.${idx}.${bIdx}`}
                              className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded transition-colors"
                            >
                              <Sparkles className="w-2.5 h-2.5" />
                              {improvingBullet === `experience.${idx}.${bIdx}` ? 'Refining...' : 'AI Action-Verb Refine'}
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...resume.experience];
                            next[idx] = { ...exp, bullets: [...(exp.bullets || []), ''] };
                            setResume({ ...resume, experience: next });
                          }}
                          className="text-[11px] font-medium text-indigo-600 hover:underline"
                        >
                          + Add bullet point
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 4: PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-700">Technical & Capstone Projects</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setResume({
                          ...resume,
                          projects: [
                            ...(resume.projects || []),
                            {
                              title: 'New Technical Project',
                              techStack: ['React', 'Node.js'],
                              repoUrl: '',
                              liveUrl: '',
                              bullets: ['Designed and built end-to-end feature workflow with automated tests.'],
                            },
                          ],
                        })
                      }
                      icon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Add Project
                    </Button>
                  </div>

                  {resume.projects?.map((proj, pIdx) => (
                    <div key={pIdx} className="p-3 bg-stone-50 border border-stone-200 rounded-lg space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={proj.title}
                          placeholder="Project Title"
                          onChange={(e) => {
                            const next = [...resume.projects];
                            next[pIdx] = { ...proj, title: e.target.value };
                            setResume({ ...resume, projects: next });
                          }}
                          className="flex-1 text-xs font-bold text-stone-900 bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setResume({ ...resume, projects: resume.projects.filter((_, i) => i !== pIdx) })
                          }
                          className="text-stone-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={(proj.techStack || []).join(', ')}
                        placeholder="Tech Stack (comma-separated: React, TypeScript, MongoDB)"
                        onChange={(e) => {
                          const next = [...resume.projects];
                          next[pIdx] = {
                            ...proj,
                            techStack: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setResume({ ...resume, projects: next });
                        }}
                        className="w-full text-xs bg-white border border-stone-200 rounded px-2 py-1"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={proj.repoUrl || ''}
                          placeholder="GitHub Repo URL"
                          onChange={(e) => {
                            const next = [...resume.projects];
                            next[pIdx] = { ...proj, repoUrl: e.target.value };
                            setResume({ ...resume, projects: next });
                          }}
                          className="text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <input
                          type="text"
                          value={proj.liveUrl || ''}
                          placeholder="Live Demo URL"
                          onChange={(e) => {
                            const next = [...resume.projects];
                            next[pIdx] = { ...proj, liveUrl: e.target.value };
                            setResume({ ...resume, projects: next });
                          }}
                          className="text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                      </div>

                      <div className="space-y-1.5 pt-1">
                        {proj.bullets?.map((b, bIdx) => (
                          <div key={bIdx} className="space-y-1">
                            <div className="flex gap-1.5">
                              <textarea
                                rows={2}
                                value={b}
                                onChange={(e) => {
                                  const next = [...resume.projects];
                                  const bullets = [...next[pIdx].bullets];
                                  bullets[bIdx] = e.target.value;
                                  next[pIdx] = { ...proj, bullets };
                                  setResume({ ...resume, projects: next });
                                }}
                                className="flex-1 p-1.5 text-[11px] bg-white border border-stone-200 rounded focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...resume.projects];
                                  next[pIdx] = {
                                    ...proj,
                                    bullets: proj.bullets.filter((_, i) => i !== bIdx),
                                  };
                                  setResume({ ...resume, projects: next });
                                }}
                                className="text-stone-400 hover:text-rose-600 p-1 self-start"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleImproveBullet(b, 'projects', pIdx, bIdx)}
                              disabled={improvingBullet === `projects.${pIdx}.${bIdx}`}
                              className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded transition-colors"
                            >
                              <Sparkles className="w-2.5 h-2.5" />
                              {improvingBullet === `projects.${pIdx}.${bIdx}` ? 'Refining...' : 'AI Action-Verb Refine'}
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...resume.projects];
                            next[pIdx] = { ...proj, bullets: [...(proj.bullets || []), ''] };
                            setResume({ ...resume, projects: next });
                          }}
                          className="text-[11px] font-medium text-indigo-600 hover:underline"
                        >
                          + Add project bullet
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 5: SKILLS, CERTIFICATIONS & ACHIEVEMENTS */}
              {activeTab === 'skills' && (
                <div className="space-y-4">
                  {/* Skill Categories */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-stone-700">Categorized Skills</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setResume({
                            ...resume,
                            skills: [...(resume.skills || []), { category: 'Languages', items: [] }],
                          })
                        }
                        icon={<Plus className="w-3.5 h-3.5" />}
                      >
                        Add Group
                      </Button>
                    </div>
                    {resume.skills?.map((grp, idx) => (
                      <div key={idx} className="p-2.5 bg-stone-50 border border-stone-200 rounded-lg space-y-1.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={grp.category}
                            placeholder="Category (e.g. Languages, Frameworks, Tools)"
                            onChange={(e) => {
                              const next = [...resume.skills];
                              next[idx] = { ...grp, category: e.target.value };
                              setResume({ ...resume, skills: next });
                            }}
                            className="flex-1 text-xs font-semibold bg-white border border-stone-200 rounded px-2 py-1"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setResume({ ...resume, skills: resume.skills.filter((_, i) => i !== idx) })
                            }
                            className="text-stone-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={(grp.items || []).join(', ')}
                          placeholder="Comma-separated skills (e.g. TypeScript, Python, Java, SQL)"
                          onChange={(e) => {
                            const next = [...resume.skills];
                            next[idx] = {
                              ...grp,
                              items: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            setResume({ ...resume, skills: next });
                          }}
                          className="w-full text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Certifications */}
                  <div className="space-y-2 pt-2 border-t border-stone-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-stone-700">Certifications</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setResume({
                            ...resume,
                            certifications: [
                              ...(resume.certifications || []),
                              { name: '', issuer: '', issueDate: '' },
                            ],
                          })
                        }
                        icon={<Plus className="w-3.5 h-3.5" />}
                      >
                        Add Cert
                      </Button>
                    </div>
                    {resume.certifications?.map((cert, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                        <input
                          type="text"
                          value={cert.name}
                          placeholder="Certification Name"
                          onChange={(e) => {
                            const next = [...resume.certifications];
                            next[idx] = { ...cert, name: e.target.value };
                            setResume({ ...resume, certifications: next });
                          }}
                          className="col-span-5 text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <input
                          type="text"
                          value={cert.issuer}
                          placeholder="Issuer"
                          onChange={(e) => {
                            const next = [...resume.certifications];
                            next[idx] = { ...cert, issuer: e.target.value };
                            setResume({ ...resume, certifications: next });
                          }}
                          className="col-span-4 text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <input
                          type="text"
                          value={cert.issueDate}
                          placeholder="Year"
                          onChange={(e) => {
                            const next = [...resume.certifications];
                            next[idx] = { ...cert, issueDate: e.target.value };
                            setResume({ ...resume, certifications: next });
                          }}
                          className="col-span-2 text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setResume({
                              ...resume,
                              certifications: resume.certifications.filter((_, i) => i !== idx),
                            })
                          }
                          className="col-span-1 text-stone-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Achievements */}
                  <div className="space-y-2 pt-2 border-t border-stone-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-stone-700">Achievements / Coding Ranks</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setResume({ ...resume, achievements: [...(resume.achievements || []), ''] })
                        }
                        icon={<Plus className="w-3.5 h-3.5" />}
                      >
                        Add Achievement
                      </Button>
                    </div>
                    {resume.achievements?.map((ach, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={ach}
                          placeholder="e.g. Solved 300+ DSA problems / Smart India Hackathon Finalist"
                          onChange={(e) => {
                            const next = [...resume.achievements];
                            next[idx] = e.target.value;
                            setResume({ ...resume, achievements: next });
                          }}
                          className="flex-1 text-xs bg-white border border-stone-200 rounded px-2 py-1"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setResume({
                              ...resume,
                              achievements: resume.achievements.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-stone-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Pure 1-Page A4 Real Resume Preview (No Website Name) */}
        <div className="lg:col-span-7 print:col-span-12">
          <div className="border border-stone-300 shadow-lg rounded-sm overflow-hidden bg-white print:border-0 print:shadow-none print:rounded-none">
            <ResumeDocumentPreview
              resume={{ ...resume, template: activeTemplate }}
              compactMode={compactMode}
            />
          </div>
          <p className="no-print text-[11px] text-stone-500 text-center mt-2">
            1-Page A4 Preview — Clean interview export with zero platform branding. Click &quot;Download 1-Page PDF&quot; and choose &quot;Save as PDF&quot;.
          </p>
        </div>
      </div>
    </div>
  );
};
