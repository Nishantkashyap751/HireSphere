import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';

const todayLabel = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

const tabTitles = {
  overview: 'Platform overview',
  users: 'Users and roles',
  companies: 'Company verification',
  jobs: 'Job moderation',
  reports: 'Reports and logs',
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({ totalUsers: 0, totalCompanies: 0, totalJobs: 0, totalApplications: 0 });
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);

  const loadAll = () => {
    api.get('/admin/stats').then((res) => setStats(res.data)).catch(() => {});
    api.get('/admin/users').then((res) => setUsers(res.data)).catch(() => {});
    api.get('/admin/companies').then((res) => setCompanies(res.data)).catch(() => {});
    api.get('/admin/jobs').then((res) => setJobs(res.data)).catch(() => {});
    api.get('/reports').then((res) => setReports(res.data)).catch(() => {});
    api.get('/admin/logs').then((res) => setLogs(res.data)).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleUserStatus = async (id, status) => {
    await api.patch(`/admin/users/${id}/status`, { status });
    loadAll();
  };

  const handleCompanyVerify = async (id, verificationStatus) => {
    await api.patch(`/admin/companies/${id}/verify`, { verificationStatus });
    loadAll();
  };

  const handleJobModerate = async (id, status) => {
    await api.patch(`/admin/jobs/${id}/moderate`, { status });
    loadAll();
  };

  const handleResolveReport = async (id) => {
    await api.patch(`/reports/${id}/resolve`);
    loadAll();
  };

  const handleExportReport = () => {
    const csv = [
      'Metric,Value',
      `Total Users,${stats.totalUsers}`,
      `Total Companies,${stats.totalCompanies}`,
      `Total Jobs,${stats.totalJobs}`,
      `Total Applications,${stats.totalApplications}`,
      `Open Reports,${reports.filter((r) => r.status === 'open').length}`,
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hiresphere-platform-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems = [
    { label: 'Overview', icon: 'grid', onClick: () => setTab('overview'), active: tab === 'overview' },
    { label: 'Users and roles', icon: 'users', onClick: () => setTab('users'), active: tab === 'users' },
    { label: 'Companies', icon: 'building', onClick: () => setTab('companies'), active: tab === 'companies' },
    { label: 'All jobs', icon: 'briefcase', onClick: () => setTab('jobs'), active: tab === 'jobs' },
    { label: 'Reports', icon: 'chart', onClick: () => setTab('reports'), active: tab === 'reports' },
    { label: 'Settings', icon: 'sliders', onClick: () => setTab('reports'), active: false },
  ];

  const q = search.toLowerCase();
  const filteredUsers = users.filter(
    (u) => !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
  );
  const statusOrder = { pending: 0, approved: 1, rejected: 2 };
  const filteredCompanies = companies
    .filter((c) => !q || c.name?.toLowerCase().includes(q))
    .sort((a, b) => (statusOrder[a.verificationStatus] ?? 3) - (statusOrder[b.verificationStatus] ?? 3));
  const filteredJobs = jobs.filter((j) => !q || j.title?.toLowerCase().includes(q));

  const verifiedCompanies = companies.filter((c) => c.verificationStatus === 'approved').length;
  const verificationRate =
    companies.length > 0 ? Math.round((verifiedCompanies / companies.length) * 100) : 100;
  const openReports = reports.filter((r) => r.status === 'open');
  const pendingCompanies = companies.filter((c) => c.verificationStatus === 'pending');

  const reviewItems = [
    ...pendingCompanies.map((c) => ({
      key: `co-${c._id}`,
      name: c.name,
      type: 'Company verification',
      when: c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—',
      status: 'Waiting',
      tab: 'companies',
    })),
    ...openReports.map((r) => ({
      key: `rep-${r._id}`,
      name: `${r.targetType}: ${r.reason}`,
      type: 'Reported content',
      when: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—',
      status: 'Flagged',
      tab: 'reports',
    })),
  ];

  const firstName = (user?.name || 'Admin').split(' ')[0];

  const statCards = [
    { label: 'Total users', value: stats.totalUsers, sub: 'Active platform accounts' },
    { label: 'Active jobs', value: stats.totalJobs, sub: 'Across all companies' },
    { label: 'Applications', value: stats.totalApplications, sub: 'Total submitted' },
    { label: 'Companies', value: stats.totalCompanies, sub: `${verifiedCompanies} verified` },
  ];

  const bars = [
    { label: 'Users', val: stats.totalUsers },
    { label: 'Companies', val: stats.totalCompanies },
    { label: 'Jobs', val: stats.totalJobs },
    { label: 'Apps', val: stats.totalApplications },
  ];
  const maxVal = Math.max(1, ...bars.map((b) => b.val));

  return (
    <DashboardLayout
      sectionLabel="WORKSPACE / ADMIN"
      breadcrumb={tabTitles[tab] || 'Overview'}
      navItems={navItems}
      roleLabel="ADMINISTRATOR"
      rightHeader={
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search people, jobs, companies…"
          className="hidden md:block h-10 w-[260px] rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] px-3.5 text-[13px] text-[#14201B] placeholder:text-[#8FA096]"
        />
      }
    >
      {/* Page Head */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
            {todayLabel}
          </div>
          <h1 className="font-display mt-2 text-[34px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201B]">
            {tab === 'overview' ? 'Platform overview' : tabTitles[tab]}
          </h1>
          <p className="mt-2 text-[15px] text-[#56635D]">
            Welcome back, {firstName}. Here&apos;s what&apos;s happening across HireSphere.
          </p>
        </div>
        <button
          onClick={handleExportReport}
          className="inline-flex h-11 items-center rounded-[8px] border border-[#D6DDD8] bg-white px-[18px] text-[14px] font-semibold text-[#14201B] transition hover:bg-[#F1F3F0]"
        >
          Export report
        </button>
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((s) => (
              <div
                key={s.label}
                className="flex flex-col gap-2.5 rounded-[8px] border border-[#D6DDD8] bg-white px-5 py-[18px]"
              >
                <span className="text-[13px] font-medium text-[#56635D]">{s.label}</span>
                <span className="font-display text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#14201B]">
                  {s.value.toLocaleString()}
                </span>
                <span className="text-[12.5px] text-[#0F5B4A] font-semibold">{s.sub}</span>
              </div>
            ))}
          </section>

          <section className="flex flex-wrap items-start gap-4">
            <div className="min-w-0 flex-[2_1_560px] rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
              <div className="mb-4 flex items-baseline justify-between">
                <div>
                  <h2 className="font-display text-[19px] font-semibold text-[#14201B]">
                    Platform activity
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-[#56635D]">Live counts across entities</p>
                </div>
                <span className="inline-flex h-6 items-center rounded-[12px] bg-[#E8ECE8] px-2.5 text-[12px] font-semibold text-[#14201B]">
                  Current snapshot
                </span>
              </div>

              <div className="flex h-44 items-end gap-6 border-b border-[#D6DDD8] px-4 pb-2">
                {bars.map((bar, idx) => {
                  const heightPct = Math.max(14, Math.round((bar.val / maxVal) * 100));
                  return (
                    <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <span className="font-mono text-[11px] font-medium text-[#0F5B4A]">
                        {bar.val.toLocaleString()}
                      </span>
                      <div
                        className={`w-10 rounded-t-[6px] ${idx === bars.length - 1 ? 'bg-[#7FB3A2]' : 'bg-[#0F5B4A]'}`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 grid grid-cols-4 px-4 text-center font-mono text-[11px] text-[#56635D]">
                {bars.map((b) => (
                  <span key={b.label}>{b.label}</span>
                ))}
              </div>
            </div>

            <div className="flex min-w-0 flex-[1_1_300px] flex-col justify-between gap-4 rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
              <div>
                <h2 className="font-display text-[19px] font-semibold text-[#14201B]">
                  Platform health
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#56635D]">Trust and safety at a glance</p>

                <div className="mt-6 flex items-baseline justify-between">
                  <span className="text-[13px] text-[#56635D]">Company verification rate</span>
                  <span className="font-display text-[28px] font-semibold text-[#0F5B4A]">
                    {verificationRate}%
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-[4px] bg-[#E8ECE8]">
                  <div
                    className="h-full rounded-[4px] bg-[#0F5B4A]"
                    style={{ width: `${verificationRate}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2.5 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#56635D]">Open reports</span>
                  <b className="font-mono text-[#14201B]">{openReports.length}</b>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#56635D]">Pending companies</span>
                  <b className="font-mono text-[#14201B]">{pendingCompanies.length}</b>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#56635D]">Suspended users</span>
                  <b className="font-mono text-[#14201B]">
                    {users.filter((u) => u.status === 'suspended').length}
                  </b>
                </div>
              </div>

              <button
                onClick={() => setTab('reports')}
                className="text-[13.5px] font-semibold text-[#0F5B4A] hover:underline"
              >
                View full report
              </button>
            </div>
          </section>

          <section className="rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
            <div className="mb-4 flex items-baseline justify-between">
              <div>
                <h2 className="font-display text-[19px] font-semibold text-[#14201B]">
                  Needs your review
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#56635D]">
                  {reviewItems.length} item{reviewItems.length === 1 ? '' : 's'} waiting
                </p>
              </div>
              <button
                onClick={() => setTab('companies')}
                className="text-[13.5px] font-semibold text-[#0F5B4A] hover:underline"
              >
                See all
              </button>
            </div>
            {reviewItems.length === 0 ? (
              <p className="py-4 text-sm text-[#56635D]">Nothing needs review right now.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#D6DDD8] font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
                      <th className="pb-2.5 pr-3 font-medium">Item</th>
                      <th className="pb-2.5 pr-3 font-medium">Type</th>
                      <th className="pb-2.5 pr-3 font-medium">Submitted</th>
                      <th className="pb-2.5 pr-3 font-medium">Status</th>
                      <th className="pb-2.5 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D6DDD8] text-sm">
                    {reviewItems.slice(0, 6).map((item) => (
                      <tr key={item.key}>
                        <td className="py-3.5 pr-3 font-semibold text-[#14201B]">{item.name}</td>
                        <td className="py-3.5 pr-3 text-[#56635D]">{item.type}</td>
                        <td className="py-3.5 pr-3 text-[#56635D]">{item.when}</td>
                        <td className="py-3.5 pr-3">
                          <span
                            className={`inline-flex h-6 items-center rounded-[12px] px-2.5 text-[12px] font-semibold ${
                              item.status === 'Flagged'
                                ? 'bg-[#F7DCD7] text-[#9B2C1F]'
                                : 'bg-[#FAE9CF] text-[#8A4300]'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => setTab(item.tab)}
                            className="inline-flex h-9 items-center rounded-[8px] border border-[#D6DDD8] bg-white px-3 text-[13px] font-semibold text-[#14201B] transition hover:bg-[#F1F3F0]"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
          <h2 className="font-display text-[19px] font-semibold text-[#14201B]">Users &amp; Roles</h2>
          <div className="mt-4 divide-y divide-[#D6DDD8] text-sm">
            {filteredUsers.map((u) => (
              <div key={u._id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div>
                  <p className="font-semibold text-[#14201B]">
                    {u.name} <span className="text-xs font-normal text-[#56635D]">({u.email})</span>
                  </p>
                  <p className="text-xs capitalize text-[#56635D]">
                    {u.role} · <span className="text-[#0F5B4A]">{u.status}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-medium">
                  <span
                    className={`inline-flex h-6 items-center rounded-[12px] px-2.5 text-[12px] font-semibold capitalize ${
                      u.status === 'active'
                        ? 'bg-[#D9EAE3] text-[#0F5B4A]'
                        : 'bg-[#F7DCD7] text-[#9B2C1F]'
                    }`}
                  >
                    {u.status}
                  </span>
                  {u._id !== (user?._id || user?.id) && (
                    u.status === 'active' ? (
                      <button
                        onClick={() => handleUserStatus(u._id, 'suspended')}
                        className="rounded-[8px] border border-[#D6DDD8] bg-white px-3 py-1.5 text-[#9B2C1F] hover:bg-[#F7DCD7]"
                      >
                        Suspend
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUserStatus(u._id, 'active')}
                        className="rounded-[8px] bg-[#0F5B4A] px-3 py-1.5 text-white hover:bg-[#0B4A3C]"
                      >
                        Activate
                      </button>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Companies Tab */}
      {tab === 'companies' && (
        <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
          <h2 className="font-display text-[19px] font-semibold text-[#14201B]">Company Verification</h2>
          <div className="mt-4 divide-y divide-[#D6DDD8] text-sm">
            {filteredCompanies.map((c) => (
              <div key={c._id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div>
                  <p className="font-semibold text-[#14201B]">{c.name}</p>
                  <p className="text-xs text-[#56635D]">
                    {c.location || 'Remote'} ·{' '}
                    <span
                      className={`capitalize ${
                        c.verificationStatus === 'approved'
                          ? 'text-[#0F5B4A]'
                          : c.verificationStatus === 'rejected'
                          ? 'text-[#9B2C1F]'
                          : 'text-[#8A4300]'
                      }`}
                    >
                      {c.verificationStatus}
                    </span>
                  </p>
                </div>
                {c.verificationStatus === 'pending' ? (
                  <div className="flex gap-2 text-xs font-medium">
                    <button
                      onClick={() => handleCompanyVerify(c._id, 'approved')}
                      className="rounded-[8px] bg-[#0F5B4A] px-3 py-1.5 text-white hover:bg-[#0B4A3C]"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleCompanyVerify(c._id, 'rejected')}
                      className="rounded-[8px] border border-[#D6DDD8] bg-white px-3 py-1.5 text-[#9B2C1F] hover:bg-[#F7DCD7]"
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <span
                    className={`inline-flex h-6 items-center rounded-[12px] px-2.5 text-[12px] font-semibold capitalize ${
                      c.verificationStatus === 'approved'
                        ? 'bg-[#D9EAE3] text-[#0F5B4A]'
                        : 'bg-[#F7DCD7] text-[#9B2C1F]'
                    }`}
                  >
                    {c.verificationStatus}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Jobs Tab */}
      {tab === 'jobs' && (
        <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
          <h2 className="font-display text-[19px] font-semibold text-[#14201B]">Job Moderation</h2>
          <div className="mt-4 divide-y divide-[#D6DDD8] text-sm">
            {filteredJobs.map((j) => (
              <div key={j._id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div>
                  <p className="font-semibold text-[#14201B]">{j.title}</p>
                  <p className="text-xs text-[#56635D]">
                    {j.location} · <span className="capitalize text-[#0F5B4A]">{j.status}</span>
                  </p>
                </div>
                {j.status !== 'removed' && (
                  <button
                    onClick={() => handleJobModerate(j._id, 'removed')}
                    className="rounded-[8px] border border-[#D6DDD8] bg-white px-3 py-1.5 text-xs font-semibold text-[#9B2C1F] hover:bg-[#F7DCD7]"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reports & Logs Tab */}
      {tab === 'reports' && (
        <div className="flex flex-col gap-4">
          <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
            <h2 className="font-display text-[19px] font-semibold text-[#14201B]">
              Reported Jobs &amp; Users
            </h2>
            <div className="mt-4 divide-y divide-[#D6DDD8] text-sm">
              {reports.length === 0 ? (
                <p className="text-[#56635D]">No reports submitted.</p>
              ) : (
                reports.map((r) => (
                  <div key={r._id} className="flex items-center justify-between gap-3 py-3.5">
                    <span className="text-[#56635D]">
                      <strong className="text-[#14201B]">[{r.targetType}]</strong> {r.reason} · by{' '}
                      {r.reporterId?.name} ({r.status})
                    </span>
                    {r.status === 'open' && (
                      <button
                        onClick={() => handleResolveReport(r._id)}
                        className="rounded-[8px] bg-[#0F5B4A] px-3 py-1 text-xs font-semibold text-white hover:bg-[#0B4A3C]"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
            <h2 className="font-display text-[19px] font-semibold text-[#14201B]">Activity Logs</h2>
            <div className="mt-4 divide-y divide-[#D6DDD8] text-xs">
              {logs.length === 0 ? (
                <p className="text-[#56635D]">No activity logged yet.</p>
              ) : (
                logs.map((log) => (
                  <div key={log._id} className="flex items-center justify-between py-2.5">
                    <span className="text-[#14201B]">
                      {log.actorId?.name || 'Admin'} — {log.action} ({log.targetType})
                    </span>
                    <span className="font-mono text-[#56635D]">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
