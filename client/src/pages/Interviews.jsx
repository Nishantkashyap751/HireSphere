import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import { downloadInterviewIcs } from '../utils/download';

export default function Interviews() {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState([]);
  const [feedbackFor, setFeedbackFor] = useState(null);
  const [rescheduleFor, setRescheduleFor] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [feedbackList, setFeedbackList] = useState([]);
  const [viewingFeedbackId, setViewingFeedbackId] = useState(null);
  const [ratings, setRatings] = useState({
    technicalKnowledge: 20,
    problemSolving: 18,
    communication: 15,
    practicalSkills: 10,
    confidenceApproach: 8,
  });
  const [comments, setComments] = useState('');
  const [recommendation, setRecommendation] = useState('Hire');

  const loadInterviews = () => {
    api.get('/interviews/my').then((res) => setInterviews(res.data)).catch(() => {});
  };

  useEffect(() => {
    loadInterviews();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    await api.put(`/interviews/${id}`, { status });
    loadInterviews();
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    await api.put(`/interviews/${rescheduleFor}`, {
      date: newDate,
      time: newTime,
      status: 'Rescheduled',
    });
    setRescheduleFor(null);
    setNewDate('');
    setNewTime('');
    loadInterviews();
  };

  const handleViewFeedback = async (interviewId) => {
    if (viewingFeedbackId === interviewId) {
      setViewingFeedbackId(null);
      return;
    }
    const res = await api.get(`/feedback/interview/${interviewId}`);
    setFeedbackList(res.data);
    setViewingFeedbackId(interviewId);
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    await api.post('/feedback', {
      interviewId: feedbackFor,
      ratings,
      comments,
      recommendation,
    });
    setFeedbackFor(null);
    setComments('');
  };

  const isRecruiter = user?.role === 'recruiter';
  const inputClass =
    'rounded-[8px] border border-[#B9C4BD] bg-white px-3 py-1.5 text-sm text-[#14201B]';

  return (
    <DashboardLayout breadcrumb="Interviews">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="border-b border-[#D6DDD8] pb-5">
          <h1 className="font-display text-[26px] font-semibold text-[#14201B]">Interviews</h1>
          <p className="mt-1 text-[13px] text-[#56635D]">
            Manage scheduled rounds, calendar invites, and feedback.
          </p>
        </div>

        <div className="space-y-4">
          {interviews.length === 0 ? (
            <p className="text-sm text-[#56635D]">No interviews scheduled.</p>
          ) : (
            interviews.map((iv) => (
              <div key={iv._id} className="rounded-[8px] border border-[#D6DDD8] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-[17px] font-semibold text-[#14201B]">
                      {iv.applicationId?.jobId?.title} (Round {iv.round})
                    </h2>
                    <p className="mt-1 text-sm text-[#56635D]">
                      {new Date(iv.date).toLocaleDateString()} at {iv.time} · {iv.interviewType}
                    </p>
                    {iv.meetingLink && (
                      <a
                        href={iv.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1.5 inline-block text-xs font-semibold text-[#0F5B4A] underline"
                      >
                        Join Meeting →
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[12px] bg-[#D9EAE3] px-3 py-1 text-[12px] font-semibold text-[#0F5B4A]">
                      {iv.status}
                    </span>

                    <button
                      onClick={() => downloadInterviewIcs(iv)}
                      className="rounded-[8px] border border-[#D6DDD8] bg-white px-3 py-1.5 text-xs font-semibold text-[#14201B] hover:bg-[#F1F3F0]"
                    >
                      .ics Calendar
                    </button>

                    <button
                      onClick={() => handleViewFeedback(iv._id)}
                      className="rounded-[8px] border border-[#D6DDD8] bg-white px-3 py-1.5 text-xs font-semibold text-[#14201B] hover:bg-[#F1F3F0]"
                    >
                      View Feedback
                    </button>

                    {isRecruiter && (
                      <>
                        <button
                          onClick={() => setRescheduleFor(iv._id)}
                          className="rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] px-3 py-1.5 text-xs font-semibold text-[#14201B] hover:bg-[#E8ECE8]"
                        >
                          Reschedule
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(iv._id, 'Completed')}
                          className="rounded-[8px] bg-[#D9EAE3] px-3 py-1.5 text-xs font-semibold text-[#0F5B4A]"
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => setFeedbackFor(iv._id)}
                          className="rounded-[8px] bg-[#0F5B4A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B4A3C]"
                        >
                          Add Feedback
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {rescheduleFor === iv._id && (
                  <form
                    onSubmit={handleReschedule}
                    className="mt-4 flex flex-wrap gap-2 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-3"
                  >
                    <input type="date" required value={newDate} onChange={(e) => setNewDate(e.target.value)} className={inputClass} />
                    <input type="time" required value={newTime} onChange={(e) => setNewTime(e.target.value)} className={inputClass} />
                    <button type="submit" className="rounded-[8px] bg-[#0F5B4A] px-4 py-1.5 text-xs font-semibold text-white">
                      Save New Time
                    </button>
                    <button type="button" onClick={() => setRescheduleFor(null)} className="text-xs font-semibold text-[#56635D] underline">
                      Cancel
                    </button>
                  </form>
                )}

                {viewingFeedbackId === iv._id && (
                  <div className="mt-4 space-y-2 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-4 text-xs">
                    {feedbackList.length === 0 ? (
                      <p className="text-[#56635D]">No feedback submitted yet.</p>
                    ) : (
                      feedbackList.map((fb) => (
                        <div key={fb._id} className="border-b border-[#D6DDD8] pb-2 last:border-0">
                          <p className="font-semibold text-[#14201B]">
                            Total Score: {fb.totalScore}/100 · {fb.recommendation}
                          </p>
                          <p className="mt-0.5 text-[#56635D]">{fb.comments}</p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {feedbackFor === iv._id && (
                  <form
                    onSubmit={handleFeedbackSubmit}
                    className="mt-4 space-y-3 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-4"
                  >
                    <h3 className="font-display text-sm font-semibold text-[#14201B]">Interview Evaluation</h3>
                    <div className="grid grid-cols-2 gap-2 md:grid-cols-5 text-xs text-[#56635D]">
                      <label>
                        Tech (/30)
                        <input
                          type="number"
                          max={30}
                          value={ratings.technicalKnowledge}
                          onChange={(e) => setRatings({ ...ratings, technicalKnowledge: Number(e.target.value) })}
                          className={`mt-1 w-full ${inputClass}`}
                        />
                      </label>
                      <label>
                        Problem (/25)
                        <input
                          type="number"
                          max={25}
                          value={ratings.problemSolving}
                          onChange={(e) => setRatings({ ...ratings, problemSolving: Number(e.target.value) })}
                          className={`mt-1 w-full ${inputClass}`}
                        />
                      </label>
                      <label>
                        Comm (/20)
                        <input
                          type="number"
                          max={20}
                          value={ratings.communication}
                          onChange={(e) => setRatings({ ...ratings, communication: Number(e.target.value) })}
                          className={`mt-1 w-full ${inputClass}`}
                        />
                      </label>
                      <label>
                        Practical (/15)
                        <input
                          type="number"
                          max={15}
                          value={ratings.practicalSkills}
                          onChange={(e) => setRatings({ ...ratings, practicalSkills: Number(e.target.value) })}
                          className={`mt-1 w-full ${inputClass}`}
                        />
                      </label>
                      <label>
                        Confidence (/10)
                        <input
                          type="number"
                          max={10}
                          value={ratings.confidenceApproach}
                          onChange={(e) => setRatings({ ...ratings, confidenceApproach: Number(e.target.value) })}
                          className={`mt-1 w-full ${inputClass}`}
                        />
                      </label>
                    </div>
                    <textarea
                      placeholder="Comments..."
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      className={`w-full ${inputClass}`}
                    />
                    <div className="flex gap-2">
                      <select
                        value={recommendation}
                        onChange={(e) => setRecommendation(e.target.value)}
                        className={inputClass}
                      >
                        <option value="Hire">Hire</option>
                        <option value="Hold">Hold</option>
                        <option value="Reject">Reject</option>
                      </select>
                      <button
                        type="submit"
                        className="rounded-[8px] bg-[#0F5B4A] px-4 py-1.5 text-xs font-semibold text-white"
                      >
                        Submit Feedback
                      </button>
                    </div>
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
