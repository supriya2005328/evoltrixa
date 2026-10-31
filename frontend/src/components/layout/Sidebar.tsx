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
        { title: 'Placement Readiness', href: '/readiness', icon: <Award className="w-4 h-4" /> },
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
          className="fixed inset-0 bg-stone-900/30 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-14 h-screen lg:h-[calc(100vh-3.5rem)] w-64 bg-white border-r border-stone-200/80 z-50 flex flex-col transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-stone-100 lg:hidden">
          <span className="font-semibold text-xs tracking-wider uppercase text-stone-400">Navigation</span>
          <button onClick={onClose} className="p-1 text-stone-500 hover:text-stone-800 rounded-md">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navigation.map((group) => (
            <div key={group.groupTitle} className="space-y-1">
              <h4 className="px-2.5 text-[11px] font-semibold text-stone-400 uppercase tracking-wider mb-2">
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
                      `flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 font-semibold'
                          : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                      }`
                    }
                  >
                    <span className="text-stone-400 group-hover:text-stone-600">{item.icon}</span>
                    <span>{item.title}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </div>

        {user && (
          <div className="p-3 border-t border-stone-100 bg-stone-50/50">
            <div className="flex items-center gap-2.5 px-1 py-1">
              <div className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-100" />
              <div className="flex flex-col">
                <span className="text-[11px] font-medium text-stone-700 truncate max-w-[170px]">
                  {user.profile?.college || 'Connected Student'}
                </span>
                <span className="text-[10px] text-stone-400">
                  Target: {user.profile?.targetRoleTitle || 'Role Undefined'}
                </span>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
