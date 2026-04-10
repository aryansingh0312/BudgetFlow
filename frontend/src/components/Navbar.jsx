import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <header className="sticky top-0 z-40 h-16 shrink-0
      bg-gray-950/80 backdrop-blur-xl
      border-b border-white/6">
      <div className="h-full max-w-full px-4 sm:px-6 flex items-center justify-between gap-4">

        {/* Left: page breadcrumb spacer (sidebar handles navigation) */}
        <div className="hidden lg:block w-px" />

        {/* Center: search hint (cosmetic) */}
        <div className="flex-1 flex justify-center">
          <div className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-xl bg-white/4 border border-white/6 text-sm text-gray-600 cursor-default select-none max-w-xs w-full">
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
            </svg>
            <span>Search transactions…</span>
            <span className="ml-auto text-[10px] bg-white/5 px-1.5 py-0.5 rounded border border-white/5">⌘K</span>
          </div>
        </div>

        {/* Right: user info + logout */}
        <div className="flex items-center gap-3">
          {/* Date pill */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-600 bg-white/3 border border-white/6 rounded-lg px-3 py-1.5">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </div>

          {/* Divider */}
          <div className="h-6 w-px bg-white/6" />

          {/* User chip */}
          <div className="flex items-center gap-2.5">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-white leading-tight">{user?.name}</p>
              <p className="text-[11px] text-gray-600 leading-tight">{user?.email}</p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-indigo-500/20">
              {initials}
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="p-2 rounded-lg text-gray-600 hover:text-white hover:bg-white/6 transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
