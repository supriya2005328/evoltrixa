import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, User as UserIcon, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { Badge } from '../ui/Badge.js';

interface NavbarProps {
  onToggleSidebar?: () => void;
  unreadNotificationsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  unreadNotificationsCount = 0,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="h-14 bg-white border-b border-stone-200/80 px-4 flex items-center justify-between sticky top-0 z-30 select-none">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 text-stone-500 hover:text-stone-800 rounded-md hover:bg-stone-100 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold text-sm tracking-tight shadow-sm">
            E
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-stone-900 tracking-tight text-sm leading-tight">
              Evoltrixa
            </span>
            <span className="text-[10px] text-stone-400 font-medium leading-none">
              Placement Readiness Framework
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <Link
              to="/notifications"
              className="relative p-1.5 text-stone-500 hover:text-stone-800 rounded-md hover:bg-stone-100 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white" />
              )}
            </Link>

            <div className="h-4 w-px bg-stone-200" />

            <Link
              to="/profile"
              className="flex items-center gap-2 hover:bg-stone-50 py-1 px-2 rounded-md transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-indigo-50 border border-indigo-200/60 flex items-center justify-center text-indigo-700 text-xs font-semibold">
                {user.fullName ? user.fullName[0].toUpperCase() : 'S'}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-medium text-stone-800 leading-none">
                  {user.fullName || 'Student'}
                </span>
                <span className="text-[10px] text-stone-400 leading-none mt-0.5">
                  {user.role === 'admin' ? 'Administrator' : user.profile?.targetRoleTitle || 'Student'}
                </span>
              </div>
            </Link>

            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-1.5 text-stone-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors ml-1"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-xs font-medium text-stone-600 hover:text-stone-900 px-3 py-1.5"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700 px-3 py-1.5 rounded-md shadow-sm"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
