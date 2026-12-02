import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import NotificationBell from './NotificationBell';

const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 21v-4h4v4"/>',
  chart: '<path d="M3 3v18h18"/><path d="M8 16v-4M13 16V8M18 16v-6"/>',
};

function NavIcon({ name }) {
  return (
    <svg
      className="h-[18px] w-[18px] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICONS[name] || '' }}
    />
  );
}

export default function DashboardLayout({
  sectionLabel,
  breadcrumb,
  navItems,
  roleLabel,
  rightHeader,
  children,
}) {
  const { user, logout } = useAuth();
  const { lastNotification } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isRecruiter = user?.role === 'recruiter';
  const defaultNav = isRecruiter
    ? [
        { label: 'Dashboard', to: '/recruiter/dashboard', icon: 'grid', active: pathname === '/recruiter/dashboard' },
        { label: 'My jobs', to: '/recruiter/jobs', icon: 'briefcase', active: pathname.startsWith('/recruiter/jobs') },
        { label: 'Candidates', to: '/recruiter/jobs', icon: 'users', active: false },
        { label: 'Interviews', to: '/interviews', icon: 'calendar', active: pathname === '/interviews' },
        { label: 'Talent pool', to: '/recruiter/jobs', icon: 'bookmark', active: false },
        { label: 'Settings', to: '/recruiter/company', icon: 'sliders', active: pathname === '/recruiter/company' },
      ]
    : [
        { label: 'Dashboard', to: '/candidate/dashboard', icon: 'grid', active: pathname === '/candidate/dashboard' },
        { label: 'Explore jobs', to: '/', icon: 'search', active: pathname === '/' },
        { label: 'My applications', to: '/candidate/dashboard', icon: 'file', active: false },
        { label: 'Saved jobs', to: '/candidate/dashboard', icon: 'bookmark', active: false },
        { label: 'My profile', to: '/candidate/profile', icon: 'user', active: pathname === '/candidate/profile' },
        { label: 'Settings', to: '/candidate/profile', icon: 'sliders', active: false },
      ];

  const items = navItems || defaultNav;
  const section = sectionLabel || (isRecruiter ? 'Recruiter' : 'Candidate');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-[#F1F3F0] text-[#14201B]">
      {/* Left Sidebar (232px) */}
      <aside className="hidden lg:flex w-[232px] shrink-0 flex-col gap-6 border-r border-[#D6DDD8] bg-white px-4 py-6">
        <Link to="/" className="font-display flex items-center gap-2.5 px-2 text-[20px] font-bold tracking-tight text-[#14201B]">
          <span className="h-[26px] w-[26px] rounded-[6px] bg-[#0F5B4A]" />
          HireSphere
        </Link>

        <p className="font-mono px-2.5 text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
          {section}
        </p>

        <nav className="-mt-3 flex flex-col gap-0.5">
          {items.map((item) => {
            const baseClass = `flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-2.5 text-left text-[14px] transition min-h-[40px] ${
              item.active
                ? 'bg-[#D9EAE3] font-semibold text-[#0F5B4A]'
                : 'font-medium text-[#56635D] hover:bg-[#F1F3F0] hover:text-[#14201B]'
            }`;
            const content = (
              <>
                {item.icon && <NavIcon name={item.icon} />}
                {item.label}
              </>
            );

            if (item.to) {
              return (
                <Link key={item.label} to={item.to} className={baseClass}>
                  {content}
                </Link>
              );
            }
            return (
              <button key={item.label} onClick={item.onClick} className={baseClass}>
                {content}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto flex items-center gap-2.5 border-t border-[#D6DDD8] pt-4">
          <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border border-[#D6DDD8] bg-[#E8ECE8] text-[12px] font-bold text-[#14201B]">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13.5px] font-semibold text-[#14201B]">{user?.name || 'User'}</p>
            <button onClick={handleLogout} className="text-[12px] text-[#56635D] hover:text-[#0F5B4A] hover:underline">
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D6DDD8] bg-white px-6 py-3.5 lg:px-10">
          <div className="flex items-center gap-2.5 text-[14px]">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              title="Go back"
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#D6DDD8] bg-white text-[#56635D] transition hover:bg-[#F1F3F0] hover:text-[#14201B]"
            >
              ←
            </button>
            <Link to="/" className="font-display lg:hidden font-bold text-[#14201B] mr-1">
              HireSphere
            </Link>
            <span className="text-[#56635D]">
              {user?.role === 'candidate' ? 'Your workspace /' : 'Workspace /'}
            </span>
            <span className="font-semibold text-[#14201B]">{breadcrumb}</span>
          </div>

          <div className="flex lg:hidden flex-wrap gap-1.5">
            {items.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`rounded-[6px] px-2.5 py-1 text-xs ${
                    item.active ? 'bg-[#D9EAE3] font-semibold text-[#0F5B4A]' : 'text-[#56635D]'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className={`rounded-[6px] px-2.5 py-1 text-xs ${
                    item.active ? 'bg-[#D9EAE3] font-semibold text-[#0F5B4A]' : 'text-[#56635D]'
                  }`}
                >
                  {item.label}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-3">
            {rightHeader}
            <NotificationBell newNotification={lastNotification} />
          </div>
        </header>

        <main className="flex-1 px-6 py-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
