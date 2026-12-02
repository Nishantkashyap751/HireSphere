import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import DashboardLayout from '../components/DashboardLayout';

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  const [experience, setExperience] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');
  const [vacancyCount, setVacancyCount] = useState(1);
  const [deadline, setDeadline] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [description, setDescription] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [error, setError] = useState('');

  const loadJobs = () => {
    api.get('/jobs/my').then((res) => setJobs(res.data)).catch(() => {});
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setLocation('');
    setJobType('Full-time');
    setExperience('');
    setMinSalary('');
    setMaxSalary('');
    setVacancyCount(1);
    setDeadline('');
    setSkillsText('');
    setDescription('');
    setResponsibilities('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const requiredSkills = skillsText.split(',').map((s) => s.trim()).filter(Boolean);
      const payload = {
        title,
        location,
        jobType,
        experience,
        salaryRange: { min: Number(minSalary || 0), max: Number(maxSalary || 0) },
        vacancyCount: Number(vacancyCount || 1),
        deadline: deadline || undefined,
        requiredSkills,
        description,
        responsibilities,
      };

      if (editingId) {
        await api.put(`/jobs/${editingId}`, payload);
      } else {
        await api.post('/jobs', payload);
      }

      resetForm();
      loadJobs();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save job');
    }
  };

  const startEdit = (job) => {
    setEditingId(job._id);
    setTitle(job.title || '');
    setLocation(job.location || '');
    setJobType(job.jobType || 'Full-time');
    setExperience(job.experience || '');
    setMinSalary(job.salaryRange?.min || '');
    setMaxSalary(job.salaryRange?.max || '');
    setVacancyCount(job.vacancyCount || 1);
    setDeadline(job.deadline ? job.deadline.slice(0, 10) : '');
    setSkillsText((job.requiredSkills || []).join(', '));
    setDescription(job.description || '');
    setResponsibilities(job.responsibilities || '');
  };

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    await api.put(`/jobs/${job._id}`, { status: nextStatus });
    loadJobs();
  };

  const handleDelete = async (id) => {
    await api.delete(`/jobs/${id}`);
    loadJobs();
  };

  const inputClass =
    'w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3.5 py-2.5 text-sm text-[#14201B]';

  return (
    <DashboardLayout breadcrumb="My Jobs">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-7">
          <h1 className="font-display text-[22px] font-semibold text-[#14201B]">
            {editingId ? 'Edit Job Posting' : 'Post a New Job'}
          </h1>
          {error && (
            <p className="mt-3 rounded-[8px] bg-[#F7DCD7] px-3.5 py-2.5 text-xs font-semibold text-[#9B2C1F]">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <input required placeholder="Job Title" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
              <input required placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} />
              <select value={jobType} onChange={(e) => setJobType(e.target.value)} className={inputClass}>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <input placeholder="Experience (e.g. 2+ yrs)" value={experience} onChange={(e) => setExperience(e.target.value)} className={inputClass} />
              <input type="number" placeholder="Min Salary" value={minSalary} onChange={(e) => setMinSalary(e.target.value)} className={inputClass} />
              <input type="number" placeholder="Max Salary" value={maxSalary} onChange={(e) => setMaxSalary(e.target.value)} className={inputClass} />
              <input type="number" min={1} placeholder="Vacancies" value={vacancyCount} onChange={(e) => setVacancyCount(e.target.value)} className={inputClass} />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <input placeholder="Required Skills (comma-separated)" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className={inputClass} />
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className={inputClass} />
            </div>

            <textarea required rows={3} placeholder="Job Description" value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
            <textarea rows={2} placeholder="Responsibilities (optional)" value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} className={inputClass} />

            <div className="flex gap-2">
              <button
                type="submit"
                className="h-11 rounded-[8px] bg-[#0F5B4A] px-6 text-sm font-semibold text-white transition hover:bg-[#0B4A3C]"
              >
                {editingId ? 'Save Changes' : 'Publish Job'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-11 rounded-[8px] border border-[#D6DDD8] bg-white px-5 text-sm font-semibold text-[#14201B] hover:bg-[#F1F3F0]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-7">
          <h2 className="font-display text-[19px] font-semibold text-[#14201B]">My Job Postings</h2>
          <div className="mt-4 divide-y divide-[#D6DDD8]">
            {jobs.length === 0 ? (
              <p className="py-6 text-sm text-[#56635D]">No jobs posted yet.</p>
            ) : (
              jobs.map((job) => (
                <div key={job._id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-semibold text-[#14201B]">{job.title}</p>
                    <p className="mt-0.5 text-xs text-[#56635D]">
                      {job.location} · {job.jobType} · {job.applicantCount || 0} applicants ·{' '}
                      <span className="font-semibold uppercase text-[#0F5B4A]">{job.status}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/recruiter/jobs/${job._id}/applicants`}
                      className="rounded-[8px] bg-[#D9EAE3] px-3.5 py-1.5 text-xs font-semibold text-[#0F5B4A] hover:opacity-90"
                    >
                      Applicants
                    </Link>
                    <button
                      onClick={() => startEdit(job)}
                      className="rounded-[8px] border border-[#D6DDD8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#14201B] hover:bg-[#F1F3F0]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleToggleStatus(job)}
                      className="rounded-[8px] border border-[#D6DDD8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#56635D] hover:bg-[#F1F3F0]"
                    >
                      {job.status === 'open' ? 'Close' : 'Reopen'}
                    </button>
                    <button
                      onClick={() => handleDelete(job._id)}
                      className="rounded-[8px] bg-[#F7DCD7] px-3.5 py-1.5 text-xs font-semibold text-[#9B2C1F] hover:opacity-90"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
