import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  GitBranch,
  Map,
  Award,
  FileText,
  FileCheck2,
  Briefcase,
  Layers,
  Code2,
  MessagesSquare,
  TrendingUp,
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
}

interface NavGroup {
  groupTitle: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const navigation: NavGroup[] = [
    {
      groupTitle: 'Core Evolution',
      items: [
        { title: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { title: 'Career Discovery', href: '/careers', icon: <Compass className="w-4 h-4" /> },
        { title: 'Skill Gap Analyzer', href: '/skill-gaps', icon: <GitBranch className="w-4 h-4" /> },
        { title: 'Adaptive Roadmap', href: '/roadmap', icon: <Map className="w-4 h-4" /> },
        { title: 'Placement Readiness', href: '/readiness', icon: <Award className="w-4 h-4" />, badge: 'Core' },
      ],
    },
    {
      groupTitle: 'Career Assets & Jobs',
      items: [
        { title: 'Resume Builder', href: '/resume-builder', icon: <FileText className="w-4 h-4" /> },
        { title: 'Resume / JD Analyzer', href: '/resume-analyzer', icon: <FileCheck2 className="w-4 h-4" /> },
        { title: 'Job Matching', href: '/jobs', icon: <Briefcase className="w-4 h-4" /> },
        { title: 'Saved & Applications', href: '/applications', icon: <Layers className="w-4 h-4" /> },
      ],
    },
    {
      groupTitle: 'Evaluation & Practice',
      items: [
        { title: 'Project Evaluator', href: '/projects', icon: <Code2 className="w-4 h-4" /> },
        { title: 'Mock Interview', href: '/mock-interview', icon: <MessagesSquare className="w-4 h-4" /> },
        { title: 'Skill Progress', href: '/progress', icon: <TrendingUp className="w-4 h-4" /> },
      ],
    },
    {
      groupTitle: 'Execution & Milestones',
      items: [
        { title: 'Daily Priorities', href: '/priorities', icon: <ListTodo className="w-4 h-4" /> },
        { title: 'Study Planner', href: '/study-planner', icon: <CalendarDays className="w-4 h-4" /> },
        { title: 'Graduation Tracker', href: '/graduation', icon: <GraduationCap className="w-4 h-4" /> },
        { title: 'Daily Reflection', href: '/reflections', icon: <BookOpenCheck className="w-4 h-4" /> },
      ],
    },
    {
      groupTitle: 'Account & Settings',
      items: [
        { title: 'Student Profile', href: '/profile', icon: <User className="w-4 h-4" /> },
        { title: 'Settings', href: '/settings', icon: <Settings className="w-4 h-4" /> },
        ...(user?.role === 'admin'
          ? [{ title: 'Admin Console', href: '/admin', icon: <ShieldCheck className="w-4 h-4 text-amber-600" /> }]
          : []),
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-15 h-screen lg:h-[calc(100vh-3.75rem)] w-64 bg-white border-r border-slate-200/80 z-50 flex flex-col transition-transform duration-200 ease-in-out select-none shadow-xs ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-100 lg:hidden">
          <span className="font-bold text-xs tracking-wider uppercase text-slate-400">Navigation</span>
          <button onClick={onClose} className="p-1 text-slate-500 hover:text-slate-800 rounded-md">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navigation.map((group) => (
            <div key={group.groupTitle} className="space-y-1">
              <h4 className="px-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                {group.groupTitle}
              </h4>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    onClick={() => {
                      if (window.innerWidth < 1024) onClose();
                    }}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-2.5 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 group ${
                        isActive
                          ? 'bg-indigo-50/90 text-indigo-700 font-semibold border-l-2 border-indigo-600 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-slate-400 group-hover:text-indigo-600 transition-colors">
                        {item.icon}
                      </span>
                      <span>{item.title}</span>
                    </div>
                    {item.badge && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-indigo-100 text-indigo-700">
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
              to="/readiness"
              className="block p-2.5 rounded-lg bg-white border border-slate-200/80 hover:border-indigo-200 hover:shadow-xs transition-all group"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-800 mb-1">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  Target Role
                </span>
                <span className="text-[10px] text-indigo-600 group-hover:underline">Track &rarr;</span>
              </div>
              <p className="text-[11px] text-slate-600 font-medium truncate">
                {user.profile?.targetRoleTitle || 'Full Stack Engineer'}
              </p>
              <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full rounded-full w-3/4" />
              </div>
            </NavLink>
          </div>
        )}
      </aside>
    </>
  );
};
