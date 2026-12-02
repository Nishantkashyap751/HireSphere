import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import { downloadOfferLetter } from '../utils/download';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);

  useEffect(() => {
    api.get('/candidates/me').then((res) => setProfile(res.data)).catch(() => {});
    api.get('/applications/my').then((res) => setApplications(res.data)).catch(() => {});
    api.get('/jobs/saved').then((res) => setSavedJobs(res.data)).catch(() => {});
    api.get('/interviews/my').then((res) => setInterviews(res.data)).catch(() => {});
    api.get('/jobs', { params: { limit: 4 } }).then((res) => setRecommendedJobs(res.data.jobs || [])).catch(() => {});
  }, []);

  const upcomingInterview = interviews.find((i) => i.status === 'Scheduled') || interviews[0];
  const completion = profile?.completionPercentage || 0;
  const candidateSkills = (profile?.skills || []).map((s) => s.toLowerCase());
  const appliedJobIds = new Set(applications.map((a) => a.jobId?._id).filter(Boolean));
  const availableRecommendations = recommendedJobs.filter((j) => !appliedJobIds.has(j._id));

  const getMatchPercent = (job) => {
    const req = job.requiredSkills || [];
    if (req.length === 0) return null;
    const matched = req.filter((s) => candidateSkills.includes(s.toLowerCase()));
    return Math.round((matched.length / req.length) * 100);
  };

  const firstName = (user?.name || 'there').split(' ')[0];
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const statusPillClass = (status) => {
    if (status === 'Selected' || status === 'Shortlisted' || status === 'Interview Scheduled') {
      return 'bg-[#D9EAE3] text-[#0F5B4A]';
    }
    if (status === 'Under Review') return 'bg-[#FAE9CF] text-[#8A4300]';
    if (status === 'Rejected') return 'bg-[#F7DCD7] text-[#9B2C1F]';
    return 'bg-[#E8ECE8] text-[#14201B]';
  };

  return (
    <DashboardLayout
      breadcrumb="Dashboard"
      rightHeader={
        <span className="inline-flex h-6 items-center rounded-[12px] bg-[#D9EAE3] px-2.5 text-[12px] font-semibold text-[#0F5B4A]">
          Open to work
        </span>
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
            {upcomingInterview
              ? `Next interview: ${upcomingInterview.applicationId?.jobId?.title || 'Role'} at ${upcomingInterview.time}.`
              : 'Track your applications and discover roles matched to your skills.'}
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-[8px] bg-[#0F5B4A] px-[18px] text-[14px] font-semibold text-white transition hover:bg-[#0B4A3C]"
        >
          Explore jobs
        </Link>
      </div>

      {/* 3 Stat Cards */}
      <section className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-2.5 rounded-[8px] border border-[#D6DDD8] bg-white px-5 py-[18px]">
          <span className="text-[13px] font-medium text-[#56635D]">Applications</span>
          <span className="font-display text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#14201B]">
            {applications.length}
          </span>
          <span className="text-[12.5px] text-[#56635D]">
            {applications.filter((a) => a.status !== 'Rejected').length} in progress
          </span>
        </div>

        <div className="flex flex-col gap-2.5 rounded-[8px] border border-[#D6DDD8] bg-white px-5 py-[18px]">
          <span className="text-[13px] font-medium text-[#56635D]">Interviews</span>
          <span className="font-display text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#14201B]">
            {interviews.length}
          </span>
          <span className="text-[12.5px] text-[#56635D]">
            {upcomingInterview
              ? `Next: ${new Date(upcomingInterview.date).toLocaleDateString()}`
              : 'None scheduled'}
          </span>
        </div>

        <div className="flex flex-col gap-2.5 rounded-[8px] border border-[#D6DDD8] bg-white px-5 py-[18px]">
          <span className="text-[13px] font-medium text-[#56635D]">Saved jobs</span>
          <span className="font-display text-[38px] font-semibold leading-none tracking-[-0.02em] text-[#14201B]">
            {savedJobs.length}
          </span>
          <span className="text-[12.5px] font-semibold text-[#0F5B4A]">Bookmarked roles</span>
        </div>
      </section>

      {/* Split Layout */}
      <section className="mt-7 flex flex-wrap items-start gap-4">
        {/* Left Main */}
        <div className="flex min-w-0 flex-[2_1_560px] flex-col gap-4">
          {/* Applied Jobs */}
          <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-[19px] font-semibold text-[#14201B]">
                Applied jobs
              </h2>
              <Link to="/" className="text-[13.5px] font-semibold text-[#0F5B4A] hover:underline">
                Browse more
              </Link>
            </div>

            {applications.length === 0 ? (
              <p className="py-4 text-sm text-[#56635D]">
                No applications yet. Explore jobs to apply.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#D6DDD8] font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
                      <th className="pb-2.5 pr-3 font-medium">Role &amp; Progress</th>
                      <th className="pb-2.5 pr-3 font-medium">Status</th>
                      <th className="pb-2.5 text-right font-medium">Applied</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D6DDD8]">
                    {applications.map((app) => {
                      const history = app.statusHistory?.length
                        ? app.statusHistory.map((h) => h.status)
                        : [app.status];
                      return (
                        <tr key={app._id}>
                          <td className="py-3.5 pr-3">
                            <Link
                              to={`/jobs/${app.jobId?._id}`}
                              className="font-semibold text-[#14201B] hover:text-[#0F5B4A]"
                            >
                              {app.jobId?.title}
                            </Link>
                            <div className="text-[12.5px] text-[#56635D]">
                              {app.jobId?.companyId?.name || 'Company'}, {app.jobId?.location}
                            </div>
                            <div className="mt-1 font-mono text-[11px] text-[#0F5B4A]">
                              {history.join(' → ')}
                            </div>
                          </td>
                          <td className="py-3.5 pr-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex h-6 items-center rounded-[12px] px-2.5 text-[12px] font-semibold ${statusPillClass(
                                  app.status
                                )}`}
                              >
                                {app.status}
                              </span>
                              {app.status === 'Selected' && (
                                <button
                                  onClick={() =>
                                    downloadOfferLetter(
                                      app.jobId?.title,
                                      app.jobId?.companyId?.name,
                                      user?.name
                                    )
                                  }
                                  className="h-7 rounded-[8px] bg-[#0F5B4A] px-2.5 text-[11.5px] font-semibold text-white hover:bg-[#0B4A3C]"
                                >
                                  Offer Letter
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 text-right font-mono text-[12.5px] text-[#56635D]">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Picked for you */}
          <div className="mt-2 flex items-baseline justify-between gap-3">
            <h2 className="font-display text-[19px] font-semibold text-[#14201B]">Picked for you</h2>
            <Link to="/" className="text-[13.5px] font-semibold text-[#0F5B4A] hover:underline">
              View all matches
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {availableRecommendations.length === 0 ? (
              <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-5 text-sm text-[#56635D]">
                No new recommendations right now.
              </div>
            ) : (
              availableRecommendations.slice(0, 2).map((job) => {
                const match = getMatchPercent(job);
                return (
                  <div
                    key={job._id}
                    className="flex flex-col gap-1.5 rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]"
                  >
                    <span className="text-[12.5px] text-[#56635D]">
                      {job.companyId?.name || 'Company'}, {job.location}
                    </span>
                    <h3 className="font-display text-[16px] font-semibold text-[#14201B]">
                      {job.title}
                    </h3>
                    {(job.salaryMin || job.salaryMax) && (
                      <span className="text-[14px] text-[#56635D]">
                        ${Math.round((job.salaryMin || 0) / 1000)}k to $
                        {Math.round((job.salaryMax || 0) / 1000)}k a year
                      </span>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      {match !== null ? (
                        <span className="inline-flex h-6 items-center rounded-[12px] bg-[#D9EAE3] px-2.5 text-[12px] font-semibold text-[#0F5B4A]">
                          {match}% match
                        </span>
                      ) : (
                        <span className="inline-flex h-6 items-center rounded-[12px] bg-[#E8ECE8] px-2.5 text-[12px] font-semibold text-[#14201B]">
                          {job.jobType}
                        </span>
                      )}
                      <Link
                        to={`/jobs/${job._id}`}
                        className="text-[13.5px] font-semibold text-[#0F5B4A] hover:underline"
                      >
                        View job
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Saved Jobs */}
          {savedJobs.length > 0 && (
            <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
              <h2 className="font-display text-[19px] font-semibold text-[#14201B]">Saved jobs</h2>
              <div className="mt-3 divide-y divide-[#D6DDD8]">
                {savedJobs.map((s) => (
                  <div key={s._id} className="flex items-center justify-between py-3 text-sm">
                    <Link
                      to={`/jobs/${s.jobId?._id}`}
                      className="font-semibold text-[#14201B] hover:text-[#0F5B4A]"
                    >
                      {s.jobId?.title}
                    </Link>
                    <span className="text-[12.5px] text-[#56635D]">{s.jobId?.location}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar Cards */}
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[19px] font-semibold text-[#14201B]">
                Profile strength
              </h2>
              <b className="font-mono text-[#14201B]">{completion}%</b>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-[4px] bg-[#E8ECE8]">
              <div
                className="h-full rounded-[4px] bg-[#0F5B4A] transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="text-[14px] text-[#56635D]">
              {completion < 100
                ? 'Complete your skills, experience, and resume so recruiters find you faster.'
                : 'Your profile is complete and ready for recruiters.'}
            </p>
            <Link
              to="/candidate/profile"
              className="flex h-11 items-center justify-center rounded-[8px] border border-[#D6DDD8] bg-white text-[14px] font-semibold text-[#14201B] transition hover:bg-[#F1F3F0]"
            >
              {completion < 100 ? 'Complete profile' : 'Edit profile'}
            </Link>
          </div>

          <div className="flex flex-col gap-3 rounded-[8px] border border-[#D6DDD8] bg-white p-[22px]">
            <span className="inline-flex h-6 self-start items-center rounded-[12px] bg-[#FAE9CF] px-2.5 text-[12px] font-semibold text-[#8A4300]">
              {upcomingInterview
                ? `${new Date(upcomingInterview.date).toLocaleDateString()} · ${upcomingInterview.time}`
                : 'Interviews'}
            </span>
            <h2 className="font-display text-[19px] font-semibold text-[#14201B]">
              {upcomingInterview
                ? `Interview: ${upcomingInterview.applicationId?.jobId?.title || 'Upcoming'}`
                : 'Upcoming interviews'}
            </h2>
            <p className="text-[14px] text-[#56635D]">
              {upcomingInterview
                ? `${upcomingInterview.interviewType || 'Online'} · Round ${upcomingInterview.round}`
                : 'No interviews scheduled yet. Keep applying!'}
            </p>
            <Link
              to="/interviews"
              className="flex h-11 items-center justify-center rounded-[8px] bg-[#0F5B4A] text-[14px] font-semibold text-white transition hover:bg-[#0B4A3C]"
            >
              View interview details
            </Link>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
