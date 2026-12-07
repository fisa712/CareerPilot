import React from 'react';
import {
  Home,
  HardDrive,
  CreditCard,
  Zap,
  LogIn,
  UserPlus,
  LogOut,
} from 'lucide-react';
import logoHorizontal from '../assets/careerpilot-horizontal.png';

export const Navbar = ({
  currentPage,
  onNavigate,
  subscription,
  isAuthenticated,
  onLogout,
}) => {
  const hasCredits = subscription?.isActive && subscription?.credits > 0;

  return (
    <header className="border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <div
          className="flex items-center gap-3 cursor-pointer group shrink-0"
          onClick={() => onNavigate(isAuthenticated ? 'home' : 'login')}
        >
          <img
            src={logoHorizontal}
            alt="CareerPilot Logo"
            className="h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
          />
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => onNavigate('plans')}
            className={`text-xs font-semibold px-3 sm:px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
              currentPage === 'plans'
                ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Plans</span>
          </button>

          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className={`text-xs font-semibold px-3 sm:px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  currentPage === 'home'
                    ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('gdrive')}
                className={`text-xs font-semibold px-3 sm:px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  currentPage === 'gdrive'
                    ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                }`}
              >
                <HardDrive className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Google Drive</span>
                <span className="sm:hidden">Drive</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('plans')}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  hasCredits
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/15'
                }`}
                title="View subscription plans and credits"
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {hasCredits ? `${subscription.credits} Credits` : '0 Credits'}
                </span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="text-xs font-semibold px-3 sm:px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 text-slate-400 hover:text-white hover:bg-slate-900/50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className={`text-xs font-semibold px-3 sm:px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  currentPage === 'login'
                    ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('signup')}
                className={`text-xs font-semibold px-3 sm:px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  currentPage === 'signup'
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20'
                    : 'text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Up</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
