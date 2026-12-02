import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setToken(res.data.resetToken);
      setMessage('Reset token generated. Enter your new password below.');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate reset token');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      setMessage('Password reset successful. You can now sign in.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-69px)] items-center justify-center bg-[#F1F3F0] px-4 py-12">
      <div className="w-full max-w-[460px] rounded-[8px] border border-[#D6DDD8] bg-white p-9">
        <h1 className="font-display text-[28px] font-semibold text-[#14201B]">Reset password</h1>
        <p className="mt-1 text-[14px] text-[#56635D]">
          Recover access to your HireSphere account.
        </p>

        {message && (
          <p className="mt-4 rounded-[8px] bg-[#D9EAE3] px-3.5 py-2.5 text-xs font-semibold text-[#0F5B4A]">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-[8px] bg-[#F7DCD7] px-3.5 py-2.5 text-xs font-semibold text-[#9B2C1F]">
            {error}
          </p>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestToken} className="mt-6 space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-[#14201B]">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-[14px] text-[#14201B]"
              />
            </div>
            <button
              type="submit"
              className="h-11 w-full rounded-[8px] bg-[#0F5B4A] text-[14px] font-semibold text-white transition hover:bg-[#0B4A3C]"
            >
              Get Reset Token
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-[#14201B]">Reset Token</label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="font-mono mt-1.5 h-11 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-[13px] text-[#14201B]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#14201B]">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[8px] border border-[#B9C4BD] bg-white px-3 text-[14px] text-[#14201B]"
              />
            </div>
            <button
              type="submit"
              className="h-11 w-full rounded-[8px] bg-[#0F5B4A] text-[14px] font-semibold text-white transition hover:bg-[#0B4A3C]"
            >
              Reset Password
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-[13px] text-[#56635D]">
          <Link to="/login" className="font-semibold text-[#0F5B4A] hover:underline">
            Back to Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
