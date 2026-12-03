import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('candidate');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    setName('');
    setEmail('');
    setPassword('');
    setError('');
    setShowPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await register(name, email, password, role);
      if (user.role === 'recruiter') navigate('/recruiter/company');
      else navigate('/candidate/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-69px)] items-center justify-center bg-[#F1F3F0] px-4 py-12">
      <div className="flex w-full max-w-[460px] flex-col items-center gap-6">
        <Link to="/" className="font-display flex items-center gap-2.5 text-[20px] font-bold tracking-tight text-[#14201B]">
          <span className="h-[26px] w-[26px] rounded-[6px] bg-[#0F5B4A]" />
          HireSphere
        </Link>

        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-5 rounded-[8px] border border-[#D6DDD8] bg-white p-9"
        >
          <div>
            <h1 className="font-display text-[30px] font-semibold tracking-tight text-[#14201B]">
              Create your account
            </h1>
            <p className="mt-1.5 text-[15px] text-[#56635D]">It takes about a minute.</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-[#14201B]">I am here to</span>
            <div className="flex gap-1 rounded-[8px] bg-[#E8ECE8] p-1">
              <button
                type="button"
                onClick={() => handleRoleChange('candidate')}
                className={`flex-1 rounded-[6px] py-2 text-[14px] font-semibold transition ${
                  role === 'candidate'
                    ? 'bg-white text-[#14201B] shadow-[0_0_0_1px_#D6DDD8]'
                    : 'text-[#56635D] hover:text-[#14201B]'
                }`}
              >
                Find a job
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange('recruiter')}
                className={`flex-1 rounded-[6px] py-2 text-[14px] font-semibold transition ${
                  role === 'recruiter'
                    ? 'bg-white text-[#14201B] shadow-[0_0_0_1px_#D6DDD8]'
                    : 'text-[#56635D] hover:text-[#14201B]'
                }`}
              >
                Hire talent
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-[8px] bg-[#F7DCD7] px-3.5 py-2.5 text-xs font-semibold text-[#9B2C1F]">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-name" className="text-[13px] font-semibold text-[#14201B]">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              placeholder="Emma Wilson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-[14px] text-[#14201B]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-email" className="text-[13px] font-semibold text-[#14201B]">
              Work or personal email
            </label>
            <input
              id="reg-email"
              type="email"
              required
              placeholder="emma.wilson@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-[14px] text-[#14201B]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="reg-pw" className="text-[13px] font-semibold text-[#14201B]">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[12.5px] font-semibold text-[#0F5B4A] hover:underline"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="reg-pw"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-[14px] text-[#14201B]"
            />
            <span className="text-[12.5px] text-[#56635D]">
              Use at least 8 characters, with a number and a symbol.
            </span>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] text-[#56635D]">
            <input
              type="checkbox"
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-[18px] w-[18px] accent-[#0F5B4A]"
            />
            <span>
              I agree to the{' '}
              <span className="font-semibold text-[#0F5B4A]">Terms of Service</span> and{' '}
              <span className="font-semibold text-[#0F5B4A]">Privacy Policy</span>.
            </span>
          </label>

          <button
            type="submit"
            className="h-11 w-full rounded-[8px] bg-[#0F5B4A] text-[14px] font-semibold text-white transition hover:bg-[#0B4A3C]"
          >
            Create account
          </button>
        </form>

        <p className="text-[14px] text-[#56635D]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#0F5B4A] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
