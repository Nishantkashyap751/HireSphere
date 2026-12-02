import { useEffect, useState } from 'react';
import api from '../api/axios';
import { fileUrl } from '../api/fileUrl';
import DashboardLayout from '../components/DashboardLayout';

export default function CompanyProfile() {
  const [companyId, setCompanyId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [logoUrl, setLogoUrl] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api
      .get('/companies/my')
      .then((res) => {
        const c = res.data;
        setCompanyId(c._id);
        setName(c.name || '');
        setDescription(c.description || '');
        setIndustry(c.industry || '');
        setLocation(c.location || '');
        setWebsite(c.website || '');
        setLogoUrl(c.logo || '');
        setVerificationStatus(c.verificationStatus || 'pending');
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('industry', industry);
    formData.append('location', location);
    formData.append('website', website);
    if (logoFile) {
      formData.append('logo', logoFile);
    }

    if (companyId) {
      const res = await api.put(`/companies/${companyId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setLogoUrl(res.data.logo || '');
      setMessage('Company profile updated.');
    } else {
      const res = await api.post('/companies', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCompanyId(res.data._id);
      setLogoUrl(res.data.logo || '');
      setVerificationStatus(res.data.verificationStatus);
      setMessage('Company registered.');
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3.5 py-2.5 text-sm text-[#14201B]';
  const labelClass = 'block text-[13px] font-semibold text-[#14201B]';

  return (
    <DashboardLayout breadcrumb="Company Profile">
      <div className="mx-auto max-w-2xl rounded-[8px] border border-[#D6DDD8] bg-white p-8">
        <div className="flex items-center justify-between border-b border-[#D6DDD8] pb-5">
          <div>
            <h1 className="font-display text-[24px] font-semibold text-[#14201B]">Company Profile</h1>
            <p className="mt-1 text-[13px] text-[#56635D]">
              Manage your company brand and verification.
            </p>
          </div>
          {verificationStatus && (
            <span
              className={`rounded-[12px] px-3 py-1 text-xs font-semibold capitalize ${
                verificationStatus === 'approved'
                  ? 'bg-[#D9EAE3] text-[#0F5B4A]'
                  : verificationStatus === 'rejected'
                  ? 'bg-[#F7DCD7] text-[#9B2C1F]'
                  : 'bg-[#FAE9CF] text-[#8A4300]'
              }`}
            >
              {verificationStatus}
            </span>
          )}
        </div>

        {message && (
          <p className="mt-4 rounded-[8px] bg-[#D9EAE3] px-3.5 py-2.5 text-xs font-semibold text-[#0F5B4A]">
            {message}
          </p>
        )}

        {logoUrl && (
          <img
            src={fileUrl(logoUrl)}
            alt="Company Logo"
            className="mt-4 h-16 w-16 rounded-[8px] border border-[#D6DDD8] object-cover"
          />
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className={labelClass}>Company Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Industry</label>
              <input value={industry} onChange={(e) => setIndustry(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Website</label>
            <input value={website} onChange={(e) => setWebsite(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Company Logo (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files[0])}
              className="mt-1.5 block text-xs text-[#56635D] file:mr-4 file:rounded-[8px] file:border file:border-[#D6DDD8] file:bg-[#F1F3F0] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#14201B]"
            />
          </div>

          <button
            type="submit"
            className="h-11 rounded-[8px] bg-[#0F5B4A] px-6 text-sm font-semibold text-white transition hover:bg-[#0B4A3C]"
          >
            {companyId ? 'Update Company' : 'Register Company'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
