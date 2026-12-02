import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [company, setCompany] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [analytics, setAnalytics] = useState({ byStatus: [], totalApplications: 0, selectionRate: 0 });

  useEffect(() => {
    api.get('/jobs/my').then((res) => setJobs(res.data)).catch(() => {});
    api.get('/companies/my').then((res) => setCompany(res.data)).catch(() => {});
    api.get('/interviews/my').then((res) => setInterviews(res.data)).catch(() => {});
    api.get('/jobs/analytics').then((res) => setAnalytics(res.data)).catch(() => {});
  }, []);

  const openJobs = jobs.filter((j) => j.status === 'open').length;
  const stages = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected'];
  const getStageCount = (stageName) => {
    const found = analytics.byStatus.find((s) => s._id === stageName);
    return found ? found.count : 0;
  };
  const maxStage = Math.max(1, analytics.totalApplications);

  const firstName = (user?.name || 'there').split(' ')[0];
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <DashboardLayout
      breadcrumb="Recruiting"
      rightHeader={
        company?.name ? (
          <span className="inline-flex h-6 items-center rounded-[12px] bg-[#E8ECE8] px-2.5 text-[12px] font-semibold text-[#14201B]">
            {company.name}
          </span>
        ) : null
      }
    >
      {/* Page Head */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
            {todayLabel}
          </div>
          <h1 className="font-display mt-2 text-[34px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201B]">
            Good morning, {firstName}
          </h1>
          <p className="mt-2 text-[15px] text-[#56635D]">
            {interviews.length} interviews scheduled and {analytics.totalApplications} total applications.
          </p>
        </div>
        <Link
          to="/recruiter/jobs"
          className="inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#0F5B4A] px-[18px] text-[14px] font-semibold text-white transition hover:bg-[#0B4A3C]"
        >
          <span>+</span> Post a job
        </Link>
      </div>

      {!company && (
        <div className="mt-5 rounded-[8px] border border-[#D6DDD8] bg-[#FAE9CF] p-4 text-sm text-[#8A4300]">
          Please{' '}
          <Link to="/recruiter/company" className="font-semibold underline">
            register your company
          </Link>{' '}
          before posting jobs.
        </div>
      )}

      {/* 4 Stat Cards */}
      <section className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col gap-2.5 rounded-[8px] border border-[#D6DDD8] bg-white px-5 py-[18px]">
          <span className="text-[13px] font-medium text-[#56635D]">Active jobs</span>
          <span className="font-display text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#14201B]">
            {openJobs}
          </span>
          <span className="text-[12.5px] text-[#56635D]">{jobs.length} total posted</span>
        </div>

        <div className="flex flex-col gap-2.5 rounded-[8px] border border-[#D6DDD8] bg-white px-5 py-[18px]">
          <span className="text-[13px] font-medium text-[#56635D]">Total applications</span>
          <span className="font-display text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#14201B]">
            {analytics.totalApplications}
          </span>
          <span className="text-[12.5px] font-semibold text-[#0F5B4A]">Across active roles</span>
        </div>

        <div className="flex flex-col gap-2.5 rounded-[8px] border border-[#D6DDD8] bg-white px-5 py-[18px]">
          <span className="text-[13px] font-medium text-[#56635D]">Interviews</span>
          <span className="font-display text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#14201B]">
            {interviews.length}
          </span>
          <span className="text-[12.5px] text-[#56635D]">Scheduled sessions</span>
        </div>

        <div className="flex flex-col gap-2.5 rounded-[8px] border border-[#D6DDD8] bg-white px-5 py-[18px]">
          <span className="text-[13px] font-medium text-[#56635D]">Selection rate</span>
          <span className="font-display text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#14201B]">
            {analytics.selectionRate}%
          </span>
          <span className="text-[12.5px] text-[#56635D]">Offer conversion</span>
        </div>
      </section>

      {/* Hiring Pipeline */}
      <section className="mt-7 rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-[19px] font-semibold text-[#14201B]">Hiring pipeline</h2>
          <Link to="/recruiter/jobs" className="text-[13.5px] font-semibold text-[#0F5B4A] hover:underline">
            All active jobs
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {stages.map((stage) => {
            const count = stage === 'Applied' ? analytics.totalApplications : getStageCount(stage);
            const pct = Math.min(100, Math.round((count / maxStage) * 100));
            return (
              <div key={stage} className="flex flex-col gap-2">
                <span className="text-[14px] text-[#56635D]">{stage}</span>
                <span className="font-display text-[32px] font-semibold leading-none text-[#14201B]">
                  {count}
                </span>
                <div className="h-2 w-full overflow-hidden rounded-[4px] bg-[#E8ECE8]">
                  <div
                    className="h-full rounded-[4px] bg-[#0F5B4A]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-[12.5px] text-[#56635D]">{pct}% of applied</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Split Grid: Open positions + Today's interviews */}
      <section className="mt-7 flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-[2_1_560px] rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-display text-[19px] font-semibold text-[#14201B]">Open positions</h2>
            <Link to="/recruiter/jobs" className="text-[13.5px] font-semibold text-[#0F5B4A] hover:underline">
              Manage jobs
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#D6DDD8] font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
                  <th className="pb-2.5 pr-3 font-medium">Role</th>
                  <th className="pb-2.5 pr-3 font-medium">Applicants</th>
                  <th className="pb-2.5 pr-3 font-medium">Status</th>
                  <th className="pb-2.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6DDD8] text-sm">
                {jobs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-sm text-[#56635D]">
                      No jobs posted yet. Click &quot;+ Post a job&quot; to create one.
                    </td>
                  </tr>
                ) : (
                  jobs.map((job) => (
                    <tr key={job._id}>
                      <td className="py-3.5 pr-3">
                        <b className="text-[#14201B]">{job.title}</b>
                        <div className="text-[12.5px] text-[#56635D]">
                          {job.location}, {job.jobType}
                        </div>
                      </td>
                      <td className="font-mono py-3.5 pr-3 text-[#14201B]">
                        {job.applicantCount || 0}
                      </td>
                      <td className="py-3.5 pr-3">
                        <span
                          className={`inline-flex h-6 items-center rounded-[12px] px-2.5 text-[12px] font-semibold capitalize ${
                            job.status === 'open'
                              ? 'bg-[#D9EAE3] text-[#0F5B4A]'
                              : 'bg-[#FAE9CF] text-[#8A4300]'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          to={`/recruiter/jobs/${job._id}/applicants`}
                          className="text-[13px] font-semibold text-[#0F5B4A] hover:underline"
                        >
                          Applicants →
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Today's Interviews */}
        <div className="flex min-w-0 flex-[1_1_340px] flex-col justify-between rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
          <div>
            <h2 className="font-display text-[19px] font-semibold text-[#14201B]">
              Scheduled interviews
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#56635D]">{todayLabel}</p>

            <div className="mt-4 divide-y divide-[#D6DDD8]">
              {interviews.length === 0 ? (
                <p className="py-4 text-sm text-[#56635D]">No interviews scheduled yet.</p>
              ) : (
                interviews.slice(0, 4).map((iv) => (
                  <div key={iv._id} className="flex gap-4 py-3.5">
                    <div className="font-mono w-16 shrink-0">
                      <b className="text-[15px] text-[#14201B]">
                        {iv.time || new Date(iv.date).toLocaleDateString()}
                      </b>
                      <div className="text-[11px] text-[#56635D]">
                        {new Date(iv.date).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <b className="block truncate text-[#14201B]">
                        {iv.applicationId?.candidateId?.name || 'Candidate'}
                      </b>
                      <div className="truncate text-[12.5px] text-[#56635D]">
                        {iv.applicationId?.jobId?.title}
                      </div>
                      <div className="text-[12px] text-[#56635D]">
                        {iv.interviewType || 'Online'} · Round {iv.round}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <Link
            to="/interviews"
            className="mt-4 flex h-11 items-center justify-center rounded-[8px] border border-[#D6DDD8] bg-white text-[14px] font-semibold text-[#14201B] transition hover:bg-[#F1F3F0]"
          >
            View interview calendar
          </Link>
        </div>
      </section>
    </DashboardLayout>
  );
}
