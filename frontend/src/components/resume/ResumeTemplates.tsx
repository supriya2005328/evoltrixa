import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Github, Globe, ExternalLink } from 'lucide-react';

export type ResumeTemplateId =
  | 'ats_classic'
  | 'tech_compact'
  | 'modern_sidebar'
  | 'campus_fresher'
  | 'executive_minimal';

export interface ResumeData {
  _id?: string;
  versionName: string;
  targetJobTitle: string;
  template: string;
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
  };
  summary: string;
  education: Array<{
    institution: string;
    degree: string;
    fieldOfStudy: string;
    startDate: string;
    endDate: string;
    gpa?: string;
    highlights?: string[];
  }>;
  experience: Array<{
    company: string;
    role: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    bullets: string[];
  }>;
  projects: Array<{
    title: string;
    techStack: string[];
    liveUrl?: string;
    repoUrl?: string;
    bullets: string[];
  }>;
  skills: Array<{
    category: string;
    items: string[];
  }>;
  certifications: Array<{
    name: string;
    issuer: string;
    issueDate: string;
    credentialUrl?: string;
  }>;
  achievements: string[];
}

export const RESUME_TEMPLATE_OPTIONS: Array<{
  id: ResumeTemplateId;
  name: string;
  subtitle: string;
  bestFor: string;
}> = [
  {
    id: 'ats_classic',
    name: 'ATS Harvard Classic',
    subtitle: 'Centered black & white serif layout',
    bestFor: 'FAANG, MNCs & strict ATS',
  },
  {
    id: 'tech_compact',
    name: "Tech Compact (Jake's)",
    subtitle: 'High-density 1-page engineering grid',
    bestFor: 'SDE, Backend & Full-Stack',
  },
  {
    id: 'modern_sidebar',
    name: 'Modern Two-Column',
    subtitle: 'Clean sidebar for skills & links',
    bestFor: 'Startups, Frontend & Product',
  },
  {
    id: 'campus_fresher',
    name: 'Campus Placement',
    subtitle: 'Academic table + CGPA / 12th / 10th',
    bestFor: 'Campus Drives & Freshers',
  },
  {
    id: 'executive_minimal',
    name: 'Minimalist Slate',
    subtitle: 'Editorial split header & subtle bars',
    bestFor: 'AI/ML, Data & Consulting',
  },
];

export const normalizeTemplateId = (raw?: string): ResumeTemplateId => {
  switch (raw) {
    case 'ats_classic':
    case 'classic':
      return 'ats_classic';
    case 'tech_compact':
    case 'technical':
      return 'tech_compact';
    case 'modern_sidebar':
    case 'modern':
      return 'modern_sidebar';
    case 'campus_fresher':
      return 'campus_fresher';
    case 'executive_minimal':
      return 'executive_minimal';
    default:
      return 'ats_classic';
  }
};

const cleanLinkLabel = (url?: string): string => {
  if (!url) return '';
  return url
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
};

