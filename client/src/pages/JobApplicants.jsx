import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { fileUrl } from '../api/fileUrl';
import DashboardLayout from '../components/DashboardLayout';
import { downloadOfferLetter } from '../utils/download';

const STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

export default function JobApplicants() {
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [scheduleFor, setScheduleFor] = useState(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [interviewType, setInterviewType] = useState('Online');
  const [meetingLink, setMeetingLink] = useState('');
  const [notesMap, setNotesMap] = useState({});
  const [selectedProfile, setSelectedProfile] = useState(null);

  const loadApplications = () => {
    const params = {};
    if (statusFilter) params.status = statusFilter;
    if (skillFilter) params.skill = skillFilter;

    api
      .get(`/applications/job/${jobId}`, { params })
      .then((res) => setApplications(res.data))
      .catch(() => {});
  };

  useEffect(() => {
    loadApplications();
  }, [jobId, statusFilter]);

  const handleStatusChange = async (appId, status) => {
    await api.patch(`/applications/${appId}/status`, { status });
    loadApplications();
  };

  const handleSaveNotes = async (appId) => {
    await api.patch(`/applications/${appId}/status`, { recruiterNotes: notesMap[appId] });
    loadApplications();
  };

  const handleViewProfile = async (candidateId) => {
    try {
      const res = await api.get(`/candidates/${candidateId}`);
      setSelectedProfile(res.data);
    } catch {
      setSelectedProfile(null);
    }
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    await api.post('/interviews', {
      applicationId: scheduleFor,
      date,
      time,
      interviewType,
      meetingLink,
    });
    setScheduleFor(null);
    setDate('');
    setTime('');
    setMeetingLink('');
    loadApplications();
  };

  const inputClass =
    'rounded-[8px] border border-[#B9C4BD] bg-white px-3 py-1.5 text-sm text-[#14201B]';

  return (
    <DashboardLayout breadcrumb="Job Applicants">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6DDD8] pb-5">
          <h1 className="font-display text-[26px] font-semibold text-[#14201B]">Job Applicants</h1>
          <div className="flex flex-wrap gap-2">
            <input
              placeholder="Filter by skill..."
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className={inputClass}
            />
            <button
              onClick={loadApplications}
              className="rounded-[8px] bg-[#0F5B4A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0B4A3C]"
            >
              Filter
            </button>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={inputClass}
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedProfile && (
          <div className="rounded-[8px] border border-[#0F5B4A] bg-white p-5 text-sm">
            <div className="flex justify-between">
              <h2 className="font-display font-semibold text-[#14201B]">
                {selectedProfile.userId?.name} ({selectedProfile.userId?.email})
              </h2>
              <button
                onClick={() => setSelectedProfile(null)}
                className="text-xs font-semibold text-[#0F5B4A] underline"
              >
                Close
              </button>
            </div>
            <p className="mt-2 text-[#56635D]">
              <strong className="text-[#14201B]">Location:</strong> {selectedProfile.location || 'N/A'} ·{' '}
              <strong className="text-[#14201B]">Phone:</strong> {selectedProfile.phone || 'N/A'}
            </p>
            <p className="mt-1 text-[#56635D]">
              <strong className="text-[#14201B]">Skills:</strong>{' '}
              {(selectedProfile.skills || []).join(', ') || 'None'}
            </p>
            <p className="mt-1 text-[#56635D]">
              <strong className="text-[#14201B]">Bio:</strong> {selectedProfile.bio || 'N/A'}
            </p>
          </div>
        )}

        <div className="space-y-4">
          {applications.length === 0 ? (
            <p className="text-sm text-[#56635D]">No applicants found.</p>
          ) : (
            applications.map((app) => (
              <div key={app._id} className="rounded-[8px] border border-[#D6DDD8] bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-[17px] font-semibold text-[#14201B]">
                      {app.candidateId?.name}
                    </h3>
                    <p className="text-xs text-[#56635D]">{app.candidateId?.email}</p>
                    {app.coverLetter && (
                      <p className="mt-2 text-sm text-[#56635D]">{app.coverLetter}</p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
                      {app.resume && (
                        <a
                          href={fileUrl(app.resume)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#0F5B4A] underline"
                        >
                          View Resume
                        </a>
                      )}
                      <button
                        onClick={() => handleViewProfile(app.candidateId?._id)}
                        className="text-[#0F5B4A] underline"
                      >
                        View Profile
                      </button>
                      {app.status === 'Selected' && (
                        <button
                          onClick={() =>
                            downloadOfferLetter(
                              app.jobId?.title,
                              app.jobId?.companyId?.name,
                              app.candidateId?.name
                            )
                          }
                          className="text-[#0F5B4A] underline"
                        >
                          Offer Letter
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      className={inputClass}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => setScheduleFor(app._id)}
                      className="rounded-[8px] bg-[#0F5B4A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B4A3C]"
                    >
                      Schedule Interview
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex gap-2 border-t border-[#D6DDD8] pt-4">
                  <input
                    placeholder="Private recruiter notes..."
                    value={notesMap[app._id] ?? app.recruiterNotes ?? ''}
                    onChange={(e) => setNotesMap({ ...notesMap, [app._id]: e.target.value })}
                    className={`flex-1 ${inputClass}`}
                  />
                  <button
                    onClick={() => handleSaveNotes(app._id)}
                    className="rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] px-4 py-1.5 text-xs font-semibold text-[#14201B] hover:bg-[#E8ECE8]"
                  >
                    Save Note
                  </button>
                </div>

                {scheduleFor === app._id && (
                  <form
                    onSubmit={handleSchedule}
                    className="mt-4 grid grid-cols-1 gap-2 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-4 md:grid-cols-5"
                  >
                    <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
                    <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
                    <select value={interviewType} onChange={(e) => setInterviewType(e.target.value)} className={inputClass}>
                      <option value="Online">Online</option>
                      <option value="In-Person">In-Person</option>
                      <option value="Phone">Phone</option>
                    </select>
                    <input
                      placeholder="Meeting link or location"
                      value={meetingLink}
                      onChange={(e) => setMeetingLink(e.target.value)}
                      className={inputClass}
                    />
                    <button
                      type="submit"
                      className="rounded-[8px] bg-[#0F5B4A] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Confirm
                    </button>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
