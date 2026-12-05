import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Sparkles, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';

interface NavbarProps {
  onToggleSidebar?: () => void;
  onOpenCommandPalette?: () => void;
  unreadNotificationsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  onOpenCommandPalette,
  unreadNotificationsCount = 0,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="no-print h-14 glass-nav border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 select-none shadow-xs">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors lg:hidden"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 via-indigo-600 to-teal-500 flex items-center justify-center text-white font-bold text-sm tracking-tight shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            E
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900 tracking-tight text-sm leading-tight group-hover:text-indigo-600 transition-colors">
                Evoltrixa
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/50">
                <Sparkles className="w-2.5 h-2.5" /> Framework
              </span>
            </div>
            <span className="text-[10px] text-slate-500 font-medium leading-none">
              Student Capability &amp; Placement Evolution
            </span>
          </div>
        </Link>
      </div>

      {/* Quick Jump Command Trigger (Linear / Notion style) */}
      {user && onOpenCommandPalette && (
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="hidden md:flex items-center justify-between gap-6 px-3 py-1.5 rounded-lg bg-white/80 hover:bg-white border border-slate-200/90 hover:border-indigo-300 text-xs text-slate-500 shadow-xs transition-all w-64 lg:w-72 group"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 transition-colors" />
            <span>Quick jump to any module...</span>
          </span>
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded">
            Ctrl K
          </kbd>
        </button>
      )}

      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {user ? (
          <>
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="p-2 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-indigo-50/60 transition-colors md:hidden"
                title="Quick Jump"
              >
                <Search className="w-4 h-4" />
              </button>
            )}

            <Link
              to="/notifications"
              className="relative p-2 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-indigo-50/60 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white" />
              )}
            </Link>

            <div className="h-5 w-px bg-slate-200" />

            <Link
              to="/profile"
              className="flex items-center gap-2.5 hover:bg-white p-1.5 rounded-lg transition-colors border border-transparent hover:border-slate-200/70"
            >
              {user.profile?.avatarUrl ? (
                <img
                  src={user.profile.avatarUrl}
                  alt={user.fullName || 'Student'}
                  className="w-7 h-7 rounded-full object-cover border border-indigo-200 shadow-xs"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-100 to-teal-100 border border-indigo-200 flex items-center justify-center text-indigo-700 text-xs font-bold shadow-xs">
                  {user.fullName ? user.fullName[0].toUpperCase() : 'S'}
                </div>
              )}
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-800 leading-none">
                  {user.fullName || 'Student'}
                </span>
                <span className="text-[10px] text-teal-700 font-medium leading-none mt-1 truncate max-w-[130px]">
                  {user.role === 'admin'
                    ? 'Administrator'
                    : user.profile?.targetRoleTitle || 'Set Target Role'}
                </span>
              </div>
            </Link>

            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-xs font-semibold text-slate-700 hover:text-indigo-600 px-3.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-xs font-semibold bg-gradient-to-r from-indigo-600 to-teal-600 text-white hover:from-indigo-700 hover:to-teal-700 px-3.5 py-2 rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
            >
              Get Started Free
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
