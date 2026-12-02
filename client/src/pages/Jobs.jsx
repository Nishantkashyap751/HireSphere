import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [savedIds, setSavedIds] = useState([]);
  const [appliedIds, setAppliedIds] = useState([]);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');
  const [experience, setExperience] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchJobs = async (pageNum = page, overrides = {}) => {
    const params = {
      search: overrides.search !== undefined ? overrides.search : search,
      location: overrides.location !== undefined ? overrides.location : location,
      jobType: overrides.jobType !== undefined ? overrides.jobType : jobType,
      experience: overrides.experience !== undefined ? overrides.experience : experience,
      minSalary: overrides.minSalary !== undefined ? overrides.minSalary : minSalary,
      page: pageNum,
      limit: 8,
    };

    try {
      const res = await api.get('/jobs', { params });
      const list = res.data.jobs || [];
      setJobs(list);
      setPages(res.data.pages || 1);
      if (list.length > 0) {
        setSelectedJob((prev) => list.find((j) => j._id === prev?._id) || list[0]);
      } else {
        setSelectedJob(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobs(page);
  }, [page]);

  useEffect(() => {
    if (user?.role === 'candidate') {
      api
        .get('/jobs/saved')
        .then((res) => setSavedIds(res.data.map((item) => item.jobId?._id)))
        .catch(() => {});
      api
        .get('/applications/my')
        .then((res) => setAppliedIds(res.data.map((app) => app.jobId?._id).filter(Boolean)))
        .catch(() => {});
    } else {
      setAppliedIds([]);
    }
  }, [user]);

  const handleFilter = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs(1);
  };

  const handleTypeToggle = (val) => {
    const next = jobType === val ? '' : val;
    setJobType(next);
    setPage(1);
    fetchJobs(1, { jobType: next });
  };

  const handleExperienceToggle = (val) => {
    const next = experience === val ? '' : val;
    setExperience(next);
    setPage(1);
    fetchJobs(1, { experience: next });
  };

  const handleClear = () => {
    setSearch('');
    setLocation('');
    setJobType('');
    setExperience('');
    setMinSalary('');
    setPage(1);
    fetchJobs(1, { search: '', location: '', jobType: '', experience: '', minSalary: '' });
  };

  const handleSave = async (jobId) => {
    if (!user) return;
    try {
      const res = await api.post(`/jobs/${jobId}/save`);
      if (res.data.saved) {
        setSavedIds((prev) => [...prev, jobId]);
      } else {
        setSavedIds((prev) => prev.filter((id) => id !== jobId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const visibleJobs = jobs.filter((job) => !appliedIds.includes(job._id));
  const activeJob = visibleJobs.find((j) => j._id === selectedJob?._id) || visibleJobs[0] || null;

  return (
    <div className="min-h-[calc(100vh-69px)] bg-[#F1F3F0] text-[#14201B]">
      {/* Search Hero */}
      <section className="border-b border-[#D6DDD8] bg-white px-6 py-10 lg:px-12">
        <div className="mx-auto flex max-w-[1344px] flex-col gap-5">
          <div>
            <h1 className="font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201B]">
              Find your next role
            </h1>
            <p className="mt-2 text-[15px] text-[#56635D]">
              {visibleJobs.length} open roles from verified companies.
            </p>
          </div>

          <form onSubmit={handleFilter} className="flex flex-wrap gap-3">
            <div className="flex min-w-[260px] flex-[2_1_280px] flex-col gap-1.5">
              <label htmlFor="q" className="text-[13px] font-semibold text-[#14201B]">
                Job title, skill or company
              </label>
              <input
                id="q"
                type="text"
                placeholder="Product designer, React..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-11 rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-[14px] text-[#14201B]"
              />
            </div>

            <div className="flex min-w-[200px] flex-[1_1_200px] flex-col gap-1.5">
              <label htmlFor="loc" className="text-[13px] font-semibold text-[#14201B]">
                Location
              </label>
              <input
                id="loc"
                type="text"
                placeholder="Remote, San Francisco..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-11 rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-[14px] text-[#14201B]"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="h-11 rounded-[8px] bg-[#0F5B4A] px-[18px] text-[14px] font-semibold text-white transition hover:bg-[#0B4A3C]"
              >
                Search jobs
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Main 3-Column Body */}
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-start gap-6 px-6 py-8 lg:px-12">
        {/* Left Filters */}
        <aside className="flex w-full flex-col gap-5 rounded-[8px] border border-[#D6DDD8] bg-white p-[22px] lg:w-[240px] lg:shrink-0">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-[19px] font-semibold text-[#14201B]">Filters</h2>
            <button
              type="button"
              onClick={handleClear}
              className="text-[12.5px] font-semibold text-[#0F5B4A] hover:underline"
            >
              Clear all
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
              Employment type
            </span>
            {['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'].map((type) => {
              const active = jobType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleTypeToggle(type)}
                  className="flex items-center gap-2.5 text-left text-[14px] text-[#14201B]"
                >
                  <span
                    className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border text-[11px] font-bold ${
                      active
                        ? 'border-[#0F5B4A] bg-[#0F5B4A] text-white'
                        : 'border-[#8FA096] bg-white'
                    }`}
                  >
                    {active ? '✓' : ''}
                  </span>
                  <span>{type}</span>
                </button>
              );
            })}
          </div>

          <hr className="border-[#D6DDD8]" />

          <div className="flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
              Experience level
            </span>
            {['Entry', 'Mid', 'Senior'].map((lvl) => {
              const active = experience === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleExperienceToggle(lvl)}
                  className="flex items-center gap-2.5 text-left text-[14px] text-[#14201B]"
                >
                  <span
                    className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border text-[11px] font-bold ${
                      active
                        ? 'border-[#0F5B4A] bg-[#0F5B4A] text-white'
                        : 'border-[#8FA096] bg-white'
                    }`}
                  >
                    {active ? '✓' : ''}
                  </span>
                  <span>{lvl}</span>
                </button>
              );
            })}
          </div>

          <hr className="border-[#D6DDD8]" />

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-[#14201B]">Min salary (USD)</span>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Any"
                value={minSalary}
                onChange={(e) => setMinSalary(e.target.value)}
                className="h-9 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-2.5 text-[13px] text-[#14201B]"
              />
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  fetchJobs(1);
                }}
                className="h-9 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] px-3 text-[12.5px] font-semibold text-[#14201B] hover:bg-[#E8ECE8]"
              >
                Go
              </button>
            </div>
          </div>
        </aside>

        {/* Middle Job List */}
        <section className="flex min-w-0 flex-[1_1_320px] flex-col gap-3 lg:max-w-[460px]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-[14px] text-[#56635D]">
              Showing {visibleJobs.length} opportunities
            </span>
            {pages > 1 && (
              <span className="text-[12.5px] text-[#56635D]">
                Page {page} of {pages}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            {visibleJobs.length === 0 ? (
              <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-8 text-center text-sm text-[#56635D]">
                No jobs match your filters. Try clearing filters or searching another keyword.
              </div>
            ) : (
              visibleJobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  selected={activeJob?._id === job._id}
                  onSelect={setSelectedJob}
                  onSave={handleSave}
                  isSaved={savedIds.includes(job._id)}
                  isCandidate={user?.role === 'candidate'}
                />
              ))
            )}
          </div>

          {pages > 1 && (
            <div className="flex items-center gap-2 pt-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-10 rounded-[8px] border border-[#D6DDD8] bg-white px-4 text-[13.5px] font-semibold text-[#14201B] disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page === pages}
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                className="h-10 rounded-[8px] border border-[#D6DDD8] bg-white px-4 text-[13.5px] font-semibold text-[#14201B] disabled:opacity-40"
              >
                Load more
              </button>
            </div>
          )}
        </section>

        {/* Right Selected Job Detail */}
        <article className="flex min-w-0 flex-[1.6_1_420px] flex-col gap-5 rounded-[8px] border border-[#D6DDD8] bg-white p-[22px] lg:sticky lg:top-24">
          {activeJob ? (
            <>
              <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
                {activeJob.companyId?.name || 'Company'} / {activeJob.jobType}
              </div>

              <h2 className="font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201B]">
                {activeJob.title}
              </h2>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex h-6 items-center rounded-[12px] bg-[#E8ECE8] px-2.5 text-[12px] font-semibold text-[#14201B]">
                  {activeJob.location}
                </span>
                <span className="inline-flex h-6 items-center rounded-[12px] bg-[#E8ECE8] px-2.5 text-[12px] font-semibold text-[#14201B]">
                  {activeJob.jobType}
                </span>
                {activeJob.experience && (
                  <span className="inline-flex h-6 items-center rounded-[12px] bg-[#E8ECE8] px-2.5 text-[12px] font-semibold text-[#14201B]">
                    {activeJob.experience}
                  </span>
                )}
              </div>

              {(activeJob.salaryMin || activeJob.salaryMax) && (
                <div className="text-[18px]">
                  <b className="font-mono text-[#14201B]">
                    ${activeJob.salaryMin?.toLocaleString() || '0'} to $
                    {activeJob.salaryMax?.toLocaleString() || 'Negotiable'}
                  </b>{' '}
                  <span className="text-[#56635D]">USD a year</span>
                </div>
              )}

              <hr className="border-[#D6DDD8]" />

              <div>
                <h3 className="font-display text-[19px] font-semibold text-[#14201B]">
                  About the role
                </h3>
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-[#56635D]">
                  {activeJob.description}
                </p>
              </div>

              {activeJob.responsibilities && (
                <div>
                  <h3 className="font-display text-[17px] font-semibold text-[#14201B]">
                    What you will do
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-[#56635D]">
                    {activeJob.responsibilities}
                  </p>
                </div>
              )}

              {activeJob.requiredSkills?.length > 0 && (
                <div>
                  <h3 className="font-display text-[17px] font-semibold text-[#14201B]">
                    Required skills
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {activeJob.requiredSkills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="inline-flex h-6 items-center rounded-[12px] bg-[#E8ECE8] px-2.5 text-[12px] font-semibold text-[#14201B]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to={`/jobs/${activeJob._id}`}
                  className="flex h-11 flex-[1_1_200px] items-center justify-center rounded-[8px] bg-[#0F5B4A] px-[18px] text-[14px] font-semibold text-white transition hover:bg-[#0B4A3C]"
                >
                  Apply for this role
                </Link>
                {user?.role === 'candidate' && (
                  <button
                    type="button"
                    onClick={() => handleSave(activeJob._id)}
                    className="h-11 rounded-[8px] border border-[#D6DDD8] bg-white px-[18px] text-[14px] font-semibold text-[#14201B] transition hover:bg-[#F1F3F0]"
                  >
                    {savedIds.includes(activeJob._id) ? 'Saved' : 'Save job'}
                  </button>
                )}
              </div>

              <p className="text-[12.5px] text-[#56635D]">
                Posted {new Date(activeJob.createdAt).toLocaleDateString()} ·{' '}
                {activeJob.applicantCount || 0} applicants ·{' '}
                {activeJob.companyId?.verificationStatus === 'approved'
                  ? 'Verified company'
                  : 'Active listing'}
              </p>
            </>
          ) : (
            <p className="py-12 text-center text-sm text-[#56635D]">
              Select a job from the list to view its details.
            </p>
          )}
        </article>
      </div>

      {/* Footer */}
      <footer className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-3 px-6 pb-8 pt-2 text-[12.5px] text-[#56635D] lg:px-12">
        <span>HireSphere</span>
        <span>Built for modern hiring</span>
      </footer>
    </div>
  );
}