const toSafeHref = (url?: string): string => {
  if (!url) return '#';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

interface TemplateProps {
  resume: ResumeData;
  compactMode?: boolean;
}

export const ResumeDocumentPreview: React.FC<TemplateProps> = ({ resume, compactMode = false }) => {
  const templateId = normalizeTemplateId(resume.template);
  const info = resume.personalInfo || { fullName: '', email: '', phone: '', location: '' };
  const hasEducation = (resume.education?.length || 0) > 0;
  const hasExperience = (resume.experience?.length || 0) > 0;
  const hasProjects = (resume.projects?.length || 0) > 0;
  const hasSkills = (resume.skills?.length || 0) > 0 && resume.skills.some((s) => s.items?.length > 0);
  const hasCerts = (resume.certifications?.length || 0) > 0;
  const hasAchievements = (resume.achievements?.length || 0) > 0;

  // Compact density spacing ensures guaranteed 1-page A4 fit even with heavy project/internship lists
  const textScale = compactMode ? 'text-[10px] leading-[1.34]' : 'text-[10.8px] leading-[1.42]';
  const sectionGap = compactMode ? 'space-y-2.5' : 'space-y-3.5';

  /* =========================================================================
     FORMAT 1: ATS HARVARD CLASSIC (Traditional B&W Centered Serif, Maximum ATS)
     ========================================================================= */
  if (templateId === 'ats_classic') {
    const contactParts = [
      info.location,
      info.phone,
      info.email,
      info.linkedin ? `linkedin: ${cleanLinkLabel(info.linkedin)}` : '',
      info.github ? `github: ${cleanLinkLabel(info.github)}` : '',
      info.portfolio ? cleanLinkLabel(info.portfolio) : '',
    ].filter(Boolean);

    return (
      <div
        className={`resume-paper bg-white text-black mx-auto w-full max-w-[794px] min-h-[1123px] ${
          compactMode ? 'px-8 py-6' : 'px-10 py-8'
        } ${textScale}`}
        style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
      >
        <div className={sectionGap}>
          {/* Header */}
          <header className="text-center pb-2 border-b-[1.5px] border-black">
            <h1 className="text-[22px] font-bold uppercase tracking-wide text-black">
              {info.fullName || 'Your Full Name'}
            </h1>
            {resume.targetJobTitle && (
              <p className="text-[11px] font-medium text-neutral-800 mt-0.5 tracking-wide">
                {resume.targetJobTitle}
              </p>
            )}
            {contactParts.length > 0 && (
              <p className="text-[9.5px] text-neutral-800 mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                {contactParts.map((part, idx) => (
                  <span key={idx}>
                    {idx > 0 && <span className="mr-2 text-neutral-500">|</span>}
                    {part}
                  </span>
                ))}
              </p>
            )}
          </header>

          {/* Summary */}
          {resume.summary && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1">
                Professional Summary
              </h2>
              <p className="text-neutral-900">{resume.summary}</p>
            </section>
          )}

          {/* Education */}
          {hasEducation && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5">
                Education
              </h2>
              <div className="space-y-1.5">
                {resume.education.map((edu, idx) => (
                  <div key={idx} className="flex justify-between items-baseline gap-4">
                    <div>
                      <span className="font-bold">{edu.institution}</span>
                      {(edu.degree || edu.fieldOfStudy) && (
                        <span>
                          {' '}
                          — {edu.degree}
                          {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}
                        </span>
                      )}
                      {edu.gpa && <span className="text-neutral-800"> ({edu.gpa})</span>}
                    </div>
                    <span className="text-[9.8px] shrink-0 text-neutral-800">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Technical Skills */}
          {hasSkills && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1">
                Technical Skills
              </h2>
              <div className="space-y-0.5">
                {resume.skills.map(
                  (grp, idx) =>
                    grp.items?.length > 0 && (
                      <p key={idx}>
                        <span className="font-bold">{grp.category}: </span>
                        <span>{grp.items.join(', ')}</span>
                      </p>
                    )
                )}
              </div>
            </section>
          )}

          {/* Experience */}
          {hasExperience && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5">
                Experience
              </h2>
              <div className="space-y-2">
                {resume.experience.map((exp, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-baseline">
                      <span className="font-bold">
                        {exp.role}
                        {exp.company ? `, ${exp.company}` : ''}
                      </span>
                      <span className="text-[9.8px] text-neutral-800">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                        {exp.location ? ` | ${exp.location}` : ''}
                      </span>
                    </div>
                    {exp.bullets?.length > 0 && (
                      <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                        {exp.bullets.filter(Boolean).map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Projects */}
          {hasProjects && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1.5">
                Projects
              </h2>
              <div className="space-y-2">
                {resume.projects.map((proj, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-baseline gap-2">
                      <div>
                        <span className="font-bold">{proj.title}</span>
                        {proj.techStack?.length > 0 && (
                          <span className="italic text-neutral-800"> | {proj.techStack.join(', ')}</span>
                        )}
                      </div>
                      {(proj.repoUrl || proj.liveUrl) && (
                        <span className="text-[9.2px] text-neutral-700 shrink-0">
                          {cleanLinkLabel(proj.liveUrl || proj.repoUrl)}
                        </span>
                      )}
                    </div>
                    {proj.bullets?.length > 0 && (
                      <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                        {proj.bullets.filter(Boolean).map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications & Achievements */}
          {(hasCerts || hasAchievements) && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-wider border-b border-black pb-0.5 mb-1">
                Certifications & Achievements
              </h2>
              <ul className="list-disc pl-4 space-y-0.5">
                {resume.certifications?.map((c, idx) => (
                  <li key={`c-${idx}`}>
                    <span className="font-bold">{c.name}</span>
                    {c.issuer ? ` — ${c.issuer}` : ''}
                    {c.issueDate ? ` (${c.issueDate})` : ''}
                  </li>
                ))}
                {resume.achievements?.filter(Boolean).map((a, idx) => (
                  <li key={`a-${idx}`}>{a}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    );
  }

  /* =========================================================================
     FORMAT 2: TECH COMPACT (Jake's Resume Style — Tight Engineering 1-Page)
     ========================================================================= */
  if (templateId === 'tech_compact') {
    return (
      <div
        className={`resume-paper bg-white text-slate-950 mx-auto w-full max-w-[794px] min-h-[1123px] ${
          compactMode ? 'px-7 py-5' : 'px-8 py-6'
        } ${textScale}`}
        style={{ fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif' }}
      >
        <div className={sectionGap}>
          {/* Header */}
          <header className="text-center pb-1.5">
            <h1 className="text-[21px] font-extrabold tracking-tight text-slate-950">
              {info.fullName || 'Your Full Name'}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[9.5px] text-slate-700 mt-1">
              {info.phone && <span>{info.phone}</span>}
              {info.email && (
                <>
                  <span>•</span>
                  <a href={`mailto:${info.email}`} className="underline decoration-slate-400">
                    {info.email}
                  </a>
                </>
              )}
              {info.linkedin && (
                <>
                  <span>•</span>
                  <a href={toSafeHref(info.linkedin)} target="_blank" rel="noreferrer" className="underline decoration-slate-400">
                    {cleanLinkLabel(info.linkedin)}
                  </a>
                </>
              )}
              {info.github && (
                <>
                  <span>•</span>
                  <a href={toSafeHref(info.github)} target="_blank" rel="noreferrer" className="underline decoration-slate-400">
                    {cleanLinkLabel(info.github)}
                  </a>
                </>
              )}
              {info.portfolio && (
                <>
                  <span>•</span>
                  <a href={toSafeHref(info.portfolio)} target="_blank" rel="noreferrer" className="underline decoration-slate-400">
                    {cleanLinkLabel(info.portfolio)}
                  </a>
                </>
              )}
              {info.location && (
                <>
                  <span>•</span>
                  <span>{info.location}</span>
                </>
              )}
            </div>
          </header>

          {/* Summary (Optional short pitch) */}
          {resume.summary && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-slate-950 border-b border-slate-800 pb-0.5 mb-1">
                Summary {resume.targetJobTitle ? `— ${resume.targetJobTitle}` : ''}
              </h2>
              <p className="text-slate-800">{resume.summary}</p>
            </section>
          )}

          {/* Education */}
          {hasEducation && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-slate-950 border-b border-slate-800 pb-0.5 mb-1">
                Education
              </h2>
              <div className="space-y-1">
                {resume.education.map((edu, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-baseline">
                      <span className="font-bold text-slate-950">{edu.institution}</span>
                      <span className="text-[9.5px] font-medium text-slate-700">
                        {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline italic text-slate-700">
                      <span>
                        {edu.degree}
                        {edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}
                      </span>
                      {edu.gpa && <span className="not-italic font-semibold text-slate-800">{edu.gpa}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Experience */}
          {hasExperience && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-slate-950 border-b border-slate-800 pb-0.5 mb-1">
                Experience
              </h2>
              <div className="space-y-2">
                {resume.experience.map((exp, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-baseline">
                      <span className="font-bold text-slate-950">{exp.role}</span>
                      <span className="text-[9.5px] text-slate-700">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline italic text-slate-700">
                      <span>{exp.company}</span>
                      {exp.location && <span className="text-[9.5px]">{exp.location}</span>}
                    </div>
                    {exp.bullets?.length > 0 && (
                      <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-800">
                        {exp.bullets.filter(Boolean).map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Projects */}
          {hasProjects && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-slate-950 border-b border-slate-800 pb-0.5 mb-1">
                Projects
              </h2>
              <div className="space-y-2">
                {resume.projects.map((proj, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-baseline gap-2">
                      <div>
                        <span className="font-bold text-slate-950">{proj.title}</span>
                        {proj.techStack?.length > 0 && (
                          <span className="text-slate-700">
                            {' '}
                            | <span className="italic">{proj.techStack.join(', ')}</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[9px] text-slate-700 shrink-0">
                        {proj.repoUrl && (
                          <a href={toSafeHref(proj.repoUrl)} target="_blank" rel="noreferrer" className="underline">
                            GitHub
                          </a>
                        )}
                        {proj.liveUrl && (
                          <a href={toSafeHref(proj.liveUrl)} target="_blank" rel="noreferrer" className="underline">
                            Live Demo
                          </a>
                        )}
                      </div>
                    </div>
                    {proj.bullets?.length > 0 && (
                      <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-800">
                        {proj.bullets.filter(Boolean).map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Technical Skills */}
          {hasSkills && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-slate-950 border-b border-slate-800 pb-0.5 mb-1">
                Technical Skills
              </h2>
              <div className="space-y-0.5 text-slate-800">
                {resume.skills.map(
                  (grp, idx) =>
                    grp.items?.length > 0 && (
                      <p key={idx}>
                        <span className="font-bold text-slate-950">{grp.category}: </span>
                        {grp.items.join(', ')}
                      </p>
                    )
                )}
              </div>
            </section>
          )}

          {/* Certifications & Achievements */}
          {(hasCerts || hasAchievements) && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-slate-950 border-b border-slate-800 pb-0.5 mb-1">
                Achievements & Certifications
              </h2>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-800">
                {resume.certifications?.map((c, idx) => (
                  <li key={`c-${idx}`}>
                    <span className="font-semibold text-slate-950">{c.name}</span>
                    {c.issuer ? ` — ${c.issuer}` : ''}
                    {c.issueDate ? ` (${c.issueDate})` : ''}
                  </li>
                ))}
                {resume.achievements?.filter(Boolean).map((a, idx) => (
                  <li key={`a-${idx}`}>{a}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    );
  }

  /* =========================================================================
     FORMAT 3: MODERN TWO-COLUMN SPLIT (Left Slate Sidebar + Right Content)
     ========================================================================= */
  if (templateId === 'modern_sidebar') {
    return (
      <div
        className={`resume-paper bg-white text-slate-900 mx-auto w-full max-w-[794px] min-h-[1123px] grid grid-cols-12 overflow-hidden ${textScale}`}
        style={{ fontFamily: '"Inter", system-ui, -apple-system, sans-serif' }}
      >
        {/* Left Sidebar Column (4 cols) */}
        <aside className={`col-span-4 bg-slate-900 text-slate-100 ${compactMode ? 'p-5' : 'p-6'} flex flex-col justify-between`}>
          <div className="space-y-5">
            <div>
              <h1 className="text-[19px] font-bold leading-tight text-white">
                {info.fullName || 'Your Full Name'}
              </h1>
              {resume.targetJobTitle && (
                <p className="text-[10.5px] font-semibold text-indigo-300 uppercase tracking-wider mt-1">
                  {resume.targetJobTitle}
                </p>
              )}
            </div>

            {/* Contact Block */}
            <div className="space-y-1.5 text-[9.5px] text-slate-300 border-t border-slate-700/80 pt-3">
              <p className="text-[9px] font-bold uppercase tracking-widest text-indigo-300 mb-1.5">Contact</p>
              {info.email && (
                <div className="flex items-start gap-2 break-all">
                  <Mail className="w-3 h-3 text-indigo-300 shrink-0 mt-0.5" />
                  <span>{info.email}</span>
                </div>
              )}
              {info.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3 h-3 text-indigo-300 shrink-0" />
                  <span>{info.phone}</span>
                </div>
              )}
              {info.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-3 h-3 text-indigo-300 shrink-0" />
                  <span>{info.location}</span>
                </div>
              )}
              {info.linkedin && (
                <div className="flex items-start gap-2 break-all">
                  <Linkedin className="w-3 h-3 text-indigo-300 shrink-0 mt-0.5" />
                  <span>{cleanLinkLabel(info.linkedin)}</span>
                </div>
              )}
              {info.github && (
                <div className="flex items-start gap-2 break-all">
                  <Github className="w-3 h-3 text-indigo-300 shrink-0 mt-0.5" />
                  <span>{cleanLinkLabel(info.github)}</span>
                </div>
              )}
              {info.portfolio && (
                <div className="flex items-start gap-2 break-all">
                  <Globe className="w-3 h-3 text-indigo-300 shrink-0 mt-0.5" />
                  <span>{cleanLinkLabel(info.portfolio)}</span>
                </div>
              )}
            </div>

            {/* Categorized Skills */}
            {hasSkills && (
              <div className="border-t border-slate-700/80 pt-3 space-y-2.5">
                <p className="text-[9px] font-bold uppercase tracking-widest text-indigo-300">Core Skills</p>
                {resume.skills.map(
                  (grp, idx) =>
                    grp.items?.length > 0 && (
                      <div key={idx}>
                        <p className="text-[9.5px] font-semibold text-white mb-1">{grp.category}</p>
                        <div className="flex flex-wrap gap-1">
                          {grp.items.map((sk, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[8.8px] text-slate-200"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    )
                )}
              </div>
            )}

            {/* Certifications */}
            {hasCerts && (
              <div className="border-t border-slate-700/80 pt-3 space-y-1.5">
                <p className="text-[9px] font-bold uppercase tracking-widest text-indigo-300">Certifications</p>
                {resume.certifications.map((cert, idx) => (
                  <div key={idx} className="text-[9.5px]">
                    <p className="font-semibold text-white">{cert.name}</p>
                    {(cert.issuer || cert.issueDate) && (
                      <p className="text-slate-400 text-[8.8px]">
                        {[cert.issuer, cert.issueDate].filter(Boolean).join(' • ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Achievements */}
            {hasAchievements && (
              <div className="border-t border-slate-700/80 pt-3 space-y-1">
                <p className="text-[9px] font-bold uppercase tracking-widest text-indigo-300">Achievements</p>
                <ul className="list-disc pl-3.5 space-y-1 text-[9.2px] text-slate-300">
                  {resume.achievements.filter(Boolean).map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>

        {/* Right Main Column (8 cols) */}
        <div className={`col-span-8 ${compactMode ? 'p-5 space-y-3' : 'p-7 space-y-4'} bg-white`}>
          {/* Profile Summary */}
          {resume.summary && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-indigo-900 border-b border-slate-200 pb-1 mb-1.5">
                Profile Summary
              </h2>
              <p className="text-slate-700">{resume.summary}</p>
            </section>
          )}

          {/* Experience */}
          {hasExperience && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-indigo-900 border-b border-slate-200 pb-1 mb-2">
                Experience & Internships
              </h2>
              <div className="space-y-2.5">
                {resume.experience.map((exp, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-baseline">
                      <h3 className="font-bold text-slate-900 text-[11px]">{exp.role}</h3>
                      <span className="text-[9.5px] font-medium text-indigo-700">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
                    <p className="text-[10px] font-medium text-slate-600 mb-1">
                      {[exp.company, exp.location].filter(Boolean).join(' • ')}
                    </p>
                    {exp.bullets?.length > 0 && (
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                        {exp.bullets.filter(Boolean).map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Projects */}
          {hasProjects && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-indigo-900 border-b border-slate-200 pb-1 mb-2">
                Featured Projects
              </h2>
              <div className="space-y-2.5">
                {resume.projects.map((proj, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-baseline gap-2">
                      <h3 className="font-bold text-slate-900 text-[11px] flex items-center gap-1.5">
                        {proj.title}
                        {(proj.liveUrl || proj.repoUrl) && (
                          <ExternalLink className="w-2.5 h-2.5 text-indigo-600 inline" />
                        )}
                      </h3>
                      {proj.techStack?.length > 0 && (
                        <span className="text-[9px] font-medium text-indigo-700 shrink-0">
                          {proj.techStack.slice(0, 4).join(' • ')}
                        </span>
                      )}
                    </div>
                    {proj.bullets?.length > 0 && (
                      <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-700">
                        {proj.bullets.filter(Boolean).map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {hasEducation && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-indigo-900 border-b border-slate-200 pb-1 mb-2">
                Education
              </h2>
              <div className="space-y-1.5">
                {resume.education.map((edu, idx) => (
                  <div key={idx} className="flex justify-between items-baseline gap-2">
                    <div>
                      <p className="font-bold text-slate-900">{edu.institution}</p>
                      <p className="text-slate-600 text-[10px]">
                        {edu.degree}
                        {edu.fieldOfStudy ? ` — ${edu.fieldOfStudy}` : ''}
                        {edu.gpa ? ` | ${edu.gpa}` : ''}
                      </p>
                    </div>
                    <span className="text-[9.5px] font-medium text-slate-500 shrink-0">
                      {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    );
  }

  /* =========================================================================
     FORMAT 4: CAMPUS PLACEMENT FRESHER (Structured Academic Table + Drives)
     ========================================================================= */
  if (templateId === 'campus_fresher') {
    return (
      <div
        className={`resume-paper bg-white text-slate-900 mx-auto w-full max-w-[794px] min-h-[1123px] ${
          compactMode ? 'px-7 py-5' : 'px-9 py-7'
        } ${textScale}`}
        style={{ fontFamily: '"Segoe UI", Arial, sans-serif' }}
      >
        <div className={sectionGap}>
          {/* Top Navy Accent Header */}
          <header className="border-l-4 border-blue-900 pl-3.5 py-1 flex flex-col sm:flex-row justify-between gap-2 bg-slate-50/70 pr-3">
            <div>
              <h1 className="text-[20px] font-bold text-blue-950 tracking-tight">
                {info.fullName || 'Your Full Name'}
              </h1>
              {resume.targetJobTitle && (
                <p className="text-[10.5px] font-semibold text-blue-800 uppercase tracking-wide">
                  {resume.targetJobTitle}
                </p>
              )}
            </div>
            <div className="text-[9.5px] text-slate-700 sm:text-right space-y-0.5">
              <p>
                {[info.email, info.phone].filter(Boolean).join('  |  ')}
              </p>
              <p>
                {[info.location, cleanLinkLabel(info.linkedin), cleanLinkLabel(info.github)]
                  .filter(Boolean)
                  .join('  |  ')}
              </p>
            </div>
          </header>

          {/* Career Objective / Summary */}
          {resume.summary && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-blue-950 bg-blue-50/80 px-2 py-0.5 border-l-2 border-blue-900 mb-1">
                Career Objective
              </h2>
              <p className="text-slate-800 px-0.5">{resume.summary}</p>
            </section>
          )}

          {/* Academic Qualifications Table */}
          {hasEducation && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-blue-950 bg-blue-50/80 px-2 py-0.5 border-l-2 border-blue-900 mb-1.5">
                Academic Qualifications
              </h2>
              <table className="w-full border-collapse text-[9.8px]">
                <thead>
                  <tr className="bg-slate-100 text-left border-y border-slate-300">
                    <th className="py-1 px-2 font-bold text-slate-800">Degree / Qualification</th>
                    <th className="py-1 px-2 font-bold text-slate-800">Institution / Board</th>
                    <th className="py-1 px-2 font-bold text-slate-800 text-center">Year</th>
                    <th className="py-1 px-2 font-bold text-slate-800 text-right">CGPA / %</th>
                  </tr>
                </thead>
                <tbody>
                  {resume.education.map((edu, idx) => (
                    <tr key={idx} className="border-b border-slate-200">
                      <td className="py-1 px-2 font-semibold text-slate-900">
                        {edu.degree}
                        {edu.fieldOfStudy ? ` (${edu.fieldOfStudy})` : ''}
                      </td>
                      <td className="py-1 px-2 text-slate-700">{edu.institution}</td>
                      <td className="py-1 px-2 text-center text-slate-700">{edu.endDate || edu.startDate || '—'}</td>
                      <td className="py-1 px-2 text-right font-semibold text-blue-950">{edu.gpa || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* Technical Competencies */}
          {hasSkills && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-blue-950 bg-blue-50/80 px-2 py-0.5 border-l-2 border-blue-900 mb-1">
                Technical Skills
              </h2>
              <div className="grid grid-cols-1 gap-0.5 px-0.5">
                {resume.skills.map(
                  (grp, idx) =>
                    grp.items?.length > 0 && (
                      <p key={idx}>
                        <span className="font-bold text-slate-900">{grp.category}: </span>
                        <span className="text-slate-700">{grp.items.join(', ')}</span>
                      </p>
                    )
                )}
              </div>
            </section>
          )}

          {/* Internships & Industrial Training */}
          {hasExperience && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-blue-950 bg-blue-50/80 px-2 py-0.5 border-l-2 border-blue-900 mb-1.5">
                Internships & Training
              </h2>
              <div className="space-y-2 px-0.5">
                {resume.experience.map((exp, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>
                        {exp.role} {exp.company ? `— ${exp.company}` : ''}
                      </span>
                      <span className="font-medium text-slate-600 text-[9.5px]">
                        {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                      </span>
                    </div>
                    {exp.bullets?.length > 0 && (
                      <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-700">
                        {exp.bullets.filter(Boolean).map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Academic & Capstone Projects */}
          {hasProjects && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-blue-950 bg-blue-50/80 px-2 py-0.5 border-l-2 border-blue-900 mb-1.5">
                Key Projects
              </h2>
              <div className="space-y-2 px-0.5">
                {resume.projects.map((proj, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between items-baseline">
                      <span className="font-bold text-slate-900">
                        {proj.title}
                        {proj.techStack?.length > 0 && (
                          <span className="font-normal text-blue-800 text-[9.5px]"> [{proj.techStack.join(', ')}]</span>
                        )}
                      </span>
                      {(proj.repoUrl || proj.liveUrl) && (
                        <span className="text-[9px] text-slate-600">{cleanLinkLabel(proj.liveUrl || proj.repoUrl)}</span>
                      )}
                    </div>
                    {proj.bullets?.length > 0 && (
                      <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-slate-700">
                        {proj.bullets.filter(Boolean).map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications & Achievements */}
          {(hasCerts || hasAchievements) && (
            <section>
              <h2 className="text-[10.5px] font-bold uppercase tracking-wider text-blue-950 bg-blue-50/80 px-2 py-0.5 border-l-2 border-blue-900 mb-1">
                Certifications & Extracurricular Achievements
              </h2>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                {resume.certifications?.map((c, idx) => (
                  <li key={`c-${idx}`}>
                    <span className="font-semibold text-slate-900">{c.name}</span>
                    {c.issuer ? ` (${c.issuer}${c.issueDate ? `, ${c.issueDate}` : ''})` : ''}
                  </li>
                ))}
                {resume.achievements?.filter(Boolean).map((a, idx) => (
                  <li key={`a-${idx}`}>{a}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    );
  }

  /* =========================================================================
     FORMAT 5: MINIMALIST SLATE EDITORIAL (Executive / Research / AI-ML)
     ========================================================================= */
  return (
    <div
      className={`resume-paper bg-white text-stone-900 mx-auto w-full max-w-[794px] min-h-[1123px] ${
        compactMode ? 'px-8 py-6' : 'px-10 py-8'
      } ${textScale}`}
      style={{ fontFamily: '"Inter", system-ui, -apple-system, sans-serif' }}
    >
      <div className={sectionGap}>
        {/* Editorial Split Header */}
        <header className="flex justify-between items-end pb-3 border-b border-stone-300">
          <div>
            <h1 className="text-[23px] font-bold tracking-tight text-stone-950 leading-none">
              {info.fullName || 'Your Full Name'}
            </h1>
            {resume.targetJobTitle && (
              <p className="text-[11px] font-semibold text-indigo-700 mt-1.5 tracking-wide uppercase">
                {resume.targetJobTitle}
              </p>
            )}
          </div>
          <div className="text-right text-[9.5px] text-stone-600 space-y-0.5">
            {info.email && <p>{info.email}</p>}
            {(info.phone || info.location) && (
              <p>{[info.phone, info.location].filter(Boolean).join(' • ')}</p>
            )}
            {(info.linkedin || info.github || info.portfolio) && (
              <p className="text-indigo-700">
                {[cleanLinkLabel(info.linkedin), cleanLinkLabel(info.github), cleanLinkLabel(info.portfolio)]
                  .filter(Boolean)
                  .join(' • ')}
              </p>
            )}
          </div>
        </header>

        {/* Summary */}
        {resume.summary && (
          <section className="border-l-2 border-indigo-600 pl-3">
            <p className="text-stone-700 leading-relaxed">{resume.summary}</p>
          </section>
        )}

        {/* Experience */}
        {hasExperience && (
          <section>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-700 mb-1.5">
              Experience
            </h2>
            <div className="space-y-2.5">
              {resume.experience.map((exp, idx) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline">
                    <p className="font-bold text-stone-900">
                      {exp.role} <span className="font-medium text-stone-600">at {exp.company}</span>
                    </p>
                    <span className="text-[9.5px] text-stone-500">
                      {[exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')}
                    </span>
                  </div>
                  {exp.bullets?.length > 0 && (
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-stone-700">
                      {exp.bullets.filter(Boolean).map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {hasProjects && (
          <section>
            <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-700 mb-1.5">
              Selected Projects
            </h2>
            <div className="space-y-2.5">
              {resume.projects.map((proj, idx) => (
                <div key={idx}>
                  <div className="flex justify-between items-baseline">
                    <p className="font-bold text-stone-900">{proj.title}</p>
                    {proj.techStack?.length > 0 && (
                      <span className="text-[9px] text-stone-500 font-medium">{proj.techStack.join(' / ')}</span>
                    )}
                  </div>
                  {proj.bullets?.length > 0 && (
                    <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-stone-700">
                      {proj.bullets.filter(Boolean).map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills & Education Grid */}
        <div className="grid grid-cols-12 gap-5 pt-1 border-t border-stone-200">
          {hasEducation && (
            <section className={hasSkills ? 'col-span-6' : 'col-span-12'}>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-700 mb-1.5">
                Education
              </h2>
              <div className="space-y-1.5">
                {resume.education.map((edu, idx) => (
                  <div key={idx}>
                    <p className="font-bold text-stone-900">{edu.institution}</p>
                    <p className="text-stone-600 text-[9.8px]">
                      {edu.degree}
                      {edu.fieldOfStudy ? ` — ${edu.fieldOfStudy}` : ''}
                    </p>
                    <p className="text-stone-500 text-[9.2px]">
                      {[edu.startDate && edu.endDate ? `${edu.startDate}–${edu.endDate}` : edu.endDate, edu.gpa]
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {hasSkills && (
            <section className={hasEducation ? 'col-span-6' : 'col-span-12'}>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-700 mb-1.5">
                Skills
              </h2>
              <div className="space-y-1">
                {resume.skills.map(
                  (grp, idx) =>
                    grp.items?.length > 0 && (
                      <p key={idx} className="text-[9.8px]">
                        <span className="font-semibold text-stone-900">{grp.category}: </span>
                        <span className="text-stone-700">{grp.items.join(', ')}</span>
                      </p>
                    )
                )}
              </div>
            </section>
          )}
        </div>

        {/* Certifications & Achievements */}
        {(hasCerts || hasAchievements) && (
          <section className="pt-1 border-t border-stone-200">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-700 mb-1">
              Certifications & Recognition
            </h2>
            <ul className="list-disc pl-4 space-y-0.5 text-stone-700">
              {resume.certifications?.map((c, idx) => (
                <li key={`c-${idx}`}>
                  <span className="font-semibold text-stone-900">{c.name}</span>
                  {c.issuer ? ` — ${c.issuer}` : ''}
                  {c.issueDate ? ` (${c.issueDate})` : ''}
                </li>
              ))}
              {resume.achievements?.filter(Boolean).map((a, idx) => (
                <li key={`a-${idx}`}>{a}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};
