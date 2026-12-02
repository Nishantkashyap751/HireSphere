import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { fileUrl } from '../api/fileUrl';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';

export default function CandidateProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [pictureUrl, setPictureUrl] = useState('');
  const [completion, setCompletion] = useState(0);
  const [message, setMessage] = useState('');
  const [parsedData, setParsedData] = useState(null);

  const [education, setEducation] = useState([]);
  const [eduInput, setEduInput] = useState({ institution: '', degree: '', field: '', endYear: '' });

  const [experience, setExperience] = useState([]);
  const [expInput, setExpInput] = useState({ company: '', title: '', startDate: '', endDate: '', description: '' });

  const [certifications, setCertifications] = useState([]);
  const [certInput, setCertInput] = useState({ name: '', issuer: '', year: '' });

  const [projects, setProjects] = useState([]);
  const [projInput, setProjInput] = useState({ title: '', description: '', link: '' });

  const [accountName, setAccountName] = useState(user?.name || '');

  useEffect(() => {
    api
      .get('/candidates/me')
      .then((res) => {
        const p = res.data;
        setPhone(p.phone || '');
        setLocation(p.location || '');
        setBio(p.bio || '');
        setSkillsText((p.skills || []).join(', '));
        setLinkedin(p.profileLinks?.linkedin || '');
        setGithub(p.profileLinks?.github || '');
        setResumeUrl(p.resume || '');
        setPictureUrl(p.profilePicture || '');
        setEducation(p.education || []);
        setExperience(p.experience || []);
        setCertifications(p.certifications || []);
        setProjects(p.projects || []);
        setCompletion(p.completionPercentage || 0);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage('');
    const skills = skillsText.split(',').map((s) => s.trim()).filter(Boolean);
    const res = await api.put('/candidates/me', {
      phone,
      location,
      bio,
      skills,
      education,
      experience,
      certifications,
      projects,
      profileLinks: { linkedin, github },
    });
    setCompletion(res.data.completionPercentage);
    setMessage('Profile updated.');
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    const res = await api.post('/candidates/me/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setResumeUrl(res.data.resume);
    setCompletion(res.data.completionPercentage);
    setMessage('Resume uploaded.');
  };

  const handlePictureUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('picture', file);
    const res = await api.post('/candidates/me/picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setPictureUrl(res.data.profilePicture);
    setMessage('Profile picture updated.');
  };

  const handleParseResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    const res = await api.post('/candidates/me/parse-resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setParsedData(res.data);
  };

  const applyParsedData = () => {
    if (!parsedData) return;
    if (parsedData.phone) setPhone(parsedData.phone);
    if (parsedData.skills && parsedData.skills.length > 0) {
      setSkillsText(parsedData.skills.join(', '));
    }
    setParsedData(null);
    setMessage('Extracted details applied. Click "Save Profile" to store.');
  };

  const handleUpdateAccount = async () => {
    await api.put('/auth/account', { name: accountName });
    setMessage('Account name updated.');
  };

  const handleDeactivate = async () => {
    await api.put('/auth/account', { status: 'inactive' });
    logout();
    navigate('/login');
  };

  const inputClass =
    'mt-1.5 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3 py-2 text-sm text-[#14201B]';
  const labelClass = 'block text-[13px] font-semibold text-[#14201B]';

  return (
    <DashboardLayout breadcrumb="My Profile">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D6DDD8] pb-5">
            <div className="flex items-center gap-4">
              {pictureUrl && (
                <img
                  src={fileUrl(pictureUrl)}
                  alt="Profile"
                  className="h-12 w-12 rounded-full border border-[#D6DDD8] object-cover"
                />
              )}
              <div>
                <h1 className="font-display text-[24px] font-semibold text-[#14201B]">My Profile</h1>
                <p className="text-[13px] text-[#56635D]">
                  Keep your details sharp to attract top teams.
                </p>
              </div>
            </div>
            <span className="font-mono rounded-[12px] bg-[#D9EAE3] px-3 py-1 text-xs font-semibold text-[#0F5B4A]">
              {completion}% Complete
            </span>
          </div>

          {message && (
            <p className="mt-4 rounded-[8px] bg-[#D9EAE3] px-3.5 py-2.5 text-xs font-semibold text-[#0F5B4A]">
              {message}
            </p>
          )}

          <div className="mt-5">
            <label className={labelClass}>Profile Picture</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePictureUpload}
              className="mt-1.5 block text-xs text-[#56635D] file:mr-4 file:rounded-[8px] file:border file:border-[#D6DDD8] file:bg-[#F1F3F0] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#14201B]"
            />
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Phone</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Location</label>
                <input value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} />
              </div>
            </div>

            <div>
              <label className={labelClass}>Bio</label>
              <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Skills (comma-separated)</label>
              <input
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="React, Node.js, MongoDB"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>LinkedIn URL</label>
                <input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>GitHub URL</label>
                <input value={github} onChange={(e) => setGithub(e.target.value)} className={inputClass} />
              </div>
            </div>

            {/* Education */}
            <div className="border-t border-[#D6DDD8] pt-5">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">Education</h2>
              {education.map((edu, i) => (
                <div key={i} className="mt-2 flex items-center justify-between rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-3 text-sm">
                  <span>
                    {edu.degree} in {edu.field} — {edu.institution} ({edu.endYear})
                  </span>
                  <button
                    type="button"
                    onClick={() => setEducation(education.filter((_, idx) => idx !== i))}
                    className="text-xs font-semibold text-[#9B2C1F] hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                <input placeholder="Institution" value={eduInput.institution} onChange={(e) => setEduInput({ ...eduInput, institution: e.target.value })} className={inputClass} />
                <input placeholder="Degree" value={eduInput.degree} onChange={(e) => setEduInput({ ...eduInput, degree: e.target.value })} className={inputClass} />
                <input placeholder="Field" value={eduInput.field} onChange={(e) => setEduInput({ ...eduInput, field: e.target.value })} className={inputClass} />
                <button
                  type="button"
                  onClick={() => {
                    if (!eduInput.institution) return;
                    setEducation([...education, eduInput]);
                    setEduInput({ institution: '', degree: '', field: '', endYear: '' });
                  }}
                  className="mt-1.5 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] px-3 py-2 text-xs font-semibold text-[#14201B] hover:bg-[#E8ECE8]"
                >
                  Add Education
                </button>
              </div>
            </div>

            {/* Experience */}
            <div className="border-t border-[#D6DDD8] pt-5">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">Experience</h2>
              {experience.map((exp, i) => (
                <div key={i} className="mt-2 flex items-center justify-between rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-3 text-sm">
                  <span>
                    {exp.title} at {exp.company} ({exp.startDate} – {exp.endDate})
                  </span>
                  <button
                    type="button"
                    onClick={() => setExperience(experience.filter((_, idx) => idx !== i))}
                    className="text-xs font-semibold text-[#9B2C1F] hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                <input placeholder="Company" value={expInput.company} onChange={(e) => setExpInput({ ...expInput, company: e.target.value })} className={inputClass} />
                <input placeholder="Role Title" value={expInput.title} onChange={(e) => setExpInput({ ...expInput, title: e.target.value })} className={inputClass} />
                <input placeholder="Start - End" value={expInput.startDate} onChange={(e) => setExpInput({ ...expInput, startDate: e.target.value })} className={inputClass} />
                <button
                  type="button"
                  onClick={() => {
                    if (!expInput.company) return;
                    setExperience([...experience, expInput]);
                    setExpInput({ company: '', title: '', startDate: '', endDate: '', description: '' });
                  }}
                  className="mt-1.5 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] px-3 py-2 text-xs font-semibold text-[#14201B] hover:bg-[#E8ECE8]"
                >
                  Add Experience
                </button>
              </div>
            </div>

            {/* Certifications */}
            <div className="border-t border-[#D6DDD8] pt-5">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">Certifications</h2>
              {certifications.map((c, i) => (
                <div key={i} className="mt-2 flex items-center justify-between rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-3 text-sm">
                  <span>
                    {c.name} — {c.issuer} ({c.year})
                  </span>
                  <button
                    type="button"
                    onClick={() => setCertifications(certifications.filter((_, idx) => idx !== i))}
                    className="text-xs font-semibold text-[#9B2C1F] hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                <input placeholder="Name" value={certInput.name} onChange={(e) => setCertInput({ ...certInput, name: e.target.value })} className={inputClass} />
                <input placeholder="Issuer" value={certInput.issuer} onChange={(e) => setCertInput({ ...certInput, issuer: e.target.value })} className={inputClass} />
                <input placeholder="Year" value={certInput.year} onChange={(e) => setCertInput({ ...certInput, year: e.target.value })} className={inputClass} />
                <button
                  type="button"
                  onClick={() => {
                    if (!certInput.name) return;
                    setCertifications([...certifications, certInput]);
                    setCertInput({ name: '', issuer: '', year: '' });
                  }}
                  className="mt-1.5 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] px-3 py-2 text-xs font-semibold text-[#14201B] hover:bg-[#E8ECE8]"
                >
                  Add Certification
                </button>
              </div>
            </div>

            {/* Projects */}
            <div className="border-t border-[#D6DDD8] pt-5">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#56635D]">Projects</h2>
              {projects.map((proj, i) => (
                <div key={i} className="mt-2 flex items-center justify-between rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-3 text-sm">
                  <span>
                    {proj.title} — {proj.description}
                  </span>
                  <button
                    type="button"
                    onClick={() => setProjects(projects.filter((_, idx) => idx !== i))}
                    className="text-xs font-semibold text-[#9B2C1F] hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3">
                <input placeholder="Project Title" value={projInput.title} onChange={(e) => setProjInput({ ...projInput, title: e.target.value })} className={inputClass} />
                <input placeholder="Short description" value={projInput.description} onChange={(e) => setProjInput({ ...projInput, description: e.target.value })} className={inputClass} />
                <button
                  type="button"
                  onClick={() => {
                    if (!projInput.title) return;
                    setProjects([...projects, projInput]);
                    setProjInput({ title: '', description: '', link: '' });
                  }}
                  className="mt-1.5 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] px-3 py-2 text-xs font-semibold text-[#14201B] hover:bg-[#E8ECE8]"
                >
                  Add Project
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="h-11 w-full rounded-[8px] bg-[#0F5B4A] text-sm font-semibold text-white transition hover:bg-[#0B4A3C]"
            >
              Save Profile
            </button>
          </form>
        </div>

        {/* Resume Upload & Auto-Fill */}
        <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-6">
          <h2 className="font-display text-[17px] font-semibold text-[#14201B]">Resume (PDF)</h2>
          {resumeUrl && (
            <p className="mt-2 text-xs text-[#56635D]">
              Current:{' '}
              <a
                href={fileUrl(resumeUrl)}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0F5B4A] underline"
              >
                View Uploaded Resume
              </a>
            </p>
          )}
          <input
            type="file"
            accept="application/pdf"
            onChange={handleResumeUpload}
            className="mt-3 block text-xs text-[#56635D] file:mr-4 file:rounded-[8px] file:border file:border-[#D6DDD8] file:bg-[#F1F3F0] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#14201B]"
          />

          <div className="mt-5 border-t border-[#D6DDD8] pt-4">
            <label className="font-mono block text-[11px] uppercase tracking-[0.08em] text-[#56635D]">
              Auto-Fill from PDF Resume
            </label>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleParseResume}
              className="mt-2 block text-xs text-[#56635D] file:mr-4 file:rounded-[8px] file:border file:border-[#D6DDD8] file:bg-[#F1F3F0] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#14201B]"
            />
            {parsedData && (
              <div className="mt-3 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] p-4 text-xs">
                <p className="font-semibold text-[#14201B]">Extracted Preview</p>
                <p className="mt-1 text-[#56635D]">Phone: {parsedData.phone || 'Not found'}</p>
                <p className="mt-1 text-[#56635D]">Skills: {parsedData.skills?.join(', ') || 'None'}</p>
                <button
                  type="button"
                  onClick={applyParsedData}
                  className="mt-3 rounded-[8px] bg-[#0F5B4A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0B4A3C]"
                >
                  Apply to Form
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Account Settings */}
        <div className="rounded-[8px] border border-[#D6DDD8] bg-white p-6">
          <h2 className="font-display text-[17px] font-semibold text-[#14201B]">Account Settings</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              className="h-10 flex-1 rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-sm text-[#14201B]"
            />
            <button
              type="button"
              onClick={handleUpdateAccount}
              className="h-10 rounded-[8px] border border-[#D6DDD8] bg-[#F1F3F0] px-4 text-xs font-semibold text-[#14201B] hover:bg-[#E8ECE8]"
            >
              Update Name
            </button>
            <button
              type="button"
              onClick={handleDeactivate}
              className="h-10 rounded-[8px] bg-[#F7DCD7] px-4 text-xs font-semibold text-[#9B2C1F] hover:opacity-90"
            >
              Deactivate Account
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
