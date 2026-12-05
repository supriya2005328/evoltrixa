import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  Compass,
  GitBranch,
  Map,
  FileText,
  FileCheck2,
  Briefcase,
  Code2,
  ListTodo,
  CalendarDays,
  GraduationCap,
  BookOpenCheck,
  User,
  Settings,
  ArrowRight,
  X,
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const COMMAND_ITEMS = [
  { title: 'Student Dashboard (7-Step Hub)', group: 'Overview', href: '/dashboard', icon: LayoutDashboard, keywords: 'home overview steps' },
  { title: '1. Academic Profile & Photo', group: 'Step 01 · Profile', href: '/profile', icon: User, keywords: 'photo college branch cgpa edit' },
  { title: '2. Career Discovery (Set Target Role)', group: 'Step 02 · Discovery & Gaps', href: '/careers', icon: Compass, keywords: 'roles match discovery' },
  { title: 'Skill Gap Analyzer', group: 'Step 02 · Discovery & Gaps', href: '/skill-gaps', icon: GitBranch, keywords: 'missing skills benchmark' },
  { title: '3. Adaptive Career Roadmap', group: 'Step 03 · Roadmap & Study', href: '/roadmap', icon: Map, keywords: 'milestones phases learning path' },
  { title: 'Weekly Study Planner', group: 'Step 03 · Roadmap & Study', href: '/study-planner', icon: CalendarDays, keywords: 'schedule calendar hours' },
  { title: 'Daily Priorities', group: 'Step 03 · Roadmap & Study', href: '/priorities', icon: ListTodo, keywords: 'today urgent tasks' },
  { title: '4. GitHub & Project Evaluator', group: 'Step 04 · Project Proof', href: '/projects', icon: Code2, keywords: 'repo rubric grade code' },
  { title: '5. AI Resume Builder', group: 'Step 05 · Resume & JD', href: '/resume-builder', icon: FileText, keywords: 'cv editor pdf export' },
  { title: 'Resume & JD Analyzer', group: 'Step 05 · Resume & JD', href: '/resume-analyzer', icon: FileCheck2, keywords: 'ats keyword overlap scan' },
  { title: '6. AI Job Matching', group: 'Step 06 · Job Matching', href: '/jobs', icon: Briefcase, keywords: 'internships placements openings' },
  { title: '7. Graduation Tracker', group: 'Step 07 · Continuity', href: '/graduation', icon: GraduationCap, keywords: 'degree deliverables' },
  { title: 'Daily Reflection Log', group: 'Step 07 · Continuity', href: '/reflections', icon: BookOpenCheck, keywords: 'journal habit confidence' },
  { title: 'Account Settings', group: 'Account', href: '/settings', icon: Settings, keywords: 'preferences security' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        navigate(filtered[activeIndex].href);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, filtered, activeIndex, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
          <Search className="w-4 h-4 text-indigo-600 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to Step 01–07 (e.g. Profile, Roadmap, GitHub, Resume)..."
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100"
            aria-label="Close quick jump"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No matching steps found for "{query}"
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.href}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    navigate(item.href);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected ? 'bg-indigo-50 text-indigo-900' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold">{item.title}</div>
                      <div className="text-[10px] text-slate-400">{item.group}</div>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-3.5 h-3.5 transition-transform ${
                      isSelected ? 'text-indigo-600 translate-x-0.5' : 'text-slate-300'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
          <span>Matches the 7 Streamlined Career Steps</span>
          <span className="font-mono">ESC to close</span>
        </div>
      </div>
    </div>
  );
};
