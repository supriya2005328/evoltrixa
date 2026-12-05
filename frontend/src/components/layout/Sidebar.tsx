import React from 'react';
import { NavLink } from 'react-router-dom';
import {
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
  ShieldCheck,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  badgeTone?: 'indigo' | 'teal' | 'amber';
}

interface NavGroup {
  groupTitle: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  // Strictly synced with the Home Page's 7 streamlined career steps
  const navigation: NavGroup[] = [
    {
      groupTitle: 'Workspace',
      items: [
        { title: 'Dashboard (7-Step Hub)', href: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
      ],
    },
    {
      groupTitle: 'Step 01 · Profile',
      items: [
        {
          title: '1. Academic Profile & Photo',
          href: '/profile',
          icon: <User className="w-4 h-4" />,
          badge: 'Start',
          badgeTone: 'indigo',
        },
      ],
    },
    {
      groupTitle: 'Step 02 · Discovery & Gaps',
      items: [
        { title: '2. Career Discovery', href: '/careers', icon: <Compass className="w-4 h-4" /> },
        { title: 'Skill Gap Matrix', href: '/skill-gaps', icon: <GitBranch className="w-4 h-4" /> },
      ],
    },
    {
      groupTitle: 'Step 03 · Roadmap & Study',
      items: [
        { title: '3. Adaptive Roadmap', href: '/roadmap', icon: <Map className="w-4 h-4" /> },
        { title: 'Study Planner', href: '/study-planner', icon: <CalendarDays className="w-4 h-4" /> },
        { title: 'Daily Priorities', href: '/priorities', icon: <ListTodo className="w-4 h-4" /> },
      ],
    },
    {
      groupTitle: 'Step 04 · Project Proof',
      items: [
        {
          title: '4. GitHub Evaluator',
          href: '/projects',
          icon: <Code2 className="w-4 h-4" />,
          badge: 'Core',
          badgeTone: 'teal',
        },
      ],
    },
    {
      groupTitle: 'Step 05 · Resume & JD',
      items: [
        { title: '5. Resume Builder', href: '/resume-builder', icon: <FileText className="w-4 h-4" /> },
        { title: 'Resume / JD Analyzer', href: '/resume-analyzer', icon: <FileCheck2 className="w-4 h-4" /> },
      ],
    },
    {
      groupTitle: 'Step 06 · Job Matching',
      items: [
        { title: '6. AI Job Matching', href: '/jobs', icon: <Briefcase className="w-4 h-4" /> },
      ],
    },
    {
      groupTitle: 'Step 07 · Continuity',
      items: [
        { title: '7. Graduation Tracker', href: '/graduation', icon: <GraduationCap className="w-4 h-4" /> },
        { title: 'Daily Reflection', href: '/reflections', icon: <BookOpenCheck className="w-4 h-4" /> },
        { title: 'Settings', href: '/settings', icon: <Settings className="w-4 h-4" /> },
        ...(user?.role === 'admin'
          ? [{ title: 'Admin Console', href: '/admin', icon: <ShieldCheck className="w-4 h-4 text-amber-600" /> }]
          : []),
      ],
    },
  ];

  const targetRole = user?.profile?.targetRoleTitle;

  const badgeToneClasses = {
    indigo: 'bg-indigo-100/80 text-indigo-700',
    teal: 'bg-teal-100/80 text-teal-800',
    amber: 'bg-amber-100/80 text-amber-800',
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="no-print fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      <aside
        className={`no-print fixed lg:sticky top-0 lg:top-14 h-screen lg:h-[calc(100vh-3.5rem)] w-64 bg-white/95 backdrop-blur-sm border-r border-slate-200/80 z-50 flex flex-col transition-transform duration-200 ease-in-out select-none shadow-xs ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-100 lg:hidden">
          <span className="font-bold text-xs tracking-wider uppercase text-slate-400">7-Step Path</span>
          <button onClick={onClose} className="p-1 text-slate-500 hover:text-slate-800 rounded-md">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
          {navigation.map((group) => (
            <div key={group.groupTitle} className="space-y-1">
              <div className="px-2.5 mb-1">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {group.groupTitle}
                </h4>
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    onClick={() => {
                      if (window.innerWidth < 1024) onClose();
                    }}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-2.5 py-2 text-xs font-medium rounded-lg transition-all duration-150 group ${
                        isActive
                          ? 'bg-gradient-to-r from-indigo-50 to-teal-50/50 text-indigo-700 font-semibold border-l-2 border-indigo-600 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 hover:translate-x-0.5'
                      }`
                    }
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-slate-400 group-hover:text-indigo-600 transition-colors shrink-0">
                        {item.icon}
                      </span>
                      <span className="truncate">{item.title}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                          badgeToneClasses[item.badgeTone || 'indigo']
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </div>

        {user && (
          <div className="p-3.5 border-t border-slate-100 bg-slate-50/70">
            <NavLink
              to={targetRole ? '/roadmap' : '/careers'}
              className="block p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-indigo-300 hover:shadow-xs transition-all group"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-800 mb-1">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  Target Role
                </span>
                <span className="text-[10px] text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                  {targetRole ? 'Roadmap →' : 'Step 02 →'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 font-medium truncate">
                {targetRole || 'Not selected yet'}
              </p>
            </NavLink>
          </div>
        )}
      </aside>
    </>
  );
};
