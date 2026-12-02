import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [roleHint, setRoleHint] = useState('candidate');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const handleRoleChange = (nextRole) => {
    setRoleHint(nextRole);
    setEmail('');
    setPassword('');
    setError('');
    setShowPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login(email, password, roleHint);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'recruiter') navigate('/recruiter/dashboard');
      else navigate('/candidate/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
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
              Welcome back
            </h1>
            <p className="mt-1.5 text-[15px] text-[#56635D]">
              Sign in to your HireSphere account.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-[#14201B]">I am signing in as</span>
            <div className="flex gap-1 rounded-[8px] bg-[#E8ECE8] p-1">
              {['candidate', 'recruiter', 'admin'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleChange(r)}
                  className={`flex-1 rounded-[6px] py-2 text-[14px] font-semibold capitalize transition ${
                    roleHint === r
                      ? 'bg-white text-[#14201B] shadow-[0_0_0_1px_#D6DDD8]'
                      : 'text-[#56635D] hover:text-[#14201B]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="rounded-[8px] bg-[#F7DCD7] px-3.5 py-2.5 text-xs font-semibold text-[#9B2C1F]">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-email" className="text-[13px] font-semibold text-[#14201B]">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              required
              placeholder={
                roleHint === 'admin'
                  ? 'admin@hiresphere.com'
                  : roleHint === 'recruiter'
                  ? 'olivia@linear.app'
                  : 'emma@hiresphere.com'
              }
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-[14px] text-[#14201B]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="login-pw" className="text-[13px] font-semibold text-[#14201B]">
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
              id="login-pw"
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-[14px] text-[#14201B]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
            <label className="flex cursor-pointer items-center gap-2.5 text-[#14201B]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-[18px] w-[18px] accent-[#0F5B4A]"
              />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="font-semibold text-[#0F5B4A] hover:underline">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            className="h-11 w-full rounded-[8px] bg-[#0F5B4A] text-[14px] font-semibold text-white transition hover:bg-[#0B4A3C]"
          >
            Sign in
          </button>

          <div className="flex items-center gap-3 text-[12.5px] text-[#56635D]">
            <span className="h-px flex-1 bg-[#D6DDD8]" />
            or
            <span className="h-px flex-1 bg-[#D6DDD8]" />
          </div>

          <button
            type="button"
            onClick={() => addToast('Google sign-in is not configured yet.')}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[8px] border border-[#D6DDD8] bg-white text-[14px] font-semibold text-[#14201B] transition hover:bg-[#F1F3F0]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
        </form>

        <p className="text-[14px] text-[#56635D]">
          New to HireSphere?{' '}
          <Link to="/register" className="font-semibold text-[#0F5B4A] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
