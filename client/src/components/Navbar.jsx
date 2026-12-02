import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lastNotification } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const isDashboard =
    location.pathname.startsWith('/candidate') ||
    location.pathname.startsWith('/recruiter') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/interviews');

  if (isDashboard) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'recruiter'
      ? '/recruiter/dashboard'
      : '/candidate/dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-[#D6DDD8] bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 lg:px-12">
        <div className="flex items-center gap-8">
          <Link to="/" className="font-display flex items-center gap-2.5 text-[20px] font-bold tracking-tight text-[#14201B]">
            <span className="h-[26px] w-[26px] rounded-[6px] bg-[#0F5B4A]" />
            HireSphere
          </Link>

          <nav className="hidden md:flex items-center gap-1.5 text-[14px]">
            <Link
              to="/"
              className={`rounded-[6px] px-3.5 py-2 transition ${
                location.pathname === '/'
                  ? 'font-bold text-[#0F5B4A]'
                  : 'font-medium text-[#56635D] hover:bg-[#F1F3F0] hover:text-[#14201B]'
              }`}
            >
              Find jobs
            </Link>
            <Link
              to={user?.role === 'recruiter' ? '/recruiter/dashboard' : '/register'}
              className="rounded-[6px] px-3.5 py-2 font-medium text-[#56635D] transition hover:bg-[#F1F3F0] hover:text-[#14201B]"
            >
              For recruiters
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="flex h-10 items-center rounded-[8px] border border-[#D6DDD8] bg-white px-4 text-[14px] font-semibold text-[#14201B] transition hover:bg-[#F1F3F0]"
              >
                Dashboard
              </Link>
              <NotificationBell newNotification={lastNotification} />
              <button
                onClick={handleLogout}
                className="flex h-10 items-center rounded-[8px] border border-[#D6DDD8] bg-white px-4 text-[14px] font-semibold text-[#56635D] transition hover:bg-[#F1F3F0] hover:text-[#14201B]"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="flex h-10 items-center rounded-[8px] border border-[#D6DDD8] bg-white px-4 text-[14px] font-semibold text-[#14201B] transition hover:bg-[#F1F3F0]"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="flex h-10 items-center rounded-[8px] bg-[#0F5B4A] px-4 text-[14px] font-semibold text-white transition hover:bg-[#0B4A3C]"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
