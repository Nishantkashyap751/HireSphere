import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [candidateSkills, setCandidateSkills] = useState([]);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [hasApplied, setHasApplied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then((res) => setJob(res.data)).catch(() => {});
    if (user?.role === 'candidate') {
      api.get('/candidates/me').then((res) => setCandidateSkills(res.data.skills || [])).catch(() => {});
      api
        .get('/applications/my')
        .then((res) => {
          const already = res.data.some((app) => (app.jobId?._id || app.jobId) === id);
          if (already) setHasApplied(true);
        })
        .catch(() => {});
    }
  }, [id, user]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (hasApplied || submitting) return;
    setMessage('');
    setError('');
    setSubmitting(true);

    const formData = new FormData();
    formData.append('jobId', id);
    formData.append('coverLetter', coverLetter);
    if (resumeFile) {
      formData.append('resume', resumeFile);
    }

    try {
      await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setHasApplied(true);
      setMessage('Application submitted successfully.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to apply';
      if (msg.toLowerCase().includes('already applied')) {
        setHasApplied(true);
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    await api.post('/reports', { targetType: 'job', targetId: id, reason: reportReason });
    setReportReason('');
    setShowReport(false);
    setMessage('Job reported for admin review.');
  };

  if (!job) {
    return <div className="p-12 text-center text-sm text-[#56635D]">Loading role...</div>;
  }

  const required = job.requiredSkills || [];
  const lowerCandidateSkills = candidateSkills.map((s) => s.toLowerCase());
  const matchedSkills = required.filter((s) => lowerCandidateSkills.includes(s.toLowerCase()));
  const missingSkills = required.filter((s) => !lowerCandidateSkills.includes(s.toLowerCase()));
  const matchPercent = required.length > 0 ? Math.round((matchedSkills.length / required.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/" className="text-[13px] font-semibold text-[#0F5B4A] hover:underline">
        ← Back to all jobs
      </Link>

      <div className="mt-4 rounded-[8px] border border-[#D6DDD8] bg-white p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#D6DDD8] pb-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
              {job.companyId?.name || 'Company'}
            </p>
            <h1 className="font-display mt-1 text-[28px] font-semibold tracking-tight text-[#14201B]">
              {job.title}
            </h1>
            <p className="mt-1.5 text-sm text-[#56635D]">
              {job.location} · {job.jobType}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-[12px] bg-[#D9EAE3] px-3 py-1 text-[12px] font-semibold capitalize text-[#0F5B4A]">
              {job.status}
            </span>
            {user && (
              <button
                onClick={() => setShowReport(!showReport)}
                className="text-xs font-semibold text-[#56635D] underline hover:text-[#14201B]"
              >
                Report
              </button>
            )}
          </div>
        </div>

        {showReport && (
          <form onSubmit={handleReport} className="mt-4 flex gap-2 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-3">
            <input
              required
              placeholder="Reason for reporting this job..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="h-9 flex-1 rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-sm text-[#14201B]"
            />
            <button type="submit" className="h-9 rounded-[8px] bg-[#0F5B4A] px-4 text-xs font-semibold text-white">
              Submit
            </button>
          </form>
        )}

        {user?.role === 'candidate' && required.length > 0 && (
          <div className="mt-6 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#14201B]">Skill Match</span>
              <span className="font-mono font-bold text-[#0F5B4A]">{matchPercent}%</span>
            </div>
            <p className="mt-2 text-xs text-[#56635D]">
              <strong className="text-[#14201B]">Matched:</strong> {matchedSkills.length > 0 ? matchedSkills.join(', ') : 'None'}
            </p>
            <p className="mt-0.5 text-xs text-[#56635D]">
              <strong className="text-[#14201B]">Missing:</strong> {missingSkills.length > 0 ? missingSkills.join(', ') : 'None'}
            </p>
            <p className="mt-2 text-[11px] text-[#56635D]">
              Informational skill match only, not an automated hiring decision.
            </p>
          </div>
        )}

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#56635D]">
          <div>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">Description</h2>
            <p className="mt-1.5 whitespace-pre-line text-[#14201B]">{job.description}</p>
          </div>
          {job.responsibilities && (
            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">Responsibilities</h2>
              <p className="mt-1.5 whitespace-pre-line text-[#14201B]">{job.responsibilities}</p>
            </div>
          )}
          <div>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">Required Skills</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {required.map((s, i) => (
                <span key={i} className="inline-flex h-6 items-center rounded-[12px] bg-[#E8ECE8] px-2.5 text-[12px] font-semibold text-[#14201B]">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {user?.role === 'candidate' && job.status === 'open' && (
          <form onSubmit={handleApply} className="mt-8 space-y-4 border-t border-[#D6DDD8] pt-6">
            <h2 className="font-display text-[19px] font-semibold text-[#14201B]">Apply for this role</h2>
            {message && (
              <p className="rounded-[8px] bg-[#D9EAE3] px-3.5 py-2.5 text-xs font-semibold text-[#0F5B4A]">
                {message}
              </p>
            )}
            {error && (
              <p className="rounded-[8px] bg-[#F7DCD7] px-3.5 py-2.5 text-xs font-semibold text-[#9B2C1F]">
                {error}
              </p>
            )}

            {!hasApplied && (
              <>
                <div>
                  <label className="block text-[13px] font-semibold text-[#14201B]">
                    Resume (PDF, optional if saved in profile)
                  </label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                    className="mt-1.5 block w-full text-xs text-[#56635D] file:mr-4 file:rounded-[8px] file:border file:border-[#D6DDD8] file:bg-[#F1F3F0] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#14201B]"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#14201B]">Cover Letter</label>
                  <textarea
                    rows={4}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Write a brief note on why you're a good fit..."
                    className="mt-1.5 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3.5 py-2.5 text-sm text-[#14201B]"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={hasApplied || submitting}
              className={`h-11 w-full rounded-[8px] text-[14px] font-semibold transition ${
                hasApplied
                  ? 'cursor-not-allowed border border-[#D6DDD8] bg-[#D9EAE3] text-[#0F5B4A]'
                  : 'bg-[#0F5B4A] text-white hover:bg-[#0B4A3C] disabled:opacity-60'
              }`}
            >
              {hasApplied ? 'Submitted' : submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        )}

        {!user && (
          <div className="mt-8 border-t border-[#D6DDD8] pt-6 text-center">
            <Link
              to="/login"
              className="inline-flex h-11 items-center rounded-[8px] bg-[#0F5B4A] px-6 text-[14px] font-semibold text-white hover:bg-[#0B4A3C]"
            >
              Sign in to apply
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
