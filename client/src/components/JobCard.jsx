import { Link } from 'react-router-dom';

function timeAgo(dateStr) {
  if (!dateStr) return 'Active';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

export default function JobCard({ job, selected, onSelect, onSave, isSaved, isCandidate }) {
  return (
    <div
      onClick={() => onSelect && onSelect(job)}
      className={`cursor-pointer rounded-[8px] border bg-white px-5 py-[18px] transition ${
        selected
          ? 'border-[#0F5B4A] shadow-[0_0_0_1px_#0F5B4A]'
          : 'border-[#D6DDD8] hover:border-[#B9C4BD]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <b className="text-[12.5px] font-semibold text-[#0F5B4A]">
          {job.companyId?.name || 'Company'}
        </b>
        <span className="text-[12.5px] text-[#56635D]">
          {timeAgo(job.createdAt)}
        </span>
      </div>

      <h3 className="font-display mt-1.5 text-[16px] font-semibold text-[#14201B]">{job.title}</h3>
      <span className="mt-1 block text-[14px] text-[#56635D]">
        {job.location}, {job.jobType}
      </span>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        {job.salaryMin || job.salaryMax ? (
          <b className="font-mono text-[13.5px] text-[#14201B]">
            ${Math.round((job.salaryMin || 0) / 1000)}k to ${Math.round((job.salaryMax || 0) / 1000)}k
          </b>
        ) : (
          <span className="text-[12.5px] text-[#56635D]">Competitive</span>
        )}

        <div className="flex items-center gap-3">
          {isCandidate && onSave && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSave(job._id);
              }}
              className={`text-[12.5px] font-semibold transition ${
                isSaved ? 'text-[#0F5B4A]' : 'text-[#56635D] hover:text-[#14201B]'
              }`}
            >
              {isSaved ? 'Saved' : 'Save'}
            </button>
          )}
          <Link
            to={`/jobs/${job._id}`}
            onClick={(e) => e.stopPropagation()}
            className="text-[13.5px] font-semibold text-[#0F5B4A] hover:underline"
          >
            View job
          </Link>
        </div>
      </div>

      {job.requiredSkills?.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {job.requiredSkills.slice(0, 3).map((skill, idx) => (
            <span
              key={idx}
              className="inline-flex h-6 items-center rounded-[12px] bg-[#E8ECE8] px-2.5 text-[12px] font-semibold text-[#14201B]"
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
